alter table public.events
  add column if not exists cover_image_path text
    check (
      cover_image_path is null
      or cover_image_path ~* '^[0-9a-f-]{36}/[0-9a-f-]{36}/[a-z0-9_-]+\.(jpg|png|webp)$'
    );

create table public.ticket_tiers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '' check (char_length(description) <= 300),
  price_xaf integer not null check (price_xaf between 0 and 1000000000),
  capacity integer not null check (capacity between 1 and 10000000),
  quantity_sold integer not null default 0 check (quantity_sold >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index ticket_tiers_event_name_idx
  on public.ticket_tiers (event_id, lower(name));
create index ticket_tiers_event_idx on public.ticket_tiers (event_id, created_at);

create trigger ticket_tiers_set_updated_at
before update on public.ticket_tiers
for each row execute function public.set_updated_at();

alter table public.ticket_tiers enable row level security;

revoke all on public.ticket_tiers from anon, authenticated;
grant select on public.ticket_tiers to authenticated;

create policy "Organizers read their event ticket tiers"
on public.ticket_tiers for select to authenticated
using (exists (
  select 1
  from public.events
  where events.id = ticket_tiers.event_id
    and (select public.is_organization_member(events.organization_id, array['owner', 'editor']::public.organization_role[]))
));

revoke insert, update, delete on public.events from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-covers',
  'event-covers',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Users read published event covers and their organization covers"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'event-covers'
  and (
    exists (
      select 1 from public.events
      where events.cover_image_path = objects.name
        and events.status = 'published'
    )
    or (
      exists (
        select 1 from public.organizations
        where organizations.id::text = (storage.foldername(name))[1]
          and (select public.is_organization_member(organizations.id))
      )
    )
  )
);

create policy "Organizers upload covers to their organizations"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'event-covers'
  and array_length(storage.foldername(name), 1) = 2
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(name))[1]
      and (select public.is_organization_member(organizations.id))
  )
);

create policy "Organizers update their uploaded event covers"
on storage.objects for update to authenticated
using (
  bucket_id = 'event-covers'
  and owner_id = (select auth.uid())::text
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(name))[1]
      and (select public.is_organization_member(organizations.id))
  )
)
with check (
  bucket_id = 'event-covers'
  and owner_id = (select auth.uid())::text
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(name))[1]
      and (select public.is_organization_member(organizations.id))
  )
);

create policy "Organizers delete their uploaded event covers"
on storage.objects for delete to authenticated
using (
  bucket_id = 'event-covers'
  and owner_id = (select auth.uid())::text
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(name))[1]
      and (select public.is_organization_member(organizations.id))
  )
);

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
  target_city := event_data->>'city';
  target_venue := trim(coalesce(event_data->>'venue', ''));
  target_starts_at := (event_data->>'starts_at')::timestamptz;
  target_ends_at := nullif(event_data->>'ends_at', '')::timestamptz;
  target_capacity := nullif(event_data->>'capacity', '')::integer;
  target_status := (event_data->>'status')::public.event_status;
  target_cover_path := nullif(event_data->>'cover_image_path', '');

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
      organization_id, created_by, slug, title, summary, description, category, city,
      venue, starts_at, ends_at, price_xaf, capacity, cover_image_path, status
    )
    values (
      target_organization_id, current_user_id, target_slug, target_title, target_summary,
      target_description, target_category, target_city, target_venue, target_starts_at,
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
       or saved_event_status not in ('draft', 'pending_review') then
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
        venue = target_venue,
        starts_at = target_starts_at,
        ends_at = target_ends_at,
        price_xaf = minimum_price,
        capacity = target_capacity,
        cover_image_path = target_cover_path,
        status = target_status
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
