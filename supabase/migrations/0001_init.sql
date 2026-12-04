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
