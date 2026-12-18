-- Run only against an isolated test database after loading the seed.
begin;
insert into auth.users(id,email) values ('30000000-0000-4000-8000-000000000011','shopper@example.invalid'), ('30000000-0000-4000-8000-000000000012','manager@example.invalid'),('30000000-0000-4000-8000-000000000013','other@example.invalid');
update public.profiles set role='admin' where id='30000000-0000-4000-8000-000000000012';
set local role authenticated;
set local request.jwt.claim.sub='30000000-0000-4000-8000-000000000012';
select public.save_product('{"id":"40000000-0000-4000-8000-000000000001","name":"test","price":150,"inStock":true,"stockQuantity":3,"slug":"test-variant","description":"item","usageText":"use","specs":[],"tags":[],"categories":[],"images":["/test.jpg"],"featured":true,"variants":[{"name":"red","quantity":3,"hex":"#ff0000"}]}');
set local request.jwt.claim.sub='30000000-0000-4000-8000-000000000011';
do $$
declare payload jsonb:='{"id":"50000000-0000-4000-8000-000000000001","items":[{"id":"40000000-0000-4000-8000-000000000001","price":150,"quantity":2,"color":"red"}],"recipient":"Test","address":"Sample street","phone":"09123456789","delivery":"morning"}';
begin
 assert not has_column_privilege('authenticated','public.profiles','role','update');
 assert (public.place_order((payload||jsonb_build_object('id',gen_random_uuid(),'payment','failed')))).status='cancelled';
 assert (select stock_quantity=3 from public.products where slug='test-variant');
 assert (public.place_order(payload)).total=300;
 assert public.record_product_view('40000000-0000-4000-8000-000000000001');
 assert not public.record_product_view('40000000-0000-4000-8000-000000000001');
 assert (public.place_order(payload)).total=300;
 assert (select stock_quantity=1 and variants->0->>'quantity'='1' from public.products where slug='test-variant');
 begin
   perform public.place_order(jsonb_set(payload,'{id}',to_jsonb(gen_random_uuid())));
   assert false;
 exception when raise_exception then assert sqlerrm='stock'; end;
 begin
   perform public.change_status((payload->>'id')::uuid,'processing');
   assert false;
 exception when raise_exception then assert sqlerrm='forbidden'; end;
end $$;
set local request.jwt.claim.sub='30000000-0000-4000-8000-000000000013';
do $$begin assert (select count(*)=0 from public.orders);end$$;
set local request.jwt.claim.sub='30000000-0000-4000-8000-000000000012';
select (public.change_status('50000000-0000-4000-8000-000000000001','processing')).status;
select (public.change_status('50000000-0000-4000-8000-000000000001','cancelled')).status;
do $$begin assert (select stock_quantity=3 and variants->0->>'quantity'='3' from public.products where slug='test-variant');end$$;
rollback;
