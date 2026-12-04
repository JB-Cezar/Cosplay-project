-- Remove somente os dados de demonstração criados por seed-demo.sql.
-- As participações são apagadas em cascata.
delete from events where slug like 'demo-%' and name like '[DEMO]%';
delete from people where slug like 'demo-%' and display_name like '[DEMO]%';
