-- Fotos dos eventos. Idempotente: pode rodar mais de uma vez.

create table if not exists event_photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  path text not null,
  thumb_path text not null,
  width int not null,
  height int not null,
  created_at timestamptz default now()
);

create index if not exists event_photos_event_created on event_photos (event_id, created_at);

alter table events
  add column if not exists cover_photo_id uuid references event_photos(id) on delete set null;

alter table event_photos enable row level security;

drop policy if exists "event_photos_select" on event_photos;
create policy "event_photos_select" on event_photos for select to anon, authenticated using (true);
drop policy if exists "event_photos_insert" on event_photos;
create policy "event_photos_insert" on event_photos for insert to authenticated with check (true);
drop policy if exists "event_photos_update" on event_photos;
create policy "event_photos_update" on event_photos for update to authenticated using (true) with check (true);
drop policy if exists "event_photos_delete" on event_photos;
create policy "event_photos_delete" on event_photos for delete to authenticated using (true);

grant select on event_photos to anon, authenticated;
grant insert, update, delete on event_photos to authenticated;

-- Bucket público para as fotos (2 MB, WebP ou JPEG)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 2097152, array['image/webp','image/jpeg'])
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/webp','image/jpeg'];

drop policy if exists "photos_public_read" on storage.objects;
create policy "photos_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'photos');

drop policy if exists "photos_auth_insert" on storage.objects;
create policy "photos_auth_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos');

drop policy if exists "photos_auth_update" on storage.objects;
create policy "photos_auth_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'photos') with check (bucket_id = 'photos');

drop policy if exists "photos_auth_delete" on storage.objects;
create policy "photos_auth_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos');
