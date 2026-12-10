-- Schema migration for Chess.com Clone with Mentor Feature
-- Database: PostgreSQL (Supabase)

create extension if not exists "uuid-ossp";

-- Profiles table extending Supabase auth.users
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  avatar_url text,
  rating_blitz integer not null default 800,
  title text, -- FM, IM, GM, etc.
  is_mentor boolean not null default false,
  mentor_bio text,
  mentor_hourly_rate_cents integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on profiles (username);

-- Games table
create table games (
  id uuid primary key default gen_random_uuid(),
  white_id uuid references profiles(id) on delete set null,
  black_id uuid references profiles(id) on delete set null,
  time_control text not null,
  status text not null default 'live' check (status in ('live', 'draw', 'white_win', 'black_win', 'aborted')),
  current_fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  pgn text not null default '',
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create index on games (white_id, status);
create index on games (black_id, status);

-- Moves (for replay & mentor analysis)
create table moves (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games(id) on delete cascade,
  move_number integer not null,
  color text not null check (color in ('white', 'black')),
  san text not null,
  uci text not null,
  fen_before text not null,
  fen_after text not null,
  clock_white_ms integer,
  clock_black_ms integer,
  evaluation_cp integer, -- centipawns from engine
  best_move_uci text, -- engine best move at this position
  created_at timestamptz not null default now()
);

create index on moves (game_id, move_number);

-- Chat Messages (real-time game chat)
create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

create index on chat_messages (game_id, created_at);

-- Mentor Sessions (live observation + post-game analysis)
create table mentor_sessions (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references profiles(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  game_id uuid references games(id) on delete set null,
  type text not null check (type in ('live_observation', 'post_game_review', 'puzzle_training')),
  status text not null default 'scheduled' check (status in ('scheduled', 'active', 'completed', 'cancelled')),
  notes text, -- mentor's written feedback
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at timestamptz
);

create index on mentor_sessions (mentor_id, status);
create index on mentor_sessions (student_id, status);

-- Mentor Annotations (move-level feedback during replay)
create table mentor_annotations (
  id uuid primary key default gen_random_uuid(),
  mentor_session_id uuid not null references mentor_sessions(id) on delete cascade,
  move_id uuid not null references moves(id) on delete cascade,
  annotation_type text not null check (annotation_type in ('mistake', 'blunder', 'inaccuracy', 'good_move', 'alternative', 'explanation')),
  comment text not null,
  suggested_move_uci text,
  created_at timestamptz not null default now()
);

create index on mentor_annotations (mentor_session_id);
create index on mentor_annotations (move_id);

-- Personalized Puzzles (generated from student's mistakes)
create table personalized_puzzles (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  mentor_session_id uuid references mentor_sessions(id) on delete set null,
  fen text not null,
  solution_moves text[] not null, -- array of UCI moves
  theme text, -- e.g., "back_rank_mate", "pin", "fork"
  difficulty integer not null, -- 1-10
  source_game_id uuid references games(id) on delete set null,
  source_move_id uuid references moves(id) on delete set null,
  status text not null default 'new' check (status in ('new', 'attempted', 'solved', 'mastered')),
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  solved_at timestamptz
);

create index on personalized_puzzles (student_id, status);
create index on personalized_puzzles (student_id, theme);

-- Live Streams (YouTube via Restream)
create table streams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  game_id uuid references games(id) on delete cascade,
  platform text not null check (platform in ('youtube')),
  restream_stream_id text, -- ID from Restream API
  stream_url text, -- Public YouTube link
  video_preview_url text, -- Embeddable video source
  status text not null default 'offline' check (status in ('offline', 'live', 'ended')),
  created_at timestamptz not null default now()
);

create index on streams (user_id, status);
create index on streams (game_id);

-- Friends / Network
create table follows (
  follower_id uuid references profiles(id) on delete cascade,
  following_id uuid references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

create index on follows (follower_id);
create index on follows (following_id);

-- Clubs
create table clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  owner_id uuid not null references profiles(id) on delete cascade,
  is_private boolean not null default false,
  avatar_url text,
  banner_url text,
  member_count integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on clubs (owner_id);
create index on clubs (name);

-- Club Members
create table club_members (
  club_id uuid not null references clubs(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'moderator', 'member')),
  joined_at timestamptz not null default now(),
  primary key (club_id, user_id)
);

create index on club_members (user_id);
create index on club_members (club_id, role);

-- Club Chat Messages
create table club_chat_messages (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

create index on club_chat_messages (club_id, created_at);

-- Club Events (tournaments, meetups, etc.)
create table club_events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  organizer_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  description text,
  event_type text not null check (event_type in ('tournament', 'meetup', 'lesson', 'simul', 'other')),
  start_at timestamptz not null,
  end_at timestamptz,
  max_participants integer,
  is_private boolean not null default false,
  created_at timestamptz not null default now()
);

create index on club_events (club_id, start_at);

-- Tournaments
create table tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  organizer_id uuid not null references profiles(id) on delete cascade,
  club_id uuid references clubs(id) on delete set null,
  format text not null check (format in ('swiss', 'round_robin', 'single_elimination', 'double_elimination', 'arena')),
  time_control text not null,
  max_participants integer,
  min_rating integer,
  max_rating integer,
  start_at timestamptz not null,
  registration_opens_at timestamptz not null default now(),
  registration_closes_at timestamptz,
  status text not null default 'upcoming' check (status in ('upcoming', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled')),
  prize_pool_cents integer not null default 0,
  prize_distribution jsonb, -- e.g., {"1": 0.5, "2": 0.3, "3": 0.2}
  round_count integer,
  current_round integer not null default 0,
  pairing_method text not null default 'swiss' check (pairing_method in ('swiss', 'round_robin', 'random')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on tournaments (organizer_id);
create index on tournaments (club_id);
create index on tournaments (status, start_at);

-- Tournament Participants
create table tournament_participants (
  tournament_id uuid not null references tournaments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  seed integer,
  score numeric(4,1) not null default 0.0,
  rating_at_start integer,
  status text not null default 'registered' check (status in ('registered', 'active', 'dropped', 'completed')),
  registered_at timestamptz not null default now(),
  eliminated_at timestamptz,
  final_rank integer,
  primary key (tournament_id, user_id)
);

create index on tournament_participants (tournament_id);
create index on tournament_participants (user_id);

-- Tournament Rounds
create table tournament_rounds (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  round_number integer not null,
  status text not null default 'pending' check (status in ('pending', 'pairing', 'in_progress', 'completed')),
  pairings_generated_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index on tournament_rounds (tournament_id, round_number);

-- Tournament Pairings (matches within a round)
create table tournament_pairings (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references tournament_rounds(id) on delete cascade,
  white_id uuid references profiles(id) on delete set null,
  black_id uuid references profiles(id) on delete set null,
  result text check (result in ('white_win', 'black_win', 'draw', 'unfinished')),
  white_score numeric(3,1),
  black_score numeric(3,1),
  game_id uuid references games(id) on delete set null,
  board_number integer,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index on tournament_pairings (round_id);
create index on tournament_pairings (white_id);
create index on tournament_pairings (black_id);

-- Tournament Standings (materialized view for performance)
create table tournament_standings (
  tournament_id uuid not null references tournaments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  rank integer,
  score numeric(4,1) not null default 0.0,
  buchholz numeric(6,2) not null default 0.0,
  median_buchholz numeric(6,2) not null default 0.0,
  sonneborn_berger numeric(6,2) not null default 0.0,
  games_played integer not null default 0,
  wins integer not null default 0,
  draws integer not null default 0,
  losses integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (tournament_id, user_id)
);

create index on tournament_standings (tournament_id, rank);