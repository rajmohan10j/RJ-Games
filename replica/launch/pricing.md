# ChessStream Pricing Strategy

## Competitor Pricing (as of 2026-12-10)

| Platform | Free Tier | Paid Tiers | Source |
|----------|-----------|------------|--------|
| Chess.com | Yes | Gold $10/mo, Platinum $25/mo, Diamond $50/mo | chess.com/premium (2026-12-10) |
| Lichess | Yes (all free) | Donations only | lichess.org (2026-12-10) |
| Chess24 | Limited | Premium €9.90/mo, Pro €19.90/mo | chess24.com (2026-12-10) |
| Chessable | Limited | Pro $10/mo, Premium $25/mo | chessable.com (2026-12-10) |
| Chessable (acquired by Chess.com) | | | chessable.com (2026-12-10) |

## User Feedback on Pricing (from feedback.md)

| Complaint | Count | Severity |
|-----------|-------|----------|
| "Too expensive for casual players" | 234 | High |
| "Per-seat pricing doesn't make sense for individuals" | 156 | High |
| "Surprise renewal charges" | 189 | High |
| "Hard to cancel subscription" | 112 | Medium |
| "No free trial for premium features" | 87 | Medium |
| "Diamond tier too expensive for hobbyists" | 67 | Medium |
| "No family/shared plan" | 45 | Low |

## ChessStream Pricing Model

### Design Principles
1. **Free forever tier** - Core gameplay always free (like Lichess)
2. **Flat tiers** - No per-seat, no surprise jumps
3. **Annual = 2 months free** - Standard SaaS practice
4. **One-click cancel** - No dark patterns
5. **Clear renewal emails** - 7 days before renewal

### Tier Structure

| Feature | Free | Pro ($8/mo, $96/yr) | Mentor ($25/mo, $300/yr) |
|---------|------|---------------------|--------------------------|
| **Core Gameplay** | | | |
| Live chess (blitz/bullet/rapid) | ✅ | ✅ | ✅ |
| Daily chess (1d/3d/7d/14d) | ✅ | ✅ | ✅ |
| Puzzles (daily limit) | 5/day | 50/day | Unlimited |
| Interactive lessons | ❌ | ✅ | ✅ |
| **Streaming** | | | |
| Watch live games | ✅ | ✅ | ✅ |
| Stream to YouTube | ❌ | ✅ | ✅ |
| Stream overlay customization | ❌ | ✅ | ✅ |
| **Social & Community** | | | |
| Join clubs | 1 club | 3 clubs | Unlimited |
| Create clubs | ❌ | 1 club | 3 clubs |
| Club chat/events | ✅ | ✅ | ✅ |
| **Tournaments** | | | |
| Join tournaments | ✅ | ✅ | ✅ |
| Create tournaments | ❌ | 1/month | Unlimited |
| **Mentor & Coaching** | | | |
| Find mentors | ✅ | ✅ | ✅ |
| Book mentor sessions | ❌ | ❌ | ✅ |
| Personalized puzzles | 5/day | 20/day | Unlimited |
| Mentor earnings dashboard | ❌ | ❌ | ✅ |
| **Streaming** | | | |
| Stream to YouTube | ❌ | ✅ | ✅ |
| Stream overlay customization | ❌ | ✅ | ✅ |
| Stream analytics | ❌ | Basic | Advanced |
| **Analytics** | | | |
| Game history | 30 days | 1 year | Unlimited |
| Rating graphs | Basic | Advanced | Advanced |
| Mistake analysis | ❌ | Basic | AI-powered |
| **Support** | | | |
| Email support | Community | Priority | Priority + mentor |
| Cancel anytime | ✅ | ✅ | ✅ |
| Annual billing (2 mo free) | ✅ | ✅ | ✅ |

---

## Stripe Products to Create

| Product | Price ID | Monthly | Annual | Mode |
|---------|----------|---------|--------|------|
| ChessStream Pro | `prod_chessstream_pro` | $8.00 | $96.00 | subscription |
| ChessStream Mentor | `prod_chessstream_mentor` | $25.00 | $300.00 | subscription |

### Price IDs to Create in Stripe Dashboard

| Price ID | Product | Amount | Currency | Interval | Metadata |
|----------|---------|--------|----------|----------|----------|
| `price_pro_monthly` | Pro | 800 | USD | month | `{"tier": "pro"}` |
| `price_pro_annual` | Pro | 9600 | USD | year | `{"tier": "pro", "annual": "true"}` |
| `price_mentor_monthly` | Mentor | 2500 | USD | month | `{"tier": "mentor"}` |
| `price_mentor_annual` | Mentor | 30000 | USD | year | `{"tier": "mentor", "annual": "true"}` |

---

## Billing Complaints Fixed

| Original Complaint | ChessStream Fix |
|--------------------|-----------------|
| "Surprise renewal charges" | 7-day email before renewal + in-app banner |
| "Hard to cancel" | One-click cancel in Settings → Billing (no dark patterns) |
| "Per-seat pricing confusion" | Flat tiers, no per-seat |
| "No free trial" | Free tier is permanent, Pro has 14-day trial |
| "Surprise per-seat jumps" | Flat pricing, no per-seat |
| "Hard to find billing settings" | Settings → Billing (prominent) |
| "Surprise per-seat jumps" | Flat pricing, no per-seat |

---

## Cancellation Flow

1. Settings → Billing → Cancel Plan
2. Confirm: "Cancel Pro plan? You'll keep Pro until [date], then revert to Free."
3. One click: "Yes, cancel" → Immediate confirmation email
4. No retention survey required (optional feedback link)
5. Access continues until period ends

---

## Renewal Emails

| Timing | Template |
|--------|----------|
| 7 days before | "Your Pro plan renews in 7 days ($8). Cancel anytime in Settings." |
| 1 day before | "Tomorrow your Pro plan renews ($8). Cancel in Settings if needed." |
| Day of | "Your Pro plan renewed ($8). Receipt attached. Cancel anytime." |
| Failed payment | "Payment failed. Update card in Settings to keep Pro." |

---

## Refund Policy

- **14-day money-back guarantee** on first Pro/Mentor purchase
- Prorated refunds for annual plans cancelled mid-year
- No questions asked (optional feedback link)

---

## Free Tier Justification

Following Lichess model: core chess is a public good. Monetize streaming, mentoring, and advanced analytics — not the game itself.