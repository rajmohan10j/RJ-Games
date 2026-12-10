# Chess.com Clone with Mentor + Live Streaming — Complete Project Plan

**Project:** Chess.com Clone with Native YouTube Streaming & AI Mentor System
**Stack:** Next.js + TypeScript + Tailwind + Supabase (Postgres/Auth) + Socket.IO + Restream API
**Generated:** 2026-12-08

---

## Phase Overview

| Phase | Name | Duration | Primary Skills/Tools | Output |
|-------|------|----------|---------------------|--------|
| 0 | **Setup & Config** | 1 day | `replica-build`, GitHub CLI | Repo, CI, env, Supabase project |
| 1 | **Vertical Slice** | 3-4 days | `replica-build`, `replica-backend`, Socket.IO, chess.js | Landing + Auth + Game Board + Move Sync |
| 2 | **Streaming + Mentor Core** | 4-5 days | `replica-build`, Restream SDK, MediaRecorder | YouTube OAuth + Go Live + Mentor Observation Room |
| 3 | **Post-Game Replay & Puzzles** | 3-4 days | `replica-build`, Stockfish.js | Annotated Replay + Personalized Puzzle Gen |
| 4 | **Social Feed & Polish** | 2-3 days | `replica-design`, `replica-diff` | Feed Cards + Parity Check |
| 5 | **Launch Prep** | 2 days | `replica-brand`, `replica-launch`, `replica-deploy` | Brand, Landing, Vercel Deploy |

---

## Detailed Stage Plan

### Phase 0: Setup & Config

| Step | Tool/Skill | Action | Output |
|------|------------|--------|--------|
| 0.1 | GitHub CLI | Create repo, branch protection | `git@github.com:user/chess-clone.git` |
| 0.2 | Vercel CLI | Link project, preview deployments | `vercel link` |
| 0.3 | Supabase CLI | Create project, run migrations | `supabase init`, `supabase db push` |
| 0.4 | Restream Dashboard | Create app, get API keys | Client ID/Secret |
| 0.5 | `replica-build` | Scaffold Next.js + Tailwind + ESLint | `apps/web/` structure |

**Skills Used:** `replica-build` (scaffolding)
**Connectors:** GitHub, Vercel, Supabase, Restream

---

### Phase 1: Vertical Slice (Core Loop)

| Step | Tool/Skill | Language/Framework | Description |
|------|------------|-------------------|-------------|
| 1.1 | `replica-build` | Next.js 14, App Router, TypeScript | Landing (S01), Login/Signup (S02) with JWT |
| 1.2 | `replica-backend` | Supabase Auth + custom JWT | Email/password auth, JWT issuance, middleware |
| 1.3 | `replica-build` | chess.js + chessboardjsx + Socket.IO client | Game Board (S03) — board, clocks, move list |
| 1.4 | `replica-backend` | Node.js + Socket.IO server + chess.js | Server-authoritative move validation, FEN sync |
| 1.5 | `replica-test` | Playwright + Vitest | E2E: login → start game → make moves → see sync |

**Goldfish Checkpoint** (after 1.5): Run `egm-review-loop` on vertical slice code
**Replica Diff:** `replica-diff` vs Chess.com core loop parity

---

### Phase 2: Streaming + Mentor Core

| Step | Tool/Skill | Language/Framework | Description |
|------|------------|-------------------|-------------|
| 2.1 | `replica-build` | Restream Node SDK + OAuth | YouTube OAuth flow, broadcast creation, stream key retrieval |
| 2.2 | `replica-build` | MediaRecorder API + Canvas.captureStream() | Board + mic capture → Restream RTMP ingest |
| 2.3 | `replica-build` | Socket.IO rooms | Mentor Observation Room (`mentor:session:{id}`) |
| 2.4 | `replica-build` | React + Tailwind (design tokens) | Stream Controls (S14) + Mentor Panel overlay |
| 2.5 | `replica-test` | Playwright (mock Restream) | Go Live → verify YouTube URL → mentor joins → sees board |

**REA Checkpoint** (after 2.2): Use `rea` to analyze MediaRecorder browser compat (Safari/Firefox differences)
**Goldfish Checkpoint** (after 2.4): `egm-review-loop` on streaming + mentor UX

---

### Phase 3: Post-Game Replay & Personalized Puzzles

| Step | Tool/Skill | Language/Framework | Description |
|------|------------|-------------------|-------------|
| 3.1 | `replica-build` | Stockfish.js (WASM) | Engine evaluation per move (eval_cp, best_move) |
| 3.2 | `replica-build` | Annotated Replay UI (S15) | Move slider, annotation markers, board overlay |
| 3.3 | `replica-build` | Mentor Annotation API | CRUD for mentor_annotations, real-time sync |
| 3.4 | `replica-build` | Puzzle Generator | Pattern detection from mistakes → Stockfish puzzle gen |
| 3.5 | `replica-build` | Personalized Puzzle Card + Dashboard | Spaced repetition, progress tracking |
| 3.6 | `replica-test` | Vitest + Playwright | Generate puzzles from sample game → verify solvable |

**REA Checkpoint** (after 3.1): `rea` Stockfish WASM performance profiling
**Goldfish Checkpoint** (after 3.5): `egm-review-loop` on mentor UX + puzzle pedagogy

---

### Phase 4: Social Feed & Polish

| Step | Tool/Skill | Language/Framework | Description |
|------|------------|-------------------|-------------|
| 4.1 | `replica-build` | Feed Card (S07) | Auto-play muted video preview, `prefers-reduced-motion` |
| 4.2 | `replica-design` | Design token audit | Contrast check, motion tokens, Board A11y fixes |
| 4.3 | `replica-diff` | Parity report | Feature matrix vs Chess.com (must/should/could) |
| 4.4 | `replica-test` | Lighthouse + Axe | Performance + Accessibility audit |

**Goldfish Checkpoint** (after 4.3): `egm-drift-report` — docs vs code alignment

---

### Phase 5: Launch Prep

| Step | Tool/Skill | Action | Output |
|------|------------|--------|--------|
| 5.1 | `replica-brand` | Name, logo, palette, voice guide | Brand kit (Figma + CSS vars) |
| 5.2 | `replica-launch` | Landing page, pricing, store listings | `/landing`, App Store metadata |
| 5.3 | `replica-deploy` | Vercel prod + Supabase prod + Restream prod | Live URL, monitoring (Sentry) |
| 5.4 | Paperclip Vision | Constitution + CEO agent setup | Self-governing project ops |

**Paperclip/CEO Setup:** Install `paperclip-vision` skill → run founder interview → generates `CONSTITUTION.md` → CEO agent monitors milestones, token burn, deploy health

---

## Skill/Tool Usage Matrix

| Skill/Tool | Phase 0 | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Phase 5 |
|------------|---------|---------|---------|---------|---------|---------|
| **Replica Skills** |
| `replica-build` | ✅ Scaffold | ✅ Core | ✅ Stream+Mentor | ✅ Replay+Puzzles | ✅ Feed | ✅ Brand/Launch |
| `replica-backend` | | ✅ Auth+Socket | ✅ Restream API | ✅ Puzzle API | | |
| `replica-design` | | | | | ✅ Tokens/Feed | ✅ Brand |
| `replica-diff` | | | | | ✅ Parity | |
| `replica-test` | | ✅ E2E | ✅ Stream E2E | ✅ Puzzle tests | ✅ A11y/Perf | |
| `replica-brand` | | | | | | ✅ Brand kit |
| `replica-launch` | | | | | | ✅ Landing |
| `replica-deploy` | | | | | | ✅ Deploy |
| `replica-entrepreneur` | | | | ✅ Review mining | | |
| **EGM Skills** |
| `egm-review-loop` | | ✅ Post-slice | ✅ Stream+Mentor | ✅ Replay+Puzzles | ✅ Feed | ✅ Pre-launch |
| `egm-drift-report` | | | | | ✅ Docs↔Code | |
| `egm-draft` | | | | | | ✅ Final RFC |
| `paperclip-vision` | | | | | | ✅ Constitution |
| **REA** |
| `rea` (analysis) | | | ✅ MediaRecorder | ✅ Stockfish WASM | | |
| **Connectors/Tools** |
| GitHub CLI | ✅ | | | | | |
| Vercel CLI | ✅ | | | | | ✅ |
| Supabase CLI | ✅ | | | | | |
| Restream SDK | | | ✅ | | | |
| Stockfish.js | | | | ✅ | | |
| Playwright | | ✅ | ✅ | ✅ | ✅ | |
| Vitest | | ✅ | ✅ | ✅ | ✅ | |

---

## Pre-Approvals Needed (External Dependencies)

| Dependency | Source | Approval Needed |
|------------|--------|-----------------|
| **Restream API** | https://restream.io/developers | API key application |
| **Stockfish.js** | https://github.com/nmrugg/stockfish.js | npm install (MIT) |
| **chessboardjsx** | https://github.com/chessboardjsx/chessboardjsx | npm install (MIT) |
| **chess.js** | https://github.com/jhlywa/chess.js | npm install (BSD-3) |
| **Paperclip Vision** | https://github.com/aronprins/paperclip-vision | Skill install |
| **Lucide Icons** | https://lucide.dev | npm install (MIT) |

---

## Monitoring & Governance (Paperclip/CEO)

After Phase 5.4, the **Paperclip Vision** skill will:
1. Interview you (founder) → generate `CONSTITUTION.md` with mission, values, decision rights
2. Deploy **CEO Agent** that:
   - Monitors token burn rate per phase
   - Tracks milestone completion vs plan
   - Alerts on scope creep (new features not in `features.csv`)
   - Runs weekly `egm-drift-report` (docs vs code)
   - Approves/blocks deployments via `replica-deploy` gate

**Install:** `git clone https://github.com/aronprins/paperclip-vision ~/.claude/skills/paperclip-vision`

---

## Go/No-Go Gates

| Gate | Criteria | Decision |
|------|----------|----------|
| **Post-Phase 1** | Login → Game → Moves sync <200ms | Go / Refactor Socket.IO |
| **Post-Phase 2** | Go Live → YouTube URL works, Mentor sees board | Go / Fix Restream |
| **Post-Phase 3** | Puzzle generated from mistake, solvable in <3 moves | Go / Tune generator |
| **Post-Phase 4** | Lighthouse >90, Axe 0 critical, Diff >80% must-haves | Go / Polish |
| **Pre-Launch** | Paperclip Constitution signed, CEO agent green | Launch |

---

## Token/Time Estimates

| Phase | Est. Dev Time | Est. AI Tokens | Primary Cost Driver |
|-------|--------------|----------------|---------------------|
| 0 | 4 hrs | 50k | Scaffold + config |
| 1 | 24 hrs | 800k | Socket.IO + chess.js integration |
| 2 | 32 hrs | 1.2M | MediaRecorder + Restream + Mentor sync |
| 3 | 24 hrs | 800k | Stockfish + Puzzle generation |
| 4 | 16 hrs | 400k | A11y fixes + parity |
| 5 | 16 hrs | 300k | Brand + Deploy + Paperclip |
| **Total** | **~116 hrs** | **~3.5M** | **Phase 2 (streaming complexity)** |

---

## Next Immediate Action

**Start Phase 0** — I'll run `replica-build` to scaffold the Next.js project with all dependencies configured.

**Do you approve starting Phase 0?** (This will create the repo structure, install deps, run Supabase migrations)