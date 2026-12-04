create extension if not exists pgcrypto with schema extensions;

create type public.account_role as enum ('customer', 'admin');
create type public.organization_role as enum ('owner', 'editor', 'scanner');
create type public.event_status as enum ('draft', 'pending_review', 'published', 'rejected', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  role public.account_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.organization_role not null,
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 160),
  summary text not null default '' check (char_length(summary) <= 300),
  description text not null default '' check (char_length(description) <= 10000),
  category text not null check (category in ('Music', 'Concerts', 'Nightlife', 'Festivals', 'Business', 'Technology', 'Education', 'Sports', 'Food & culture', 'Comedy', 'Fashion', 'Family')),
  city text not null check (city in ('Yaoundé', 'Douala', 'Buea', 'Bamenda', 'Limbe', 'Garoua', 'Bafoussam')),
  venue text not null check (char_length(venue) between 2 and 200),
  starts_at timestamptz not null,
  ends_at timestamptz,
  price_xaf integer not null default 0 check (price_xaf >= 0),
  capacity integer check (capacity is null or capacity > 0),
  cover_image_url text,
  status public.event_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_end_after_start check (ends_at is null or ends_at >= starts_at)
);

create index events_public_discovery_idx
  on public.events (starts_at, city, category)
  where status = 'published';
create index events_organization_idx on public.events (organization_id, created_at desc);
create index organization_members_user_idx on public.organization_members (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger organizations_set_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create or replace function public.is_organization_member(
  target_organization_id uuid,
  allowed_roles public.organization_role[] default array['owner', 'editor']::public.organization_role[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_organization_id
      and user_id = (select auth.uid())
      and role = any (allowed_roles)
  );
$$;

create or replace function public.create_organization(
  organization_name text,
  organization_slug text,
  organization_description text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_organization_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  if char_length(trim(organization_name)) not between 2 and 120 then
    raise exception 'Organization name must contain 2 to 120 characters';
  end if;
  if organization_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    raise exception 'Organization slug is invalid';
  end if;

  insert into public.organizations (name, slug, description)
  values (trim(organization_name), organization_slug, coalesce(organization_description, ''))
  returning id into new_organization_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_organization_id, (select auth.uid()), 'owner');

  return new_organization_id;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_platform_admin() from public, anon;
revoke all on function public.is_organization_member(uuid, public.organization_role[]) from public, anon;
revoke all on function public.create_organization(text, text, text) from public, anon;
grant execute on function public.is_platform_admin() to authenticated;
grant execute on function public.is_organization_member(uuid, public.organization_role[]) to authenticated;
grant execute on function public.create_organization(text, text, text) to authenticated;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.events enable row level security;

revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select on public.organizations, public.events to anon, authenticated;
grant insert, update, delete on public.organizations, public.organization_members, public.events to authenticated;

create policy "Users read their own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select public.is_platform_admin()));

create policy "Users update their own display name"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Members or administrators read organizations"
on public.organizations for select to authenticated
using (
  (select public.is_platform_admin())
  or exists (
    select 1 from public.organization_members
    where organization_id = id and user_id = (select auth.uid())
  )
);

create policy "Public can read organizations with published events"
on public.organizations for select to anon, authenticated
using (
  exists (
    select 1 from public.events
    where organization_id = id and status = 'published'
  )
);

create policy "Owners update organizations"
on public.organizations for update to authenticated
using (exists (
  select 1 from public.organization_members
  where organization_id = id and user_id = (select auth.uid()) and role = 'owner'
))
with check (exists (
  select 1 from public.organization_members
  where organization_id = id and user_id = (select auth.uid()) and role = 'owner'
));

create policy "Members read organization membership"
on public.organization_members for select to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_organization_member(organization_id, array['owner']::public.organization_role[]))
  or (select public.is_platform_admin())
);

create policy "Owners add organization members"
on public.organization_members for insert to authenticated
with check (
  role <> 'owner'
  and (select public.is_organization_member(organization_id, array['owner']::public.organization_role[]))
);

create policy "Owners update organization members"
on public.organization_members for update to authenticated
using ((select public.is_organization_member(organization_id, array['owner']::public.organization_role[])))
with check (
  role <> 'owner'
  and (select public.is_organization_member(organization_id, array['owner']::public.organization_role[]))
);

create policy "Owners remove organization members"
on public.organization_members for delete to authenticated
using (
  role <> 'owner'
  and (select public.is_organization_member(organization_id, array['owner']::public.organization_role[]))
);

create policy "Published events are public"
on public.events for select to anon, authenticated
using (status = 'published');

create policy "Organization members and administrators read private events"
on public.events for select to authenticated
using (
  (select public.is_platform_admin())
  or (select public.is_organization_member(
    organization_id,
    array['owner', 'editor', 'scanner']::public.organization_role[]
  ))
);

create policy "Organization owners and editors create events"
on public.events for insert to authenticated
with check (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review')
  and (select public.is_organization_member(organization_id))
);

create policy "Organization owners and editors update events"
on public.events for update to authenticated
using ((select public.is_organization_member(organization_id)))
with check (
  (select public.is_organization_member(organization_id))
  and status in ('draft', 'pending_review')
);

create policy "Organization owners and editors delete events"
on public.events for delete to authenticated
using ((select public.is_organization_member(organization_id)));

create policy "Administrators moderate events"
on public.events for all to authenticated
using ((select public.is_platform_admin()))
with check ((select public.is_platform_admin()));
