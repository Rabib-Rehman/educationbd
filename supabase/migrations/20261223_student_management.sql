-- EBD - Student Management
-- Run once in Supabase > SQL Editor. Safe to run again. Deletes no data.
begin;

-- 1. Who may see student information: the Owner Admin, or a Co-admin who has
--    been given view_student_profiles. It only answers about the caller.
--    It requires the co_admin role too, so a leftover permission row on a
--    demoted account gives nothing.
create or replace function public.can_view_students()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid()
      and (
        r.role::text = 'owner_admin'
        or (r.role::text = 'co_admin' and exists (
          select 1 from public.admin_permissions p
          where p.user_id = r.user_id and p.permission::text = 'view_student_profiles'))
      )
  );
$$;
revoke all on function public.can_view_students() from public, anon;
grant execute on function public.can_view_students() to authenticated;

-- 2. Student IDs (EBD-000001). A separate table that browsers cannot touch,
--    so nobody can change their own ID.
create table if not exists public.student_numbers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  number bigint generated always as identity unique
);
alter table public.student_numbers enable row level security;
revoke all on public.student_numbers from anon, authenticated;

create or replace function public.assign_student_number()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.student_numbers (user_id) values (new.user_id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;
revoke all on function public.assign_student_number() from public, anon, authenticated;

drop trigger if exists assign_student_number on public.user_roles;
create trigger assign_student_number
  after insert or update of role on public.user_roles
  for each row when (new.role::text = 'student')
  execute function public.assign_student_number();

-- Existing students, oldest first.
insert into public.student_numbers (user_id)
select p.id from public.profiles p
where exists (select 1 from public.user_roles r where r.user_id = p.id and r.role::text = 'student')
  and not exists (select 1 from public.student_numbers n where n.user_id = p.id)
order by p.created_at, p.id;

-- 3. Safety net on profiles. "Restrictive" policies can only take access away:
--    they apply on top of your existing policies, whatever those allow.
drop policy if exists ebd_profiles_read_limit on public.profiles;
create policy ebd_profiles_read_limit on public.profiles
  as restrictive for select to authenticated
  using (id = auth.uid() or public.can_view_students());

drop policy if exists ebd_profiles_insert_limit on public.profiles;
create policy ebd_profiles_insert_limit on public.profiles
  as restrictive for insert to authenticated
  with check (id = auth.uid());

drop policy if exists ebd_profiles_update_limit on public.profiles;
create policy ebd_profiles_update_limit on public.profiles
  as restrictive for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists ebd_profiles_delete_limit on public.profiles;
create policy ebd_profiles_delete_limit on public.profiles
  as restrictive for delete to authenticated using (false);

drop policy if exists ebd_profiles_no_visitors on public.profiles;
create policy ebd_profiles_no_visitors on public.profiles
  as restrictive for all to anon using (false) with check (false);

-- 4. Directory. Email and account status live in auth.users, which browsers
--    cannot read, so these functions check permission first and then return
--    only the listed fields. A "student" is an account whose only role is student.
create or replace function public.list_students(
  p_search text default '', p_school text default '', p_college text default '',
  p_hometown text default '', p_limit int default 20, p_offset int default 0
)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  q text := lower(btrim(left(coalesce(p_search, ''), 100)));
  f_school text := lower(btrim(left(coalesce(p_school, ''), 100)));
  f_college text := lower(btrim(left(coalesce(p_college, ''), 100)));
  f_hometown text := lower(btrim(left(coalesce(p_hometown, ''), 100)));
  digits text := '';
  result jsonb;
begin
  if not public.can_view_students() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  -- Phone search: ignore spaces and dashes; +880 17... also finds 017...
  if q ~ '^[0-9+() -]+$' then
    digits := regexp_replace(q, '[^0-9]', '', 'g');
    if digits like '880%' then digits := substr(digits, 3); end if;
    if length(digits) < 3 then digits := ''; end if;
  end if;

  with matches as (
    select p.id, p.full_name, p.school, p.college, p.hometown, p.contact_number,
      p.created_at, u.email,
      'EBD-' || lpad(n.number::text, greatest(6, length(n.number::text)), '0') as student_id,
      case
        when u.deleted_at is not null then 'deleted'
        when u.banned_until > now() then 'suspended'
        when u.email_confirmed_at is null then 'unverified'
        else 'active'
      end as status
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.student_numbers n on n.user_id = p.id
    where exists (select 1 from public.user_roles r where r.user_id = p.id and r.role::text = 'student')
      and not exists (select 1 from public.user_roles r where r.user_id = p.id and r.role::text <> 'student')
  ),
  filtered as (
    select * from matches m
    where (q = ''
        or strpos(lower(coalesce(m.full_name, '')), q) > 0
        or strpos(lower(coalesce(m.email, '')), q) > 0
        or strpos(lower(coalesce(m.student_id, '')), q) > 0
        or (digits <> '' and strpos(regexp_replace(coalesce(m.contact_number, ''), '[^0-9]', '', 'g'), digits) > 0))
      and (f_school = '' or strpos(lower(coalesce(m.school, '')), f_school) > 0)
      and (f_college = '' or strpos(lower(coalesce(m.college, '')), f_college) > 0)
      and (f_hometown = '' or strpos(lower(coalesce(m.hometown, '')), f_hometown) > 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from filtered),
    'students', coalesce((
      select jsonb_agg(to_jsonb(page) order by page.created_at desc, page.id)
      from (
        select * from filtered order by created_at desc, id
        limit least(greatest(coalesce(p_limit, 20), 1), 50)
        offset greatest(coalesce(p_offset, 0), 0)
      ) page), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;
revoke all on function public.list_students(text, text, text, text, int, int) from public, anon;
grant execute on function public.list_students(text, text, text, text, int, int) to authenticated;

create or replace function public.get_student(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.can_view_students() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'id', p.id, 'full_name', p.full_name, 'school', p.school, 'college', p.college,
    'hometown', p.hometown, 'contact_number', p.contact_number,
    'created_at', p.created_at, 'updated_at', p.updated_at, 'email', u.email,
    'email_confirmed_at', u.email_confirmed_at, 'last_sign_in_at', u.last_sign_in_at,
    'student_id', 'EBD-' || lpad(n.number::text, greatest(6, length(n.number::text)), '0'),
    'status', case
      when u.deleted_at is not null then 'deleted'
      when u.banned_until > now() then 'suspended'
      when u.email_confirmed_at is null then 'unverified'
      else 'active'
    end
  ) into result
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.student_numbers n on n.user_id = p.id
  where p.id = p_id
    and exists (select 1 from public.user_roles r where r.user_id = p.id and r.role::text = 'student')
    and not exists (select 1 from public.user_roles r where r.user_id = p.id and r.role::text <> 'student');

  return result; -- null when there is no such student
end;
$$;
revoke all on function public.get_student(uuid) from public, anon;
grant execute on function public.get_student(uuid) to authenticated;

commit;
