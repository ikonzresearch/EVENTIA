alter table public.events
  add column if not exists moderation_note text
    check (moderation_note is null or char_length(moderation_note) <= 1000),
  add column if not exists moderated_at timestamptz,
  add column if not exists moderated_by uuid references public.profiles (id) on delete set null;

create or replace function public.save_organizer_event(
  event_data jsonb,
  ticket_data jsonb,
  target_event_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  target_organization_id uuid;
  target_slug text;
  target_title text;
  target_summary text;
  target_description text;
  target_category text;
  target_city text;
  target_region text;
  target_venue text;
  target_starts_at timestamptz;
  target_ends_at timestamptz;
  target_capacity integer;
  target_status public.event_status;
  target_cover_path text;
  minimum_price integer;
  total_ticket_capacity bigint := 0;
  ticket_record jsonb;
  ticket_name text;
  ticket_description text;
  ticket_price integer;
  ticket_capacity integer;
  saved_event_id uuid;
  saved_event_organization_id uuid;
  saved_event_status public.event_status;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;
  if jsonb_typeof(event_data) <> 'object' then
    raise exception 'Event details are invalid';
  end if;
  if jsonb_typeof(ticket_data) <> 'array' then
    raise exception 'Ticket tiers must be provided as a list';
  end if;
  if jsonb_array_length(ticket_data) not between 1 and 3 then
    raise exception 'Add between one and three ticket tiers';
  end if;

  target_organization_id := nullif(event_data->>'organization_id', '')::uuid;
  if target_organization_id is null
     or not (select public.is_organization_member(target_organization_id, array['owner', 'editor']::public.organization_role[])) then
    raise exception 'Organizer membership is required';
  end if;

  target_slug := event_data->>'slug';
  target_title := trim(coalesce(event_data->>'title', ''));
  target_summary := trim(coalesce(event_data->>'summary', ''));
  target_description := trim(coalesce(event_data->>'description', ''));
  target_category := event_data->>'category';
  target_city := trim(coalesce(event_data->>'city', ''));
  target_region := trim(coalesce(event_data->>'region', ''));
  target_venue := trim(coalesce(event_data->>'venue', ''));
  target_starts_at := (event_data->>'starts_at')::timestamptz;
  target_ends_at := nullif(event_data->>'ends_at', '')::timestamptz;
  target_capacity := nullif(event_data->>'capacity', '')::integer;
  target_status := (event_data->>'status')::public.event_status;
  target_cover_path := nullif(event_data->>'cover_image_path', '');

  if char_length(target_city) not between 2 and 100
     or char_length(target_region) not between 2 and 80 then
    raise exception 'Enter a valid city, town, village and region';
  end if;
  if target_status not in ('draft', 'pending_review') then
    raise exception 'Events can only be saved as drafts or submitted for review';
  end if;
  if target_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    raise exception 'Event slug is invalid';
  end if;
  if target_cover_path is not null and (
    target_cover_path !~* ('^' || target_organization_id::text || '/[0-9a-f-]{36}/[a-z0-9_-]+\.(jpg|png|webp)$')
    or not exists (
      select 1 from storage.objects
      where bucket_id = 'event-covers'
        and name = target_cover_path
        and (
          owner_id = current_user_id::text
          or (
            target_event_id is not null
            and exists (
              select 1 from public.events
              where id = target_event_id
                and organization_id = target_organization_id
                and cover_image_path = target_cover_path
            )
          )
        )
    )
  ) then
    raise exception 'Event cover must be an image uploaded by you to this organization';
  end if;

  for ticket_record in select value from jsonb_array_elements(ticket_data)
  loop
    ticket_name := trim(coalesce(ticket_record->>'name', ''));
    ticket_description := trim(coalesce(ticket_record->>'description', ''));
    ticket_price := (ticket_record->>'price_xaf')::integer;
    ticket_capacity := (ticket_record->>'capacity')::integer;

    if char_length(ticket_name) not between 2 and 80
       or char_length(ticket_description) > 300
       or ticket_price not between 0 and 1000000000
       or ticket_capacity not between 1 and 10000000 then
      raise exception 'A ticket tier has invalid details';
    end if;
    total_ticket_capacity := total_ticket_capacity + ticket_capacity;
  end loop;

  select min((value->>'price_xaf')::integer)
  into minimum_price
  from jsonb_array_elements(ticket_data);

  if target_capacity is not null and total_ticket_capacity > target_capacity then
    raise exception 'Ticket tier capacity cannot exceed the event capacity';
  end if;

  if target_event_id is null then
    insert into public.events (
      organization_id, created_by, slug, title, summary, description, category, city, region,
      venue, starts_at, ends_at, price_xaf, capacity, cover_image_path, status
    )
    values (
      target_organization_id, current_user_id, target_slug, target_title, target_summary,
      target_description, target_category, target_city, target_region, target_venue, target_starts_at,
      target_ends_at, minimum_price, target_capacity, target_cover_path, target_status
    )
    returning id into saved_event_id;
  else
    select organization_id, status
    into saved_event_organization_id, saved_event_status
    from public.events
    where id = target_event_id
    for update;

    if not found
       or saved_event_organization_id <> target_organization_id
       or saved_event_status not in ('draft', 'pending_review', 'rejected') then
      raise exception 'This event cannot be edited';
    end if;
    if exists (
      select 1 from public.ticket_tiers
      where event_id = target_event_id and quantity_sold > 0
    ) then
      raise exception 'Ticket tiers cannot be changed after ticket sales begin';
    end if;

    update public.events
    set slug = target_slug,
        title = target_title,
        summary = target_summary,
        description = target_description,
        category = target_category,
        city = target_city,
        region = target_region,
        venue = target_venue,
        starts_at = target_starts_at,
        ends_at = target_ends_at,
        price_xaf = minimum_price,
        capacity = target_capacity,
        cover_image_path = target_cover_path,
        status = target_status,
        moderation_note = case when saved_event_status = 'rejected' then null else moderation_note end,
        moderated_at = case when saved_event_status = 'rejected' then null else moderated_at end,
        moderated_by = case when saved_event_status = 'rejected' then null else moderated_by end
    where id = target_event_id
    returning id into saved_event_id;

    delete from public.ticket_tiers where event_id = saved_event_id;
  end if;

  for ticket_record in select value from jsonb_array_elements(ticket_data)
  loop
    insert into public.ticket_tiers (event_id, name, description, price_xaf, capacity)
    values (
      saved_event_id,
      trim(ticket_record->>'name'),
      trim(coalesce(ticket_record->>'description', '')),
      (ticket_record->>'price_xaf')::integer,
      (ticket_record->>'capacity')::integer
    );
  end loop;

  return saved_event_id;
end;
$$;

revoke all on function public.save_organizer_event(jsonb, jsonb, uuid) from public, anon;
grant execute on function public.save_organizer_event(jsonb, jsonb, uuid) to authenticated;

create policy "Administrators read event ticket tiers"
on public.ticket_tiers for select to authenticated
using ((select public.is_platform_admin()));

create policy "Administrators read event covers"
on storage.objects for select to authenticated
using (
  bucket_id = 'event-covers'
  and (select public.is_platform_admin())
);

create or replace function public.moderate_event(
  target_event_id uuid,
  decision text,
  note text default null
)
returns public.event_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_status public.event_status;
  normalized_note text := nullif(trim(coalesce(note, '')), '');
begin
  if auth.uid() is null or not public.is_platform_admin() then
    raise exception using errcode = '42501', message = 'Administrator access is required';
  end if;

  if decision is null or decision not in ('published', 'rejected') then
    raise exception using errcode = '22023', message = 'Invalid moderation decision';
  end if;

  if decision = 'rejected' and normalized_note is null then
    raise exception using errcode = '22023', message = 'A rejection reason is required';
  end if;

  if normalized_note is not null and char_length(normalized_note) > 1000 then
    raise exception using errcode = '22023', message = 'Moderation notes cannot exceed 1000 characters';
  end if;

  update public.events
  set status = decision::public.event_status,
      moderation_note = normalized_note,
      moderated_at = now(),
      moderated_by = auth.uid()
  where id = target_event_id
    and status = 'pending_review'
  returning status into target_status;

  if target_status is null then
    raise exception using errcode = 'P0002', message = 'This event is no longer awaiting review';
  end if;

  return target_status;
end;
$$;

revoke all on function public.moderate_event(uuid, text, text) from public, anon;
grant execute on function public.moderate_event(uuid, text, text) to authenticated;
