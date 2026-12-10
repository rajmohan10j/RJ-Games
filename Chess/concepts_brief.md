# Chess.com Clone with Native Social Simulcasting

* **Author:** EGM Brainstorm
* **Date:** 2026-12-07

## Overview

A web-based chess application that clones Chess.com's core 1v1 gameplay (live blitz, bullet, rapid) while introducing a primary differentiator: **one-click native simulcasting to social streaming platforms** (YouTube Live, Facebook Live, Twitch) directly from the gameplay UI without requiring external broadcasting software like OBS.

## User-Locked Decisions

| # | Area | Decision |
|---|------|----------|
| 1 | Client Performance | **Primary: Full browser tab capture (canvas + webcam + mic). Fallback: Overlay mode on performance degradation.** |
| 2 | Platform Choice & Auth | **User picks platform in-app → in-app login (OAuth or email/password) → app auto-creates broadcast and retrieves stream key → app embeds livestream link + video preview directly in our interface → friends in network see it auto-play on swipe-down without clicking.** |
| 3 | Broadcast Latency | **Deferred decision — same as #1 strategy (primary/fallback pattern).** |
| 4 | Platform Quotas | **OAuth approval → auto-create broadcast via script → if denied, show manual workaround instructions.** |

## Updated Working Hypothesis

To minimize both AI token consumption and cloud infrastructure costs:

1. **Game State:** Represent board state via lightweight FEN strings and PGN move notation over WebSockets.
2. **Video Streaming:** Client-side browser WebRTC/MediaStream APIs for capture/encoding. Try full tab capture first; fall back to overlay mode if client performance degrades.
3. **Platform Integration:** OAuth2 flow where user grants app permission to create/manage broadcasts on their chosen platform; app feeds stream key back into game UI as a livestreaming link.
4. **Quota Handling:** Auto-create broadcast after OAuth approval; if user denies access, show manual instructions for creating a stream key on the platform.

## Open Stress-Test Questions & Unresolved Risks

1. **Client Resource Constraints:** Capturing board canvas + webcam + mic while maintaining real-time WebSocket game clocks may strain slower client devices. Fallback to overlay mode mitigates this but reduces viewer engagement.
2. **Broadcast Latency vs. Game Clock Sync:** Social streaming platforms (YouTube/Facebook) introduce 5–15 seconds of latency; chess moves occur in real time (<100ms). Streamers interacting with social chat will see board state ~10 seconds behind. No solution locked yet — this is a known UX gap.
3. **Simulcast Cost & Architecture:** Current decision is user-chosen single platform per stream (not simultaneous multi-destination). If multi-destination is needed later, either triple client upload bandwidth or require a cloud relay (adds cost).
4. **Third-Party API & Quota Constraints:** YouTube Live and Facebook Live APIs enforce strict OAuth2 scopes, stream key management, and daily quota limits. Manual workaround path required when OAuth is denied or quotas exhausted.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  * Clean-room web-based 1v1 chess engine (move validation, clock, FEN/PGN state).
  * Web-based streaming setup UI (platform selection, OAuth login, stream key retrieval).
  * App-provided livestreaming link to user's chosen platform.
  * Manual workaround instructions when OAuth is denied.
* **Out-of-Scope Non-Goals:**
  * Native mobile applications (iOS/Android).
  * Proprietary Chess.com content, video lessons, or titled player content.
  * Monetized tournament infrastructure or cloud video transcoding clusters for MVP.
  * Simultaneous multi-platform simulcasting (YouTube + Facebook + Twitch at once) for MVP.

## Alternatives Weighed

* **OBS / External Software Integration (Rejected):** Requires users to configure external software. Replaced by native in-browser broadcast.
* **Cloud Transcoding / Server-Side Simulcasting (Deferred):** Requires dedicated media server infrastructure. Deferred due to cost; MVP tests client-side single-destination streaming.
* **Manual Stream Key Entry Only (Rejected):** User manually creates broadcast on platform then copies key into app. Rejected in favor of OAuth auto-creation with manual fallback.