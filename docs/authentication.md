# Authentication: setup, bootstrap and testing

## 1. Environment variables

In `.env.local` (local) and Vercel Project Settings (all environments you use):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

The code reads `PUBLISHABLE_KEY`, not `ANON_KEY`. No secret or service-role key is needed.
Redeploy after changing variables on Vercel.

## 2. Check the database matches the code (read-only)

Run in the Supabase SQL Editor:

```sql
-- Column names of the role table. The code expects user_id and role.
select column_name, data_type, udt_name from information_schema.columns
where table_schema = 'public' and table_name = 'user_roles';

-- Role values in use. The code expects owner_admin, co_admin, teacher, student.
select t.typname, e.enumlabel from pg_enum e join pg_type t on t.oid = e.enumtypid
order by 1, e.enumsortorder;

-- Policies. Signed-in users must be able to SELECT their own user_roles row.
select tablename, policyname, cmd, roles, qual, with_check from pg_policies
where schemaname = 'public';

-- Read the signup trigger function: it must set 'student' itself and never
-- take a role from raw_user_meta_data.
select p.proname, pg_get_functiondef(p.oid) from pg_trigger tg
join pg_proc p on p.oid = tg.tgfoid
where tg.tgrelid = 'auth.users'::regclass and not tg.tgisinternal;
```

If names or values differ, edit the constants at the top of `lib/auth/roles.ts`.
If the role column is text (no enum), check the values with `select distinct role from public.user_roles;`.

## 3. Supabase dashboard settings

Authentication > Sign In / Providers > Email
- Email provider on, **Confirm email on**.
- Minimum password length: 8.
- Turn on leaked password protection and "secure password change" if your plan offers them.

Authentication > URL Configuration
- Site URL: your production address, such as `https://your-domain.vercel.app`.
- Redirect URLs: `http://localhost:3000/**` and `https://your-domain.vercel.app/**`.

Authentication > Emails > SMTP Settings
- Set up your own SMTP provider before real students register. The built-in sender
  only delivers to your Supabase team members and is heavily rate limited.

Authentication > Emails > Templates (recommended: links then work on any device)

| Template | Link address |
| --- | --- |
| Confirm signup | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
| Reset password | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` |
| Invite user | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite` |

These templates always open the **Site URL**. To test them locally, set Site URL to
`http://localhost:3000` for the test, then change it back.
With the default templates, sign-up and reset links must be opened in the same
browser that requested them, and invitations will not work.

## 4. Create the Owner Admin (once, by hand)

1. Register at `/register` with the owner's email and verify it.
2. In the SQL Editor, after confirming section 2:

```sql
-- Must return zero rows before you continue.
select user_id from public.user_roles where role = 'owner_admin';

update public.user_roles set role = 'owner_admin'
where user_id = (select id from auth.users where email = 'OWNER_EMAIL_HERE');
```

It should report one row. If your role protections reject it, do not disable them;
check how the identity SQL intends the first owner to be created.

## 5. Teachers and Co-admins (until the admin screens exist)

Invite the person from Authentication > Users > Invite (needs the Invite template
above), then change their row the same way with `role = 'teacher'` or `'co_admin'`.
A Co-admin has no extra permissions until the Owner Admin grants them.

## 6. Manual test

Run `npm run dev`, or use the deployed site.

| Step | Expected |
| --- | --- |
| Register at `/register` | "Check your email"; rows appear in `profiles` (with your details) and `user_roles` (student) |
| Sign in before verifying | Refused, with a "send again" button |
| Open the email link | Signed in, at `/dashboard/student` |
| Visit `/dashboard/owner` | Sent back to `/dashboard/student` |
| Sign out, then visit `/dashboard/student` | Sent to `/login` |
| Wrong password | "The email or password is not correct." |
| `/forgot-password`, open the link | `/update-password`; save a new password, then sign in with it |
| Open the same reset link again | "Link not valid" |
| Visit `/update-password` directly | "This password link is no longer active" |
| Repeat sign-in as owner, co-admin, teacher | Each reaches only its own area |

## Rules for new protected features

- Call `requireRole()` inside every protected page, Server Action and Route Handler.
- Keep Row Level Security as the real protection for data. Route checks are not enough.
- Co-admin pages will also need to check `admin_permissions`; this foundation only checks the role.
