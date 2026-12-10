# Chess.com Clone — Recon Map

## Step 1: Scope

| Item | Answer |
|------|--------|
| Target app | Chess.com |
| Platform | Web (desktop + mobile web) |
| Slice | Play chess games (live + daily), puzzles, lessons, clubs, news feed, profile, premium, with live-streaming of gameplay to social platforms |
| Core loop | Play chess game → stream live to YouTube/Facebook/other → viewers watch live |
| Differentiator | Native live-streaming to social media platforms while playing (YouTube Live, Facebook Live, Twitch), built into the game UI |
| Target user | Chess players who want to broadcast games and build an audience |

## Step 2: Sources

| Source | URL | What it gives |
|--------|-----|---------------|
| Marketing site | chess.com | Core loop, positioning, feature pitch |
| Help center — Premium tiers | support.chess.com (premium membership article) | Gold, Platinum, Diamond, Friends & Family tiers and benefits |
| Help center — Streaming | support.chess.com/collections/streaming | ChessTV, Twitch/YouTube integration, Community Broadcast, streaming guidelines |
| Streamer Program | chess.com/article/view/chess-streamer | Streamer Program, Twitch/YouTube streaming options |
| PubAPI docs | support.chess.com (pubapi article) | Read-only REST API, no auth, rate limits |
| iOS app | chess.com/play/apps/ios | iOS app features, live tournament streaming |
| Android app | play.google.com | Android app listing |
| Pricing | recurdash.com/chess-com | US monthly/annual pricing per tier |

## Step 3: Screen Inventory

| ID | Screen | Route | Purpose | Key Components | States |
|----|--------|-------|---------|----------------|--------|
| S01 | Landing / home | / | Marketing + quick play entry | Header nav (Play, Learn, Community, Events, Stream), hero, download CTA | Default, logged-in/out |
| S02 | Login / signup | /login | Auth | Email/Google/Apple forms | Guest, new, existing |
| S03 | Play chess (game board) | /play | Live chess game | Board, clock, move list, analysis toggle, chat | Ongoing, paused, finished, spectator |
| S04 | Puzzles | /puzzles | Tactics training | Puzzle board, timer, hint, difficulty | Active, completed, review |
| S05 | Lessons | /lessons | Interactive lessons | Player, progress, quiz, badges | In-progress, completed, review |
| S06 | Clubs | /clubs | Chess communities | Club list, chat, event calendar | Public, private, pending |
| S07 | News / feed | /news | News, articles, results | Card feed, filter tabs (All, Live, Recent) | Fresh, archived, filtered |
| S08 | Profile | /profile | User profile | Avatar, rating, game history, puzzles | Public, private-edit |
| S09 | Settings | /settings | Account configuration | Subscription, privacy, notifications | Active, paused, cancelled |
| S10 | Premium | /premium | Subscription manage | Plan selector, upgrade button, trial | Active, trial, expired |
| S11 | ChessTV (Live Stream Hub) | /watch | Stream discovery | Live board feed, streamer info, chat | Live, paused, ended |
| S12 | Streamer Broadcast | /events | Host live games | Event form, Stockfish, broadcast toggle, platform link | Draft, live, ended, archived |
| S13 | Profile Card (in-app) | Embedded | Quick user status | Avatar, rating badge, follow button | Public, private |
| S14 | Stream setup (Clone Only) | /stream | Configure social streaming | Platform picker (YT/FB/Twitch), stream key | empty, configured, live |
| S15 | iOS App Listing | external | Mobile download | App description, screenshots, reviews | Installed, updating, removed |
| S16 | Android App Listing | external | Mobile download | Same as iOS | Installed, updating, removed |

## Step 4: User Flows

**F01 Guest plays a quick game**
- S01 landing → S03 play board → game starts
- Happy path: 2 clicks
- Edge: no opponent available (bot match), disconnect mid-game

**F02 User streams their game to social media**
- S03 play board → S14 stream setup → pick platform (YouTube/FB/Twitch) → go live → S03 with stream overlay
- Happy path: 4 clicks
- Edge: stream key invalid, platform auth fails, bitrate too low, stream ends when game ends

**F03 User solves a puzzle**
- S01 → S05 puzzles → pick puzzle → solve → rating updates
- Happy path: 3 clicks
- Edge: wrong answer (hint shown), time runs out

**F04 User joins a club**
- S01 → S07 clubs → pick club → join → view club feed
- Happy path: 3 clicks
- Edge: private club requires approval, club full

**F05 User watches a live streamed game**
- S08 news → click live game → S13 watch → embedded board + chat
- Happy path: 2 clicks
- Edge: stream offline, geo-blocked

## Step 5: Components

| Name | Variants | States | Screens Used |
|------|----------|--------|--------------|
| Chess board | 2D, 3D, analysis | empty, mid-game, game-over, flipped | S03, S04, S05, S13 |
| Clock | increment, delay, daily | running, paused, time-up | S03, S04 |
| Move list | algebraic, SAN | scrollable, highlighted move | S03, S04, S13 |
| Chat | game chat, club chat, stream chat | typing, sent, error | S03, S07, S08 |
| Stream controls | platform picker, bitrate, go-live | offline, connecting, live, ended | S03, S14 |
| Header nav | authed, guest | logo, play, notifications, profile | All |
| Member card | rating badge, title, country | online, offline, away | S07, S09, S13 |
| Notification bell | unread count dot | dropdown, empty | All |
| Premium badge | gold, diamond | active, expired | S09, S03 |

## Step 6: Inferred Data Model

| Entity | Fields | Relationships | Evidence | Confidence |
|--------|--------|---------------|----------|------------|
| User | id, username, email, rating_blitz, rating_bullet, rating_rapid, rating_daily, title, country, bio, premium_tier, created_at | has many Games, Streams, Clubs | S09 profile | high |
| Game | id, white_id, black_id, winner_id, moves (JSON), status, time_control, started_at, ended_at, stream_url | belongs to 2 Users | S03, S13 | high |
| Move | game_id, san, fen, clock_time, move_number | belongs to Game | S03 | high |
| Puzzle | id, fen, solution_moves, rating, theme | — | S05 | high |
| Club | id, name, description, owner_id, is_private, member_count | has many Users | S07 | high |
| Stream | id, game_id, user_id, platform (youtube/facebook/twitch), stream_key, stream_url, status, started_at, ended_at | belongs to User and Game | S14 | medium (inferred) |
| Rating | user_id, time_control, value, updated_at | belongs to User | S09 | high |

## Step 7: Feature Matrix

| Feature | Area | Priority | Original | Clone | Notes |
|---------|------|----------|----------|-------|-------|
| Play live chess (blitz/bullet/rapid) | Gameplay | must | yes | no | Core loop |
| Play daily chess | Gameplay | should | yes | no | Turn-based |
| Solve puzzles | Training | should | yes | no | Tactics |
| Interactive lessons | Training | could | yes | no | |
| Join/create clubs | Social | should | yes | no | |
| News feed / articles | Content | could | yes | no | |
| Watch live games | Spectating | should | yes | no | Includes embedded board |
| Stream game to social media | Streaming | must | no | yes | **Differentiator** — YouTube, FB, Twitch |
| Premium subscription | Monetization | should | yes | no | Tiers, checkout |
| Profile & stats | Profile | should | yes | no | Ratings, game history |
| Tournaments | Competition | could | yes | no | Brackets, join |
| Chat (game, club, stream) | Social | should | yes | no | Real-time |
| Mobile app (iOS/Android) | Platform | could | yes | no | Out of scope for web MVP |

## Step 8: What Cannot Be Cloned

| Item | Reason |
|------|--------|
| Chess.com's existing user base / network effect | The network and its users belong to Chess.com |
| Licensed content (partner lessons, titled player content) | Licensed, owned by partners |
| Chess.com brand, logo, copy | Owned by Chess.com; clean-room rebuild only |
| Existing streamer partnerships | Business relationships |
| Premium payment processor relationships | Stripe/payment partners |

## Step 9: Size

**L — a quarter** (MVP web with core loop + streaming)

Hardest parts:
1. Real-time chess game engine with move validation and clock
2. Live-streaming integration (YouTube Live, Facebook Live, Twitch APIs)
3. Real-time chat and game state sync across players

Next step: `/replica-architect`

---

## Five-line summary

- **Core loop:** Play chess → stream live to YouTube/Facebook/Twitch → viewers watch and chat
- **Screens:** 14 (S01–S14) | **Flows:** 5 (F01–F05)
- **Three hardest parts:** real-time chess engine with clock, live-streaming platform integrations, real-time game/chat sync
- **Out of scope:** mobile apps, licensed content, existing user base
- **Next step:** `/replica-architect`