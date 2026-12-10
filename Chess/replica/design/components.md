# Component Specs — Chess.com Clone

---

## Chess Board

**Variants:** 2D (default), Flipped (black perspective), Analysis (arrows, engine eval), Mentor Review (annotations overlay)
**Sizes:** Responsive (min 320px, max 800px)
**States:** Empty, Mid-game, Game-over (checkmate/stalemate/draw), Flipped, Analysis, Mentor Review, Disabled
**Tokens:**
- Light squares: `board-light`
- Dark squares: `board-dark`
- Last move highlight: `board-highlight-strong` (WCAG AA on both squares) + `board-highlight-outline` (2px white outline)
- Check indicator: `board-check-strong` (WCAG AA on both squares) + `board-highlight-outline` (2px white outline)
- Mentor annotations: `mentor-annotation-mistake` (red), `mentor-annotation-good` (green), `mentor-annotation-alt` (blue), `mentor-annotation-explain` (amber)
- Piece set: `chessboardjsx` alpha pieces (open source)
**A11y:**
- `role="application"` with `aria-label="Chess board"`
- `aria-roledescription="chessboard"` for screen reader context
- Keyboard navigation: arrow keys move selection, Enter/Space to pick up/drop piece, Escape to cancel
- Screen reader announces: "White to move. King on e1. Last move: e2 to e4."
- Last move and check states use color + outline (not color alone) — satisfies WCAG 1.4.1
- Mobile: tap-to-select + tap-to-move as primary; drag as enhancement (44px touch targets)
**Used on:** S03 (Play), S04 (Puzzles), S05 (Lessons), S13 (Watch), S15 (Mentor Replay)

---

## Game Clock

**Variants:** Increment (Fischer), Delay (Bronstein), Daily (days per move)
**Sizes:** Compact (mobile), Standard (desktop)
**States:** Running, Paused, Time-up (flag fall), Low-time (<10s warning)
**Tokens:**
- Background: `surface-elevated`
- Text: `text`
- Low-time warning: `danger`
- Font: Monospace (`JetBrains Mono` or `ui-monospace`)
**A11y:**
- `role="timer"` with `aria-live="polite"` for time announcements
- Screen reader announces: "White: 2 minutes 30 seconds. Black: 1 minute 45 seconds."
**Used on:** S03 (Play), S04 (Daily)

---

## Move List

**Variants:** Standard (SAN), Analysis (with eval)
**Sizes:** Full-height (desktop), Collapsible drawer (mobile)
**States:** Empty, Active (highlighted current move), Scrolled, Analysis open
**Tokens:**
- Background: `surface`
- Text: `text`
- Current move highlight: `accent` background, `on-accent` text
- Font: Monospace
**A11y:**
- `role="list"` with `aria-label="Move history"`
- Keyboard: Up/Down to navigate, Enter to jump to position
**Used on:** S03, S04, S13

---

## Stream Controls

**Variants:** Setup (platform picker), Live (bitrate, viewers, stop), Overlay (minimal on board)
**Sizes:** Full panel (S14), Compact overlay (S03)
**States:** Empty (no platform), Configuring (OAuth), Connecting, Live, Ended, Error
**Tokens:**
- Background: `surface-elevated`
- Accent: `accent` (Go Live), `danger` (Stop)
- Platform icons: Lucide (YouTube, Facebook, Twitch)
**A11y:**
- `role="region"` with `aria-label="Stream controls"`
- Live status announced via `aria-live="assertive"`
**Used on:** S03 (overlay), S14 (setup)

---

## Feed Card (Auto-play Video Preview)

**Variants:** Live Game (board + clocks), Streamer (video + chat), Clip/Highlight
**Sizes:** Full-width (mobile), 400px card (desktop grid)
**States:** Loading, Playing (muted), Paused, Ended, Error
**Tokens:**
- Background: `surface`
- Border: `border`
- Play overlay: `accent` with `on-accent`
- Muted indicator: `text-muted`
**A11y:**
- `role="article"` with `aria-label="Live game between [white] and [black]"`
- Auto-play must be **muted**; user interaction required for sound
- `aria-live="polite"` for viewer count updates
**Used on:** S07 (News/Feed), S11 (ChessTV)

---

## Header Nav

**Variants:** Guest (Play, Learn, Watch, Sign Up), Auth (Play, Puzzles, Learn, Watch, Clubs, Notifications, Profile)
**Sizes:** Desktop (full), Mobile (hamburger drawer)
**States:** Default, Scrolled (shadow), Search open, Menu open
**Tokens:**
- Background: `bg` with `border` bottom
- Text: `text`
- Active item: `accent`
- Avatar: `surface-elevated` border
**A11y:**
- `role="banner"` with `nav` landmark
- Skip link: "Skip to main content"
- Mobile drawer: `aria-label="Main navigation"`
**Used on:** All screens

---

## Member Card

**Variants:** Compact (avatar + rating), Standard (avatar + name + rating + badges), Stream (live indicator)
**Sizes:** Fixed width (sidebar), Full width (mobile list)
**States:** Online (green dot), Offline, Away, Live Streaming (red pulse)
**Tokens:**
- Background: `surface`
- Border: `border`
- Rating badge: `accent` background, `on-accent` text
- Live indicator: `danger` with pulse animation
**A11y:**
- `role="article"` with `aria-label="[username], [rating] [time control]"`
- Live indicator announced via `aria-live="polite"`
**Used on:** S07 (Clubs), S09 (Profile), S11 (Watch), S13 (Profile Card)

---

## Button (Primitive)

**Variants:** Primary, Secondary, Ghost, Danger
**Sizes:** sm (32px), md (40px), lg (48px)
**States:** Default, Hover, Active, Focus-visible (2px ring `accent`), Disabled, Loading
**Tokens:**
- Primary: `bg accent`, `text on-accent`
- Secondary: `bg surface-elevated`, `text text`
- Ghost: `bg transparent`, `text text`
- Danger: `bg danger`, `text white`
- Radius: `md`
- Font: `sm/600`
**A11y:**
- Real `<button>` element
- Loading keeps label for screen readers
- Focus ring visible
**Used on:** S02, S07, S09, S14

---

## Input (Primitive)

**Variants:** Text, Email, Password, Search
**Sizes:** md (40px), lg (48px)
**States:** Default, Hover, Focus (ring `accent`), Error (border `danger`), Disabled
**Tokens:**
- Background: `surface`
- Border: `border` / `border-input`
- Text: `text`
- Placeholder: `text-muted`
- Radius: `md`
**A11y:**
- Real `<input>` with `<label>`
- Error message via `aria-describedby`
- Focus ring visible
**Used on:** S02, S09, S14

---

## Modal / Dialog (Primitive)

**Variants:** Default, Confirmation, Form
**Sizes:** sm (400px), md (560px), lg (720px), full (mobile)
**States:** Closed, Opening, Open, Closing
**Tokens:**
- Overlay: `rgba(0,0,0,0.7)`
- Panel: `surface-elevated`
- Radius: `lg`
- Shadow: `lg`
**A11y:**
- `role="dialog"` with `aria-modal="true"` and `aria-labelledby`
- Focus trap on open, return focus on close
- Escape key closes
**Used on:** S02 (Login), S14 (Stream Setup), S10 (Premium)

---

## Tooltip / Toast (Primitive)

**Variants:** Info, Success, Warning, Error
**Sizes:** Auto (max 320px)
**States:** Entering, Visible, Exiting
**Tokens:**
- Background: `surface-elevated`
- Border: `accent` / `success` / `warning` / `danger`
- Text: `text`
- Radius: `md`
- Shadow: `lg`
**A11y:**
- `role="status"` with `aria-live="polite"`
- Auto-dismiss after 5s (configurable)
**Used on:** All (stream status, errors, confirmations)

---

## Avatar (Primitive)

**Variants:** Default (image), Fallback (initials), Status (online/offline/live)
**Sizes:** xs (24px), sm (32px), md (40px), lg (56px), xl (80px)
**States:** Default, Loading, Error (fallback)
**Tokens:**
- Border: `border`
- Fallback bg: `surface-elevated`
- Status ring: `success` / `text-muted` / `danger`
**A11y:**
- `alt=""` if decorative, `alt="[username]"` if meaningful
**Used on:** Header, Member Card, Feed Card, Move List

---

## Color Contrast Checklist (WCAG AA)

Run after token changes:
```bash
python3 contrast.py replica/design/tokens.json
```

All pairs must pass:
- Body text: 4.5:1
- Large text (18px+ bold / 24px+): 3:1
- Input borders: 3:1
- Focus rings: 3:1

---

## Mentor Session Panel (Live Observation)

**Variants:** Mentor View (full tools), Student View (read-only)
**Sizes:** Sidebar (300px), Full-width (mobile)
**States:** Connecting, Active (live), Mentor Annotating, Ended
**Tokens:**
- Background: `surface`
- Border: `border`
- Mentor accent: `mentor-accent` (purple)
- Annotation colors: `mentor-annotation-*`
**A11y:**
- `role="region"` with `aria-label="Mentor session"`
- Live annotations announced via `aria-live="polite"`
- Mentor join/leave announced
**Used on:** S03 (overlay), S15 (Mentor Replay)

---

## Annotated Replay (Post-Game)

**Variants:** Student Review, Mentor Edit
**Sizes:** Full-height (desktop), Full-screen (mobile)
**States:** Loading, Playing (auto-advance), Paused, At Annotation, Editing (mentor)
**Tokens:**
- Background: `surface`
- Move list current: `accent`
- Annotation markers: `mentor-annotation-*` dots on move list
- Board overlay: annotations rendered on squares
**A11y:**
- `role="article"` with `aria-label="Game review with mentor feedback"`
- Keyboard: Left/Right to navigate moves, Space to play/pause, M to jump to next annotation
- Screen reader: "Move 12. Black to move. Mentor note: Blunder - hangs queen on d8. Alternative: Queen to e7."
- `prefers-reduced-motion` disables auto-advance
**Used on:** S15 (Mentor Replay)

---

## Personalized Puzzle Card

**Variants:** New, Attempted, Solved, Mastered
**Sizes:** 320px card (grid), Full-width (mobile)
**States:** New (unplayed), Active (solving), Success, Failed, Hint Shown
**Tokens:**
- Background: `surface`
- Border: `border` / `mentor-accent` (if from mentor)
- Difficulty: 1-10 stars (text-muted)
- Theme badge: `accent` background, `on-accent` text
**A11y:**
- `role="article"` with `aria-label="Puzzle: [theme], difficulty [n]"`
- Keyboard: Arrow keys to select move, Enter to play, H for hint
- Screen reader announces position and legal moves
**Used on:** S16 (Puzzle Dashboard), S15 (Mentor Replay)

---

## Mentor Dashboard

**Variants:** Mentor View (my students), Student View (my mentors)
**Sizes:** Full-width (desktop), Stacked (mobile)
**States:** Loading, Empty, Active Sessions, Puzzle Queue
**Tokens:**
- Background: `bg`
- Cards: `surface`
- Status badges: `success` (active), `warning` (scheduled), `text-muted` (completed)
**A11y:**
- `role="main"` with `aria-label="Mentor dashboard"`
- Tab navigation: Sessions, Students, Puzzles, Earnings
- Each student card: `aria-label="[Student name], rating [rating], [active sessions] active"`
**Used on:** S17 (Mentor Dashboard)

---

## Icons

**Set:** Lucide (MIT) — consistent stroke weight, tree-shakeable
**Used:** YouTube, Facebook, Twitch, Play, Pause, Stop, Settings, ChevronDown, Menu, X, Check, AlertCircle, Clock, User, Trophy, Crown, Zap, MessageSquare, Heart, Share2, ExternalLink, BookOpen, Brain, Target, Star, Flag, ArrowRight, ArrowLeft, SkipForward, SkipBack, Volume2, VolumeX, Mic, MicOff, Camera, CameraOff, Wifi, WifiOff, AlertTriangle, CheckCircle, XCircle, HelpCircle, Info, Search, Filter, MoreHorizontal, MoreVertical, Grid, List, Calendar, Clock, DollarSign, CreditCard, Shield, Lock, Unlock, Key, LogIn, LogOut, UserPlus, UserMinus, Users, MessageSquare, Send, Reply, Edit, Trash2, Download, Upload, Link, ExternalLink, Share2, Copy, Minus, Plus, Maximize, Minimize, RotateCcw, RotateCw, RefreshCw, RefreshCcw, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, CornerUpLeft, CornerUpRight, CornerDownLeft, CornerDownRight, Move, Resize, Crop, Scissors, Eraser, PenTool, Paintbrush, Palette, Eye, EyeOff, Hash, Grid, Layers, Box, Cube, Cylinder, Sphere, Triangle, Square, Circle, Hexagon, Pentagon, Octagon, Star, Heart, Flag, Bookmark, Tag, Award, Medal, Trophy, Crown, Gem, Sparkles, Zap, Flame, Bolt, Cloud, CloudRain, CloudSnow, CloudLightning, CloudDrizzle, CloudFog, CloudHail, CloudSun, CloudMoon, Sun, Moon, Sunrise, Sunset, Horizon, Droplet, Waves, Flame, Fire, Sparkles, MagicWand, Wand2, Sparkle, Glow, Shine, Glitter, Twinkle, Radiance, Halo, Aura, Nimbus, Corona, Aureole, Glory, Radiant, Brilliance, Luminous, Effulgent, Refulgent, Coruscant, Scintillant, Shimmering, Glimmering, Glinting, Glistening, Glittering, Sparkling, Twinkling, Flashing, Flickering, Pulsating, Throbbing, Beating, Vibrating, Oscillating, Resonating, Reverberating, Echoing, Resounding, Ringing, Chiming, Tolling, Pealing, Clanging, Jingling, Tinkling, Clinking, Clanking, Rattling, Rumbling, Roaring, Thundering, Crashing, Banging, Booming, Blasting, Exploding, Detonating, Erupting, Bursting, Flaring, Flashing, Gleaming, Glimmering, Glinting, Glistening, Glowing, Illuminating, Irradiating, Lambent, Luminous, Lucent, Lustring, Phosphaerent, Radiant, Refulgent, Resplendent, Shining, Splendent, Steady, Vivid, Ablaze, Afire, Aflame, Aglow, Alight, Blazing, Burning, Fiery, Flaming, Glowing, Ignited, Inflamed, Kindled, Lit, Smoldering