-- EBD - Enrollments, manual payments, lesson progress.
-- Run once in Supabase > SQL Editor, after the two 20261223 files. Deletes no data.
-- All writes go through the functions below; browsers get no insert/update/delete.
begin;

-- Stop rather than guess if the database already has tables with these names.
do $$ begin
  if to_regclass('public.enrollments') is not null or to_regclass('public.payments') is not null
     or to_regclass('public.lesson_progress') is not null then
    raise exception 'enrollments, payments or lesson_progress already exists. Nothing was changed. Run supabase/inspect-schema.sql and adapt this file.';
  end if;
end $$;

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'revoked')),
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, course_id)
);
create index ebd_enrollments_course on public.enrollments (course_id);
create index ebd_enrollments_recent on public.enrollments (updated_at desc);

-- Deliberately no link to enrollments: deleting a payment never removes access.
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete restrict,
  course_id uuid not null references public.courses (id) on delete restrict,
  method text not null check (method in ('bkash', 'nagad')),
  sender_number text not null check (sender_number ~ '^01[3-9][0-9]{8}$'),
  transaction_id text not null check (transaction_id ~ '^[A-Z0-9]{8,20}$'),
  amount numeric(10,2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note text check (char_length(note) <= 300),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
-- A transaction ID can be used once. A rejected one may be corrected and re-sent.
create unique index ebd_payments_trx on public.payments (method, transaction_id) where status <> 'rejected';
create unique index ebd_payments_one_pending on public.payments (student_id, course_id) where status = 'pending';
create index ebd_payments_student on public.payments (student_id, created_at desc);
create index ebd_payments_queue on public.payments (status, created_at desc);
create index ebd_payments_course on public.payments (course_id);

create table public.lesson_progress (
  student_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.course_lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);
create index ebd_progress_lesson on public.lesson_progress (lesson_id);
create index if not exists ebd_user_roles_role on public.user_roles (role);

create function public.ebd_is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role::text = 'owner_admin');
$$;

alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.lesson_progress enable row level security;
revoke all on public.enrollments, public.payments, public.lesson_progress from public, anon, authenticated;
grant select on public.enrollments, public.payments, public.lesson_progress to authenticated;
create policy ebd_enrollments_read on public.enrollments for select to authenticated
  using (student_id = auth.uid() or public.ebd_is_owner());
create policy ebd_payments_read on public.payments for select to authenticated
  using (student_id = auth.uid() or public.ebd_is_owner());
create policy ebd_progress_read on public.lesson_progress for select to authenticated
  using (student_id = auth.uid() or public.ebd_is_owner());

-- Who may read the lessons of a module.
create function public.ebd_can_read_module(p_module uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    public.ebd_is_owner()
    or coalesce(public.has_admin_permission(auth.uid(), 'manage_courses'), false)
    or exists (select 1 from public.course_modules m
      join public.course_teachers t on t.course_id = m.course_id and t.teacher_id = auth.uid()
      join public.user_roles r on r.user_id = t.teacher_id and r.role::text = 'teacher'
      where m.id = p_module)
    or exists (select 1 from public.course_modules m
      join public.enrollments e on e.course_id = m.course_id
      where m.id = p_module and e.student_id = auth.uid() and e.status = 'active'));
$$;

-- Restrictive: can only narrow what the existing lesson policies already allow.
alter table public.course_lessons enable row level security;
create policy ebd_lessons_paid_only on public.course_lessons as restrictive for select to anon, authenticated
  using (is_preview or public.ebd_can_read_module(module_id));

create function public.submit_payment(p_course uuid, p_method text, p_sender text, p_trx text, p_amount numeric)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if not exists (select 1 from public.user_roles r join auth.users u on u.id = r.user_id
       where r.user_id = uid and r.role::text = 'student' and u.email_confirmed_at is not null)
     or exists (select 1 from public.user_roles where user_id = uid and role::text <> 'student') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));
  if not exists (select 1 from public.courses where id = p_course and status::text = 'published' and price > 0) then
    raise exception 'course_unavailable';
  end if;
  if exists (select 1 from public.enrollments where student_id = uid and course_id = p_course and status = 'active') then
    raise exception 'already_enrolled';
  end if;
  if (select count(*) from public.payments where student_id = uid and created_at > now() - interval '1 day') >= 5 then
    raise exception 'too_many';
  end if;
  insert into public.payments (student_id, course_id, method, sender_number, transaction_id, amount)
  values (uid, p_course, p_method, p_sender, upper(btrim(p_trx)), p_amount);
end $$;

create function public.review_payment(p_id uuid, p_approve boolean, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare pay public.payments;
begin
  if not public.ebd_is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_approve is null then raise exception 'invalid'; end if;
  select * into pay from public.payments where id = p_id for update;
  if not found or pay.status <> 'pending' then raise exception 'already_reviewed'; end if;
  update public.payments set status = case when p_approve then 'approved' else 'rejected' end,
    note = nullif(left(btrim(p_note), 300), ''), reviewed_by = auth.uid(), reviewed_at = now()
  where id = p_id;
  if p_approve then
    insert into public.enrollments (student_id, course_id, updated_by)
    values (pay.student_id, pay.course_id, auth.uid())
    on conflict (student_id, course_id) do update set status = 'active', updated_by = auth.uid(), updated_at = now();
  end if;
end $$;

create function public.set_enrollment(p_student uuid, p_course uuid, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ebd_is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_active is null or not exists (select 1 from public.user_roles where user_id = p_student and role::text = 'student') then
    raise exception 'invalid';
  end if;
  insert into public.enrollments (student_id, course_id, status, updated_by)
  values (p_student, p_course, case when p_active then 'active' else 'revoked' end, auth.uid())
  on conflict (student_id, course_id) do update
    set status = excluded.status, updated_by = excluded.updated_by, updated_at = now();
end $$;

-- The caller's own courses with progress (also works if a course is later archived).
create function public.my_courses() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x order by x.title), '[]') from (
    select c.id, c.title, e.status,
      count(l.id) as lessons, count(g.lesson_id) as done
    from public.enrollments e
    join public.courses c on c.id = e.course_id
    left join public.course_modules m on m.course_id = c.id
    left join public.course_lessons l on l.module_id = m.id
    left join public.lesson_progress g on g.lesson_id = l.id and g.student_id = e.student_id
    where e.student_id = auth.uid()
    group by c.id, c.title, e.status) x;
$$;

-- null unless the caller has active access.
create function public.course_content(p_course uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('title', c.title, 'modules', coalesce((
    select jsonb_agg(jsonb_build_object('id', m.id, 'title', m.title, 'lessons', coalesce((
      select jsonb_agg(jsonb_build_object('id', l.id, 'title', l.title, 'description', l.description,
        'type', l.content_type, 'url', l.content_url, 'text', l.content_text,
        'done', exists (select 1 from public.lesson_progress g where g.lesson_id = l.id and g.student_id = auth.uid())
      ) order by l.position) from public.course_lessons l where l.module_id = m.id), '[]')
    ) order by m.position) from public.course_modules m where m.course_id = c.id), '[]'))
  from public.courses c
  join public.enrollments e on e.course_id = c.id and e.student_id = auth.uid() and e.status = 'active'
  where c.id = p_course;
$$;

create function public.set_lesson_progress(p_lesson uuid, p_done boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.course_lessons l
      join public.course_modules m on m.id = l.module_id
      join public.enrollments e on e.course_id = m.course_id
      where l.id = p_lesson and e.student_id = auth.uid() and e.status = 'active') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_done then
    insert into public.lesson_progress (student_id, lesson_id) values (auth.uid(), p_lesson) on conflict do nothing;
  else
    delete from public.lesson_progress where student_id = auth.uid() and lesson_id = p_lesson;
  end if;
end $$;

-- Owner lists: kind is 'payments' or 'enrollments'. 20 per page.
create function public.owner_records(p_kind text, p_status text, p_search text, p_student uuid, p_page int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb; q text := lower(btrim(left(coalesce(p_search, ''), 100)));
begin
  if not public.ebd_is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  with r as (
    select p.id, p.student_id, p.course_id, p.status, p.method, p.sender_number, p.transaction_id,
      p.amount, p.note, p.created_at as at
    from public.payments p where p_kind = 'payments'
    union all
    select e.id, e.student_id, e.course_id, e.status, null, null, null, null, null, e.updated_at
    from public.enrollments e where p_kind = 'enrollments'
  ), f as (
    select r.*, c.title as course, c.price, pr.full_name as name, u.email
    from r join public.courses c on c.id = r.course_id
    join auth.users u on u.id = r.student_id
    left join public.profiles pr on pr.id = r.student_id
    where (coalesce(p_status, '') = '' or r.status = p_status)
      and (p_student is null or r.student_id = p_student)
      and (q = '' or strpos(lower(concat_ws(' ', pr.full_name, u.email, c.title, r.transaction_id, r.sender_number)), q) > 0)
  )
  select jsonb_build_object('total', (select count(*) from f), 'rows', coalesce((
    select jsonb_agg(to_jsonb(x) order by x.at desc, x.id) from (
      select * from f order by at desc, id limit 20
      offset (least(greatest(coalesce(p_page, 1), 1), 100000) - 1) * 20) x), '[]')) into result;
  return result;
end $$;

do $$ declare f text; begin
  foreach f in array array['ebd_is_owner()', 'submit_payment(uuid,text,text,text,numeric)',
    'review_payment(uuid,boolean,text)', 'set_enrollment(uuid,uuid,boolean)', 'my_courses()',
    'course_content(uuid)', 'set_lesson_progress(uuid,boolean)', 'owner_records(text,text,text,uuid,int)',
    'ebd_can_read_module(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
-- Visitors hit the lesson policy too; for them it is simply false.
grant execute on function public.ebd_can_read_module(uuid) to anon;

commit;
