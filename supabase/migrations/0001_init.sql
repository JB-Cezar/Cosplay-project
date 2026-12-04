-- Desfiles Cosplay Cuiabá: schema, RLS e storage.

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  starts_at date not null,
  start_time time null,
  venue_name text not null,
  address text not null,
  map_url text null,
  description text null,
  badge_image text null,
  created_at timestamptz default now()
);

create table if not exists people (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_name text not null,
  created_at timestamptz default now()
);

create unique index if not exists people_display_name_ci on people (lower(display_name));

create table if not exists participations (
  event_id uuid not null references events(id) on delete cascade,
  person_id uuid not null references people(id) on delete cascade,
  primary key (event_id, person_id)
);

alter table events enable row level security;
alter table people enable row level security;
alter table participations enable row level security;

do $$
declare t text;
begin
  foreach t in array array['events','people','participations'] loop
    execute format('drop policy if exists "%1$s_select" on %1$s', t);
    execute format('create policy "%1$s_select" on %1$s for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists "%1$s_insert" on %1$s', t);
    execute format('create policy "%1$s_insert" on %1$s for insert to authenticated with check (true)', t);
    execute format('drop policy if exists "%1$s_update" on %1$s', t);
    execute format('create policy "%1$s_update" on %1$s for update to authenticated using (true) with check (true)', t);
    execute format('drop policy if exists "%1$s_delete" on %1$s', t);
    execute format('create policy "%1$s_delete" on %1$s for delete to authenticated using (true)', t);
  end loop;
end $$;

-- Bucket público para as imagens dos bottons
insert into storage.buckets (id, name, public)
values ('badges', 'badges', true)
on conflict do nothing;

drop policy if exists "badges_public_read" on storage.objects;
create policy "badges_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'badges');

drop policy if exists "badges_auth_insert" on storage.objects;
create policy "badges_auth_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'badges');

drop policy if exists "badges_auth_update" on storage.objects;
create policy "badges_auth_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'badges') with check (bucket_id = 'badges');

drop policy if exists "badges_auth_delete" on storage.objects;
create policy "badges_auth_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'badges');

-- Privilégios de tabela (projetos novos do Supabase não concedem automaticamente).
grant usage on schema public to anon, authenticated;
grant select on events, people, participations to anon, authenticated;
grant insert, update, delete on events, people, participations to authenticated;

-- ===== 0003: fotos dos eventos =====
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
  for select to authenticated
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

-- ===== 0004: reforço das fotos =====
-- Reforço das fotos dos eventos. Idempotente: pode rodar mais de uma vez.

-- Um caminho só pode ser registrado uma vez; permite repetir o registro com
-- segurança (upsert ... on conflict (path) do nothing).
create unique index if not exists event_photos_path_key on event_photos (path);

-- Listar o bucket (storage.from('photos').list) só para quem está logado. As URLs
-- públicas de um bucket público não precisam de select para anon; o select de
-- authenticated continua porque remove() precisa enxergar os objetos.
drop policy if exists "photos_public_read" on storage.objects;
create policy "photos_public_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos');
