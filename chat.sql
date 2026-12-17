-- Chat between Kato and Olenka. Run once in Supabase SQL Editor.
create table if not exists messages (
  id bigserial primary key,
  person text not null check (person in ('kato','olenka')),
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table messages enable row level security;
drop policy if exists "members read messages" on messages;
drop policy if exists "own messages insert" on messages;
create policy "members read messages" on messages for select using (is_member());
create policy "own messages insert" on messages for insert with check (person = my_person());
grant select, insert on public.messages to authenticated;
grant usage, select on sequence public.messages_id_seq to authenticated;
