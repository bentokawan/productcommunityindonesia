-- Storage policies for bucket 'media': add folders templates/, speakers/, activities/
-- (replaces the folder list locked in 20261124001000_storage_media_write.sql; same shape otherwise)

drop policy media_insert_staff on storage.objects;
drop policy media_update_staff on storage.objects;
drop policy media_delete_staff on storage.objects;

create policy media_insert_staff on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'media'
    and (select private.is_staff())
    and (storage.foldername(name))[1] in ('hero', 'events', 'groups', 'team', 'templates', 'speakers', 'activities')
  );

create policy media_update_staff on storage.objects
  for update to authenticated
  using (
    bucket_id = 'media'
    and (select private.is_staff())
  )
  with check (
    bucket_id = 'media'
    and (select private.is_staff())
    and (storage.foldername(name))[1] in ('hero', 'events', 'groups', 'team', 'templates', 'speakers', 'activities')
  );

create policy media_delete_staff on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'media'
    and (select private.is_staff())
    and (storage.foldername(name))[1] in ('hero', 'events', 'groups', 'team', 'templates', 'speakers', 'activities')
  );
