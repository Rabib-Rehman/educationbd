-- READ ONLY. Changes nothing. Shows the database structure (no user data, no keys).
select jsonb_pretty(jsonb_build_object(
  'columns', (select jsonb_agg(format('%s.%s %s %s default=%s', table_name, column_name, udt_name,
      case when is_nullable = 'YES' then 'null' else 'not null' end, column_default)
      order by table_name, ordinal_position)
    from information_schema.columns where table_schema = 'public'),
  'rls_enabled', (select jsonb_object_agg(relname, relrowsecurity) from pg_class
    where relnamespace = 'public'::regnamespace and relkind = 'r'),
  'constraints', (select jsonb_agg(format('%s: %s', conrelid::regclass, pg_get_constraintdef(oid)))
    from pg_constraint where connamespace = 'public'::regnamespace and conrelid <> 0),
  'indexes', (select jsonb_agg(indexdef) from pg_indexes where schemaname = 'public'),
  'policies', (select jsonb_agg(to_jsonb(p)) from pg_policies p where schemaname = 'public'),
  'table_grants', (select jsonb_agg(distinct format('%s %s %s', grantee, privilege_type, table_name))
    from information_schema.role_table_grants
    where table_schema = 'public' and grantee in ('anon', 'authenticated')),
  'column_grants', (select jsonb_agg(distinct format('%s %s %s.%s', grantee, privilege_type, table_name, column_name))
    from information_schema.column_privileges
    where table_schema = 'public' and grantee in ('anon', 'authenticated') and privilege_type = 'UPDATE'),
  'enums', (select jsonb_agg(format('%s: %s', t.typname, e.enumlabel) order by t.typname, e.enumsortorder)
    from pg_type t join pg_enum e on e.enumtypid = t.oid),
  'functions', (select jsonb_agg(pg_get_functiondef(p.oid)) from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private') and p.prokind = 'f'),
  'function_grants', (select jsonb_agg(format('%s.%s %s', n.nspname, p.proname, p.proacl))
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private') and p.prokind = 'f'),
  'triggers', (select jsonb_agg(pg_get_triggerdef(t.oid)) from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    where not t.tgisinternal and c.relnamespace in ('public'::regnamespace, 'auth'::regnamespace))
)) as ebd_schema;
