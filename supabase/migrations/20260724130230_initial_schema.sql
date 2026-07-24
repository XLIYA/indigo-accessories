create extension if not exists pgcrypto with schema extensions;

create type public.app_role as enum ('user', 'admin');
create type public.review_type as enum ('product', 'service');

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  avatar_url text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text not null default '',
  image_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  price bigint not null check (price >= 0),
  description text not null,
  usage_text text not null default '',
  specs jsonb not null default '[]'::jsonb check (jsonb_typeof(specs) = 'array'),
  tags text[] not null default '{}',
  in_stock boolean not null default true,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  featured boolean not null default false,
  view_count bigint not null default 0 check (view_count >= 0),
  like_count bigint not null default 0 check (like_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  primary key (product_id, category_id)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now()
);

create table public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  type public.review_type not null,
  product_id uuid references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 5 and 1500),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint review_product_matches_type check (
    (type = 'product' and product_id is not null)
    or (type = 'service' and product_id is null)
  )
);

create index products_featured_idx on public.products (featured, created_at desc);
create index products_in_stock_idx on public.products (in_stock);
create index products_tags_idx on public.products using gin (tags);
create index product_categories_category_idx on public.product_categories (category_id);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create index likes_product_idx on public.likes (product_id);
create index reviews_product_idx on public.reviews (product_id, created_at desc);
create index reviews_featured_idx on public.reviews (featured, created_at desc);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1), 'کاربر ایندیگو'),
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  );
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.set_updated_at() from public, anon, authenticated;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function private.set_updated_at();
create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function private.set_updated_at();

create or replace function private.refresh_product_like_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_id uuid;
begin
  target_id := coalesce(new.product_id, old.product_id);
  update public.products
  set like_count = (
    select count(*)
    from public.likes
    where product_id = target_id
  )
  where id = target_id;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
revoke all on function private.refresh_product_like_count() from public, anon, authenticated;

create trigger likes_refresh_product_count
  after insert or delete on public.likes
  for each row execute function private.refresh_product_like_count();

create or replace function public.increment_product_view(target_product_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.products
  set view_count = view_count + 1
  where id = target_product_id;
end;
$$;
revoke all on function public.increment_product_view(uuid) from public;
grant execute on function public.increment_product_view(uuid) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_images enable row level security;
alter table public.likes enable row level security;
alter table public.reviews enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select
  to anon, authenticated
  using (true);
create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Categories are publicly readable"
  on public.categories for select
  to anon, authenticated
  using (true);
create policy "Admins insert categories"
  on public.categories for insert
  to authenticated
  with check ((select private.is_admin()));
create policy "Admins update categories"
  on public.categories for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "Admins delete categories"
  on public.categories for delete
  to authenticated
  using ((select private.is_admin()));

create policy "Products are publicly readable"
  on public.products for select
  to anon, authenticated
  using (true);
create policy "Admins insert products"
  on public.products for insert
  to authenticated
  with check ((select private.is_admin()));
create policy "Admins update products"
  on public.products for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "Admins delete products"
  on public.products for delete
  to authenticated
  using ((select private.is_admin()));

create policy "Product categories are publicly readable"
  on public.product_categories for select
  to anon, authenticated
  using (true);
create policy "Admins insert product categories"
  on public.product_categories for insert
  to authenticated
  with check ((select private.is_admin()));
create policy "Admins delete product categories"
  on public.product_categories for delete
  to authenticated
  using ((select private.is_admin()));

create policy "Product images are publicly readable"
  on public.product_images for select
  to anon, authenticated
  using (true);
create policy "Admins insert product images"
  on public.product_images for insert
  to authenticated
  with check ((select private.is_admin()));
create policy "Admins update product images"
  on public.product_images for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "Admins delete product images"
  on public.product_images for delete
  to authenticated
  using ((select private.is_admin()));

create policy "Users read their own likes"
  on public.likes for select
  to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users insert their own likes"
  on public.likes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users delete their own likes"
  on public.likes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Reviews are publicly readable"
  on public.reviews for select
  to anon, authenticated
  using (true);
create policy "Users insert their own reviews"
  on public.reviews for insert
  to authenticated
  with check ((select auth.uid()) = user_id and featured = false);
create policy "Users update their own unfeatured reviews"
  on public.reviews for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and featured = false);
create policy "Users delete their own reviews"
  on public.reviews for delete
  to authenticated
  using ((select auth.uid()) = user_id);
create policy "Admins manage reviews"
  on public.reviews for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.categories, public.products,
  public.product_categories, public.product_images, public.reviews
  to anon, authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;
grant select, insert, delete on public.likes to authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant insert, update, delete on public.categories, public.products,
  public.product_categories, public.product_images to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true, 6291456, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public product image metadata is readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'products');
create policy "Admins upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'products' and (select private.is_admin()));
create policy "Admins update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'products' and (select private.is_admin()))
  with check (bucket_id = 'products' and (select private.is_admin()));
create policy "Admins delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'products' and (select private.is_admin()));

create policy "Public avatar metadata is readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');
create policy "Users upload their own avatars"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
create policy "Users update their own avatars"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and owner_id = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
create policy "Users delete their own avatars"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and owner_id = (select auth.uid()::text)
  );
