-- Sets a sign-in password for someone who already has an account.
-- Replace the email and the password below, then press Run in Supabase SQL Editor.
-- Run it once for each person. Delete the password from the editor afterwards.
update auth.users
set encrypted_password = extensions.crypt('TYPE-THE-PASSWORD-HERE', extensions.gen_salt('bf')),
    email_confirmed_at = coalesce(email_confirmed_at, now())
where lower(email) = lower('TYPE-THE-EMAIL-HERE');
-- "Success. 1 row affected" means it worked.
-- "0 rows" means that person has never signed in. Add them instead under
-- Authentication, Users, Add user, Create new user (tick Auto Confirm User).
