create table public.user_saved_events (
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

create index user_saved_events_event_idx on public.user_saved_events (event_id);

alter table public.user_saved_events enable row level security;

revoke all on public.user_saved_events from anon, authenticated;
grant select, insert, delete on public.user_saved_events to authenticated;

create policy "Users read their saved events"
on public.user_saved_events for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users save published events"
on public.user_saved_events for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.events
    where id = event_id
      and status = 'published'
  )
);

create policy "Users remove their saved events"
on public.user_saved_events for delete to authenticated
using ((select auth.uid()) = user_id);
