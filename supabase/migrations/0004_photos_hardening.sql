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
