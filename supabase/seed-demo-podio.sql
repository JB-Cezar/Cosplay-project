-- Deixa o placar de demonstração mais cheio (para apresentar o site).
-- Rode no SQL Editor do Supabase DEPOIS de seed-demo.sql. Pode rodar de novo sem problema.
-- Tudo leva o prefixo "[DEMO]" / "demo-", então seed-demo-cleanup.sql apaga tudo depois.
--
-- Resultado no placar do ano atual:
--   1º Akira 12 · 2º Caio 10 · 3º Belle 8 e Dani 8 · depois Eren 7, Hana 6, Kenji 5, Luna 4, Mika 3, Rin 2

-- 1) Mais 9 desfiles já realizados neste ano (cada botton = um desfile em que a pessoa foi).
insert into events (slug, name, starts_at, start_time, venue_name, address, description)
select
  'demo-' || v.slug_base || '-' || to_char(current_date + v.offs, 'YYYY-MM-DD'),
  '[DEMO] ' || v.name,
  current_date + v.offs,
  time '15:00',
  'Shopping Pantanal',
  'Av. Isaac Póvoas, 1000 - Centro Sul, Cuiabá - MT',
  'Desfile demo para encher o placar.'
from (values
  ('cosplay-na-praca',   'Cosplay na Praça',    -45),
  ('noite-otaku',        'Noite Otaku',         -75),
  ('desfile-de-primavera','Desfile de Primavera',-105),
  ('tarde-gamer',        'Tarde Gamer',        -135),
  ('festival-de-inverno','Festival de Inverno',-165),
  ('arraia-cosplay',     'Arraiá Cosplay',     -195),
  ('encontro-de-outono', 'Encontro de Outono', -225),
  ('desfile-de-carnaval','Desfile de Carnaval',-255),
  ('abertura-do-ano',    'Abertura do Ano',    -285)
) as v(slug_base, name, offs)
where extract(year from current_date + v.offs) = extract(year from current_date)
on conflict (slug) do nothing;

-- 2) Mais 5 pessoas.
insert into people (slug, display_name) values
  ('demo-hana',  '[DEMO] Hana'),
  ('demo-kenji', '[DEMO] Kenji'),
  ('demo-luna',  '[DEMO] Luna'),
  ('demo-mika',  '[DEMO] Mika'),
  ('demo-rin',   '[DEMO] Rin')
on conflict (slug) do nothing;

-- 3) Zera as presenças das pessoas [DEMO] e marca de novo:
--    cada pessoa vai aos N desfiles [DEMO] mais recentes já realizados neste ano.
delete from participations
where person_id in (select id from people where slug like 'demo-%' and display_name like '[DEMO]%');

with alvo(person_slug, total) as (
  values ('demo-akira', 12), ('demo-caio', 10), ('demo-belle', 8), ('demo-dani', 8),
         ('demo-eren', 7), ('demo-hana', 6), ('demo-kenji', 5), ('demo-luna', 4),
         ('demo-mika', 3), ('demo-rin', 2)
),
desfiles as (
  select id, row_number() over (order by starts_at desc) as n
  from events
  where slug like 'demo-%'
    and starts_at <= current_date
    and extract(year from starts_at) = extract(year from current_date)
)
insert into participations (event_id, person_id)
select d.id, p.id
from alvo a
join people p on p.slug = a.person_slug
join desfiles d on d.n <= a.total;

-- Conferência: deve listar Akira 12, Caio 10, Belle 8, Dani 8, ...
select p.display_name, count(*) as bottons
from participations pa
join people p on p.id = pa.person_id
join events e on e.id = pa.event_id
where p.slug like 'demo-%' and extract(year from e.starts_at) = extract(year from current_date)
group by p.display_name
order by bottons desc, p.display_name;
