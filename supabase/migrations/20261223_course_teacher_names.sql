-- EBD - Course teacher names
-- Run once in Supabase > SQL Editor. Safe to run again.
-- Adds two read-only functions. Changes no tables and no policies.
begin;

-- Teacher accounts for the assignment list. Same permissions as the
-- "Admins can manage course teachers" policy.
create or replace function public.course_teacher_options()
returns table (id uuid, full_name text, email text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not coalesce(
    public.has_admin_permission(auth.uid(), 'manage_courses')
    and public.has_admin_permission(auth.uid(), 'manage_teachers'), false)
  then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  return query
    select r.user_id, p.full_name::text, u.email::text
    from public.user_roles r
    join auth.users u on u.id = r.user_id
    left join public.profiles p on p.id = r.user_id
    where r.role::text = 'teacher' and u.deleted_at is null
    order by p.full_name, u.email;
end;
$$;
revoke all on function public.course_teacher_options() from public, anon;
grant execute on function public.course_teacher_options() to authenticated;

-- Public: only the names of teachers on published courses. No IDs or emails.
create or replace function public.published_course_teachers()
returns table (course_slug text, full_name text)
language sql stable security definer set search_path = ''
as $$
  select c.slug, p.full_name::text
  from public.course_teachers t
  join public.courses c on c.id = t.course_id and c.status = 'published'
  join public.profiles p on p.id = t.teacher_id
  where btrim(coalesce(p.full_name, '')) <> ''
    and exists (select 1 from public.user_roles r
                where r.user_id = t.teacher_id and r.role::text = 'teacher')
  order by c.slug, p.full_name;
$$;
revoke all on function public.published_course_teachers() from public;
grant execute on function public.published_course_teachers() to anon, authenticated;

commit;
