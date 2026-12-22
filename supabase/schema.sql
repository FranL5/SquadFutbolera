-- ============================================================================
-- SQUAD FUTBOLERA — ESQUEMA COMPLETO POSTGRESQL (SUPABASE)
-- Capa A: Datos Futbolísticos Reales (actualizable vía API-Football / cron)
-- Capa A2: Bancos Curados (Trivia, Aproximado, Palabras del Impostor)
-- Capa B: Perfiles, Salas, Sesiones, Rondas, Secretos, Penca y Sabotajes
-- ============================================================================

create extension if not exists "pgcrypto";

-- Esquema privado para funciones SECURITY DEFINER (no expuesto por Data API)
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ============================================================================
-- 1. ENUMS Y TIPOS DE DOMINIO
-- ============================================================================

do $$ begin
  create type public.football_region as enum ('uruguay', 'europe', 'continental', 'world');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.player_position as enum ('GK', 'DEF', 'MID', 'FWD');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.competition_type as enum ('league', 'cup', 'international');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.honor_scope as enum ('local', 'continental', 'world');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.fixture_status as enum ('scheduled', 'live', 'finished', 'postponed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.difficulty_level as enum ('easy', 'medium', 'hard');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_source as enum ('curated', 'generated');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.game_slug as enum ('auction', 'penca', 'impostor', 'conquest', 'approx');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.room_status as enum ('lobby', 'in_progress', 'finished', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.session_pace as enum ('fast', 'daily');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.session_status as enum ('setup', 'active', 'voting', 'simulating', 'finished');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.sabotage_card_type as enum ('double_captain', 'spy', 'var_block', 'steal_prediction');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.impostor_category as enum (
    'uruguayan_players',
    'world_stars',
    'legends',
    'clubs',
    'national_teams',
    'managers_legends',
    'stadiums',
    'custom'
  );
exception when duplicate_object then null; end $$;

-- Trigger utilitario updated_at con search_path fijo
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ============================================================================
-- 2. CAPA A: DATOS REALES FUTBOLÍSTICOS (ACTUALIZABLE)
-- ============================================================================

create table if not exists public.competitions (
  id uuid primary key default gen_random_uuid(),
  external_id integer unique,
  slug text not null unique,
  name text not null,
  short_name text not null,
  country text not null,
  region public.football_region not null,
  type public.competition_type not null default 'league',
  logo_url text,
  current_season integer,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_competitions_region on public.competitions(region);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  external_id integer unique,
  slug text not null unique,
  name text not null,
  short_name text not null,
  country text not null,
  region public.football_region not null,
  primary_competition_id uuid references public.competitions(id) on delete set null,
  founded_year integer,
  stadium_name text,
  stadium_capacity integer,
  logo_url text,
  primary_color text not null default '#22C55E',
  secondary_color text not null default '#0F172A',
  base_budget_eur bigint not null default 100000000,
  is_national_team boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_teams_region on public.teams(region);
create index if not exists idx_teams_competition on public.teams(primary_competition_id);
create index if not exists idx_teams_country on public.teams(country);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  external_id integer unique,
  slug text not null unique,
  full_name text not null,
  known_as text not null,
  nationality text not null,
  birth_date date,
  age integer,
  position public.player_position not null,
  detailed_position text,
  current_team_id uuid references public.teams(id) on delete set null,
  previous_teams jsonb not null default '[]'::jsonb,
  regions public.football_region[] not null default '{world}',
  overall_rating smallint not null check (overall_rating between 40 and 99),
  market_value_eur bigint not null default 1000000,
  career_goals integer not null default 0,
  career_assists integer not null default 0,
  career_appearances integer not null default 0,
  season_goals integer not null default 0,
  season_assists integer not null default 0,
  is_legend boolean not null default false,
  is_active boolean not null default true,
  photo_url text,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_players_regions on public.players using gin(regions);
create index if not exists idx_players_position on public.players(position);
create index if not exists idx_players_team on public.players(current_team_id);
create index if not exists idx_players_rating on public.players(overall_rating desc);

create table if not exists public.club_honors (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  competition_id uuid references public.competitions(id) on delete set null,
  title_name text not null,
  region public.football_region not null,
  scope public.honor_scope not null,
  titles_count integer not null default 0 check (titles_count >= 0),
  first_title_year integer,
  last_title_year integer,
  years_won integer[] not null default '{}',
  updated_at timestamptz not null default timezone('utc', now()),
  unique (team_id, title_name)
);

create index if not exists idx_club_honors_team on public.club_honors(team_id);
create index if not exists idx_club_honors_competition on public.club_honors(competition_id);
create index if not exists idx_club_honors_region on public.club_honors(region);

create table if not exists public.fixtures (
  id uuid primary key default gen_random_uuid(),
  external_id integer unique,
  competition_id uuid not null references public.competitions(id) on delete cascade,
  season integer not null,
  matchday text not null,
  home_team_id uuid not null references public.teams(id) on delete restrict,
  away_team_id uuid not null references public.teams(id) on delete restrict,
  kickoff_at timestamptz not null,
  status public.fixture_status not null default 'scheduled',
  home_score smallint,
  away_score smallint,
  venue text,
  is_featured boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now()),
  check (home_team_id <> away_team_id)
);

create index if not exists idx_fixtures_competition_kickoff on public.fixtures(competition_id, kickoff_at);
create index if not exists idx_fixtures_status_kickoff on public.fixtures(status, kickoff_at);
create index if not exists idx_fixtures_home_team on public.fixtures(home_team_id);
create index if not exists idx_fixtures_away_team on public.fixtures(away_team_id);

create table if not exists public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'api-football',
  entity_type text not null,
  status text not null check (status in ('running', 'success', 'failed')),
  records_upserted integer not null default 0,
  error_message text,
  started_at timestamptz not null default timezone('utc', now()),
  finished_at timestamptz
);

-- ============================================================================
-- 3. CAPA A2: BANCO DE CONTENIDO CURADO
-- ============================================================================

create table if not exists public.trivia_questions (
  id uuid primary key default gen_random_uuid(),
  region public.football_region not null,
  section text not null check (section in (
    'uruguay',
    'european_clubs',
    'libertadores_sudamericana',
    'world_cups',
    'transfers_careers',
    'titles_records'
  )),
  difficulty public.difficulty_level not null default 'medium',
  question text not null,
  options jsonb not null,
  correct_index smallint not null check (correct_index between 0 and 3),
  explanation text,
  source_type public.content_source not null default 'curated',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  unique (question)
);

create index if not exists idx_trivia_region_section on public.trivia_questions(region, section, difficulty);

create table if not exists public.approx_questions (
  id uuid primary key default gen_random_uuid(),
  region public.football_region not null,
  category text not null,
  difficulty public.difficulty_level not null default 'medium',
  question text not null,
  exact_answer numeric not null,
  unit text not null default '',
  min_hint numeric,
  max_hint numeric,
  context_note text,
  source_type public.content_source not null default 'curated',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  unique (question)
);

create index if not exists idx_approx_region_category on public.approx_questions(region, category);

-- ============================================================================
-- 4. CAPA B: PERFILES, SALAS, SESIONES, RONDAS, SECRETOS, PENCA Y SABOTAJES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null,
  avatar_url text,
  favorite_team_id uuid references public.teams(id) on delete set null,
  is_guest boolean not null default true,
  total_points integer not null default 0,
  games_played integer not null default 0,
  games_won integer not null default 0,
  coins_lifetime integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profiles_favorite_team on public.profiles(favorite_team_id);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_push_subs_user on public.push_subscriptions(user_id);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code char(4) not null unique check (code ~ '^[A-Z2-9]{4}$'),
  name text not null,
  host_id uuid not null references public.profiles(id) on delete restrict,
  active_game_slug public.game_slug not null default 'impostor',
  status public.room_status not null default 'lobby',
  config jsonb not null default '{}'::jsonb,
  max_players smallint not null default 12 check (max_players between 2 and 24),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_rooms_code on public.rooms(code);
create index if not exists idx_rooms_host on public.rooms(host_id);

create table if not exists public.impostor_words (
  id uuid primary key default gen_random_uuid(),
  category public.impostor_category not null,
  region public.football_region,
  word text not null,
  vague_hint text,
  difficulty public.difficulty_level not null default 'medium',
  room_id uuid references public.rooms(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  unique (category, word)
);

create index if not exists idx_impostor_category on public.impostor_words(category, region);
create index if not exists idx_impostor_room on public.impostor_words(room_id) where room_id is not null;
create index if not exists idx_impostor_created_by on public.impostor_words(created_by);

create table if not exists public.room_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  nickname text not null,
  role text not null default 'player' check (role in ('host', 'player')),
  is_ready boolean not null default false,
  is_connected boolean not null default true,
  room_score integer not null default 0,
  coins integer not null default 100,
  joined_at timestamptz not null default timezone('utc', now()),
  unique (room_id, user_id)
);

create index if not exists idx_room_players_room on public.room_players(room_id);
create index if not exists idx_room_players_user on public.room_players(user_id);

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  game_slug public.game_slug not null,
  pace public.session_pace not null default 'fast',
  status public.session_status not null default 'setup',
  config jsonb not null default '{}'::jsonb,
  state jsonb not null default '{}'::jsonb,
  current_round integer not null default 1,
  total_rounds integer not null default 1,
  current_turn_user_id uuid references public.profiles(id) on delete set null,
  turn_deadline_at timestamptz,
  winner_user_id uuid references public.profiles(id) on delete set null,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_game_sessions_room on public.game_sessions(room_id, created_at desc);
create index if not exists idx_game_sessions_turn_user on public.game_sessions(current_turn_user_id);
create index if not exists idx_game_sessions_winner on public.game_sessions(winner_user_id);
create index if not exists idx_game_sessions_daily_active on public.game_sessions(pace, status, turn_deadline_at)
  where pace = 'daily' and status = 'active';

-- Tabla pública de rondas (segura para Realtime: SIN secret_payload)
create table if not exists public.game_rounds (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  round_number integer not null,
  phase text not null default 'active',
  payload jsonb not null default '{}'::jsonb,
  starts_at timestamptz not null default timezone('utc', now()),
  ends_at timestamptz,
  resolved_at timestamptz,
  unique (session_id, round_number)
);

create index if not exists idx_game_rounds_session on public.game_rounds(session_id, round_number);

-- Secretos de ronda aislados (impostor_ids, palabra secreta, respuesta exacta)
-- Solo visibles vía RLS una vez que game_rounds.resolved_at IS NOT NULL
create table if not exists public.game_round_secrets (
  round_id uuid primary key references public.game_rounds(id) on delete cascade,
  secret_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.player_moves (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  round_id uuid not null references public.game_rounds(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  move_type text not null,
  payload jsonb not null default '{}'::jsonb,
  is_secret boolean not null default true,
  score_delta integer not null default 0,
  submitted_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_player_moves_round_user on public.player_moves(round_id, user_id);
create index if not exists idx_player_moves_session on public.player_moves(session_id);
create index if not exists idx_player_moves_user on public.player_moves(user_id);

create table if not exists public.penca_predictions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  fixture_id uuid not null references public.fixtures(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  predicted_home smallint not null check (predicted_home between 0 and 20),
  predicted_away smallint not null check (predicted_away between 0 and 20),
  is_captain_x2 boolean not null default false,
  is_blocked_by_var boolean not null default false,
  points_awarded integer not null default 0,
  coins_awarded integer not null default 0,
  locked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (session_id, fixture_id, user_id)
);

create index if not exists idx_penca_predictions_session_fixture on public.penca_predictions(session_id, fixture_id);
create index if not exists idx_penca_predictions_fixture on public.penca_predictions(fixture_id);
create index if not exists idx_penca_predictions_user on public.penca_predictions(user_id);

create table if not exists public.sabotage_inventory (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  card_type public.sabotage_card_type not null,
  quantity integer not null default 0 check (quantity >= 0),
  used_count integer not null default 0 check (used_count >= 0),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (session_id, user_id, card_type)
);

create index if not exists idx_sabotage_inventory_user on public.sabotage_inventory(user_id);

create table if not exists public.sabotage_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  fixture_id uuid references public.fixtures(id) on delete set null,
  matchday text,
  actor_user_id uuid not null references public.profiles(id) on delete cascade,
  target_user_id uuid references public.profiles(id) on delete set null,
  card_type public.sabotage_card_type not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_sabotage_events_session on public.sabotage_events(session_id, created_at desc);
create index if not exists idx_sabotage_events_fixture on public.sabotage_events(fixture_id);
create index if not exists idx_sabotage_events_actor on public.sabotage_events(actor_user_id);
create index if not exists idx_sabotage_events_target on public.sabotage_events(target_user_id);

-- ============================================================================
-- 5. FUNCIÓN HELPER PRIVADA (SECURITY DEFINER CON SEARCH_PATH VACÍO)
-- ============================================================================

create or replace function private.is_room_member(target_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_players rp
    where rp.room_id = target_room_id
      and rp.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_room_member(uuid) from public;
grant execute on function private.is_room_member(uuid) to authenticated;

-- ============================================================================
-- 6. TRIGGERS DE UPDATED_AT
-- ============================================================================

drop trigger if exists trg_competitions_updated_at on public.competitions;
create trigger trg_competitions_updated_at before update on public.competitions
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_teams_updated_at on public.teams;
create trigger trg_teams_updated_at before update on public.teams
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_players_updated_at on public.players;
create trigger trg_players_updated_at before update on public.players
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_club_honors_updated_at on public.club_honors;
create trigger trg_club_honors_updated_at before update on public.club_honors
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_rooms_updated_at on public.rooms;
create trigger trg_rooms_updated_at before update on public.rooms
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_game_sessions_updated_at on public.game_sessions;
create trigger trg_game_sessions_updated_at before update on public.game_sessions
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_penca_predictions_updated_at on public.penca_predictions;
create trigger trg_penca_predictions_updated_at before update on public.penca_predictions
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_sabotage_inventory_updated_at on public.sabotage_inventory;
create trigger trg_sabotage_inventory_updated_at before update on public.sabotage_inventory
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS) — SIN auth.role() DEPRECADO
-- ============================================================================

alter table public.competitions enable row level security;
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.club_honors enable row level security;
alter table public.fixtures enable row level security;
alter table public.sync_logs enable row level security;
alter table public.trivia_questions enable row level security;
alter table public.approx_questions enable row level security;
alter table public.impostor_words enable row level security;
alter table public.profiles enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.game_sessions enable row level security;
alter table public.game_rounds enable row level security;
alter table public.game_round_secrets enable row level security;
alter table public.player_moves enable row level security;
alter table public.penca_predictions enable row level security;
alter table public.sabotage_inventory enable row level security;
alter table public.sabotage_events enable row level security;

-- Capa A: catálogo público de solo lectura (anon y authenticated)
create policy "Public read competitions" on public.competitions
  for select to anon, authenticated using (true);
create policy "Public read teams" on public.teams
  for select to anon, authenticated using (true);
create policy "Public read players" on public.players
  for select to anon, authenticated using (true);
create policy "Public read club_honors" on public.club_honors
  for select to anon, authenticated using (true);
create policy "Public read fixtures" on public.fixtures
  for select to anon, authenticated using (true);

-- sync_logs, trivia_questions, approx_questions: solo service_role (sin policies para anon/authenticated)

-- impostor_words: palabras personalizadas solo visibles/creables dentro de la sala propia
create policy "Read custom impostor words in own room" on public.impostor_words
  for select to authenticated
  using (room_id is not null and private.is_room_member(room_id));

create policy "Insert custom impostor words in own room" on public.impostor_words
  for insert to authenticated
  with check (
    category = 'custom'
    and room_id is not null
    and private.is_room_member(room_id)
    and created_by = (select auth.uid())
  );

-- profiles
create policy "Profiles readable by authenticated" on public.profiles
  for select to authenticated using (true);

create policy "Users insert own profile" on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

create policy "Users update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- push_subscriptions (estrictamente privadas)
create policy "Users select own push subscriptions" on public.push_subscriptions
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users insert own push subscriptions" on public.push_subscriptions
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users update own push subscriptions" on public.push_subscriptions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users delete own push subscriptions" on public.push_subscriptions
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- rooms
create policy "Rooms readable by members or host" on public.rooms
  for select to authenticated
  using (
    host_id = (select auth.uid())
    or private.is_room_member(id)
    or status = 'lobby'
  );

create policy "Authenticated can create rooms" on public.rooms
  for insert to authenticated
  with check (host_id = (select auth.uid()));

create policy "Host can update room" on public.rooms
  for update to authenticated
  using (host_id = (select auth.uid()))
  with check (host_id = (select auth.uid()));

-- room_players
create policy "Room players readable by room members" on public.room_players
  for select to authenticated
  using (private.is_room_member(room_id) or user_id = (select auth.uid()));

create policy "Users can join rooms" on public.room_players
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users update own room player state" on public.room_players
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users can leave room" on public.room_players
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- game_sessions
create policy "Sessions readable by room members" on public.game_sessions
  for select to authenticated
  using (private.is_room_member(room_id));

-- game_rounds (segura para Realtime; no contiene secretos)
create policy "Game rounds readable by room members" on public.game_rounds
  for select to authenticated
  using (
    exists (
      select 1
      from public.game_sessions gs
      where gs.id = game_rounds.session_id
        and private.is_room_member(gs.room_id)
    )
  );

-- game_round_secrets: SOLO visible una vez que resolved_at IS NOT NULL
create policy "Round secrets readable only after resolution" on public.game_round_secrets
  for select to authenticated
  using (
    exists (
      select 1
      from public.game_rounds gr
      join public.game_sessions gs on gs.id = gr.session_id
      where gr.id = game_round_secrets.round_id
        and gr.resolved_at is not null
        and private.is_room_member(gs.room_id)
    )
  );

-- player_moves: propios siempre; rivales solo si no es secreto o la ronda ya cerró
create policy "Player moves visibility" on public.player_moves
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (
      exists (
        select 1
        from public.game_sessions gs
        where gs.id = player_moves.session_id
          and private.is_room_member(gs.room_id)
      )
      and (
        is_secret = false
        or exists (
          select 1
          from public.game_rounds gr
          where gr.id = player_moves.round_id
            and gr.resolved_at is not null
        )
      )
    )
  );

create policy "Users insert own moves" on public.player_moves
  for insert to authenticated
  with check (user_id = (select auth.uid()));

-- penca_predictions
create policy "Penca predictions visibility" on public.penca_predictions
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.fixtures f
      join public.game_sessions gs on gs.id = penca_predictions.session_id
      where f.id = penca_predictions.fixture_id
        and private.is_room_member(gs.room_id)
        and f.kickoff_at <= timezone('utc', now())
    )
  );

create policy "Users insert own predictions before kickoff" on public.penca_predictions
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.fixtures f
      where f.id = penca_predictions.fixture_id
        and f.kickoff_at > timezone('utc', now())
    )
  );

create policy "Users update own predictions before kickoff" on public.penca_predictions
  for update to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.fixtures f
      where f.id = penca_predictions.fixture_id
        and f.kickoff_at > timezone('utc', now())
    )
  )
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.fixtures f
      where f.id = penca_predictions.fixture_id
        and f.kickoff_at > timezone('utc', now())
    )
  );

-- sabotage_inventory
create policy "Users read own sabotage inventory" on public.sabotage_inventory
  for select to authenticated
  using (user_id = (select auth.uid()));

-- sabotage_events
create policy "Room members read sabotage activity feed" on public.sabotage_events
  for select to authenticated
  using (
    exists (
      select 1
      from public.game_sessions gs
      where gs.id = sabotage_events.session_id
        and private.is_room_member(gs.room_id)
    )
  );

-- Grants explícitos para Data API
grant usage on schema public to anon, authenticated;
grant select on public.competitions, public.teams, public.players, public.club_honors, public.fixtures to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.push_subscriptions, public.rooms, public.room_players, public.player_moves, public.penca_predictions to authenticated;
grant select on public.game_sessions, public.game_rounds, public.game_round_secrets, public.sabotage_inventory, public.sabotage_events to authenticated;
grant select, insert on public.impostor_words to authenticated;

-- ============================================================================
-- 8. SUPABASE REALTIME
-- ============================================================================

alter publication supabase_realtime add table
  public.rooms,
  public.room_players,
  public.game_sessions,
  public.game_rounds,
  public.player_moves,
  public.sabotage_events;
