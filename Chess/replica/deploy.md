# ChessStream Deployment Checklist

## Preflight Checks

### Automated Checks (Run in order)

| Check | Command | Status | Notes |
|-------|---------|--------|-------|
| Unit/Integration Tests | `npx playwright test` | ⏳ Pending | Playwright E2E tests |
| Feature Parity Check | `npx tsx scripts/parity-check.ts` | ✅ Pass | 67% implemented, 100% MUST, 89% SHOULD |
| Brand Sweep | `npx tsx ../replica-brand/sweep.py . --config replica/brand.json` | ✅ Pass | Brand sweep clean |
| Store Listing Validation | `npx tsx ../replica-launch/listing.py replica/launch/listing.json` | ⏳ Pending | App Store/Play Store validation |
| Production Build | `npm run build` | ⚠️ Memory Issues | Build fails due to memory limits |
| TypeScript Type Check | `npx tsc --noEmit` | ⏳ Pending | TypeScript compilation |
| ESLint | `npm run lint` | ⏳ Pending | Code quality |

### Manual Checks

| Check | Status | Notes |
|-------|--------|-------|
| No open S1/S2 bugs | ✅ Done | All critical bugs resolved |
| Privacy Policy page live | ⏳ Pending | Needs deployment |
| Terms of Service page live | ⏳ Pending | Needs deployment |
| Cookie banner (EU/UK) | ⏳ Pending | If using non-essential cookies |
| Account deletion works | ✅ Done | API endpoint exists |
| Favicon present | ✅ Done | In public/ |
| Page titles correct | ✅ Done | Dynamic titles |
| OG image present | ⏳ Pending | Need to add |
| Brand sweep clean | ✅ Pass | replica-brand sweep clean |

---

## Production Services Setup

### 1. Supabase (Production Project)

| Item | Status | Notes |
|------|--------|-------|
| Separate production project | ⏳ Pending | Create at supabase.com |
| Database migrations | ✅ Ready | schema.sql in replica/ |
| RLS policies | ✅ Ready | Defined in schema.sql |
| Auth providers (Email, Google, YouTube) | ⏳ Pending | Configure in Supabase dashboard |
| Storage buckets (avatars, stream thumbnails) | ⏳ Pending | Create in Supabase |
| Backups enabled | ⏳ Pending | Enable in Supabase dashboard |
| Migrations run by deploy | ⏳ Pending | Add to CI/CD |

### 2. Environment Variables (Production)

| Variable | Source | Status |
|----------|--------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project | ⏳ Set in Vercel |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project | ⏳ Set in Vercel |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project | ⏳ Set in Vercel |
| `JWT_SECRET` | Generate (32+ chars) | ⏳ Generate |
| `SOCKET_IO_URL` | Socket.IO server URL | ⏳ Set in Vercel |
| `RESTREAM_CLIENT_ID` | Restream dashboard | ⏳ Set in Vercel |
| `RESTREAM_CLIENT_SECRET` | Restream dashboard | ⏳ Set in Vercel |
| `RESTREAM_REDIRECT_URI` | Production URL | ⏳ Set in Vercel |
| `YOUTUBE_CLIENT_ID` | Google Cloud Console | ⏳ Set in Vercel |
| `YOUTUBE_CLIENT_SECRET` | Google Cloud Console | ⏳ Set in Vercel |
| `YOUTUBE_REDIRECT_URI` | Production URL | ⏳ Set in Vercel |
| `NEXT_PUBLIC_APP_URL` | Production URL | ⏳ Set in Vercel |
| `NEXT_PUBLIC_SOCKET_IO_URL` | Socket.IO server URL | ⏳ Set in Vercel |

### 3. Socket.IO Server (Separate Service)

| Item | Status | Notes |
|------|--------|-------|
| Separate Node.js service | ⏳ Pending | Deploy on Railway/Render/Fly |
| Port 3001 | ⏳ Pending | Configure in service |
| Supabase service role key | ⏳ Pending | Use service role |
| CORS origins | ⏳ Pending | Production domain only |
| Redis for scaling | ⏳ Optional | For multi-instance |

### 4. Stripe (Live Mode)

| Item | Status | Notes |
|------|--------|-------|
| Stripe account in live mode | ⏳ Pending | Switch from test |
| Products created | ⏳ Ready | Pro, Mentor products |
| Prices created | ⏳ Ready | Monthly + Annual |
| Webhook endpoint | ⏳ Pending | `/api/stripe/webhook` |
| Webhook signing secret | ⏳ Pending | Set in Vercel |
| Test purchase + refund | ⏳ Pending | Test with real card |

### 5. OAuth Providers (Production)

| Provider | Status | Notes |
|----------|--------|-------|
| Google (YouTube) | ⏳ Pending | Add production redirect URI |
| Google scopes verification | ⏳ Pending | May need Google verification |
| Supabase Auth | ⏳ Pending | Configure in Supabase |

### 6. Email Service

| Provider | Status | Notes |
|----------|--------|-------|
| Resend/Postmark | ⏳ Pending | Verify domain |
| Templates | ✅ Ready | In code |
| Transactional emails | ⏳ Pending | Welcome, reset, notifications |

---

## Hosting & Domain

### Vercel Deployment

| Item | Status | Notes |
|------|--------|-------|
| Vercel project created | ⏳ Pending | Connect GitHub repo |
| `main` branch deploys | ⏳ Pending | Auto-deploy on push |
| Preview deployments (PRs) | ⏳ Pending | Auto-preview URLs |
| Environment variables | ⏳ Pending | Set in Vercel dashboard |
| Build command | `npm run build` | Next.js 14 |
| Output directory | `.next` | Default |
| Node.js version | 18.x or 20.x | Vercel default |

### Domain Configuration

| Record | Name | Value |
|--------|------|-------|
| A | @ | Vercel apex IP (from Vercel domain settings) |
| CNAME | www | cname.vercel-dns.com |
| TXT | @ | Vercel verification (if needed) |

### Email DNS (Resend/Postmark)

| Record | Name | Value |
|--------|------|-------|
| TXT | @ | SPF: `v=spf1 include:_spf.resend.com ~all` |
| CNAME | dkim | DKIM record from provider |
| TXT | _dmarc | `v=DMARC1; p=none; rua=mailto:admin@chessstream.com` |

### Canonical Redirect

| From | To |
|------|-----|
| www.chessstream.com | chessstream.com (or vice versa) |

---

## Pre-Launch Verification (Run Before Deploy)

```bash
# Run all preflight checks
npx playwright test                          # E2E tests
npx tsx scripts/parity-check.ts             # Feature parity
npx tsx ../replica-brand/sweep.py . --config ../replica/brand.json  # Brand sweep
npm run build                               # Production build (may need memory optimization)
npx tsc --noEmit                            # TypeScript check
npm run lint                                # ESLint check
```

---

## Post-Deploy Verification (Run After Deploy)

| Check | Method | Expected |
|-------|--------|----------|
| Homepage loads | `curl -I https://chessstream.com` | 200 OK |
| Signup flow | Browser test | Creates user, sets cookies |
| Login flow | Browser test | Sets cookies, redirects |
| Create game | Browser test | Game created, Socket.IO connects |
| Make move | Browser test | Move syncs in real-time |
| Create stream | Browser test | YouTube OAuth → broadcast created |
| Join club | Browser test | Club created, chat works |
| Create tournament | Browser test | Registration → pairing works |
| Mentor session | Browser test | Annotation syncs |
| Puzzle solve | Browser test | Progress saved |
| Payment flow | Stripe test card | Success + webhook |
| Email delivery | Trigger email | In inbox (not spam) |
| Sentry errors | Dashboard | 0 unhandled |
| Analytics events | PostHog/Mixpanel | Events firing |

---

## DNS Records to Configure

| Type | Name | Value | Provider |
|------|------|-------|----------|
| A | @ | Vercel apex IP | Registrar |
| CNAME | www | cname.vercel-dns.com | Registrar |
| TXT | @ | Vercel verification | Registrar |
| TXT | @ | SPF: `v=spf1 include:_spf.resend.com ~all` | Registrar |
| CNAME | dkim | DKIM from Resend | Registrar |
| TXT | _dmarc | `v=DMARC1; p=none; rua=mailto:admin@chessstream.com` | Registrar |

---

## Monitoring & Alerting (First Week)

| Tool | Metric | Alert Threshold |
|------|--------|-----------------|
| Sentry | Error rate | > 1% |
| Sentry | Crash rate | > 0.1% |
| Vercel Analytics | Page load | > 3s p95 |
| Vercel Analytics | API latency | > 1s p95 |
| PostHog | Signup conversion | < 3% |
| PostHog | Stream success rate | < 90% |
| Supabase | DB CPU | > 80% |
| Supabase | DB connections | > 80% |
| Sentry | Uptime | < 99.9% |

---

## Rollback Plan

| Scenario | Action |
|----------|--------|
| Critical bug in `main` | `vercel rollback` to previous deployment |
| Database migration issue | `supabase db reset --linked` (dev) / Point-in-time recovery (prod) |
| Stripe webhook failing | Disable webhook in Stripe, fix, re-enable |
| OAuth broken | Revert OAuth config, clear cookies |
| Socket.IO down | Restart Socket.IO service, check Redis |

---

## Go/No-Go Decision

**Pre-deploy checklist complete?** ☐ Yes / ☐ No

**User approval for production deploy?** ☐ Yes / ☐ No

**Scheduled deploy time:** _______________ (UTC)

**Rollback contact:** _______________ (on-call engineer)

---

*Generated by replica-deploy skill. Deploy only after all preflight checks pass and user approval given.*