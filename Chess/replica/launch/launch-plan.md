# ChessStream Launch Plan

## Pre-Launch (Weeks -4 to 0)

### Week -4: Beta List & Analytics
- [ ] Deploy beta to staging
- [ ] Set up analytics (PostHog/Mixpanel) + error tracking (Sentry)
- [ ] Create beta waitlist form (Framer/Typeform)
- [ ] Invite 50 beta users from:
  - Chess.com Reddit r/chess power users
  - Lichess Discord power users
  - Chess Twitter creators
  - Streamer discords
- [ ] Set up error tracking (Sentry) + performance monitoring

### Week -3: Beta Testing & Feedback
- [ ] Onboard 50 beta users
- [ ] Daily feedback collection (Typeform + Discord)
- [ ] Fix critical bugs (P0/P1)
- [ ] Collect testimonials (with permission)
- [ ] Set up Product Hunt draft

### Week -2: Polish & Store Prep
- [ ] App Store Connect setup (screenshots, privacy labels, age rating)
- [ ] Play Console setup (data safety, screenshots, rating)
- [ ] Privacy policy + Terms of Service published
- [ ] Support email + in-app help
- [ ] Analytics events verified (signup, game_start, stream_start, mentor_book)

### Week -1: Launch Prep
- [ ] Product Hunt post finalized
- [ ] Hacker News post drafted
- [ ] Reddit posts scheduled (r/chess, r/anarchychess, r/streaming)
- [ ] Twitter/X thread scheduled
- [ ] Email to waitlist: "Launching tomorrow"
- [ ] Press kit ready (logo, screenshots, one-pager)
- [ ] 10 power users identified for personal outreach

---

## Launch Day (Day 0)

### Morning (9 AM EST)
- [ ] Deploy to production (Vercel + Supabase + Restream)
- [ ] Submit to Product Hunt (9 AM EST)
- [ ] Post Hacker News (9:15 AM)
- [ ] Post Reddit r/chess + r/anarchychess (9:30 AM)
- [ ] Tweet thread (10 AM)
- [ ] Email waitlist (10:30 AM)
- [ ] DM 10 power users personally

### Day 0 Monitoring
- [ ] Sentry error rate < 1%
- [ ] Signup conversion > 5%
- [ ] Stream start success rate > 95%
- [ ] Support response < 2 hours

---

## Post-Launch (Days 1-30)

### Week 1: Stabilize
- [ ] Daily standup on metrics
- [ ] Fix P0/P1 bugs within 4 hours
- [ ] Respond to all support tickets < 4 hours
- [ ] Product Hunt follow-up (comment on every comment)
- [ ] Collect 10 video testimonials

### Week 2: Growth
- [ ] Launch week 2 email: "Your first week on ChessStream"
- [ ] Reddit AMA (r/chess)
- [ ] Partner with 3 chess streamers for co-streams
- [ ] First mentor earnings report published

### Week 3-4: Scale
- [ ] SEO content: "How to stream chess", "Best chess mentors"
- [ ] Partner with 2 chess clubs for club tournaments
- [ ] First mentor earnings report published
- [ ] Influencer outreach (5 chess YouTubers)

---

## First 10 Users to Talk To (by hand)

| User | Platform | Why |
|------|----------|-----|
| @ChessBrah | Twitch/YouTube | Top streamer, community builder |
| @GothamChess | YouTube | Largest chess channel |
| @AnnaCramling | Twitch/YouTube | Woman GM, streamer |
| @BotezLive | Twitch | Sister duo, community |
| @EricRosen | Twitch | IM, entertaining streamer |
| @NemoZhou | Twitch | WGM, variety streamer |
| @Danya | Twitch | GM, high-level content |
| @NemoZhou | Twitch | WGM, variety |
| @ItsAndre | Twitch | High-rated, educational |
| @ChessNetwork | YouTube | Educational content |

**Outreach script:** "Hey [name], we built ChessStream - play chess, stream to YouTube in one click, get AI mentor analysis. No OBS needed. Want to try the beta? Happy to set up a call."

---

## Communities to Engage

| Community | Approach |
|-----------|----------|
| r/chess (1.2M) | Share launch post, answer questions |
| r/anarchychess (400k) | Meme-friendly announcement |
| r/streaming (200k) | Technical deep-dive |
| Chess.com forums | Power users |
| Lichess Discord | Open-source advocates |
| Twitch Chess directory | Streamers |
| Discord: Chess.com, Lichess, Chess.com/Clubs | Community managers |

---

## Analytics to Track (Day 1-30)

| Metric | Target | Tool |
|--------|--------|------|
| Signups | 1,000 week 1 | PostHog |
| Activation (first game) | > 60% | PostHog |
| Stream starts | 100/day | Custom |
| Stream success rate | > 95% | Custom |
| Mentor bookings | 10/week | Custom |
| Retention D1/D7/D30 | 40%/20%/10% | PostHog |
| Support tickets | < 50/week | Linear |
| Error rate | < 1% | Sentry |

---

## Rollback Plan

If critical issues:
1. Feature flag: `STREAMING_ENABLED=false` → disables streaming
2. Feature flag: `MENTOR_ENABLED=false` → disables mentor
3. Feature flag: `TOURNAMENTS_ENABLED=false` → disables tournaments
4. Full rollback: `vercel rollback` + `supabase db reset` (last resort)

---

## Success Criteria (Month 1)

| Metric | Target |
|--------|--------|
| Registered users | 5,000 |
| Active streamers | 200 |
| Mentor sessions booked | 100 |
| Clubs created | 100 |
| Tournaments run | 50 |
| Monthly revenue | $5,000 |