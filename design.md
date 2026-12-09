# EUPHORIA — NEON BLACK × UGLY BY DESIGN
### Design system for the Don Bosco Centre for Learning, Kurla intra-collegiate festival (prototype v0.1)

> **Brief:** A corrupted digital festival poster that expands into a working website. Public pages are loud, scroll-choreographed and art-directed. The admin dashboard shares the same DNA but is calmer, denser and operational. **Scores, times, venues and results are always legible and never distorted** — chaos lives in the decoration, never in the data.

All names, dates, scores and venues shown in the prototype are **illustrative demo data**.

---

## 1. Brand identity

| Item | Value |
|---|---|
| Name | **EUPHORIA** (formerly Hysteria — About-page heritage note only) |
| Institution | Don Bosco Centre for Learning, Kurla |
| Descriptor | Annual intra-collegiate cultural & sports festival |
| Edition mark | `27` and tagline **"URBAN ECHOES"** (read from the official logo; editable in `festival.config.ts`) |
| Voice | Short, loud, imperative. Poster language. "WHAT'S LIVE. WHERE. WHO WON." |
| Core idea | **Signal vs. noise** — the festival is the signal; glitch is the noise around it. Urban/street energy echoes the "Urban Echoes" edition: stencil tags, wheatpaste posters, cut-and-paste flyers, skyline silhouettes, sticker bombing. |
| Logo handling | Use the official crest/wordmark asset where supplied. Until then, a typographic `EUPHORIA` wordmark with RGB offsets. Never recolour or distort the official crest. |
| Sponsor presence | Title sponsor and partners shown in a dedicated, undistorted strip with solid backgrounds (placeholder wordmarks until real logos are supplied with permission). |

**Do not use:** purple cyberpunk gradients, chrome 3D, glassmorphism, galaxy backgrounds, generic gaming HUDs, SaaS-dashboard cards, soft rounded corners, drop-shadow blur.

---

## 2. Visual direction

Two worlds, kept in contrast:

**A. NEON BLACK (typography world)** — pure black canvas, enormous condensed uppercase type, signal-yellow headline with cyan + hot-pink offset ghosts, scanlines, short glitch bars, pixel noise, generous negative space.

**B. UGLY BY DESIGN (collage world)** — saturated blue/pink/green/orange blocks, thick imperfect black outlines, misaligned frames, fake browser windows, cursors, arrows, warning labels, tiny mono utility text, rough cut-and-paste composition.

**Euphoria-specific motifs (new vs. NEXUS brief):**
- **Urban skyline silhouette** (SVG, black on orange/pink block) — nod to the logo.
- **Stencil/tag marks**: `//`, `×`, registration crosses, "ECHO" repeated offset copies (echo = repeated, fading RGB layers on key words).
- **Sticker labels**: `LIVE NOW`, `DEMO DATA`, `OFFICIAL`, `PROVISIONAL`, `DAY 02`.
- **Sport/culture pictograms** (Lucide-based line icons made chunky: 2.5 px stroke, square caps).

---

## 3. Colour palette

| Token | Hex | Role |
|---|---|---|
| `ink` | `#050505` | Base canvas, cards, admin surfaces |
| `ink-2` | `#111111` | Raised surface (admin tables, panels) |
| `ink-3` | `#1B1B1B` | Hover/selected rows, input fill |
| `line` | `#2A2A2A` | Hairlines on dark |
| `paper` | `#F6F2E9` | Body text on dark; light panels |
| `signal-yellow` | `#F5F000` | Hero title, key numbers, primary emphasis, focus ring |
| `hot-pink` | `#FF00A8` | Ghost layer, CTA accents, "provisional"/pending |
| `electric-cyan` | `#00D9FF` | RGB split, scanlines, info, links |
| `acid-green` | `#21ED62` | Live, success, approved/official |
| `electric-blue` | `#087CF4` | Large collage blocks |
| `warning-orange` | `#FF6438` | Warnings, postponed, arrows, skyline block |
| `muted-grey` | `#929292` | Secondary metadata on dark |
| `danger-red` | `#FF2A2A` | Destructive actions, cancelled, retracted (admin + status only) |

**Contrast (verify with tooling; approximate vs `#050505`):** paper ≈ 17:1, yellow ≈ 17:1, cyan ≈ 12:1, green ≈ 12:1, orange ≈ 6.9:1, muted-grey ≈ 6.5:1, pink ≈ 5.6:1, blue ≈ 5:1. **Black text on pink/blue/orange/green/yellow blocks passes ≥ 4.5:1.** Never put paper text on blue/pink blocks (fails); use `ink`.

**Usage rules**
- Black ≥ 60% of any screen. Bright colour = blocks, edges, ghosts, labels — not paragraphs.
- Body copy always on solid `ink`, `ink-2` or `paper`.
- **Status colour is never the only signal** (see §19).
- Category colour coding (always paired with a text label + icon): Dance/Cultural → pink; Indoor → blue; Outdoor → green; Gaming → cyan; Other → orange.

---

## 4. Typography

| Role | Font | Fallbacks | Notes |
|---|---|---|---|
| Display | **Anton** (primary), Archivo Black (secondary for heavy wide labels) | `Impact`, `Arial Black`, sans-serif | Uppercase, tracking `-0.02em`, line-height `0.85–0.9` |
| Body | **Space Grotesk** | system-ui, sans-serif | 16 px base, line-height 1.55 |
| Utility / data | **DM Mono** | ui-monospace, monospace | Labels, timestamps, scores (tabular numerals) |

Self-host via `@fontsource/*` (no CDN); `font-display: swap`; preload Anton 400 + Space Grotesk 500/700; subset to Latin.

### Hierarchy (fluid, `clamp(min, vw, max)`)
| Level | Size | Use |
|---|---|---|
| `display-xxl` | `clamp(6rem, 22vw, 20rem)` | Hero `EUPHORIA` |
| `display-xl` | `clamp(4rem, 12vw, 11rem)` | Section statements, footer wordmark |
| `display-l` | `clamp(2.75rem, 7vw, 6rem)` | Section titles, poster-card titles |
| `display-m` | `clamp(2rem, 4vw, 3.25rem)` | Page titles (admin: 2rem fixed) |
| `h3` | 1.5rem Space Grotesk 700 | Card titles, panel headings |
| `body-l` | 1.125rem | Lead paragraphs |
| `body` | 1rem | Default |
| `body-s` | 0.875rem | Secondary |
| `label` | 0.75rem DM Mono, uppercase, `+0.08em` | Tags, meta, table headers |
| `score-xl` | `clamp(3rem, 10vw, 7rem)` DM Mono 700 tabular | Live scoreboard numerals |

**Rules:** glitch only on display lettering; never on paragraphs, scores, times, form text. Max paragraph width 65ch.

---

## 5. Spacing, grid & layout principles

- **Base unit 4 px.** Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- **Page gutter:** 16 px (mobile) / 32 px (tablet) / 48 px (desktop). Max content width 1440 px; hero & marquees are full-bleed.
- **Grid:** 4 cols (mobile) / 8 (tablet) / 12 (desktop). Collage pieces may **break the grid on purpose** by ≤ 24 px offsets/rotations (≤ 3°) — never essential text or controls.
- **Borders:** 2 px (UI) / 4 px (collage frames) solid `ink` on bright blocks; 2 px `line` on dark. Corner radius **0**. Optional clipped corners via `clip-path: polygon(...)` (12 px chamfer).
- **Shadows:** only hard offsets: `6px 6px 0 <accent>` (buttons/cards), no blur.
- **Vertical rhythm:** sections separated by 96–192 px negative space on black or by a full-width marquee.
- **Z-layers:** content 10, collage 20, nav 50, banner 60, overlays 70 (`pointer-events:none`), transition wipe 90, toast 100.

---

## 6. Global overlays & textures
- **Scanlines:** repeating-linear-gradient 1 px line / 3 px gap at 6–8% cyan-tinted alpha, fixed, `pointer-events:none`. Under reduced motion the scanlines stay as a static texture; any animation is disabled.
- **Noise:** 128×128 tileable PNG at 4–6% opacity, optional 2-step CSS steps animation (desktop only, off in reduced-motion). No canvas loops.
- **Page progress bar:** 4 px fixed top, tri-colour gradient (cyan → pink → yellow), `scaleX` bound to scroll progress.
- **`DEMO DATA` badge:** fixed, bottom-left, mono 11 px, `ink` on yellow, with link to Demo Controls. Always present in the prototype.

---

## 7. Navigation design

**Desktop top bar** (fixed, 64 px, solid `ink`, bottom 2 px `line`): left `EUPHORIA` wordmark (RGB offset on hover only); centre links: `EVENTS · LIVE · SCHEDULE · VENUES · LEADERBOARD · RESULTS · MORE▾`; right: `● LIVE NOW (n)` chip (green, pulsing dot + text), search icon, `LOGIN`/role chip. Active link: yellow underline bar 4 px, text yellow.
**Rules:** nav sits above all glitch layers; link text never glitched; focus ring 3 px yellow with 2 px offset.
**MORE menu:** Announcements, Gallery, About, Sponsors, FAQ.
**Mobile:** 56 px top bar (wordmark + `LIVE (n)` chip + menu button). Menu opens as **right-side sliding panel** (full height, 88% width, 320 ms `power3.out`), large 56 px rows, display-m type, close button top-right, trap focus, `Esc` closes. Bottom **quick bar** (Live · Schedule · Events · Venues) fixed, 56 px, safe-area aware.
**Urgent banner:** below nav, orange block, `URGENT //` label + text + dismiss (session only); `role="status"`.
**Admin nav:** left sidebar (240 px), see §14.

---

## 8. Homepage visual structure (scroll narrative)

| # | Scene | Composition | Motion |
|---|---|---|---|
| 1 | **Hero** | Full viewport black. Massive two-line title: `EUPHORIA` (display-xxl) over `URBAN ECHOES ✕ 27` (display-l, outlined/stroke-only), stacked vertically on mobile. Yellow main text, cyan (−6px,+3px) & pink (+6px,−3px) ghosts. Skyline silhouette strip bottom. Fractured collage frame (fake browser window: `FESTIVAL.EXE`, live counter, `CLICK AT YOUR OWN RISK`) snaps in beside title. Meta row: `DON BOSCO CENTRE FOR LEARNING · KURLA`, `DAY 0X OF X` (demo), primary CTA `SEE WHAT'S LIVE`, secondary `FULL SCHEDULE`. Scroll cue bottom edge. | Letters slam in L/R (stagger), ghosts settle, collage window slides from right with 1.5° overshoot; intermittent glitch bursts. |
| 2 | **Live status strip** | Full-width bar of currently live fixtures (marquee-style horizontal scroller): `🔴 LIVE · BASKETBALL · A 24–21 B · COURT 1` (text + icon, not just colour). Empty → `NO SIGNAL — NEXT: …`. | Slow drift left; pauses on hover/focus. |
| 3 | **Signal ticker #1** | Yellow strip, black Anton text: `NO SIGNAL ✕ BREAK THE GRID ✕ URBAN ECHOES ✕ WELCOME TO THE CHAOS ✕` | Moves left. |
| 4 | **Manifesto** | Giant statement across 4–5 lines (e.g. `ONE CAMPUS. / EVERY ECHO. / ONE LOUD / FESTIVAL.`), alternating-direction line reveals; side column: description, mono metadata (`INTRA-COLLEGIATE`, `DBCL KURLA`), registration stamp, arrow sticker. | Line reveals L/R, 700 ms. |
| 5 | **Events gallery (signature)** | Pinned horizontal track of 6–8 unique poster cards (see §9). Section label `EVENTS /01–08`, `SCROLL TO EXPLORE →` + progress bar. | Scroll-scrubbed horizontal translate. |
| 6 | **Signal ticker #2 (reverse)** | Pink strip, reverse direction: `MADE TO DISRUPT ✕ WHO'S WINNING? ✕` | Moves right. |
| 7 | **Fractured interface feature** | Large fake OS/browser composition: windows `LEADERBOARD.EXE` (top-5 cohorts live), `NEXT_UP.TXT`, `VENUE_FINDER.APP`, warning labels `INTERFACE CORRUPTED`, cursors, arrows, blue/green blocks. Windows are **real, working mini-widgets** (clicking opens pages). Clearly art, never mimics real OS security warnings. | Windows enter with small offsets, settle imperfectly; parallax depth. |
| 8 | **Schedule teaser** | Editorial list of next 5 sessions (time, title, venue, category marker) separated by 4 px rules; `FULL SCHEDULE →`. | Rows alternate L/R. |
| 9 | **Latest announcements + gallery strip + sponsors** | 3 announcement cards (hard-shadow), image strip (placeholder art) marquee, sponsor strip on solid `paper` block (logos undistorted). | Reveal L/R. |
| 10 | **Registration CTA** | Giant hot-pink block: `GET YOUR PASS` / `ENTER THE SYSTEM`, black Anton text, yellow button with hard offset shadow. | Block slides up; button shadow shifts on hover. |
| 11 | **FAQ + Footer** | Accordion rows; footer black with oversized wordmark, links, organiser contact placeholders, DBCL identity, final slow ticker / glitch line. | Accordion height tween 300 ms. |

---

## 9. Event card design (poster cards)

Not a repeated template — **6 poster variants** assigned via `posterVariant`:

| Variant | Look |
|---|---|
| **A "Yellow Type"** | Black card, giant yellow condensed title with cyan/pink ghost, small mono meta. |
| **B "Blue Block"** | Electric-blue block, black 4 px frame, black title, white-ish tape label, cursor sticker. |
| **C "Acid Window"** | Acid-green fake window frame with title bar `EVENT.EXE`, close/min/max squares, tiny text. |
| **D "Pink Warning"** | Hot-pink with orange hazard-stripe band, `WARNING: LOUD`, arrow sticker. |
| **E "Orange Skyline"** | Orange block with black skyline silhouette, stencil number. |
| **F "Cyan Scan"** | Black with heavy cyan scanlines, outlined (stroke-only) title, pixel-block corner. |

**Anatomy (all variants):** large event number `01`, category tag (text + icon), title (display-l), format chip (`TEAM`, `SOLO`, `BOTH`), status badge, 1–2 line description (on solid surface for contrast), next date/time placeholder + venue, action link `DETAILS →` (min 44 px).
**Size:** desktop 520×640 px in gallery; mobile 78% viewport width × auto (peek of next card).
**Hover (fine pointer):** lift `translateY(-8px) rotate(-1°)`, shadow offset grows `6→12 px`, ghost layers diverge 2→5 px (200 ms). Touch: no hover; pressed state = shadow collapses.
**Status ribbons:** `REGISTRATION OPEN`, `LIVE NOW`, `COMPLETED`, `CANCELLED` each with icon + text.

Directory page (`/events`) uses a denser 3-col poster grid with filter bar (sticky); same variants, smaller.

---

## 10. Scoreboard design (data-first, not glitched)

**Principle:** big, stable, high-contrast numerals. The only motion is a short digit tick.

**`LiveScoreCard`**
- Surface: `ink-2`, 4 px frame in category colour, hard shadow.
- Header: event name (label), round, venue chip, **status badge** (`● LIVE`, `❚❚ PAUSED`, `✓ FINAL`, `⏱ UPCOMING`) with text + icon.
- Body: two columns **A | B** (or stacked on mobile): competitor display name (Space Grotesk 700, truncates w/ tooltip), cohort tag, `score-xl` numerals (DM Mono tabular, yellow for leader, paper for other; leader also marked with `▲ LEADING` text).
- Period strip: `Q1 12–10 · Q2 …` mono table (or sets `S1 21–15 …`).
- Footer: `UPDATED 12s AGO` (relative, live-updating, `aria-hidden` ticker + absolute time in `title`), **stamp**: `PROVISIONAL` (pink outline, rotated −2°) or `OFFICIAL` (green solid). If profile hides live scores: `SCORES HIDDEN UNTIL OFFICIAL` with lock icon.
- Change animation: new digits slide up 250 ms; card top edge flashes a **single** 150 ms yellow underline (no full-card flash).
**Variants:** `rubric` (rank list with judge-count + total), `timed` (sorted times with `PB` mark), `gaming` (round table with placement + kills + points), `placement` (podium).
**Match detail page:** scoreboard header + period table + **score history timeline** (public-safe: time, period, change, `PROVISIONAL/CONFIRMED`; void entries show struck-through with `CORRECTED` label) + bracket context.
**Standings table:** 2 px row rules, rank col in display font, zebra none; leader row has yellow left bar; movement arrows `▲2 ▼1 —` with text.

---

## 11. Live Arena design

- **Header:** `LIVE ARENA` (display-xl with RGB split) + counters `3 LIVE · 5 NEXT · 12 DONE`.
- **Filter bar (sticky):** category, event, venue, state tabs (`LIVE | UPCOMING | COMPLETED`) — chips with text; keyboard operable.
- **Layout:** desktop 2–3 column masonry-ish grid of `LiveScoreCard`s (live first, pulsing green dot); upcoming as compact rows; completed collapsed list with `OFFICIAL` stamps.
- **Empty state:** big `NO SIGNAL` with TV-static band and "Next up:" list.
- **Real-time feel:** subtle top-right `● CONNECTED` mono indicator (demo: shows sync source `LOCAL`/`CROSS-TAB`). New live match slides in from right (500 ms); finished match slides out to Completed.
- **Accessibility:** one `aria-live="polite"` region announcing only *summaries* (“Basketball: Team A leads 24–21”) throttled to ≤ 1 per 10 s per match; individual digit ticks are `aria-hidden`.

---

## 12. Public data pages — common patterns
- **Page header:** giant display title with ghost layers (static, no loop), mono breadcrumb, intro line.
- **Filter bar:** sticky under nav, hard-bordered chips, `CLEAR`, result count (`aria-live`).
- **Schedule rows:** `[TIME mono] [TITLE display-m] [VENUE chip] [CATEGORY marker icon+text] [STATUS]` separated by 4 px rules; `UPDATED 10:42` stamp where changed; postponed rows show struck time + new time.
- **Venue card:** block colour by type + big name + `NOW:` / `NEXT:` lines + `DIRECTIONS` disclosure.
- **Leaderboard:** rank numerals huge (yellow), cohort name, points; click → drawer with points breakdown table. Grouping toggle (`CLASS / DEPARTMENT / HOUSE`) as segmented control.
- **Results:** podium composition (1st yellow block tallest, 2nd cyan, 3rd pink — plus `1ST/2ND/3RD` text) then full list.

---

## 13. Glitch effects (specification)

| Effect | Implementation | Parameters |
|---|---|---|
| **RGB split (static)** | Three stacked copies of text (`data-text`): base yellow, `::before` cyan offset (−0.04em, +0.02em), `::after` pink offset (+0.04em, −0.02em), `mix-blend-mode: screen` on dark only | Offsets scale with font size |
| **Burst** | GSAP timeline on a `GlitchText` wrapper: 3–5 steps; each step randomises ghost offsets (±0.03–0.1em), applies `clip-path: inset(a% 0 b% 0)` slices on ghost layers, 1–2 horizontal slice shifts (±12 px), single opacity dip to 0.85 | Total ≤ 320 ms; interval random 4–9 s; never overlaps another burst; max one burst globally at a time |
| **Slice/tear** | 6–10 stacked clones of image/text each `clip-path` strip with offset `x` | On hover for posters (≤ 250 ms) and on scene change |
| **Scan bars** | 2–4 px full-width bars (cyan/pink, 30% alpha) traversing 120 px over 400 ms | On route cut only |
| **Static band** | CSS noise tile with steps animation | Empty states, `NO SIGNAL` |
| **Glitch cut (scene change)** | 120 ms: duplicate frame offset + slice shift, then wipe panel | Between routes |

**Safety:** ≤ 3 luminance transitions per second; no full-screen flashes; areas flashing < 25% of viewport; all effects paused when tab hidden; disabled for reduced-motion (static ghost layers remain — they are plain styling).

---

## 14. Admin dashboard design

**Same tokens, quieter behaviour.** Goal: an operator at a venue on a phone can enter a score in two taps.

- **Shell:** left sidebar 240 px (`ink`, 2 px right `line`), logo wordmark (static), nav grouped: `OPERATIONS` (Dashboard, Live ops, Scoring, Judging, Results), `SETUP` (Events, Categories, Venues, Schedule, Fixtures), `PEOPLE` (Registrations, Participants, Teams, Users), `CONTENT` (Announcements, CMS), `SYSTEM` (Audit, Demo Controls). Items filtered by role. Active item: yellow bar + yellow text.
- **Top bar:** page title (display-m, no glitch), **role switcher** (`VIEWING AS: EVENT COORDINATOR ▾`), demo clock chip, pending-approvals counter, `VIEW PUBLIC SITE ↗`.
- **Demo banner:** thin striped (hazard) strip: `PROTOTYPE · DATA STORED IN THIS BROWSER ONLY`.
- **Surfaces:** `ink-2` panels, 2 px `line` borders, 0 radius; collage flavour only in empty states, headers' sticker labels and the dashboard tiles' corner marks.
- **Tables:** sticky header (mono labels), 48 px rows, hover `ink-3`, status badges text+icon, row actions as icon buttons with tooltips; mobile → record cards.
- **Forms:** labels above inputs (label style), inputs `ink-3` fill, 2 px `line` border, focus = 3 px yellow ring; inline validation messages with icon + text (`⚠ MAX TEAM SIZE IS 7`); destructive actions need confirm dialog with required *reason* (retract/void/override).
- **Dashboard widgets:** (1) `LIVE NOW` list with quick-open console, (2) `AWAITING APPROVAL` queue, (3) `TODAY'S TIMELINE`, (4) `ALERTS` (overlaps, missing judge submissions, unassigned matches), (5) quick actions by role.
- **Scorekeeper console (mobile-first):** two huge competitor panels with `+1 / +2 / +3 / custom` buttons (min 56 px), `−` undo (creates correction record), period stepper, big `PAUSE / RESUME`, sticky `SUBMIT FINAL` with confirm; shows `PROVISIONAL` + last sync time.
- **Judge sheet:** per-criterion slider + numeric input (0–max, step 0.5), running weighted total, `SAVE DRAFT` / `SUBMIT & LOCK`, own scores only; read-only after lock.
- **Result review:** left = computed ranking with **calculation snapshot** (inputs, weights, profile version), right = approve/publish/retract controls, tie-resolution dialog.
- **Motion:** no pinning, no parallax, no glitch loops. Allowed: 150–250 ms hover/press, 200 ms drawer/dialog slides, toast slide-in, row insert/remove 200 ms.

---

## 14b. Component states (global)

| State | Spec |
|---|---|
| Default | As designed |
| Hover | Hard shadow offset +4 px **or** colour swap; 150–200 ms |
| Focus-visible | 3 px `signal-yellow` outline, 2 px offset (on yellow blocks use `ink` outline) |
| Active/pressed | Shadow offset → 0, element translates by the offset (looks "pressed") 80–120 ms |
| Disabled | 40% opacity + diagonal hatch pattern + `not-allowed` cursor + tooltip stating requirement (never colour-only) |
| Loading | Skeleton in `ink-3` with static scan bar |
| Error | `danger-red` 2 px border + icon + message text |
| Success | `acid-green` border + check icon + message |

**Buttons:** Primary = yellow bg, `ink` text, 2 px `ink` border, shadow `6px 6px 0 hot-pink`; Secondary = transparent, paper text, 2 px paper border, shadow `4px 4px 0 cyan`; Destructive = `danger-red` bg, `ink` text; Min height 44 px (touch) / 40 px (admin dense).

---

## 15. Horizontal scrolling behaviour

**Desktop (≥1024 px, fine pointer, motion allowed):**
- Section wrapper height = viewport; inner `track` (flex, gap 48 px, padding-inline 8vw) translated horizontally by vertical scroll progress.
- Persistent UI inside the pinned scene: section label (top-left), `SCROLL TO EXPLORE →` + 4 px progress bar with numeric `03/08` (bottom).
- Cards have slight scroll-linked parallax: title layer moves 6% faster than the card body.
- Keyboard: focusing a card scrolls the window to the matching progress so the card is centred.
- Wheel/trackpad/touchpad all work (native scroll drives it, no scroll hijacking).
**Tablet:** pinned only if height ≥ 700 px and `(pointer:fine)`; else snap row.
**Mobile (<1024 px):** native `overflow-x:auto; scroll-snap-type:x mandatory; scroll-padding-inline:16px`; cards `scroll-snap-align:start`, 78% width (peek 22%); swipe cue `SWIPE →` fades after first interaction; dot/progress indicator; page scroll remains vertical.
**Reduced motion:** no pin; vertical card list (or the native snap row, no cue animation).

Other horizontal motion: marquees (§16), schedule rows alternating slides, bracket view (horizontal scroll container with scroll-snap per round on mobile).

---

## 16. GSAP / Framer Motion animation specifications

Easing vocabulary: `power3.out` (entrances), `power2.inOut` (transitions), `steps(n)` (glitch), `none` (scrub/marquee).

| ID | Element | Trigger | Animation | Duration / ease |
|---|---|---|---|---|
| G-01 | Hero title letters | Page load (after fonts ready) | Letters `x:±120→0` alternating by index, `skewX:±12→0`, `opacity 0→1`, stagger 0.04; ghost layers start offset ±40 px and settle to resting offsets | 0.8 s `power3.out` |
| G-02 | Hero collage window | After G-01 (−0.3 s) | `x:80→0`, `rotate:3→-1.5`, `blur 6→0` | 0.7 s `power3.out` |
| G-03 | Hero glitch burst | Random 4–9 s, in-viewport only | See §13 | ≤ 0.32 s `steps` |
| G-04 | Hero parallax | Scroll (desktop) | Skyline `y: 0→-60`, collage `y:0→-30`, title `y:0→-20` | scrub 1 |
| G-05 | Page progress bar | Scroll | `scaleX 0→1`, `transformOrigin:left` | scrub 0.2 |
| G-06 | Section titles | `top 80%` enter | `x: ±160→0`, `skewX ±8→0`, `blur 8→0` alternate by section index | 0.7 s `power3.out` |
| G-07 | Manifesto lines | Each line `top 85%` | Direction alternates; `clip-path inset(0 100% 0 0)→inset(0)` + `x` | 0.7 s, stagger via separate triggers |
| G-08 | **Event gallery pin** | Section `top top` | `pin:true`, `scrub:0.8`, `anticipatePin:1`, `invalidateOnRefresh:true`, `end:()=>"+="+(track.scrollWidth-innerWidth)`; tween `x:-(track.scrollWidth-innerWidth)` ease `none`; progress UI updated in `onUpdate` | scroll-linked |
| G-09 | Poster title parallax | Within G-08 (containerAnimation) | Title layer `x:-8%` relative | scrub |
| G-10 | Marquee | Always (desktop, motion OK) | Duplicate content ×2, CSS `translateX(0→-50%)` linear infinite; reverse variant; slow-down to 25% speed on hover/focus-within; `aria-hidden` on duplicate | 28–40 s per loop |
| G-11 | Fractured windows | `top 75%` | Each window `x/y ±40→0`, `rotate ±4→resting (-2..2°)`, stagger 0.12; resting imperfection stored per window | 0.6 s `power3.out` |
| G-12 | Schedule rows | `ScrollTrigger.batch` | Odd rows from left (`x:-120`), even from right (`x:120`), `opacity 0→1` | 0.5 s `power3.out`, stagger 0.08 |
| G-13 | Registration block | `top 80%` | `yPercent:40→0` + clip reveal; button idle: hard shadow subtle pulse only if motion allowed | 0.7 s |
| G-14 | FAQ accordion | Click | Height 0→auto via GSAP (or CSS grid-rows transition), icon rotate 45° | 0.3 s `power2.inOut` |
| G-15 | Route transition | Route change | Framer `AnimatePresence`: exiting page `x:0→-6%`+`opacity`; wipe panel (three bars pink/cyan/yellow, staggered 60 ms) sweeps right→left, 450 ms; 120 ms glitch cut at midpoint; new page enters from right 400 ms; then `ScrollTrigger.refresh()` | 0.45 s total wipe |
| G-16 | Mobile nav panel | Open/close | `x:100%→0`, backdrop `opacity 0→0.6` | 0.32 s `power3.out` / 0.24 s in |
| G-17 | Score tick | Score value change | Old digits `y:0→-100% ` out, new `y:100%→0` in; underline flash | 0.25 s `power2.out` |
| G-18 | Leaderboard reorder | Points change | Framer `layout` (spring `stiffness 400, damping 40`) + `▲/▼` badge pop | ~0.4 s |
| G-19 | Bracket advance | Winner approved | Connector line draws (`strokeDashoffset`), winner chip travels to next slot | 0.7 s |
| G-20 | Poster hover tear | Pointer enter (fine) | Ghost divergence + 6-slice tear on title | 0.2 s |
| G-21 | Toast / dialog | Mount | Toast `x:40→0`; dialog `scale .98→1` + `y:12→0` | 0.2 s |
| G-22 | Live card enter | Match goes live | `x:60→0`, `opacity`, green dot pulse | 0.5 s |

**Implementation rules:** one `gsap.context` per component with cleanup; `matchMedia` for breakpoint & reduced-motion variants; animate `transform/opacity` (+ occasional `clip-path`/`filter` limited to display elements); `invalidateOnRefresh` on all measuring triggers; `ScrollTrigger.refresh()` after fonts/images/route change; pause global timelines on `visibilitychange`.

---

## 17. Mobile adaptations
- Hero: title stacks `EUPHO` / `RIA` or `EUPHORIA` at 22vw single line if it fits; collage window moves **below** the title, scaled 90%; skyline reduced; glitch bursts less frequent (8–14 s) and shorter.
- No pinned scenes; swipe carousels (events, gallery, bracket rounds) with scroll-snap & peeks; visible swipe cue.
- Reduce overlays: scanlines 4%, noise off or 3%.
- No hover effects; pressed states instead.
- Sticky bottom quick-bar; slide-in menu panel; 44–56 px targets.
- Tables → cards; schedule rows stack time above title.
- Fonts: smaller min clamp values; avoid horizontal overflow (tested).
- Scorekeeper/judge screens: single-column, large buttons, sticky submit.
- Data saver: skip parallax & marquee when `prefers-reduced-data` or `(max-width:480px)` + low-power hint (optional).

---

## 18. Iconography & imagery
- **Lucide React** icons, stroke 2.5, square line caps via CSS where supported; sized 16/20/24/32.
- No stock photography. Placeholder imagery = generated art: halftone patterns, noisy gradients in palette colours, skyline SVG, stencil shapes. Gallery items show pattern + caption with `DEMO` tag until real media is supplied.
- Core-team section: stylised silhouette placeholders (no real people's photos).

---

## 19. Accessibility considerations
- **Contrast:** targets in §3; test all text-on-block pairs.
- **Never colour alone:** every status = icon + text (`● LIVE`, `❚❚ PAUSED`, `✓ FINAL`, `✕ CANCELLED`, `⏱ UPCOMING`, `↻ POSTPONED`); categories include text + icon.
- **Reduced motion (`prefers-reduced-motion: reduce`):** no pinning, no marquee movement (static strip, content readable), no glitch bursts or slice shifts, no parallax, no route wipe (instant swap + 150 ms fade), no score digit slide (instant), accordions instant. Ghost layers remain as static styling.
- **Keyboard:** skip-to-content link; visible 3 px focus ring; logical order; tab through pinned gallery keeps card in view; menus/dialogs trap focus & `Esc` closes; accordions use buttons with `aria-expanded`; tabs follow ARIA tabs pattern.
- **Semantics:** landmarks (`header/nav/main/footer`), one `h1` per page, heading order, tables with `<th scope>`, lists for schedules.
- **Decorative layers:** `aria-hidden="true"`, `pointer-events:none`, empty `alt`; duplicated marquee content hidden from AT; ghost text layers via CSS pseudo-elements (not read twice).
- **Live data:** throttled polite live region (§11); no auto-refresh focus stealing; timestamps have absolute `<time datetime>`.
- **Seizure safety:** limits in §13; no content flashes > 3 Hz; no full-screen flashes.
- **Touch:** ≥ 44 px targets; no hover-only information.
- **Forms:** labels, descriptions, error association (`aria-describedby`), error summary on submit.
- **Language/Locale:** `lang="en"`; times shown in IST (`Asia/Kolkata`) with 12-hour option.
- **Zoom/reflow:** usable at 200% zoom and 320 px width.

---

## 20. Design Definition of Done
- [ ] First screen reads **EUPHORIA** with yellow main + cyan/pink offsets, collage frame, event identity, CTA, scroll cue.
- [ ] Pinned horizontal gallery on desktop; snap-swipe on mobile; both with 6+ unique poster variants.
- [ ] Marquees in opposite directions; schedule rows alternate L/R; titles slide directionally.
- [ ] Glitch bursts brief, infrequent, safe; data (scores/times/venues) never distorted.
- [ ] Public and admin visibly share one design system.
- [ ] Reduced-motion & keyboard paths verified; contrast verified; no horizontal overflow at 360 px.
- [ ] `DEMO DATA` badge present; no placeholder presented as real fact.
