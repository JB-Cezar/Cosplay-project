-- Privilégios de tabela (projetos novos do Supabase não concedem automaticamente).
grant usage on schema public to anon, authenticated;
grant select on events, people, participations to anon, authenticated;
grant insert, update, delete on events, people, participations to authenticated;
