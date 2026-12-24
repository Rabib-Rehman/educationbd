-- EBD - Payment hardening and audit history.
-- Run once, after 20261224_enrollment_payments.sql. Deletes no data.
begin;

do $$ begin
  if to_regclass('public.payments') is null then
    raise exception 'Run 20261224_enrollment_payments.sql first.';
  end if;
  if to_regclass('public.access_audit') is not null then
    raise exception 'This migration has already been applied. Nothing was changed.';
  end if;
end $$;
lock table public.payments, public.enrollments in share row exclusive mode;

-- 1. Price at the moment of submission. Older rows stay empty rather than guessed.
alter table public.payments add column course_price numeric(10,2);

-- 2. A transaction ID can be claimed only once: any method, any status, even if
--    the payment is later deleted. A separate table, so that duplicates already
--    stored (rejected, then re-sent) do not have to be removed.
create table public.used_transaction_ids (
  transaction_id text primary key,
  claimed_at timestamptz not null default now()
);
alter table public.used_transaction_ids enable row level security;
revoke all on public.used_transaction_ids from public, anon, authenticated;
insert into public.used_transaction_ids
  select upper(transaction_id), min(created_at) from public.payments group by 1;

create function public.ebd_before_payment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.course_price := (select price from public.courses where id = new.course_id);
  elsif new.transaction_id = old.transaction_id then
    return new;
  end if;
  insert into public.used_transaction_ids (transaction_id) values (upper(new.transaction_id));
  return new;
end $$;
create trigger ebd_before_payment before insert or update of transaction_id on public.payments
  for each row execute function public.ebd_before_payment();

-- 3. Who may review payments. Today: the Owner Admin only. To allow permitted
--    Co-admins later, change this one function (check co_admin role AND permission).
create function public.ebd_can_review_payments() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.ebd_is_owner();
$$;
revoke all on function public.ebd_can_review_payments() from public, anon;
grant execute on function public.ebd_can_review_payments() to authenticated;

drop policy ebd_payments_read on public.payments;
create policy ebd_payments_read on public.payments for select to authenticated
  using (student_id = auth.uid() or public.ebd_can_review_payments());

-- 4. Append-only history. No foreign keys, so it outlives the rows it describes.
create table public.access_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid,
  action text not null,
  student_id uuid not null,
  course_id uuid not null,
  payment_id uuid,
  amount numeric(10,2),
  course_price numeric(10,2),
  note text
);
create index ebd_audit_student on public.access_audit (student_id, at desc);
alter table public.access_audit enable row level security;
revoke all on public.access_audit from public, anon, authenticated;
grant select on public.access_audit to authenticated;
create policy ebd_audit_owner_read on public.access_audit for select to authenticated
  using (public.ebd_is_owner());

-- Decisions made before this history existed.
insert into public.access_audit (at, actor_id, action, student_id, course_id, payment_id, amount, note)
  select coalesce(reviewed_at, created_at), reviewed_by, 'payment_' || status, student_id, course_id, id, amount,
    'Recorded by migration'
  from public.payments where status <> 'pending';
insert into public.access_audit (at, actor_id, action, student_id, course_id, note)
  select updated_at, updated_by, case status when 'active' then 'access_granted' else 'access_revoked' end,
    student_id, course_id, 'State when history began'
  from public.enrollments;

create function public.ebd_audit_payment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p public.payments := coalesce(new, old);
begin
  if tg_op = 'UPDATE' and new.status = old.status then return null; end if;
  insert into public.access_audit (actor_id, action, student_id, course_id, payment_id, amount, course_price, note)
  values (auth.uid(), case when tg_op = 'DELETE' then 'payment_deleted' else 'payment_' || p.status end,
    p.student_id, p.course_id, p.id, p.amount, p.course_price, p.note);
  return null;
end $$;
create trigger ebd_audit_payment after update or delete on public.payments
  for each row execute function public.ebd_audit_payment();

create function public.ebd_audit_enrollment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare e public.enrollments := coalesce(new, old);
begin
  if tg_op = 'UPDATE' and new.status = old.status then return null; end if;
  insert into public.access_audit (actor_id, action, student_id, course_id, payment_id)
  values (auth.uid(),
    case when tg_op = 'DELETE' then 'access_deleted' when e.status = 'active' then 'access_granted' else 'access_revoked' end,
    e.student_id, e.course_id, nullif(current_setting('ebd.payment_id', true), '')::uuid);
  return null;
end $$;
create trigger ebd_audit_enrollment after insert or update or delete on public.enrollments
  for each row execute function public.ebd_audit_enrollment();

create function public.ebd_audit_locked() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'The audit history cannot be changed.'; end $$;
create trigger ebd_audit_locked before update or delete or truncate on public.access_audit
  for each statement execute function public.ebd_audit_locked();

revoke all on function public.ebd_before_payment(), public.ebd_audit_payment(),
  public.ebd_audit_enrollment(), public.ebd_audit_locked() from public, anon, authenticated;

-- 5. Same signatures, so existing grants are kept. Payment decision and access
--    are one transaction: if either part fails, both are rolled back.
create or replace function public.review_payment(p_id uuid, p_approve boolean, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare pay public.payments;
begin
  if not coalesce(public.ebd_can_review_payments(), false) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_approve is null then raise exception 'invalid'; end if;
  select * into pay from public.payments where id = p_id for update;
  if not found or pay.status <> 'pending' then raise exception 'already_reviewed'; end if;
  if p_approve then
    if not exists (select 1 from public.user_roles where user_id = pay.student_id and role::text = 'student') then
      raise exception 'not_student';
    end if;
    -- Catches duplicates stored before transaction IDs became unique.
    if exists (select 1 from public.payments where id <> pay.id and status = 'approved'
               and upper(transaction_id) = upper(pay.transaction_id)) then
      raise exception 'duplicate_transaction';
    end if;
  end if;
  update public.payments set status = case when p_approve then 'approved' else 'rejected' end,
    note = nullif(left(btrim(p_note), 300), ''), reviewed_by = auth.uid(), reviewed_at = now()
  where id = p_id;
  if p_approve then
    perform set_config('ebd.payment_id', pay.id::text, true);
    insert into public.enrollments (student_id, course_id, updated_by)
    values (pay.student_id, pay.course_id, auth.uid())
    on conflict (student_id, course_id) do update set status = 'active', updated_by = auth.uid(), updated_at = now();
    perform set_config('ebd.payment_id', '', true);
  end if;
end $$;

-- Revoking no longer creates a row for a course the student never had.
create or replace function public.set_enrollment(p_student uuid, p_course uuid, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ebd_is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_active is null or not exists (select 1 from public.user_roles where user_id = p_student and role::text = 'student') then
    raise exception 'invalid';
  end if;
  if p_active then
    insert into public.enrollments (student_id, course_id, updated_by) values (p_student, p_course, auth.uid())
    on conflict (student_id, course_id) do update set status = 'active', updated_by = auth.uid(), updated_at = now();
  else
    update public.enrollments set status = 'revoked', updated_by = auth.uid(), updated_at = now()
    where student_id = p_student and course_id = p_course;
  end if;
end $$;

create or replace function public.owner_records(p_kind text, p_status text, p_search text, p_student uuid, p_page int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb; q text := lower(btrim(left(coalesce(p_search, ''), 100)));
begin
  if not coalesce(case when p_kind = 'payments' then public.ebd_can_review_payments() else public.ebd_is_owner() end, false) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  with r as (
    select p.id, p.student_id, p.course_id, p.status, p.method, p.sender_number, p.transaction_id,
      p.amount, p.course_price, p.note, p.created_at as at
    from public.payments p where p_kind = 'payments'
    union all
    select e.id, e.student_id, e.course_id, e.status, null, null, null, null, null, null, e.updated_at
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

commit;
