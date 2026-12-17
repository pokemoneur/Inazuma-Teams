-- Shared, game-wide player card ratings.
-- Run in the Supabase SQL Editor for the Inazuma Teams project.

create table if not exists public.shared_rating_editors (
  email text primary key check (position('@' in email) > 1),
  created_at timestamptz not null default now()
);

alter table public.shared_rating_editors enable row level security;
revoke all on public.shared_rating_editors from anon, authenticated;

create or replace function public.can_edit_shared_player_ratings()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.shared_rating_editors editor
    where lower(editor.email) = lower(auth.jwt() ->> 'email')
  );
$$;

revoke all on function public.can_edit_shared_player_ratings() from public, anon;
grant execute on function public.can_edit_shared_player_ratings() to authenticated;

create table if not exists public.shared_player_ratings (
  player_id text primary key,
  rating_data jsonb not null check (jsonb_typeof(rating_data) = 'object'),
  updated_by uuid not null references auth.users (id) on delete restrict,
  updated_at timestamptz not null default now()
);

alter table public.shared_player_ratings enable row level security;

drop policy if exists "Accounts can read shared player ratings" on public.shared_player_ratings;
create policy "Accounts can read shared player ratings"
  on public.shared_player_ratings for select to authenticated
  using (true);

drop policy if exists "Rating editors can insert shared player ratings" on public.shared_player_ratings;
create policy "Rating editors can insert shared player ratings"
  on public.shared_player_ratings for insert to authenticated
  with check (public.can_edit_shared_player_ratings() and updated_by = auth.uid());

drop policy if exists "Rating editors can update shared player ratings" on public.shared_player_ratings;
create policy "Rating editors can update shared player ratings"
  on public.shared_player_ratings for update to authenticated
  using (public.can_edit_shared_player_ratings())
  with check (public.can_edit_shared_player_ratings() and updated_by = auth.uid());

grant select, insert, update on public.shared_player_ratings to authenticated;

-- Add the account that is allowed to publish ratings. Replace this value in
-- the SQL Editor with the email used to sign into Inazuma Teams, then run it:
-- insert into public.shared_rating_editors (email)
-- values (lower('YOUR_SIGN_IN_EMAIL'))
-- on conflict (email) do nothing;
