-- Reforço das fotos dos eventos. Idempotente: pode rodar mais de uma vez.

-- Um caminho só pode ser registrado uma vez; permite repetir o registro com
-- segurança (upsert ... on conflict (path) do nothing).
create unique index if not exists event_photos_path_key on event_photos (path);
