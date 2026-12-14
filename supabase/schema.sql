-- Inazuma Teams per-account game saves.
-- Run in Supabase SQL Editor for the dedicated Inazuma Teams project.

create table if not exists public.game_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  save_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(save_data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.game_saves enable row level security;

drop policy if exists "Users can read their own game save" on public.game_saves;
create policy "Users can read their own game save"
  on public.game_saves for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own game save" on public.game_saves;
create policy "Users can create their own game save"
  on public.game_saves for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own game save" on public.game_saves;
create policy "Users can update their own game save"
  on public.game_saves for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.game_saves to authenticated;
