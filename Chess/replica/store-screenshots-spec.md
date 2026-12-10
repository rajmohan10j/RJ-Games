# ChessStream Store Screenshots Specification

**Platform:** iOS App Store + Google Play Store
**App Name:** ChessStream
**Category:** Games > Board

---

## Required Screenshot Sizes

### iOS App Store (App Store Connect)

| Device | Size (px) | Orientation | Required |
|--------|-----------|-------------|----------|
| iPhone 6.7" | 1290 x 2796 | Portrait | Required |
| iPhone 6.5" | 1242 x 2688 | Portrait | Required |
| iPhone 5.5" | 1242 x 2208 | Portrait | Required |
| iPad Pro 12.9" | 2048 x 2732 | Portrait | Required |
| iPad Pro 12.9" | 2732 x 2048 | Landscape | Optional |

### Google Play Store (Play Console)

| Device | Size (px) | Orientation | Required |
|--------|-----------|-------------|----------|
| Phone | 1080 x 1920 | Portrait | Required |
| Phone | 1920 x 1080 | Landscape | Required |
| 7" Tablet | 1200 x 1920 | Portrait | Optional |
| 10" Tablet | 1600 x 2560 | Portrait | Optional |

---

## Required Screenshots (Minimum 3, Max 10 per platform)

### Core Set (Required for both stores)

| # | Screen | Description | Key Elements to Show |
|---|--------|-------------|---------------------|
| **1** | **Landing / Play** | Hero + "Play" CTA | Logo, headline "Your move. Live.", Play button, feature highlights |
| **2** | **Live Game (Play)** | Board mid-game, clocks, chat | Board, clocks, move list, chat, "Go Live" button |
| **3** | **Streaming (Go Live)** | YouTube OAuth flow → Live badge | YouTube button, "Go Live", LIVE badge, viewer count |
| **4** | **Mentor (Replay/Annotations)** | Annotated replay | Move slider, engine eval, mentor annotations (mistake/good), suggested moves |
| **5** | **Daily Chess** | Game list + time remaining | Game cards with hours/days remaining, "Your Turn" badge |
| **6** | **Tournaments** | Tournament list + bracket | Format badges, prize pool, register button, live bracket |
| **7** | **Clubs** | Club list + detail | Club cards, join button, member count, chat preview |
| **8** | **Puzzles** | Puzzle solving | Board, hints, solution reveal, progress bar |
| **8** | **Profile** | Stats, games, streams | Rating cards, streak, win rate, recent games |
| **10** | **Watch / Spectate** | Live feed + auto-play | Live cards, viewer count, auto-play preview |

---

## Detailed Screenshot Specs

### 1. Landing / Play (Hero)
- **Device:** iPhone 6.7" (1290x2796)
- **Content:** Full hero section visible
- **Must include:** Logo, headline "Your move. Live.", "Play" button, 3 feature cards, footer
- **State:** Clean, no notifications, 100% battery, 9:41 AM

### 2. Live Game - Play (Core Gameplay)
- **Device:** iPhone 6.7"
- **Content:** Mid-game position (move 15), both clocks running
- **Visible:** Board, both clocks (white: 2:15, black: 1:45), move list (12 moves), chat (2 messages), "Go Live" button
- **State:** White to move, not check, last move highlighted (e2-e4)

### 3. Streaming - Go Live (Key Differentiator)
- **Step 1:** Stream Setup page - YouTube connected, "Go Live" button prominent
- **Step 2:** Live game with "● LIVE" badge pulsing red
- **Stream preview:** Mini preview in sidebar showing YouTube embed
- **Viewer count:** "127 viewers" updating

### 4. Mentor - Annotated Replay (Key Differentiator)
- **Board:** Position after move 23, last move highlighted
- **Move slider:** At move 23, with annotation markers (red dots)
- **Annotation panel:** Open on right, showing:
  - "💥 Blunder on move 23: Qxd5?!" (red)
  - "✨ Good move: 12. Nf3!" (green)
  - "💡 Alternative: 15... Bf5" (blue)
  - "💡 Explanation: 18... Nd7 prevents..." (amber)
- **Move slider:** Drag handle at move 23
- **Engine eval:** +2.34 for White

### 5. Daily Chess
- **List view:** 4 game cards showing
  - "vs HikaruFan99 • 3d • Your turn • 2d 14h left"
  - "vs MagnusCarlsenFan • 7d • Their turn • 5d 3h left"
  - "vs DailyGrind • 1d • Your turn • 18h left"
  - "vs ChessMaster2024 • 14d • Their turn • 12d 4h left"
- Each card: time remaining badge (green/yellow/red), "Your Turn" badge

### 6. Tournaments
- **List view:** 3 tournament cards
  - "Saturday Swiss Open" • Swiss • 3+2 • 64 max • $500 • Register
  - "Blitz Arena" • Arena • 3+0 • Unlimited • Free • Live
  - "Club Championship" • Round Robin • 15+10 • 8 players • In Progress
- **Detail view:** One tournament open
  - Info panel: format, time control, prize, rounds
  - "Register" button (if registration_open)
  - Bracket visualization (Swiss: pairings list; RR: cross-table; Elim: bracket tree)

### 7. Clubs
- **List view:** 3 club cards
  - "ChessStream Academy" • 247 members • Public • Join
  - "Blitz Addicts" • 1,247 members • Public • Joined
  - "Daily Grinders" • 89 members • Private • Request Invite
- **Detail view (Blitz Addicts):** Header (banner, avatar, 1,247 members), tabs (Overview, Members, Chat, Events), member list with roles, chat preview

### 8. Puzzles
- **Dashboard:** Filter tabs (All/New/Attempted/Solved/Mastered), puzzle cards
- **Solving view:** Board position, "Find the best move", hint button, progress bar (3/5), timer
- **Solution reveal:** Green checkmarks on solution moves, "Solved!" animation

### 9. Profile
- **Header:** Avatar, username, title (FM), ratings (Blitz 2147, Bullet 2089, Rapid 2234), streak badges
- **Stats row:** 1,247 games • 1,042 wins • 68.4% • 12 streak
- **Tabs:** Stats / Games / Streams / Puzzles
- **Games tab:** 5 recent games with result badges (W/L/D), time control, opponent

### 10. Watch / Spectate
- **Feed:** 3 live game cards auto-playing muted
  - Card 1: "Hikaru vs Magnus" • 12,543 viewers • 3+2 • Live board preview
  - Card 2: "GothamChess vs Anna" • 8,921 viewers • 5+3 • Live board preview
  - Card 3: "BotezLive vs ChessBrah" • 5,634 viewers • 10+0 • Live board preview
- **Auto-play:** First card playing muted, pause on hover

---

## Screenshot Capture Checklist

### Pre-Capture Setup
- [ ] Clean browser profile (no extensions visible)
- [ ] 1920x1080 Chrome window (or device simulator)
- [ ] Hide bookmarks bar, extensions, dev tools
- [ ] Disable browser notifications
- [ ] System time: 9:41 AM, 100% battery, full signal
- [ ] Light/dark mode: Dark (matches app theme)
- [ ] Chrome DevTools: Device toolbar active

### Capture Process
- [ ] Use Chrome DevTools Device Toolbar
- [ ] Set device: iPhone 15 Pro Max (1290x2796) for iOS
- [ ] Set device: Pixel 7 Pro (1080x2400) for Android
- [ ] Capture each screen at 2x scale (Retina)
- [ ] Save as PNG (lossless)
- [ ] Name format: `01-landing-iphone67.png`, `02-play-iphone67.png`, etc.
- [ ] Verify no UI chrome (address bar, tabs) in capture

### Post-Processing
- [ ] Crop to exact device dimensions
- [ ] Verify no browser chrome in capture
- [ ] Verify text is readable at 1x zoom
- [ ] Check color accuracy (dark theme #0d1117 background)
- [ ] Compress with TinyPNG (lossless)
- [ ] Rename: `ios-01-landing.png`, `android-01-landing.png`, etc.

---

## File Naming Convention

```
{platform}-{number:02d}-{screen-name}.png

Examples:
ios-01-landing.png
ios-02-play.png
ios-03-stream.png
ios-04-mentor.png
ios-05-daily.png
ios-06-tournaments.png
ios-07-clubs.png
ios-08-puzzles.png
ios-09-profile.png
ios-10-watch.png

android-01-landing.png
android-02-play.png
...
```

---

## App Store Connect / Play Console Upload

### App Store Connect (iOS)
1. App Store Connect → My Apps → ChessStream → App Store → Screenshots
2. Drag/drop 1290x2796 screenshots for 6.7"
3. Duplicate for 6.5", 5.5", iPad Pro (auto-scaled)
4. Add captions (optional but recommended):
   - "Play blitz, bullet, rapid — real-time, zero lag"
   - "One-click YouTube Live streaming — no OBS needed"
   - "AI mentor analyzes your games in real-time"

### Play Console (Android)
1. Play Console → ChessStream → Store Listing → Graphics
2. Phone screenshots: 1080x1920 (portrait)
3. 7" tablet: 1200x1920 (optional)
4. 10" tablet: 1600x2560 (optional)
5. Add feature graphic: 1024x500 (required)
5. Add TV banner: 1280x720 (optional)

---

## Promotional Assets (Required)

| Asset | Size | Format | Notes |
|-------|------|--------|-------|
| **App Icon** | 1024x1024 | PNG | No transparency (iOS), rounded by store |
| **Feature Graphic** | 1024x500 | PNG/JPG | Required for Google Play |
| **App Store Icon** | 1024x1024 | PNG | No transparency, iOS rounds corners |
| **Promo Banner (iOS)** | 1200x630 | PNG/JPG | For App Store featuring |
| **TV Banner** | 1920x1080 | PNG/JPG | For Apple TV |
| **Promo Video** | 15-30 sec | MP4 | Optional but recommended |

---

## Localization (Future)

| Language | Priority | Status |
|----------|----------|--------|
| English | Required | ✅ Base |
| Spanish | High | ⏳ Planned |
| French | High | ⏳ Planned |
| German | High | ⏳ Planned |
| Russian | Medium | ⏳ Planned |
| Chinese (Simplified) | Medium | ⏳ Planned |
| Portuguese | Low | ⏳ Planned |
| Japanese | Low | ⏳ Planned |

---

## Quality Checklist (Before Upload)

- [ ] All screenshots at exact required dimensions
- [ ] No browser chrome, address bar, or dev tools visible
- [ ] Dark theme consistent (#0d1117 background)
- [ ] Text readable at 1x zoom on device
- [ ] No placeholder text ("Lorem ipsum", "Test User")
- [ ] No personal data visible
- [ ] No debug/dev tools visible
- [ ] Status bar clean (9:41, 100%, full signal)
- [ ] No cookie banners, cookie notices
- [ ] No dev tools, React DevTools, Redux DevTools
- [ ] File size < 5MB each (App Store limit)
- [ ] PNG format (lossless)
- [ ] Named correctly per convention
- [ ] All 10 core screens captured per platform
- [ ] Feature graphic (1024x500) created
- [ ] App icon (1024x1024) uploaded
- [ ] Privacy policy URL working
- [ ] Support URL working

---

*Generated for ChessStream App Store / Play Store submission.*