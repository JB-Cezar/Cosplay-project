-- Imagem de capa do evento (cartaz/panfleto), enviada a qualquer momento pelo admin.
-- Fica no bucket público `badges`, com nome `capa-<id do evento>-<hora>.<ext>`.
-- Idempotente: pode rodar mais de uma vez.
alter table events add column if not exists cover_image text null;
