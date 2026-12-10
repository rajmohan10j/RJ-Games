# Chess.com Clone — Architecture Plan (Mentor Feature + Goldfish Simplifications)

* **Author:** replica-architect
* **Date:** 2026-12-07

## Step 1: The Stack (Simplified per Goldfish Reviews)

| Layer | Choice | Why |
|-------|--------|-----|
| Web App | **Next.js (App Router)** | Fast development, built-in API routes, best-in-class TypeScript support. |
| Styling | **Tailwind CSS** | Rapid UI development with consistent design tokens. |
| Database | **Postgres (Supabase)** | Managed Postgres, built-in Auth. **No Supabase Realtime** (see below). |
| ORM | **Drizzle** | Lightweight, type-safe, token-efficient for AI code generation. |
| Auth | **JWT (custom) + Supabase OAuth** | Goldfish: JWT for MVP, add OAuth providers later. Google OAuth for YouTube only. |
| Realtime | **Socket.IO** | Goldfish: Simpler than Supabase Realtime; owns the WebSocket layer. |
| Streaming | **Restream API** | Goldfish: Single unified API for YouTube (MVP), avoids direct platform quota handling. |
| Hosting | **Vercel** | Seamless deployment for Next.js apps. |

## Step 2: The Schema (with Mentor Feature)

```sql
-- Users (extended from Supabase Auth users table)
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

-- Games
create table games (
  id uuid primary key default gen_random_uuid(),
  white_id uuid references profiles(id) on delete set null,
  black_id uuid references profiles(id) on delete set null,
  time_control text not null, -- e.g. "3+2"
  status text not null default 'live' check (status in ('live', 'draw', 'white_win', 'black_win', 'aborted')),
  current_fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  pgn text not null default '',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  stream_id uuid -- linked stream if any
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
```

## Step 3: The API

| Method/Path | Action | Caller | Input | Output |
|-------------|--------|--------|-------|--------|
| POST `/api/games` | Start new game | Auth User | Time control | Game object |
| GET `/api/games/:id` | Fetch game state | Public | - | Game object |
| POST `/api/streams` | Setup & Go Live (Restream) | Auth User | Game ID | Stream metadata |
| GET `/api/feed` | Friend activity + Live previews | Auth User | - | List of live games + stream URLs |
| PATCH `/api/profiles` | Update settings | Auth User | Username, Avatar | Profile object |

**Mentor API:**
| Method/Path | Action | Caller | Input | Output |
|-------------|--------|--------|-------|--------|
| POST `/api/mentor/sessions` | Book mentor session | Student | Mentor ID, Type, Game ID (opt) | Session object |
| GET `/api/mentor/sessions` | List sessions | Mentor/Student | - | Session list |
| POST `/api/mentor/annotations` | Add move annotation | Mentor | Session ID, Move ID, Type, Comment | Annotation object |
| GET `/api/mentor/replay/:gameId` | Get annotated replay | Student | Game ID | Moves + Annotations |
| POST `/api/mentor/puzzles/generate` | Generate personalized puzzles | Mentor/Student | Student ID, Game ID | Puzzle list |
| GET `/api/mentor/puzzles` | Get student's puzzles | Student | - | Puzzle list |

**WebSocket (Socket.IO) Contract:**
- `game:[id]` -> `MOVE_MADE` { fen: string, move_san: string, white_clock: number, black_clock: number }
- `game:[id]` -> `MENTOR_JOINED` { mentor_id, mentor_name }
- `game:[id]` -> `ANNOTATION_ADDED` { move_number, type, comment }
- `mentor:session:[id]` -> `ANNOTATION` (real-time during post-game review)

## Step 4: The Parts That Bite

1. **Move Verification:** Server-side only (chess.js) — client sends UCI, server validates, returns new FEN. No client-side validation trust.
2. **Clock Synchronization:** Server-authoritative timestamps. Client renders from `server_time - latency_estimate`.
3. **Restream Quotas:** Restream handles YouTube API quotas. Fallback: manual stream key entry if Restream unavailable.
4. **Auto-Play Video Previews:** Muted by default. Respect `prefers-reduced-motion` — disable auto-play if set.
5. **Mentor Real-Time Sync:** Annotations must appear instantly during live observation. Use dedicated Socket.IO room `mentor:session:[id]`.
6. **Personalized Puzzle Generation:** Analyze student's last 50 games → find recurring mistake patterns (e.g., "missed back-rank mate", "hanging pieces after pawn push") → generate puzzles from those positions using Stockfish.
7. **OAuth Token Lifecycle:** Centralized token service with platform-specific refresh (Google/YouTube 7-day expiry). Health monitoring + auto-refresh before expiry.

## Step 5: Build Order (Simplified MVP)

1. **Vertical Slice (Core Loop)**
   - S01 Landing + S02 Login (JWT + Supabase)
   - S03 Game Board (chess.js + chessboardjsx)
   - Real-time move sync (Socket.IO server + client)
   - Server-authoritative move validation + FEN sync

2. **Must-Haves (Streaming + Mentor)**
   - S14 Stream Setup (Restream OAuth → YouTube)
   - MediaRecorder capture (Canvas + Mic) → Restream RTMP
   - Embed stream preview in S03 for opponents/spectators
   - **Mentor:** Live observation room (read-only board + chat)
   - **Mentor:** Post-game replay with annotation UI

3. **Should-Haves (Social & Personalized Training)**
   - S08 News Feed with auto-playing muted video previews
   - S09 Profile + Blitz Rating history
   - **Mentor:** Personalized puzzle generator (from game analysis)
   - **Mentor:** Student dashboard (session history, puzzle progress)

4. **Could-Haves (Post-MVP)**
   - Puzzles engine (general)
   - Multiple rating systems (bullet, rapid)
   - Facebook/Twitch streaming
   - Premium/Stripe checkout
   - Tournaments