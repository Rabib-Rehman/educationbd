-- READ ONLY. Lists the security rules on your account tables.
select tablename, policyname, permissive, cmd, roles::text, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'user_roles', 'admin_permissions', 'student_numbers')
order by tablename, cmd, policyname;
