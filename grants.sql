-- Run once in the Supabase SQL editor after setup.sql.
-- Lets signed-in users reach the tables. The row rules from setup.sql still limit access to your two addresses.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.allowed_users, public.progress, public.hours_log, public.custom_items to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_member(), public.my_person() to authenticated;
