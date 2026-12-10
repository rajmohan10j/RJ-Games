# ChessStream — Company Vision

**Version:** 1.0
**Date:** 2026-12-10
**Author:** Founder (Raj)
**Status:** Active — This document is the company constitution. The CEO agent reads this every heartbeat.

---

## 1. The Big Picture

### Ultimate Goal
**Primary business (main focus).** ChessStream is the founder's primary business — a chess platform that unifies live play, native YouTube streaming, and AI mentor analysis into a single cohesive product. The goal is to build a sustainable, profitable chess platform that serves players, streamers, and learners as one unified ecosystem.

### 12-Month Destination
**Profitable enough to hire humans.** Within 12 months, ChessStream will be profitable enough to hire human specialists (content, community, support) while the AI agent team handles the bulk of operations. The goal is $15K+/month in recurring revenue with 5,000+ registered users and 200+ active streamers.

---

## 2. Revenue & Customers

### Pricing Model
**Tiered SaaS subscription** with a permanent free tier:

| Tier | Monthly | Annual | Target User |
|------|---------|--------|-------------|
| **Free** | $0 | $0 | Casual players, learners |
| **Pro** | $8/mo | $96/yr ($80 effective) | Serious players, streamers |
| **Mentor** | $25/mo | $300/yr | Serious improvers, mentors |

- Free tier is permanent (Lichess model — core chess is a public good)
- Pro unlocks streaming, advanced analytics, tournament creation
- Mentor adds mentor marketplace, personalized puzzles, earnings dashboard
- Annual billing = 2 months free; one-click cancel; no dark patterns

### Revenue Target (12 Months)
**€15K+/month** (≈ $16K+/month) in recurring revenue by month 12.

### Ideal Customer (Primary → Secondary)
1. **Primary:** Serious chess improvers (1500-2200 rating) who stream or want to stream — they need streaming + mentor analysis
2. **Secondary:** Chess streamers (Twitch/YouTube) who want native streaming without OBS
3. **Tertiary:** Club organizers & tournament directors who need bracket tools + streaming
4. **Quaternary:** Casual players who want daily chess + puzzles + mentor access

**Primary marketing target:** Serious improvers who stream (1500-2200 rating). They feel the pain of OBS + chess client + chat fragmentation most acutely.

---

## 3. Growth & Marketing

### Growth Channels (Priority Order)
1. **Community presence** — Reddit (r/chess, r/anarchychess), Discord (Chess.com, Lichess, Chess.com/Clubs), chess Twitch discords
2. **Partnerships** — Co-streams with 3 chess streamers (GothamChess, BotezLive, EricRosen), club tournament partnerships
3. **YouTube content** — "How to stream chess," "Best chess mentors," tournament recaps
5. **Affiliate/referral** — 20% revenue share for mentor referrals, 10% for Pro signups
6. **Paid ads** — Not planned (budget €0 organic only; paid only if CAC < $5)

### Marketing Budget
**€0 — organic only.** All growth through community, partnerships, content, and SEO. Paid ads only if CAC < $5 and LTV > $100.

### Sales Model
**Fully self-serve with optional demo call.** Users sign up, play, stream, book mentors — all without sales contact. Optional 15-min demo call for club/tournament organizers (high-touch segment). Mentor onboarding includes 15-min calibration call (human-assisted initially, AI later).

---

## 4. Product Direction

### Product Status
**Ongoing development — regular releases.** Core platform is sellable now (live chess, daily chess, streaming, mentor, clubs, tournaments, puzzles, replay). Roadmap is open: mobile apps, multi-platform streaming (Twitch/Facebook), advanced AI analysis, mobile apps, white-label for clubs.

### Pricing Structure
**€8–25/mo (mid-market).** Free tier anchors the bottom; Mentor tier at €25/mo targets serious improvers willing to pay for personalized coaching. Competitive with Chess.com ($10-50/mo) but includes streaming + mentor — a unique bundle.

---

## 5. CEO Autonomy

### What the CEO CAN do WITHOUT founder approval
- Publish blog posts and marketing content
- Create and assign tasks to agents
- Respond to customer inquiries (support tickets, Discord, email)
- Run A/B tests on landing page, pricing page, onboarding flow
- Post in communities (Reddit, Discord, Twitter/X) as ChessStream
- Reach out to potential partners/affiliates (streamers, clubs, coaches)
- Create new agents (research, content, support, analytics)
- Adjust A/B test parameters, feature flags
- Deploy to staging/production (with passing CI/CD)

### What MUST require founder approval
- Pricing changes (tiers, amounts, trial lengths)
- Product or code changes that alter core gameplay/streaming logic
- Any spending of money (> $100 single / $500 monthly)
- Legal/compliance decisions (GDPR, ToS, privacy policy)
- Issuing refunds or special deals (> $50)
- Hiring new agents that require new infrastructure/API keys
- Pricing tier changes, new tiers, removing tiers
- Stripe/webhook configuration changes
- Domain/DNS/SSL changes

### Reporting Cadence
**Weekly summary only** (every Monday 9 AM UTC). Format: 
- Key metrics (signups, activation, revenue, churn, stream hours, mentor hours)
- Top 3 wins, top 3 blockers
- Upcoming priorities (next 2 weeks)
- Escalation items requiring founder decision
- Sent via email + posted to founder's Notion/Slack

---

## 6. Vision & Identity

### Company We Admire
**Lichess** — for the "free forever" philosophy, open-source ethos, and community-first approach. ChessStream adopts the "core chess is free" philosophy but monetizes the *experience layer* (streaming, mentoring, tournaments) — not the game itself.

### 3-Month Success Signal
**Consistent organic traffic + multiple sales + positive feedback.** Specifically:
- 1,000+ registered users with >60% activation (first game played)
- 200+ active streamers/week
- 50+ mentor sessions booked
- Positive Reddit/Discord sentiment (>90% positive mentions)

### Non-Negotiable Values (Red Lines)
1. **Core chess is free forever** — never monetize the board, moves, or basic play
2. **Reputation first** — no spam, no shady tactics, no black-hat SEO, no dark patterns
3. **Quality over quantity** — fewer features, better execution; done beats perfect but only after research
4. **The AI team acts like owners, not employees** — they optimize for long-term value, not short-term metrics
4. **Done beats perfect — but only after research** — ship when confident, not when perfect
5. **User data sovereignty** — users own their games, data, and can export/delete anytime
6. **No dark patterns** — one-click cancel, clear renewals, no surprise charges

---

## 7. Operating Model: Research → Plan → Execute

**Core Principle:** Research informs the plan. The plan gates execution. Never execute without a researched plan.

### The Loop
```
Research → Plan → Execute → Observe → Research
```

### Concrete Example: Adding "Tournament Spectator Mode"
1. **Research** — Analyze Chess.com/Chess24 spectator features, survey 20 tournament organizers, check technical feasibility (WebRTC vs HLS latency)
2. **Plan** — Write spec: scope (live board + chat + moves), API endpoints, UI components, timeline (2 weeks), success metric (100+ concurrent spectators)
3. **Execute** — Build → test → deploy → monitor
4. **Observe** — Track concurrent viewers, latency, errors → feed back to Research

**Rule:** No code ships without a written plan that cites research. No plan is written without research. No feature ships without a success metric.

---

## 8. Organizational Structure

```
Founder (Raj)
  └── CEO Agent (strategic direction, decisions, escalations)
       └── Chief of Staff (CoS) Agent
            ├── Research Agent(s) — market, competitors, users, tech
            ├── Plan Agent(s) — specs, specs, specs
            ├── Execute Agents:
            │    ├── Frontend Agent (Next.js, React, Tailwind)
            │    ├── Backend Agent (Next.js API, Supabase, Socket.IO)
            │    ├── Streaming Agent (MediaRecorder, Restream, YouTube OAuth)
            │    ├── Mentor Agent (Stockfish, puzzles, annotations)
            │    ├── Community Agent (clubs, tournaments, chat)
            │    └── Content Agent (blog, landing, email, SEO)
            └── Support Agent (tickets, Discord, email)
```

### Key Roles
- **CEO** — Strategic direction, decisions, escalations, founder communication
- **CoS (Chief of Staff)** — Master calendar, Research→Plan→Execute pipeline, inter-agent coordination, daily report compilation, backlog management, agent onboarding
- **Research Agents** — Market, competitors, users, tech; produce Research Briefs
- **Plan Agents** — Write specs, acceptance criteria, acceptance tests
- **Execute Agents** — Write code, tests, deploy, monitor
- **Support Agent** — Tickets, Discord, email; escalates to CEO

### Hiring Protocol
- **CoS is Step 2 of CEO_BOOTSTRAP** (after reading VISION.md) — within CEO's mandate, no founder approval needed
- New Execute Agents created by CEO (within mandate)
- New Research/Plan Agents created by CEO (within mandate)
- Any agent needing new infrastructure/API keys → founder approval required

---

## 9. Financial Model

### Unit Economics (Target)
| Metric | Target |
|--------|--------|
| Pro LTV | €200+ |
| Mentor LTV | €500+ |
| CAC (organic) | < €5 |
| Payback period | < 2 months |
| Gross margin | > 85% |
| Monthly churn (Pro) | < 5% |
| Monthly churn (Mentor) | < 3% |

### Cost Structure (Monthly at Scale)
| Category | Monthly Cost |
|----------|--------------|
| Supabase (DB, Auth, Realtime, Storage) | €200 |
| Vercel (hosting, functions, bandwidth) | €150 |
| Restream API | €100 |
| Stripe fees (2.9% + €0.25) | Variable |
| Sentry/PostHog/analytics | €50 |
| Domain/SSL/email | €20 |
| **Total fixed** | **~€420/mo** |

### Break-Even
- **Break-even:** ~53 Pro subscribers OR 22 Mentor subscribers
- **Target month 12:** 500 Pro + 50 Mentor = €6,650/mo revenue

---

## 10. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| YouTube OAuth verification delays | High | High | Start verification early; fallback: manual stream key entry |
| Restream API changes / rate limits | Medium | High | Implement fallback: direct RTMP to YouTube |
| Stockfish WASM performance on mobile | Medium | Medium | Fallback: server-side evaluation API |
| Supabase rate limits / costs | Low | High | Monitor usage; implement caching; budget alerts |
| Stripe disputes/chargebacks | Low | Medium | Clear refund policy; Stripe Radar |
| YouTube/Twitch API rate limits | Medium | Medium | Implement exponential backoff; cache aggressively |
| Supabase outage | Low | Critical | Multi-region awareness; backup plan |
| Key person risk (founder) | Low | High | Document everything; CEO agent autonomy |

---

## 10. Go/No-Go Criteria (Pre-Launch)

| Criterion | Threshold | Status |
|-----------|-----------|--------|
| All MUST-haves implemented | 100% | ✅ Done |
| SHOULD-haves ≥ 75% | ≥ 75% | ✅ 89% |
| Playwright E2E tests passing | 100% | ⏳ Pending |
| Brand sweep clean | 100% | ✅ Done |
| Privacy/Terms live | Live | ⏳ Pending |
| Stripe live mode tested | Tested | ⏳ Pending |
| OAuth production verified | Verified | ⏳ Pending |
| Error rate < 1% | < 1% | ⏳ Pending |
| Stream success rate > 95% | > 95% | ⏳ Pending |

---

## Appendix: Key Metrics Dashboard (Post-Launch)

| Metric | Target | Tool |
|--------|--------|------|
| Signups/week | 1,000 | PostHog |
| Activation (first game) | > 60% | PostHog |
| Stream starts/week | 200 | Custom |
| Stream success rate | > 95% | Custom |
| Mentor sessions/week | 50 | Custom |
| Retention D1/D7/D30 | 40%/20%/10% | PostHog |
| Monthly churn (Pro) | < 5% | Stripe/PostHog |
| Monthly churn (Mentor) | < 3% | Stripe/PostHog |
| Error rate | < 1% | Sentry |
| Uptime | > 99.9% | Vercel/Sentry |

---

**End of VISION.md** — This document is the single source of truth for ChessStream's strategy. The CEO agent reads this every heartbeat. The CoS agent ensures all plans trace back to this vision. All agents operate under this constitution.