create index reviews_user_idx on public.reviews (user_id);

drop policy "Admins manage reviews" on public.reviews;
drop policy "Users insert their own reviews" on public.reviews;
drop policy "Users update their own unfeatured reviews" on public.reviews;
drop policy "Users delete their own reviews" on public.reviews;

create policy "Users and admins insert reviews"
  on public.reviews for insert
  to authenticated
  with check (
    ((select auth.uid()) = user_id and featured = false)
    or (select private.is_admin())
  );

create policy "Users and admins update reviews"
  on public.reviews for update
  to authenticated
  using (
    ((select auth.uid()) = user_id)
    or (select private.is_admin())
  )
  with check (
    ((select auth.uid()) = user_id and featured = false)
    or (select private.is_admin())
  );

create policy "Users and admins delete reviews"
  on public.reviews for delete
  to authenticated
  using (
    ((select auth.uid()) = user_id)
    or (select private.is_admin())
  );

drop policy "Public product image metadata is readable" on storage.objects;
drop policy "Public avatar metadata is readable" on storage.objects;

create policy "Admins read product image metadata"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'products'
    and (select private.is_admin())
  );

create policy "Users read their own avatar metadata"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
