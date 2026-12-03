-- RUMBO users, profiles and favorites.
-- Destination names, images and descriptions remain in the existing static catalog.

create table public.destination_registry (
  id text primary key
);

comment on table public.destination_registry is
  'Canonical IDs used by the static RUMBO destination catalog; descriptive catalog data remains in the website source.';

insert into public.destination_registry (id)
values
  ('francia'),
  ('kioto'),
  ('dolomitas'),
  ('marrakech'),
  ('amalfi')
on conflict (id) do nothing;

alter table public.destination_registry enable row level security;
revoke all on table public.destination_registry from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '',
  apellidos text not null default '',
  email text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (nombre, apellidos) on table public.profiles to authenticated;

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create table public.favorites (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  destination_id text not null
    references public.destination_registry (id) on update cascade on delete restrict,
  created_at timestamptz not null default pg_catalog.now(),
  constraint favorites_user_destination_unique unique (user_id, destination_id)
);

revoke all on sequence public.favorites_id_seq from public, anon, authenticated;
grant usage on sequence public.favorites_id_seq to authenticated;

create index if not exists favorites_user_created_at_idx
  on public.favorites (user_id, created_at desc);

alter table public.favorites enable row level security;
revoke all on table public.favorites from public, anon, authenticated;
grant select, delete on table public.favorites to authenticated;
grant insert (destination_id) on table public.favorites to authenticated;

create policy favorites_select_own
  on public.favorites
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy favorites_insert_own
  on public.favorites
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy favorites_delete_own
  on public.favorites
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create function public.rumbo_touch_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger rumbo_profiles_touch_updated_at
  before update on public.profiles
  for each row
  execute function public.rumbo_touch_profile_updated_at();

create function public.rumbo_handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre, apellidos, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nombre', ''),
    coalesce(new.raw_user_meta_data ->> 'apellidos', ''),
    new.email
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger rumbo_on_auth_user_created_profile
  after insert on auth.users
  for each row
  execute function public.rumbo_handle_new_auth_user();

create function public.rumbo_sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set email = new.email
  where id = new.id;

  return new;
end;
$$;

create trigger rumbo_on_auth_user_email_updated
  after update of email on auth.users
  for each row
  execute function public.rumbo_sync_profile_email();

-- Create missing profiles for existing Auth users without overwriting existing profile data.
insert into public.profiles (id, nombre, apellidos, email)
select
  users.id,
  coalesce(users.raw_user_meta_data ->> 'nombre', ''),
  coalesce(users.raw_user_meta_data ->> 'apellidos', ''),
  users.email
from auth.users as users
on conflict (id) do nothing;

revoke all on function public.rumbo_touch_profile_updated_at() from public, anon, authenticated;
revoke all on function public.rumbo_handle_new_auth_user() from public, anon, authenticated;
revoke all on function public.rumbo_sync_profile_email() from public, anon, authenticated;
