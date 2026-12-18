revoke execute on function public.increment_product_view(uuid) from anon, authenticated;
drop function public.increment_product_view(uuid);

create table public.product_view_events (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  viewed_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique (product_id, user_id, viewed_on)
);

create index product_view_events_user_idx
  on public.product_view_events (user_id);

alter table public.product_view_events enable row level security;

create policy "Users record their own product views"
  on public.product_view_events for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.product_view_events from anon, authenticated;
grant insert on public.product_view_events to authenticated;

create or replace function private.increment_product_view_from_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.products
  set view_count = view_count + 1
  where id = new.product_id;
  return new;
end;
$$;
revoke all on function private.increment_product_view_from_event()
  from public, anon, authenticated;

create trigger product_view_events_increment_count
  after insert on public.product_view_events
  for each row execute function private.increment_product_view_from_event();
