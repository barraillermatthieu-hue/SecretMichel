create table if not exists public.high_scores (
  id uuid primary key default gen_random_uuid(),
  game_mode text not null check (game_mode in ('trait-pour-trait', 'je-suis')),
  player_name text not null check (char_length(btrim(player_name)) between 1 and 18),
  score integer not null check (score > 0),
  played_at timestamptz not null default now()
);

create index if not exists high_scores_leaderboard_idx
  on public.high_scores (game_mode, score desc, played_at asc);

alter table public.high_scores enable row level security;

grant usage on schema public to anon;
grant select on table public.high_scores to anon;
grant insert (game_mode, player_name, score) on table public.high_scores to anon;

drop policy if exists high_scores_public_read on public.high_scores;
create policy high_scores_public_read
  on public.high_scores
  for select
  to anon
  using (true);

drop policy if exists high_scores_public_insert on public.high_scores;
create policy high_scores_public_insert
  on public.high_scores
  for insert
  to anon
  with check (true);
