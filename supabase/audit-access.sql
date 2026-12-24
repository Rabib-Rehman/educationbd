-- READ ONLY. Looks for other ways into roles or paid material. Run in the SQL Editor.
select 'policy' as kind, tablename || ': ' || policyname as name,
  format('%s %s %s using=%s check=%s', permissive, cmd, roles::text, qual, with_check) as detail
from pg_policies where schemaname = 'public'
  and tablename in ('user_roles', 'admin_permissions', 'course_lessons', 'course_teachers', 'courses')
union all
select 'definer function', p.oid::regprocedure::text, coalesce(p.proacl::text, 'executable by everyone')
from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
union all
select 'view', viewname, definition from pg_views where schemaname = 'public'
union all
select 'rls off', relname, 'row level security is disabled' from pg_class
where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity
union all
select 'public bucket', id, 'files readable by anyone with the link' from storage.buckets where public
order by 1, 2;
