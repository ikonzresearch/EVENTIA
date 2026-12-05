create type public.event_ticket_status as enum ('active', 'checked_in', 'cancelled');

create table public.event_tickets (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  ticket_tier_id uuid not null references public.ticket_tiers (id) on delete cascade,
  ticket_code_hash bytea not null unique check (octet_length(ticket_code_hash) = 32),
  attendee_name text not null check (char_length(attendee_name) between 2 and 120),
  attendee_email text check (attendee_email is null or char_length(attendee_email) <= 254),
  status public.event_ticket_status not null default 'active',
  issued_by uuid not null references public.profiles (id) on delete restrict,
  checked_in_at timestamptz,
  checked_in_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint event_ticket_checkin_fields check (
    (status = 'checked_in' and checked_in_at is not null and checked_in_by is not null)
    or (status <> 'checked_in' and checked_in_at is null and checked_in_by is null)
  )
);

create index event_tickets_event_status_idx on public.event_tickets (event_id, status, created_at desc);
create index event_tickets_tier_status_idx on public.event_tickets (ticket_tier_id, status);

create table public.ticket_checkin_logs (
  id bigint generated always as identity primary key,
  event_id uuid not null references public.events (id) on delete cascade,
  ticket_id uuid not null references public.event_tickets (id) on delete cascade,
  scanned_by uuid not null references public.profiles (id) on delete restrict,
  result text not null check (result in ('accepted', 'already_checked_in', 'cancelled', 'event_unavailable')),
  scanned_at timestamptz not null default now()
);

create index ticket_checkin_logs_event_scanned_idx
  on public.ticket_checkin_logs (event_id, scanned_at desc);

alter table public.event_tickets enable row level security;
alter table public.ticket_checkin_logs enable row level security;

revoke all on public.event_tickets, public.ticket_checkin_logs from public, anon, authenticated;

create or replace function public.issue_complimentary_ticket(
  target_event_id uuid,
  target_ticket_tier_id uuid,
  target_attendee_name text,
  target_attendee_email text default null
)
returns table (
  issued_ticket_id uuid,
  secret_code text,
  issued_tier_name text,
  issued_event_title text,
  issued_starts_at timestamptz,
  issued_venue text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  v_organization_id uuid;
  v_event_status public.event_status;
  v_event_capacity integer;
  v_event_title text;
  v_event_starts_at timestamptz;
  v_event_ends_at timestamptz;
  v_venue text;
  v_tier_name text;
  v_tier_price integer;
  v_tier_capacity integer;
  v_tier_quantity_sold integer;
  v_total_issued bigint;
  v_ticket_id uuid;
  v_code text;
  v_code_hash bytea;
  v_attendee_name text := trim(coalesce(target_attendee_name, ''));
  v_attendee_email text := nullif(lower(trim(coalesce(target_attendee_email, ''))), '');
begin
  if current_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;
  if char_length(v_attendee_name) not between 2 and 120 then
    raise exception using errcode = '22023', message = 'Enter an attendee name between 2 and 120 characters';
  end if;
  if v_attendee_email is not null and (
    char_length(v_attendee_email) > 254
    or v_attendee_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ) then
    raise exception using errcode = '22023', message = 'Enter a valid attendee email address';
  end if;

  select organization_id, status, capacity, title, starts_at, ends_at, venue
  into v_organization_id, v_event_status, v_event_capacity, v_event_title, v_event_starts_at, v_event_ends_at, v_venue
  from public.events
  where id = target_event_id
  for update;

  if not found or v_event_status <> 'published' then
    raise exception using errcode = 'P0002', message = 'This event is not available for complimentary tickets';
  end if;
  if not public.is_organization_member(
    v_organization_id,
    array['owner', 'editor']::public.organization_role[]
  ) then
    raise exception using errcode = '42501', message = 'Organizer access is required to issue tickets';
  end if;
  if coalesce(v_event_ends_at, v_event_starts_at) < now() then
    raise exception using errcode = '22023', message = 'Tickets cannot be issued for an event that has ended';
  end if;

  select name, price_xaf, capacity, quantity_sold
  into v_tier_name, v_tier_price, v_tier_capacity, v_tier_quantity_sold
  from public.ticket_tiers
  where id = target_ticket_tier_id
    and event_id = target_event_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'This ticket tier is not available';
  end if;
  if v_tier_price <> 0 then
    raise exception using errcode = '22023', message = 'Complimentary tickets can only use a free ticket tier';
  end if;
  if v_tier_quantity_sold >= v_tier_capacity then
    raise exception using errcode = 'P0001', message = 'This ticket tier has reached capacity';
  end if;

  select coalesce(sum(quantity_sold), 0)
  into v_total_issued
  from public.ticket_tiers
  where event_id = target_event_id;

  if v_event_capacity is not null and v_total_issued >= v_event_capacity then
    raise exception using errcode = 'P0001', message = 'This event has reached capacity';
  end if;

  update public.ticket_tiers
  set quantity_sold = quantity_sold + 1
  where id = target_ticket_tier_id;

  loop
    v_code := encode(extensions.gen_random_bytes(32), 'hex');
    v_code_hash := extensions.digest(convert_to(v_code, 'UTF8'), 'sha256');
    insert into public.event_tickets (
      event_id, ticket_tier_id, ticket_code_hash, attendee_name, attendee_email, issued_by
    )
    values (
      target_event_id, target_ticket_tier_id, v_code_hash, v_attendee_name, v_attendee_email, current_user_id
    )
    on conflict (ticket_code_hash) do nothing
    returning id into v_ticket_id;
    exit when v_ticket_id is not null;
  end loop;

  return query
  select v_ticket_id, v_code, v_tier_name, v_event_title, v_event_starts_at, v_venue;
end;
$$;

create or replace function public.check_in_event_ticket(target_event_id uuid, ticket_code text)
returns table (
  result text,
  attendee_name text,
  tier_name text,
  event_title text,
  checked_in_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  v_ticket public.event_tickets%rowtype;
  v_organization_id uuid;
  v_event_status public.event_status;
  v_tier_name text;
  v_event_title text;
  v_checked_in_at timestamptz;
  v_code text := lower(trim(coalesce(ticket_code, '')));
begin
  if current_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;
  if v_code !~ '^[0-9a-f]{64}$' then
    return query select 'invalid'::text, null::text, null::text, null::text, null::timestamptz;
    return;
  end if;

  select *
  into v_ticket
  from public.event_tickets
  where ticket_code_hash = extensions.digest(convert_to(v_code, 'UTF8'), 'sha256')
  for update;

  if not found then
    return query select 'invalid'::text, null::text, null::text, null::text, null::timestamptz;
    return;
  end if;
  if v_ticket.event_id <> target_event_id then
    return query select 'invalid'::text, null::text, null::text, null::text, null::timestamptz;
    return;
  end if;

  select events.organization_id, events.status, events.title, ticket_tiers.name
  into v_organization_id, v_event_status, v_event_title, v_tier_name
  from public.events
  join public.ticket_tiers on ticket_tiers.id = v_ticket.ticket_tier_id
  where events.id = v_ticket.event_id;

  if not public.is_organization_member(
    v_organization_id,
    array['owner', 'scanner']::public.organization_role[]
  ) then
    raise exception using errcode = '42501', message = 'Scanner access is required for this event';
  end if;

  if v_event_status <> 'published' then
    insert into public.ticket_checkin_logs (event_id, ticket_id, scanned_by, result)
    values (v_ticket.event_id, v_ticket.id, current_user_id, 'event_unavailable');
    return query select 'event_unavailable', v_ticket.attendee_name, v_tier_name, v_event_title, null::timestamptz;
    return;
  end if;

  if v_ticket.status = 'cancelled' then
    insert into public.ticket_checkin_logs (event_id, ticket_id, scanned_by, result)
    values (v_ticket.event_id, v_ticket.id, current_user_id, 'cancelled');
    return query select 'cancelled', v_ticket.attendee_name, v_tier_name, v_event_title, null::timestamptz;
    return;
  end if;

  if v_ticket.status = 'checked_in' then
    insert into public.ticket_checkin_logs (event_id, ticket_id, scanned_by, result)
    values (v_ticket.event_id, v_ticket.id, current_user_id, 'already_checked_in');
    return query select 'already_checked_in', v_ticket.attendee_name, v_tier_name, v_event_title, v_ticket.checked_in_at;
    return;
  end if;

  v_checked_in_at := now();
  update public.event_tickets
  set status = 'checked_in',
      checked_in_at = v_checked_in_at,
      checked_in_by = current_user_id
  where id = v_ticket.id;

  insert into public.ticket_checkin_logs (event_id, ticket_id, scanned_by, result)
  values (v_ticket.event_id, v_ticket.id, current_user_id, 'accepted');

  return query select 'accepted', v_ticket.attendee_name, v_tier_name, v_event_title, v_checked_in_at;
end;
$$;

create or replace function public.get_event_checkin_history(
  target_event_id uuid,
  requested_limit integer default 50
)
returns table (
  ticket_id uuid,
  attendee_name text,
  tier_name text,
  result text,
  scanned_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_organization_id uuid;
begin
  select organization_id
  into v_organization_id
  from public.events
  where id = target_event_id;

  if not found or not public.is_organization_member(
    v_organization_id,
    array['owner', 'scanner']::public.organization_role[]
  ) then
    raise exception using errcode = '42501', message = 'Scanner access is required for this event';
  end if;

  return query
  select logs.ticket_id, tickets.attendee_name, tiers.name, logs.result, logs.scanned_at
  from public.ticket_checkin_logs as logs
  join public.event_tickets as tickets on tickets.id = logs.ticket_id
  join public.ticket_tiers as tiers on tiers.id = tickets.ticket_tier_id
  where logs.event_id = target_event_id
  order by logs.scanned_at desc
  limit greatest(1, least(coalesce(requested_limit, 50), 100));
end;
$$;

revoke all on function public.issue_complimentary_ticket(uuid, uuid, text, text) from public, anon;
revoke all on function public.check_in_event_ticket(uuid, text) from public, anon;
revoke all on function public.get_event_checkin_history(uuid, integer) from public, anon;
grant execute on function public.issue_complimentary_ticket(uuid, uuid, text, text) to authenticated;
grant execute on function public.check_in_event_ticket(uuid, text) to authenticated;
grant execute on function public.get_event_checkin_history(uuid, integer) to authenticated;
