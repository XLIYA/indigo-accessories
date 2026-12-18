-- Restrict account updates even when the database grants table privileges by default.
revoke update on public.profiles from public, anon, authenticated;
grant update(display_name,avatar_url) on public.profiles to authenticated;
revoke insert on public.product_view_events from public, anon, authenticated;
grant insert(product_id,user_id) on public.product_view_events to authenticated;

alter table public.products add column variants jsonb not null default '[]'::jsonb;
create table public.orders (
 id uuid primary key,
 user_id uuid not null references public.profiles(id),
 recipient text not null check(length(trim(recipient)) between 2 and 100),
 phone text not null check(phone ~ '^09[0-9]{9}$'),
 address text not null check(length(trim(address)) between 10 and 500),
 delivery text not null check(delivery in ('morning','evening')),
 items jsonb not null,
 total bigint not null check(total>=0),
 payment text not null default 'paid' check(payment in ('paid','failed')),
 status text not null default 'pending' check(status in ('pending','processing','shipped','delivered','cancelled')),
 history jsonb not null default '[]',
 created_at timestamptz not null default now()
);
create index orders_owner_idx on public.orders(user_id,created_at desc);
alter table public.orders enable row level security;
revoke all on public.orders from public,anon,authenticated;
grant select on public.orders to authenticated;
create policy read_orders on public.orders for select to authenticated
using (user_id=(select auth.uid()) or (select private.is_admin()));

-- All media links and category links change in the same transaction as the product.
create function public.save_product(item jsonb) returns void language plpgsql
security invoker set search_path='' as $$
declare pid uuid:=(item->>'id')::uuid;
begin
 if not private.is_admin() then raise exception 'forbidden'; end if;
 if item ? 'expectedQuantity' then
   perform 1 from public.products where id=pid and stock_quantity=(item->>'expectedQuantity')::int
    and variants=item->'expectedVariants' for update;
   if not found then raise exception 'stock changed' using errcode='P1002'; end if;
 end if;
 if jsonb_array_length(item->'images')<1 then raise exception 'image required'; end if;
 if jsonb_array_length(item->'variants')>0 and (
    (select sum((v->>'quantity')::int) from jsonb_array_elements(item->'variants') v) <> (item->>'stockQuantity')::int
    or exists(select from jsonb_array_elements(item->'variants') v where (v->>'quantity')::int<0 or trim(v->>'name')='')
    or (select count(distinct v->>'name') from jsonb_array_elements(item->'variants') v) <> jsonb_array_length(item->'variants')
 ) then raise exception 'invalid variants'; end if;
 insert into public.products(id,name,slug,price,description,usage_text,specs,tags,in_stock,stock_quantity,featured,variants)
 values(pid,item->>'name',item->>'slug',(item->>'price')::bigint,item->>'description',item->>'usageText',item->'specs',
 array(select jsonb_array_elements_text(item->'tags')),(item->>'inStock')::boolean and (item->>'stockQuantity')::int>0,
 (item->>'stockQuantity')::int,(item->>'featured')::boolean,item->'variants')
 on conflict(id) do update set name=excluded.name,slug=excluded.slug,price=excluded.price,
 description=excluded.description,usage_text=excluded.usage_text,specs=excluded.specs,tags=excluded.tags,
 in_stock=excluded.in_stock,stock_quantity=excluded.stock_quantity,featured=excluded.featured,variants=excluded.variants;
 delete from public.product_categories where product_id=pid;
 insert into public.product_categories(product_id,category_id) select pid,(c->>'id')::uuid from jsonb_array_elements(item->'categories') c;
 delete from public.product_images where product_id=pid;
 insert into public.product_images(product_id,url,sort_order) select pid,url,i-1 from jsonb_array_elements_text(item->'images') with ordinality as images(url,i);
end $$;

create function private.adjust_stock(pid uuid, shade text, qty int) returns public.products
language plpgsql security definer set search_path='' as $$
declare p public.products; colors jsonb;
begin
 select * into strict p from public.products where id=pid for update;
 if qty is null or (qty>0 and (not p.in_stock or p.stock_quantity<qty)) then raise exception 'stock'; end if;
 colors:=p.variants;
 if jsonb_array_length(colors)>0 then
    if not exists(select from jsonb_array_elements(colors) v where v->>'name'=shade and (v->>'quantity')::int>=qty) then raise exception 'stock'; end if;
    select jsonb_agg(case when v->>'name'=shade then jsonb_set(v,'{quantity}',to_jsonb((v->>'quantity')::int-qty)) else v end order by i)
    into colors from jsonb_array_elements(colors) with ordinality as a(v,i);
 elsif shade<>'' then raise exception 'stock'; end if;
 update public.products set stock_quantity=p.stock_quantity-qty, in_stock=p.stock_quantity-qty>0,variants=colors where id=pid;
 return p;
end $$;
revoke all on function private.adjust_stock(uuid,text,int) from public,anon,authenticated;

create function private.place_order(payload jsonb) returns public.orders language plpgsql security definer set search_path='' as $$
declare buyer uuid:=auth.uid(); oid uuid:=(payload->>'id')::uuid; line jsonb; p public.products; q int;
 outcome text:=coalesce(payload->>'payment','paid'); initial_status text:='pending';
 lines jsonb:='[]'; amount bigint:=0; result public.orders;
begin
 if buyer is null or coalesce(jsonb_array_length(payload->'items'),0) not between 1 and 100 then raise exception 'invalid order'; end if;
 select * into result from public.orders where id=oid and user_id=buyer;
 if found then return result; end if;
 for line in select value from jsonb_array_elements(payload->'items') order by value->>'id' loop
   q:=(line->>'quantity')::int;
   if q is null or q<1 or line->>'color' is null then raise exception 'quantity'; end if;
   if outcome='failed' then
     initial_status:='cancelled';
     select * into strict p from public.products where id=(line->>'id')::uuid;
   else
     p:=private.adjust_stock((line->>'id')::uuid,line->>'color',q);
   end if;
   if p.price is distinct from (line->>'price')::bigint then raise exception 'price changed'; end if;
   amount:=amount+q*p.price;
   lines:=lines||jsonb_build_object('id',p.id,'name',p.name,'price',p.price,'quantity',q,'color',line->>'color',
      'image',(select url from public.product_images where product_id=p.id order by sort_order limit 1));
 end loop;
 insert into public.orders(id,user_id,recipient,phone,address,delivery,items,total,payment,status,history)
 values(oid,buyer,payload->>'recipient',payload->>'phone',payload->>'address',payload->>'delivery',lines,amount,outcome,initial_status,
 jsonb_build_array(jsonb_build_object('status',initial_status,'at',now()))) returning * into result;
 return result;
end $$;

create function private.change_status(oid uuid, next_status text) returns public.orders language plpgsql security definer set search_path='' as $$
declare result public.orders; line jsonb;
begin
 if not private.is_admin() then raise exception 'forbidden'; end if;
 select * into strict result from public.orders where id=oid for update;
 if not ((result.status='pending' and next_status in ('processing','cancelled')) or
 (result.status='processing' and next_status in ('shipped','cancelled')) or
 (result.status='shipped' and next_status='delivered')) then raise exception 'invalid transition'; end if;
 if next_status='cancelled' then
   for line in select value from jsonb_array_elements(result.items) order by value->>'id' loop
    perform private.adjust_stock((line->>'id')::uuid,line->>'color',-(line->>'quantity')::int);
   end loop;
 end if;
 update public.orders set status=next_status,history=history||jsonb_build_object('status',next_status,'at',now())
 where id=oid returning * into result;
 return result;
end $$;
create function public.place_order(payload jsonb) returns public.orders language sql security invoker set search_path='' as $$select private.place_order(payload)$$;
create function public.change_status(oid uuid,next_status text) returns public.orders language sql security invoker set search_path='' as $$select private.change_status(oid,next_status)$$;
revoke all on function private.place_order(jsonb),private.change_status(uuid,text),public.place_order(jsonb),public.change_status(uuid,text),public.save_product(jsonb) from public,anon;
grant execute on function private.place_order(jsonb),private.change_status(uuid,text),public.place_order(jsonb),public.change_status(uuid,text),public.save_product(jsonb) to authenticated;
-- Reserve the product and its color names while cancellation can restore stock.
create function private.protect_order_items() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists (
   select 1 from public.orders o cross join lateral jsonb_array_elements(o.items) line
   where o.status in ('pending','processing') and line->>'id'=old.id::text and (
    tg_op='DELETE' or
    (line->>'color'='' and jsonb_array_length(new.variants)>0) or
    (line->>'color'<>'' and not exists(select 1 from jsonb_array_elements(new.variants) v where v->>'name'=line->>'color'))
   )
 ) then raise exception 'product has pending orders' using errcode='P1001'; end if;
 if tg_op='DELETE' then return old; end if;
 return new;
end $$;
revoke all on function private.protect_order_items() from public,anon,authenticated;
create trigger protect_order_items before delete or update of variants on public.products
for each row execute function private.protect_order_items();

create function public.record_product_view(pid uuid) returns boolean language plpgsql
security invoker set search_path='' as $$
begin
 insert into public.product_view_events(product_id,user_id) values(pid,auth.uid())
 on conflict do nothing;
 return found;
end $$;
revoke all on function public.record_product_view(uuid) from public,anon;
grant execute on function public.record_product_view(uuid) to authenticated;
