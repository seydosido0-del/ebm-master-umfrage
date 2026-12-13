-- EBM Masterumfrage: sichere Basisregeln
-- Vorhandene Tabelle wird nicht gelöscht.
alter table public.survey_responses enable row level security;

-- Öffentliche Teilnehmende dürfen nur neue Antworten einreichen.
drop policy if exists "Allow anonymous survey submissions" on public.survey_responses;
drop policy if exists "Public can submit survey responses" on public.survey_responses;
create policy "Public can submit survey responses"
on public.survey_responses
for insert
to anon, authenticated
with check (jsonb_typeof(answers) = 'object');

-- Nur angemeldete Supabase-Nutzer dürfen Antworten lesen.
drop policy if exists "Authenticated admins can read survey responses" on public.survey_responses;
create policy "Authenticated admins can read survey responses"
on public.survey_responses
for select
to authenticated
using (true);

-- Kein öffentlicher Zugriff auf bestehende Antworten.
revoke select, update, delete on public.survey_responses from anon;
grant insert on public.survey_responses to anon, authenticated;
grant select on public.survey_responses to authenticated;
