# ChessStream MVP - Testing Guide

## Overview
This document outlines the testing strategy, environment setup, test cases, and bug reporting process for the ChessStream MVP release.

---

## Test Environment Setup

### 1. Local Development Testing

```bash
cd "C:/Users/Raj/Projects/ClaudeCode/Claude-Projects/Chess/apps/web"

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your test credentials:
# NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
# JWT_SECRET=your_jwt_secret_min_32_chars
# RESTREAM_CLIENT_ID=test_client_id
# RESTREAM_CLIENT_SECRET=test_client_secret
# RESTREAM_REDIRECT_URI=http://localhost:3000/api/auth/callback/restream
# YOUTUBE_CLIENT_ID=test_client_id
# YOUTUBE_CLIENT_SECRET=test_client_secret
# YOUTUBE_REDIRECT_URI=http://localhost:3000/api/auth/callback/youtube
# NEXT_PUBLIC_APP_URL=http://localhost:3000
# NEXT_PUBLIC_SOCKET_IO_URL=http://localhost:3001

# Start Socket.IO server (terminal 1)
npx tsx server/index.ts

# Start Next.js dev server (terminal 2)
npm run dev
# Runs on http://localhost:3000
# Socket.IO on http://localhost:3001
```

### 2. Test Accounts Setup

Create these test accounts in Supabase Auth or via the registration flow:

| Role | Email | Password | Purpose |
|------|-------|----------|---------|
| **Admin** | admin@test.chessstream.com | TestPass123! | Full access, can create tournaments, manage clubs |
| **Player 1** | player1@test.chessstream.com | TestPass123! | Regular player, rated ~1500 |
| **Player 2** | player2@test.chessstream.com | TestPass123! | Regular player, rated ~1600 |
| **Player 3** | player3@test.chessstream.com | TestPass123! | Daily chess player |
| **Mentor** | mentor@test.chessstream.com | TestPass123! | Mentor account with is_mentor=true |
| **Streamer** | streamer@test.chessstream.com | TestPass123! | Connected YouTube account |
| **Club Owner** | clubowner@test.chessstream.com | TestPass123! | Can create/manage clubs |
| **Tournament Org** | tourney@test.chessstream.com | TestPass123! | Can create/manage tournaments |

**Setup in Supabase:**
1. Go to Supabase Dashboard → Authentication → Users
2. Add each user with email/password
3. For mentor: Update profile `is_mentor = true`, add `mentor_bio`, `mentor_hourly_rate_cents`
4. For streamer: Connect YouTube OAuth in `/stream` page

---

## Test Scenarios

### Phase 1: Core Gameplay (Critical Path)

#### TC-001: User Registration & Login
| Step | Action | Expected |
|------|--------|----------|
| 1 | Navigate to `/login` | Page loads, form visible |
| 2 | Click "Create account" | Redirects to register |
| 3 | Fill email, password, username | Validation works |
| 3 | Submit | Account created, redirected to `/play` |
| 4 | Logout → Login | Successful login, cookies set |
| 4 | Refresh page | Session persists |

#### TC-002: Live Chess Game
| Step | Action | Expected |
|------|--------|----------|
| 1 | Login as Player 1 | On `/play` |
| 2 | Click "New Game" | Game created, matched with bot or Player 2 |
| 3 | Make move e2-e4 | Move appears, clock switches |
| 4 | Opponent moves | Board updates in real-time |
| 4 | Checkmate | Game ends, result shown |
| 5 | Chat message sent | Appears for both players |

#### TC-003: Daily Chess (Turn-based)
| Step | Action | Expected |
|------|--------|----------|
| 1 | Navigate to `/daily` | Game list visible |
| 2 | Click "New Game" | Modal opens with time controls |
| 3 | Select "3d" | Game created |
| 4 | Make move | Opponent has 3 days to respond |
| 4 | Hours remaining updates | Countdown works |

#### TC-004: Real-time Chat
| Step | Action | Expected |
|------|--------|----------|
| 1 | In game, open chat | Chat panel visible |
| 2 | Send message | Appears instantly for both |
| 2 | Emoji picker works | Emoji inserts |
| 3 | Link auto-links | Clickable |

### Phase 2: Streaming (Critical Path)

#### TC-005: YouTube OAuth & Go Live
| Step | Action | Expected |
|------|--------|----------|
| 1 | Navigate to `/stream` | Stream setup page |
| 2 | Click "Connect YouTube" | Redirects to Google OAuth |
| 3 | Grant permissions | Redirects back to `/stream?connected=youtube` |
| 4 | Click "Go Live" | MediaRecorder starts, "LIVE" badge |
| 5 | Check YouTube | Broadcast live on channel |

#### TC-006: Stream Viewing
| Step | Action | Expected |
|------|--------|----------|
| 1 | Open `/watch` | Live games listed |
| 2 | Click live game | Board + stream embed |
| 2 | Auto-play works | Muted preview plays |
| 3 | Chat works | Messages appear |

### Phase 3: Mentor System

#### TC-007: Mentor Observation
| Step | Action | Expected |
|------|--------|----------|
| 1 | Login as Mentor | `/mentor/dashboard` shows sessions |
| 2 | Join live game as observer | Read-only board, can annotate |
| 3 | Add annotation | Appears on student's board in real-time |
| 4 | Student sees annotation | Real-time sync |

#### TC-008: Post-Game Replay & Annotations
| Step | Action | Expected |
|------|--------|----------|
| 1 | Complete game | Game ends |
| 2 | Mentor adds annotations | Move slider shows annotations |
| 3 | Student views replay | Annotations visible on moves |
| 4 | Personalized puzzles generated | Appear in puzzle dashboard |

#### TC-009: Personalized Puzzles
| Step | Action | Expected |
|------|--------|----------|
| 1 | Student opens `/puzzle/dashboard` | Puzzles listed by status |
| 2 | Click "Solve" | Puzzle board loads |
| 3 | Make correct moves | Progress advances |
| 3 | Solve puzzle | Status → "solved", progress updates |

### Phase 4: Clubs & Tournaments

#### TC-009: Club Management
| Step | Action | Expected |
|------|--------|----------|
| 1 | Navigate to `/clubs` | Club list visible |
| 2 | Create club | Modal opens, creates club |
| 3 | Join public club | Added to members |
| 3 | Club chat works | Messages sync real-time |
| 4 | Create event | Appears in club events |

#### TC-010: Tournament Flow
| Step | Action | Expected |
|------|--------|----------|
| 1 | Navigate to `/tournaments` | List visible with filters |
| 2 | Create tournament (Swiss) | Creates, status "registration_open" |
| 2 | Register players | Players added |
| 3 | Close registration | Status → "in_progress" |
| 4 | Generate pairings | Pairings created for round 1 |
| 5 | Play games | Results update standings |
| 4 | Complete tournament | Winner declared |

### Phase 5: Clubs & Social

#### TC-011: Profile & Stats
| Step | Action | Expected |
|------|--------|----------|
| 1 | Visit `/profile` | Stats, ratings, recent games load |
| 2 | Edit profile | Avatar, bio update |
| 2 | View game history | Paginated, filterable |
| 3 | Rating graphs render | Charts display |

#### TC-012: Puzzles
| Step | Action | Expected |
|------|--------|----------|
| 1 | Visit `/puzzle/dashboard` | Puzzles listed by status |
| 2 | Solve puzzle | Hints work, solution reveals |
| 3 | Progress saves | Status updates to "solved" |
| 4 | Progress dashboard | Stats update |

---

## Bug Reporting Template

When reporting bugs, use this format:

```markdown
## Bug Report

**Title:** [Short descriptive title]

**Severity:** P0 (Critical) / P1 (High) / P2 (Medium) / P3 (Low)

**Environment:**
- OS: [Windows 11 / macOS / Linux]
- Browser: [Chrome 120 / Firefox 121 / Safari 17]
- Device: [Desktop / Mobile]
- User: [test account email]

**Steps to Reproduce:**
1. Go to [page]
2. Click [element]
3. Observe [behavior]

**Expected:** [What should happen]
**Actual:** [What actually happened]

**Screenshots/Video:** [Attach if possible]

**Console Errors:** [Paste any console errors]

**Network Tab:** [Failed requests if any]

**Steps to Reproduce (minimal):** [Minimal steps]
```

---

## Test Execution Checklist

### Pre-Test Setup
- [ ] All test accounts created in Supabase
- [ ] YouTube OAuth test app configured
- [ ] Restream test account configured
- [ ] Socket.IO server running on port 3001
- [ ] Next.js dev server running on port 3000
- [ ] Supabase project connected
- [ ] Test data seeded (games, puzzles, tournaments)

### Test Execution
- [ ] Phase 1: Core Gameplay (TC-001 to TC-004)
- [ ] Phase 2: Streaming (TC-005 to TC-006)
- [ ] Phase 3: Mentor (TC-007 to TC-009)
- [ ] Phase 4: Clubs & Tournaments (TC-009 to TC-010)
- [ ] Phase 5: Profile & Puzzles (TC-011 to TC-012)

### Regression Testing
- [ ] Run Playwright E2E tests: `npm run test:e2e`
- [ ] Run unit tests: `npm test`
- [ ] Accessibility audit: `npm run test:a11y` (if configured)

---

## Bug Triage Process

| Severity | Response Time | Examples |
|----------|---------------|----------|
| **P0 - Critical** | 1 hour | Data loss, security, auth broken, payments broken |
| **P1 - High** | 4 hours | Core feature broken, streaming fails, auth broken |
| **P2 - Medium** | 24 hours | UI bugs, minor feature issues, UI glitches |
| **P3 - Low** | 1 week | Cosmetic, minor UX, enhancement requests |

---

## Test Account Credentials (For Testers)

```
Admin: admin@test.chessstream.com / TestPass123!
Player 1: player1@test.chessstream.com / TestPass123!
Player 2: player2@test.chessstream.com / TestPass123!
Mentor: mentor@test.chessstream.com / TestPass123!
Streamer: streamer@test.chessstream.com / TestPass123!
Club Owner: clubowner@test.chessstream.com / TestPass123!
Tournament Org: tourney@test.chessstream.com / TestPass123!
```

**Note:** All passwords are `TestPass123!` for testing. Change in production.

---

## Test Reporting

### Daily Test Report Template
```
Date: YYYY-MM-DD
Tester: [Name]
Phase: [1-5]
Tests Run: [X]/[Total]
Passed: [X]
Failed: [Y]
Blocked: [Z]

Critical Bugs:
- [Bug ID] - [Title] - P0/P1

Notes:
- [Any observations]
```

---

## Sign-off Criteria for Production Release

- [ ] All P0/P1 bugs fixed
- [ ] All Phase 1-5 tests pass
- [ ] Playwright E2E tests pass
- [ ] Accessibility audit passes (Axe)
- [ ] Performance: Page load < 3s, API < 500ms
- [ ] Stream success rate > 95%
- [ ] Error rate < 1% (Sentry)
- [ ] All test accounts cleaned up
- [ ] Production deploy checklist complete (deploy.md)

---

## Contact

**Test Lead:** [Assigned Tester]
**Dev Lead:** [Assigned Developer]
**Escalation:** [Slack channel / Email]

---

*Generated for ChessStream MVP Testing Release*
*Version 1.0 | 2026-12-10*