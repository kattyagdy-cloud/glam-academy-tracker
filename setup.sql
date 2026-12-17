-- Glam Academy tracker. Run once in the Supabase SQL editor.
-- Step 1. Replace the two example addresses at the bottom with your real ones, then run everything.

create table if not exists allowed_users (
  email text primary key,
  person text not null check (person in ('kato','olenka'))
);

create table if not exists progress (
  person text not null check (person in ('kato','olenka')),
  item_id text not null,
  status text not null default 'not_started',
  hours_spent numeric not null default 0,
  quiz_score int,
  quiz_attempts int not null default 0,
  note text default '',
  rating int,
  started_on date,
  completed_on date,
  updated_at timestamptz not null default now(),
  primary key (person, item_id)
);

create table if not exists hours_log (
  id bigint generated always as identity primary key,
  person text not null check (person in ('kato','olenka')),
  item_id text,
  hours numeric not null,
  logged_on date not null default current_date
);

create table if not exists custom_items (
  id text primary key,
  data jsonb not null,
  added_by text not null,
  added_on timestamptz not null default now()
);

alter table allowed_users enable row level security;
alter table progress enable row level security;
alter table hours_log enable row level security;
alter table custom_items enable row level security;

create or replace function is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from allowed_users where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

create or replace function my_person() returns text
language sql stable security definer set search_path = public as $$
  select person from allowed_users where lower(email) = lower(auth.jwt() ->> 'email');
$$;

-- Both of you can read everything. Each of you can only write your own progress and hours.
create policy "members read allowed" on allowed_users for select using (is_member());
create policy "members read progress" on progress for select using (is_member());
create policy "own progress insert" on progress for insert with check (person = my_person());
create policy "own progress update" on progress for update using (person = my_person());
create policy "members read hours" on hours_log for select using (is_member());
create policy "own hours insert" on hours_log for insert with check (person = my_person());
create policy "own hours delete" on hours_log for delete using (person = my_person());
create policy "members read items" on custom_items for select using (is_member());
create policy "members add items" on custom_items for insert with check (is_member());
create policy "members edit items" on custom_items for update using (is_member());
create policy "members delete items" on custom_items for delete using (is_member());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.allowed_users, public.progress, public.hours_log, public.custom_items to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_member(), public.my_person() to authenticated;

-- Step 2. Your two addresses.
insert into allowed_users (email, person) values
  ('kato@example.com', 'kato'),
  ('olenka@example.com', 'olenka')
on conflict (email) do update set person = excluded.person;
