-- Dados de demonstração para verificar as páginas públicas.
-- Rode no SQL Editor do Supabase (executa como postgres, ignorando RLS).
-- Todos os registros levam o prefixo "[DEMO]" / "demo-" para limpeza posterior
-- com supabase/seed-demo-cleanup.sql.

insert into events (slug, name, starts_at, start_time, venue_name, address, description)
select
  'demo-' || v.slug_base || '-' || to_char(current_date + v.offs, 'YYYY-MM-DD'),
  '[DEMO] ' || v.name,
  current_date + v.offs,
  v.start_time,
  v.venue_name,
  v.address,
  v.description
from (values
  ('desfile-de-verao',  'Desfile de Verão',      -30, time '15:00', 'Shopping Pantanal',        'Av. Isaac Póvoas, 1000 - Centro Sul, Cuiabá - MT', 'Desfile demo de 30 dias atrás.'),
  ('encontro-geek',     'Encontro Geek',         -10, time '14:00', 'Praça Alencastro',         'Praça Alencastro, s/n - Centro, Cuiabá - MT',      'Desfile demo de 10 dias atrás.'),
  ('desfile-de-hoje',   'Desfile de Hoje',         0, time '16:00', 'Parque Mãe Bonifácia',     'Av. Historiador Rubens de Mendonça - Bosque da Saúde, Cuiabá - MT', 'Desfile demo que acontece hoje.'),
  ('anime-fest',        'Anime Fest',             20, time '13:30', 'Centro de Eventos do Pantanal', 'Av. Dr. Hélio Ribeiro - Jardim Aclimação, Cuiabá - MT', 'Desfile demo daqui a 20 dias.')
) as v(slug_base, name, offs, start_time, venue_name, address, description);

insert into people (slug, display_name) values
  ('demo-akira',  '[DEMO] Akira'),
  ('demo-belle',  '[DEMO] Belle'),
  ('demo-caio',   '[DEMO] Caio'),
  ('demo-dani',   '[DEMO] Dani'),
  ('demo-eren',   '[DEMO] Eren');

-- Participações apenas em eventos já realizados (passado e hoje).
-- Akira: 3, Belle: 2, Caio: 2 (empate com Belle), Dani: 1, Eren: 0.
insert into participations (event_id, person_id)
select e.id, p.id
from (values
  ('demo-akira', -30), ('demo-akira', -10), ('demo-akira', 0),
  ('demo-belle', -30), ('demo-belle', -10),
  ('demo-caio',  -10), ('demo-caio',   0),
  ('demo-dani',    0)
) as v(person_slug, offs)
join people p on p.slug = v.person_slug
join events e on e.starts_at = current_date + v.offs and e.slug like 'demo-%';
