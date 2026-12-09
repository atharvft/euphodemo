# EUPHORIA — Frontend Implementation Plan (Prototype)

**Status:** PLANNING ONLY — no code until approved.
**Scope:** 100% frontend prototype. No Supabase / Firebase / SQL / external services.
**Stack:** React 18 + Vite + TypeScript, Tailwind CSS, React Router, Zustand (+ persist), GSAP + ScrollTrigger, Framer Motion, Lucide React, localStorage. Dev-only: Vitest, React Testing Library, Playwright, axe-core.

---

## 0. Source analysis & assumptions

### What each input contributes
| Input | Used for |
|---|---|
| `NEXUS26-design.md` | Visual language, motion rhythm, pinned horizontal gallery, marquees, glitch rules, reduced-motion & mobile rules. **Rebranded**: NEXUS/26 → EUPHORIA everywhere. |
| `Euphoria-functional-requirements-and-schema.md` | Modules, roles, FR-IDs, data model (mirrored in TypeScript), scoring modes, workflows A–D, business rules, routes, acceptance criteria. |
| Instagram screenshot (`@euphoriadbcl`) | Brand facts: Euphoria (formerly Hysteria), annual intra-collegiate festival of DBCL Kurla; logo wordmark reads "EUPHORIA – URBAN ECHOES" with "27"; multi-day festival (story highlights "Day 6–10"); title sponsor Bank of Baroda, clothing partner Gravitees; a "Core Team" post. |

### Assumptions (documented, not silently invented)
| # | Assumption | Impact / how to change |
|---|---|---|
| A1 | The 2027 edition tagline is **"Urban Echoes"** (read from the logo). Treated as editable config (`festival.config.ts`). | Confirm with committee. |
| A2 | **No real dates/venues/participants/results** are used. All demo timestamps are generated relative to a **Demo Clock** (see §9.4) so the prototype always shows live / upcoming / completed states. | Replace via admin or config. |
| A3 | Overall leaderboard grouping is **configurable** (`cohortType` selector: department / class / division / house). Demo data ships class/division cohorts. | Committee decision (requirements §13). |
| A4 | Sponsors Bank of Baroda and Gravitees appear as seeded sponsors because they are visible on the public profile; logos are **text-wordmark placeholders**, not their actual logos. | Confirm permission & upload real assets. |
| A5 | "Hysteria → Euphoria" rename is mentioned only on About page as a one-line heritage note. | Remove if committee prefers. |
| A6 | Authentication is a **mock role switcher** (no passwords). Permissions are enforced in the frontend permission layer only — a prototype guard, **not security**. | Real auth in backend phase. |
| A7 | Server-side-trusted calculation (FR-SCORE-06) is simulated by a pure **domain engine** isolated from UI, so it can be ported to Edge Functions/RPC. | Documented in §12. |
| A8 | The prototype is single-browser. Cross-tab "live" sync uses `BroadcastChannel` + `storage` events so an admin tab visibly updates a public tab. | Replaced by Realtime later. |
| A9 | External webhooks (P2), real push notifications, real QR check-in, real calendar sync are **out of scope**. Calendar `.ics` download and a fake QR token card are P1 frontend-only nice-to-haves. | Listed in §20 as cut-line. |
| A10 | Photos of real people (core team image) are **not** reused. Gallery/core-team use generated placeholder art. | Replace with approved media. |

### Scope discipline (what we deliberately do NOT build)
Real login/passwords, real notifications, email, payments, file upload to storage (we accept image *URLs/data-URL previews* only), AI judging, third-party game APIs, inter-college features, analytics dashboards beyond a status view.

---

## 1. Project overview & objectives

**One-line:** a live, installable-feeling, scroll-choreographed festival hub that answers *What's happening now? Where? What's the score/result?* — with a working admin panel behind it, all persisted in `localStorage`.

**Objectives**
1. Public site is fully usable without login on phone and desktop.
2. Every admin action visibly changes public pages (end-to-end data flow demonstrable in two tabs).
3. All 7 scoring modes and 4 workflows (A–D) are runnable with the correct arithmetic.
4. Visual identity = NEON BLACK × UGLY BY DESIGN, with pinned horizontal gallery as signature interaction.
5. Architecture is **backend-swappable**: UI never touches `localStorage` directly.

**Non-objectives:** security, scalability, real multi-user concurrency.

---

## 2. Feature breakdown (mapped to FR-IDs)

Legend: **P0** must for prototype demo, **P1** include if schedule allows, **P2** skip.

### Public
| Module | Features | FR | Pri |
|---|---|---|---|
| Home | Hero w/ glitch title, live status strip, next-up, quick links, announcements, leaderboard top-5, countdown, sponsors, gallery strip, search | HOME-01..09 | P0/P1 |
| Events | Directory, filters (category/day/venue/status/participation), detail page (sessions, fixtures, rules, results, bracket, event leaderboard), share link | EVT-01..08 | P0/P1 |
| Schedule | Day tabs, filters, status chips with text+icon, "updated at" stamps, `.ics` download | SCH-01..06 | P0/P1 |
| Venues | Directory, detail with current/next event, directions, stylised campus map (SVG placeholder) | VEN-01..07 | P0/P1 |
| Live Arena | All live matches/sessions, provisional/official stamp, last-updated, filters, auto-update | LIVE-01..09 | P0 |
| Match centre | Match detail, per-period scores, score history timeline (public-safe) | LIVE-02,04 | P0 |
| Brackets | Knockout visual, round-robin table | LIVE-06,08 | P1 |
| Results | Published-only archive, winners, history, points breakdown | RES-01..08 | P0/P1 |
| Leaderboard | Overall by cohort, breakdown drawer, grouping toggle | RES-05..07 | P1 |
| Announcements | List, urgent banner | NOT-01..03 | P0 |
| Gallery / Sponsors / About / FAQ | CMS-driven | CMS-01..05 | P1 |
| Participant portal (`/my-euphoria`) | Mock-login, my registrations, my team, my fixtures, personal schedule | REG-07,08, SCH-07 | P1 |
| Registration | Individual + team registration forms with all rule checks | REG-01..06 | P0 |

### Admin
| Module | Features | FR | Pri |
|---|---|---|---|
| Dashboard | Role-aware: live ops view, pending approvals, quick actions | ADM-11 | P0 |
| Events | CRUD/archive, mode, format, team limits, registration window, scoring profile, result policy | ADM-02/03 | P0 |
| Categories | Add/rename/reorder | EVT-02 | P0 |
| Venues | CRUD, readiness status | ADM-02, VEN | P0 |
| Schedule | Session CRUD, overlap detection + override w/ reason, postpone/cancel with change history | SCH-04/05, ADM-02 | P0 |
| Registrations | Review queue, approve/reject, create for walk-ins, CSV import | REG-04..06, ADM-09 | P0/P1 |
| Participants & Teams | CRUD, verification, roster, captain, lock | REG-03, 08 | P0 |
| Fixtures | Create/seed/auto-generate brackets, assign entries, assign scorekeepers | ADM-04 | P0 |
| Scoring console | Scorekeeper match console (live increment, periods/sets, final submit) | SCORE-03/04 | P0 |
| Judge sheets | Judge scoring UI, criterion sliders, lock, reopen | SCORE-10 | P0 |
| Results | Review → approve → publish/retract (reason), recalculation | SCORE-07, ADM-07 | P0 |
| Leaderboard rules | Point-per-placement editor, recalc preview | RES-06 | P1 |
| Users & roles | Assign roles + scope | ADM-05 | P0 |
| Announcements | Draft/schedule/publish/expire, scope | NOT-01..03 | P0 |
| CMS | Sponsors, gallery, FAQ, core team | CMS | P1 |
| Audit | Filterable immutable log with before/after diff | ADM-08 | P0 |
| Demo Controls | Demo clock, live-sim, reset/reseed, export/import JSON | (prototype-only) | P0 |

---

## 3. Public website architecture

- **Shell:** `PublicLayout` = `TopNav` + `<Outlet/>` + `Footer` + global overlays (`ScanlineOverlay`, `NoiseOverlay`, `PageProgressBar`, `UrgentBanner`, `DemoBadge`).
- **Data access:** pages only call **selectors/hooks** (`useLiveMatches()`, `useEventBySlug()`), never raw store arrays.
- **Public-safety layer:** `selectors/public.ts` returns only *public-safe projections* (no studentId/phone/email/draft results/judge comments). Mirrors the "sanitized view" requirement.
- **Visibility rules (examples):**
  - Results visible only when `resultStatus === 'published'`.
  - Live score visible only if `scoringProfile.publicLiveScores` — else card shows "LIVE — scores hidden until official".
  - Draft/unpublished events never listed.

## 4. Admin dashboard architecture

- **Shell:** `AdminLayout` = `AdminSidebar` (role-filtered) + `AdminTopBar` (role switcher, demo clock, notifications of pending items) + `<Outlet/>`.
- **Guard:** `<RequireRole roles=[…] scope?>` wrapper on each route; unauthorized → `/admin/forbidden` page showing *why* (demo education).
- **Permission layer:** `permissions.can(user, action, resource)` — one pure function, table-driven (see §10). Also drives hiding of buttons (`<Can action="score.enter" resource={match}>`).
- **Admin visual density:** same tokens, lower motion (see design.md §14).
- **Forms:** React Hook Form + Zod (recommended small additions) for validation mirroring DB constraints. (If you want zero extra deps, hand-rolled validators in `domain/validation`.)

---

## 5. Route structure

### Public
```
/                       HomePage
/events                 EventsPage
/events/:slug           EventDetailPage   (tabs: Overview | Schedule | Fixtures | Bracket | Results | Rules)
/schedule               SchedulePage
/live                   LiveArenaPage
/matches/:id            MatchDetailPage
/venues                 VenuesPage
/venues/:slug           VenueDetailPage
/leaderboard            LeaderboardPage
/results                ResultsPage
/announcements          AnnouncementsPage
/gallery                GalleryPage
/about                  AboutPage
/register/:slug         RegistrationPage   (individual/team form; needs participant mock-login)
/login                  LoginPage          (mock role picker)
*                       NotFoundPage       (styled "NO SIGNAL")
```
### Participant
```
/my-euphoria                    Dashboard
/my-euphoria/registrations      My registrations
/my-euphoria/team               My teams (captain tools)
```
### Admin (each guarded)
```
/admin                       Dashboard
/admin/events                list + /admin/events/new + /admin/events/:id (tabs: Details | Format&Rules | Scoring | Judging | Entries | Danger)
/admin/categories
/admin/venues
/admin/schedule
/admin/registrations
/admin/participants          (participants, cohorts)
/admin/teams
/admin/fixtures              /admin/fixtures/:eventId
/admin/scoring               list of assigned matches → /admin/scoring/match/:id (console)
/admin/judging               list of assigned sheets → /admin/judging/:sessionId (sheet)
/admin/results               approval queue → /admin/results/:eventId
/admin/leaderboard           rules + recalc
/admin/users
/admin/announcements
/admin/cms                   tabs: Sponsors | Gallery | FAQ | Core team
/admin/audit
/admin/demo                  Demo Controls
/admin/forbidden
```
Route-level code splitting (`React.lazy`) for admin and for heavy public pages (Live, Events detail) to keep GSAP-heavy home snappy.

---

## 6. Component hierarchy

```
App
├─ Providers (RouterProvider, ThemeTokens, ReducedMotionProvider, DemoClockProvider)
├─ PageTransitionHost (Framer AnimatePresence + wipe panel)
├─ PublicLayout
│  ├─ TopNav (MobileSlidePanel, SearchPalette)
│  ├─ UrgentBanner
│  ├─ <pages>
│  └─ Footer (BigWordmark, FooterTicker)
├─ AdminLayout
│  ├─ AdminSidebar, AdminTopBar (RoleSwitcher, DemoClockChip)
│  └─ <admin pages>
└─ Global overlays: ScanlineOverlay, NoiseOverlay, PageProgressBar, ToastHost, ConfirmDialogHost
```
### Component library tiers
1. **Primitives:** `Button` (hard-shadow), `Chip`, `StatusBadge` (icon+text), `Stamp`, `Tag`, `Card`, `Input/Select/Switch/Slider`, `Tabs`, `Dialog`, `Drawer`, `Tooltip`, `Table`, `EmptyState`, `Skeleton`.
2. **Glitch/Motion:** `GlitchText`, `RGBSplit`, `Marquee`, `ScanlineOverlay`, `NoiseOverlay`, `SlideReveal`, `ScrollProgress`, `TearImage`, `ParallaxLayer`, `CountdownDigits`, `ScoreDigits` (tick animation).
3. **Collage:** `CollageWindow` (fake browser frame), `WarningLabel`, `ArrowSticker`, `CursorMark`, `PixelBlock`, `RegistrationStamp`.
4. **Domain (public):** `EventPosterCard` (variants A–F), `HorizontalGallery`, `FixtureCard`, `LiveScoreCard`, `ScoreBoard`, `BracketView`, `StandingsTable`, `ScheduleRow`, `VenueCard`, `ResultPodium`, `LeaderboardRow` + `PointsBreakdownDrawer`, `AnnouncementItem`, `SponsorGrid`, `GalleryMosaic`, `FaqAccordion`, `CampusMapSvg`.
5. **Domain (admin):** `EntityTable`, `EventForm`, `SessionForm` (+`OverlapWarningDialog`), `RegistrationReviewCard`, `FixtureBuilder`, `BracketEditor`, `ScoreConsole`, `PeriodStepper`, `JudgeSheet`, `ResultReviewPanel` (+`CalcSnapshotView`), `RoleScopeEditor`, `AuditDiffView`, `DemoControlsPanel`.

**Dependency rule (enforced via ESLint `import/no-restricted-paths`):**
`pages → components → hooks → selectors → store → repository`; `domain/` is pure and imported by `store` actions & selectors only. UI never imports `repository`.

---

## 7. Frontend application architecture

```
src/
├─ app/            router.tsx, providers, layouts, guards
├─ config/         festival.config.ts (name, edition, tagline), flags.ts
├─ domain/         PURE TS, no React, no storage — the "backend brain"
│  ├─ types.ts           (models — §8)
│  ├─ scoring/           match.ts sets.ts timed.ts rubric.ts placement.ts gaming.ts manual.ts index.ts
│  ├─ ranking.ts         (sort + tie-break)
│  ├─ bracket.ts         (generate, seed, byes, advance)
│  ├─ roundRobin.ts
│  ├─ leaderboard.ts
│  ├─ workflow.ts        (state machines)
│  ├─ validation.ts      (business rules §8 of requirements)
│  ├─ schedule.ts        (overlap detection)
│  └─ permissions.ts
├─ data/
│  ├─ seed/              generators + fixtures (see MOCK_DATA_SPECIFICATION.md)
│  ├─ repository/        Repository interfaces + LocalStorageRepository (+ future HttpRepository)
│  └─ migrations.ts      schema versioning for persisted data
├─ store/          zustand slices + middleware (audit, broadcast, demoClock)
├─ selectors/      public.ts, admin.ts, derived.ts (memoised)
├─ hooks/          useLive, useGsap, useReducedMotion, useMatchMedia, useRelativeTime, usePermissions
├─ animation/      gsap.ts (registerPlugin once), glitch.ts, horizontalGallery.ts, reveals.ts, transitions.ts
├─ components/     (tiers above)
├─ pages/          public/, participant/, admin/
├─ styles/         tailwind.css, tokens.css, glitch.css
└─ tests/          unit/, component/, e2e/
```

### 7.1 Backend-swap seam
`Repository` interface per aggregate (`events`, `entries`, `matches`, `scoreUpdates`, `results`, …) with async methods (`list`, `get`, `create`, `update`, `append`). The LocalStorage implementation wraps in `Promise` + tiny artificial latency (configurable 0 ms default). Store actions call repository → update state. Swapping to Supabase later = new implementation of the same interfaces; domain engine moves to RPC/Edge Functions.

---

## 8. TypeScript data models (mirrors schema; camelCase, string IDs)

IDs: `crypto.randomUUID()` for new records; seed uses deterministic readable IDs (`evt_football`, `ent_0012`) for stable tests.

```ts
type ISO = string; // timestamptz

type Role = 'super_admin'|'festival_coordinator'|'event_coordinator'|'scorekeeper'|'judge'|'venue_manager'|'media_editor'|'participant';

interface Cohort { id; name; cohortType:'department'|'class'|'division'|'batch'|'house'|'other'; parentId?; isActive; colorToken? }
interface Profile { id; fullName; displayName?; studentId?; email?; phone?; cohortId?; verificationStatus:'pending'|'verified'|'rejected'; profileVisibility:'private'|'public_name_only'; isDemo:true }
interface UserRole { id; userId; role:Role; eventId?; venueId? }

interface Team { id; name; cohortId?; createdBy; teamStatus:'draft'|'active'|'disbanded' }
interface TeamMember { id; teamId; participantId; teamRole:'captain'|'member'; membershipStatus:'invited'|'active'|'removed'; joinedAt? }

interface EventCategory { id; name; slug; sortOrder; isActive }
type ParticipationMode='individual'|'team'|'both';
type CompetitionFormat='knockout'|'round_robin'|'league'|'timed'|'judged'|'free_form';
interface FestEvent { id; categoryId; title; slug; description?; rules?; participationMode; competitionFormat;
  minTeamSize?; maxTeamSize?; maxIndividualEntries?; registrationOpensAt?; registrationClosesAt?; rosterLockAt?;
  eventStatus:'draft'|'published'|'registration_open'|'in_progress'|'completed'|'cancelled';
  scoringProfileId?; resultPolicy:'approval_required'|'auto_publish_after_approval'; isFeatured; posterVariant:'A'|'B'|'C'|'D'|'E'|'F'; coordinatorContactPublic?; }

interface EventEntry { id; eventId; entryType:'individual'|'team'; participantId?; teamId?; displayName?;
  registrationStatus:'draft'|'pending'|'approved'|'rejected'|'withdrawn'; seedNumber?; registeredBy?; approvedBy?; approvedAt? }

interface Venue { id; name; slug; venueType:'indoor'|'outdoor'|'hybrid'; building?; floor?; roomOrArea?; directions?; mapX?; mapY?; capacity?; accessibilityNotes?; isActive; readiness:'ready'|'preparing'|'issue' }
type SessionStatus='scheduled'|'live'|'paused'|'completed'|'postponed'|'cancelled';
interface EventSession { id; eventId; venueId?; sessionTitle; sessionType?; startsAt; endsAt; sessionStatus; publicNotes?; lastScheduleChangeAt? }
interface ScheduleChange { id; sessionId; at; field:'time'|'venue'|'status'; from; to; reason? }   // FR-SCH-04, VEN-07

interface CompetitionStage { id; eventId; name; stageOrder; stageType:'group'|'knockout'|'final'|'other' }
interface Match { id; eventId; sessionId?; stageId?; venueId?; matchNumber?; roundLabel?; scheduledAt?; startedAt?; endedAt?;
  matchStatus:SessionStatus; winnerEventEntryId?; publicNotes?;
  // prototype additions for bracket wiring:
  bracketRound?; bracketPos?; feedsToMatchId?; feedsToSlot?: 'A'|'B' }
interface MatchEntry { id; matchId; eventEntryId; slotLabel?; seedNumber?; isWinner?: boolean }

interface ScoringProfile { id; name; inputMode:'manual'|'integration'|'mixed';
  scoreType:'points'|'sets'|'time'|'distance'|'rubric'|'placement'|'custom';
  calculationMethod:'sum'|'average'|'weighted_average'|'best_of'|'lowest_wins'|'highest_wins'|'placement'|'manual_final'|'custom';
  precision:number; tieBreakRules:TieBreak[]; calculationConfig:CalcConfig; publicLiveScores:boolean; version:number }
type TieBreak = {kind:'head_to_head'|'higher_metric'|'lower_metric'|'judge_count_first'|'seed'|'manual'; metricKey?:string};
interface CalcConfig { periods?:string[]; setsToWin?:number; bestOf?:number; metricKeys?:string[]; direction?:'lower'|'higher';
  aggregation?:'weighted_average'|'sum'|'trimmed_mean'; requiredJudges?:number; gaming?:{placementPoints:number[]; perKill?:number}; unit?:string }

interface ScoreUpdate { id; eventId; eventEntryId; matchId?; periodLabel?; metricKey?; numericValue?; scorePayload:Record<string,unknown>;
  source:'manual'|'integration'|'import'; updateStatus:'provisional'|'confirmed'|'voided'; sequenceNumber:number; enteredBy?; createdAt:ISO; voidReason? }

interface JudgingCriterion { id; eventId; name; description?; weight; maxScore; sortOrder; isActive }
interface JudgeScore { id; eventId; eventEntryId; sessionId?; judgeId; submissionStatus:'draft'|'submitted'|'locked'|'voided'; submittedAt? }
interface JudgeScoreItem { id; judgeScoreId; criterionId; score; comment? }

interface Result { id; eventId; eventEntryId; placement?; finalScore?; resultLabel?; resultStatus:'draft'|'approved'|'published'|'retracted';
  calculationSnapshot:{profileVersion:number; inputs:unknown; computedAt:ISO}; approvedBy?; approvedAt?; publishedAt?; revision:number }
interface LeaderboardPointRule { id; eventId?; placement; points; ruleLabel? }
interface LeaderboardPoints { id; eventId; resultId; cohortId?; teamId?; points; awardedAt }

interface Announcement { id; title; body; priority:'normal'|'important'|'urgent'; scopeType:'global'|'event'|'venue'; eventId?; venueId?; status:'draft'|'scheduled'|'published'|'expired'; publishAt?; expiresAt?; createdBy }
interface Sponsor { id; name; tier:'title'|'gold'|'silver'|'partner'|'clothing'; logoText?; logoDataUrl?; websiteUrl?; displayOrder; isPublished }
interface MediaAsset { id; kind:'image'|'video'; srcOrPatternId; caption?; eventId?; uploadedBy; moderationStatus:'pending'|'approved'|'rejected'; isPublished }
interface AuditLog { id; actorUserId?; actorRole; action; entityType; entityId?; beforeData?; afterData?; reason?; createdAt }
interface FaqItem { id; question; answer; sortOrder }
interface CoreTeamMember { id; name; roleTitle; isPublished }  // placeholders only
```
**Derived (never stored):** `currentScore(entry, match)`, `standings(event)`, `overallLeaderboard(groupBy)`, `liveSummary()`.

---

## 9. State management, persistence & mock-data architecture

### 9.1 Zustand design
One persisted root store composed of slices (`identity`, `catalog`, `competition`, `scoring`, `results`, `content`, `ops`, `session`). Normalised: `{ byId: Record<id, T>, ids: id[] }` per entity. Slices expose **actions = use-cases** (e.g. `submitFinalScore(matchId)`, `approveResult(eventId, reason)`); each action: (1) checks permission, (2) calls `domain` for validation/calculation, (3) writes via repository, (4) writes an `AuditLog`, (5) broadcasts a change message.

Middleware chain: `persist` (custom storage → repository) → `auditMiddleware` → `broadcastMiddleware`.

### 9.2 localStorage layout
Keys (namespaced, versioned):
```
euphoria:v1:meta          { schemaVersion, seededAt, seedVersion }
euphoria:v1:<entity>      one key per aggregate (events, entries, matches, scoreUpdates, …)
euphoria:v1:session       { currentUserId, demoClockOffsetMs, uiPrefs }
```
Per-entity keys avoid rewriting the whole blob on each score tick. Writes are debounced (≈150 ms) except `scoreUpdates` & `auditLogs` (append immediately, `try/catch` for quota). `migrations.ts` handles `schemaVersion` bumps; failure → offer "Reset demo data". Quota fallback: warn toast, continue in memory.

### 9.3 Cross-tab sync
`BroadcastChannel('euphoria')` posts `{entity, op, ids}`; other tabs rehydrate those keys. Fallback to `window.addEventListener('storage')`. This lets a tester keep `/live` open while operating `/admin/scoring` in another tab.

### 9.4 Demo clock & live simulation
- `DemoClock`: `now() = realNow + offset`. Seeds are expressed as **offsets from "Festival Day 1 09:00 demo-time"**; Demo Controls can jump to "Day 2 11:00", etc., or run at 1×/10×/60× speed. Session/match statuses are **not** auto-mutated by the clock except via an optional "auto-run schedule" toggle; otherwise they only change by admin action (keeps behavior predictable).
- `LiveSimulator` (opt-in toggle): every 3–6 s picks live matches and posts provisional score updates through the *same* store actions a scorekeeper uses (actor = "Simulator" scorekeeper account). Clearly labelled in UI.

### 9.5 Seed & reset
`seed()` builds everything deterministically (seeded PRNG, fixed seed string) so tests are stable. `Reset`, `Reseed (keep users)`, `Export JSON`, `Import JSON` in Demo Controls. First load auto-seeds. See MOCK_DATA_SPECIFICATION.md.

---

## 10. Role-specific prototype interactions

Mock login (`/login`) shows persona cards; chosen persona sets `session.currentUserId`. Role switcher also lives in admin top bar for quick demo.

| Role | Prototype persona | Can do | Cannot do (shown via disabled + tooltip "Requires …") |
|---|---|---|---|
| Super Admin | Demo Super Admin | Everything incl. users, audit, demo controls, retract | — |
| Festival Coordinator | scoped to Category(s) | Manage events/sessions/announcements in scope, approve registrations | Users/roles, events out of scope |
| Event Coordinator | scoped to 2–3 events | Event details, entries, fixtures, assign scorekeepers/judges, review/approve/publish results for scope | Other events, global settings |
| Scorekeeper | assigned matches | Open console, update provisional scores, submit final | Approve/publish, edit unassigned matches |
| Judge | assigned sessions | Fill own sheets, submit; see only own scores | See others' scores before window closes |
| Venue Manager | scoped to venue(s) | Venue readiness/notes, venue announcements, view venue timetable | Edit scores |
| Media Editor | global | Gallery/sponsors/FAQ/core team | Anything competition-related |
| Participant | student persona w/ team (captain & member variants) | Register, manage team until roster lock, view own fixtures | Admin routes |
| Public | no login | Public site | Everything else |

**Permission matrix** lives in `domain/permissions.ts` as data (`action → allowed roles + scopeCheck`) and is unit-tested exhaustively.

---

## 11. Core domain logic

### 11.1 Score pipeline (state machine)
```
ScoreUpdate: provisional ──confirm──▶ confirmed        (voided via correction, reason required)
Match:       scheduled → live ⇄ paused → completed(final submitted, "awaiting approval")
Result:      draft → approved → published → retracted(reason) → (recalculated) draft
```
- **Current score** for a match entry = f(profile, non-voided ScoreUpdates ordered by `sequenceNumber`). Corrections: insert new update + void old (reason) + audit.
- **Provisional vs official labelling (FR-LIVE-04, SCORE-08):** UI label = `OFFICIAL` iff linked `Result.resultStatus ∈ {approved, published}` (published for public); otherwise `PROVISIONAL` (and hidden entirely if `publicLiveScores=false`).

### 11.2 Scoring engines (pure functions)
Signature: `calculate(profile, inputs) → { perEntry: {entryId, score, breakdown}[], ranking: {entryId, placement, tieInfo}[], winner?: entryId, warnings: string[] }`

| Mode | Input | Algorithm |
|---|---|---|
| Match points | per-period points A/B | sum over `periods` (or single total); winner = higher total; draw allowed only if `allowDraw` else needs tie-break/extra period flag |
| Sets / best-of | per-set points | set winner by higher; match winner first to `setsToWin`; validates impossible states (e.g. 3-0 then another set) |
| Timed/measured | value per entry | sort by `direction`; precision rounding applied **after** compare using full-precision value, tie-break chain |
| Judge rubric | judgeSheets × criteria | per-judge total = Σ(score/maxScore × weight)/Σweight × 100; aggregate across judges: `weighted_average`/`trimmed_mean` (drop highest & lowest if ≥5 judges)/`sum`; requires `requiredJudges` submitted & locked else `warnings` blocks finalization |
| Placement | coordinator ordering | placements 1..n; ties share rank, next skipped (1,2,2,4) |
| Gaming rounds | per round: placement, kills | per round points = `placementPoints[placement-1] + kills×perKill`; sum rounds; tie-break by higher kills then last-round placement |
| Manual final | placement only | pass-through, validates uniqueness unless ties flagged |

### 11.3 Ranking & tie-break
`rank(entries, tieBreakRules)` applies rules in order; unresolved ties → `tieInfo.unresolved=true`, blocks approval until coordinator picks via "Resolve tie" dialog (recorded in audit). Deterministic: same inputs + same `profile.version` ⇒ same output (unit-tested with snapshot tests).

### 11.4 Tournament progression
- `generateKnockout(entries, seeding)` → pads to power-of-two, assigns byes to top seeds, creates `Match` + `MatchEntry` rows wired with `feedsToMatchId/Slot`.
- `advanceWinner(matchId)` runs **only on approval** of that match result: marks `isWinner`, inserts winner into feeder match slot, sets that match `scheduled`; if both slots filled, fixture becomes "ready". Retraction of an upstream result **blocks if downstream match has started**, else un-advances (recursive) with audit.
- `generateRoundRobin(entries)` (circle method) + `standings()` with win/draw/loss/points/for-against; tie-break config.
- Finals: when final result approved → event status becomes `completed` candidate; event-level results generated (1st/2nd/3rd from bracket path or placements).

### 11.5 Leaderboard
`awardPoints(result)` = lookup `LeaderboardPointRule` (event-specific else festival default) by placement → `LeaderboardPoints{cohortId from entry's participant/team}`. Overall = Σ points where parent result `published` and not `retracted`, grouped by `cohortType` toggle. `breakdown(cohortId)` = rows per event/placement/points. Amend/retract ⇒ delete derived points rows for that result & recompute (audit logged). **Never manually editable** (BR-13).

### 11.6 Validation rules (from requirements §8) → `domain/validation.ts`
Participation-mode vs entry type; verified participant; team size at roster lock; duplicate registration; match-entry same-event; session overlap per venue (warn+override w/ reason); scorekeeper assignment; judge range 0..max; judge lock; approval before publish; recalculation determinism; transactional approval (single store `set` producing result + bracket advance + points + audit atomically, with rollback on thrown error).

---

## 12. Admin-to-public data flow (worked example)

**Scorekeeper updates a basketball score:**
1. `/admin/scoring/match/:id` → `store.enterScore({matchId, entryId, periodLabel:'Q2', points:+2})`.
2. Action: `permissions.can(scorekeeper,'score.enter',match)` → `domain.validateScoreEntry` → repository `append(scoreUpdate{provisional, seq++})` → audit `score.created` → broadcast.
3. Selectors recompute `currentScore(match)`; subscribers re-render:
   - **Live Arena** `LiveScoreCard` ticks digits (GSAP) + "updated just now"; PROVISIONAL stamp.
   - **Match detail** timeline gains an event row; per-period table updates.
   - **Event detail → Fixtures tab**, **Home live strip**, **Venue page "now"** update from same selector.
4. Scorekeeper presses **Submit final** → match `completed`, `ScoreUpdate`s → `confirmed`, `Result{draft}` created, appears in coordinator **Results queue** ("pending approval" badge on admin dashboard).
5. Coordinator **Approve** (transaction): result `approved` → winner flagged → `advanceWinner` → next round slot filled → `awardPoints` (if final/placement-defining) → audit entries. If policy `auto_publish_after_approval` ⇒ `published`; else coordinator clicks **Publish**.
6. Public: Live card flips to OFFICIAL, Results page shows winner, bracket animates winner line into next round, Leaderboard rows re-sort with FLIP animation (Framer `layout`), points breakdown reflects new rows.

A **Data-flow Inspector** in Demo Controls (toggle) shows a toast trail ("score.created → selector recomputed → LiveArena updated") to make this demonstrable.

---

## 13. Animation implementation strategy

(Design-level specs live in `design.md` §13–§15; this section is engineering strategy.)

1. **Single GSAP bootstrap** (`animation/gsap.ts`): register ScrollTrigger once; expose `useGsapContext(ref, fn, deps)` wrapping `gsap.context()` with automatic `ctx.revert()` on unmount (React 18 StrictMode safe).
2. **Responsive vs reduced-motion:** `gsap.matchMedia()` with conditions
   - `(min-width:1024px) and (prefers-reduced-motion:no-preference)` → pinned horizontal gallery, parallax, marquee tweens, hero glitch bursts.
   - `(max-width:1023px)` → no pin; scroll-snap row.
   - `(prefers-reduced-motion:reduce)` → static layouts, no marquee, no glitch; reveals become instant/opacity-only ≤150 ms.
3. **Pinned gallery:** track wrapper in dedicated inner element; `end = () => '+=' + (track.scrollWidth - window.innerWidth)`; `scrub:0.8`, `pin:true`, `anticipatePin:1`, `invalidateOnRefresh:true`; progress bar bound to `self.progress`. Keyboard: focusable cards auto-scroll window to matching progress offset (`scrollTo` computed) so tabbing never leaves a card offscreen.
4. **Reveals:** a `SlideReveal` component + `data-reveal="left|right"` batch via `ScrollTrigger.batch` for lists (schedule rows alternate L/R by index). Animate only `transform`/`opacity` (+ short `filter: blur`).
5. **Route transitions:** Framer Motion `AnimatePresence mode="wait"` + full-width wipe panel (pink→cyan→yellow bars) ~450 ms and a 120 ms glitch cut; after `onExitComplete` → `window.scrollTo(0,0)` → `ScrollTrigger.refresh()` after fonts/images ready (`document.fonts.ready`).
6. **Glitch bursts:** one shared scheduler (`glitch.ts`) picks random targets from registered `GlitchText` elements every 4–9 s; burst = 3–5 steps ≤320 ms total; never > 3 luminance flashes/second; paused when tab hidden (`visibilitychange`) or element offscreen (IntersectionObserver).
7. **Score ticks / leaderboard reorder:** GSAP number-slide on score change (≤250 ms); Framer `layout` for leaderboard reorder (admin pages disable layout animations when >50 rows).
8. **Performance budget:** ≤ 3 active ScrollTriggers per page except Home (≤ 8); marquees use CSS `transform` keyframes (not JS) where possible; `will-change` only during animation; noise overlay is a pre-rendered tiny tile (no canvas loop); desktop target 60 fps on mid laptop; mobile reduces overlay opacity and disables parallax.
9. **Teardown audit:** each animation module returns a cleanup; unit-test by mounting/unmounting 20× and asserting `ScrollTrigger.getAll().length` returns to baseline.

---

## 14. Responsive strategy

Breakpoints (Tailwind): `sm 480`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`. Mobile-first CSS.
- **≥1024:** pinned gallery, multi-layer collage, hover distortions.
- **768–1023 (tablet):** collage overlaps reduced; gallery pinned *only if* viewport height ≥ 700 and pointer fine, else snap-row.
- **<768:** stacked hero, swipe carousels with partial peeks, bottom-reach nav panel (slide-in), 44 px min touch targets, no hover-only effects, no parallax, noise opacity ↓.
- Display type uses `clamp()` fluid sizing; verify no horizontal overflow (Playwright check `document.scrollingElement.scrollWidth <= innerWidth`).
- Admin: sidebar collapses to icon rail (tablet) / bottom sheet menu (mobile); tables → stacked "record cards" on mobile; **scorekeeper console and judge sheet are designed mobile-first** (used on phones at venues).

---

## 15. Development phases & dependencies

```
P0 Foundations ─▶ P1 Domain+Data ─▶ P2 Public static shell ─▶ P3 Public data pages
                                  └▶ P4 Admin shell ─▶ P5 Admin CRUD ─▶ P6 Competition ops ─▶ P7 Results/Leaderboard ─▶ P8 Live/Brackets polish
P2 (motion kit) ─▶ P3.. ; all ─▶ P9 Experience pass ─▶ P10 QA/hardening
```
| Phase | Deliverables | Depends on | Exit check |
|---|---|---|---|
| **P0 Foundations** | Vite/TS/Tailwind/ESLint/Prettier, tokens, fonts, router skeleton, layouts, `gsap.ts`, reduced-motion provider | — | App boots, tokens render on style-guide route `/__kit` |
| **P1 Domain + Data** | `domain/*` with unit tests, types, repository + localStorage, seed generator, store slices, permissions, audit/broadcast middleware | P0 | `vitest` green: scoring/ranking/bracket/leaderboard/validation/permissions suites |
| **P2 Motion & UI kit** | Primitives, GlitchText/RGBSplit, Marquee, overlays, SlideReveal, page transition, collage kit | P0 | `/__kit` page shows all components incl. reduced-motion toggle |
| **P3 Public pages** | Home (hero, ticker, manifesto, pinned gallery, fractured feature, schedule teaser, CTA, FAQ), Events, Event detail, Schedule, Venues, Announcements, About, Gallery | P1,P2 | Public acceptance #1,#2 |
| **P4 Admin shell** | Mock login, role switcher, guards, sidebar, dashboard, Demo Controls | P1,P2 | Role matrix demo works |
| **P5 Admin CRUD** | Events, categories, venues, schedule (+overlap), cohorts/participants/teams, registrations (+public registration flow), announcements, CMS, users/roles | P1,P4 | Create event → appears on public in <1 s |
| **P6 Competition ops** | Fixture builder/bracket generator, scorekeeper console, judge sheets, scoring profiles editor | P5 | Workflows A–D run to "awaiting approval" |
| **P7 Results & leaderboard** | Result review/approve/publish/retract, point rules, leaderboard + breakdown, audit viewer | P6 | Workflows complete to leaderboard |
| **P8 Live Arena & brackets** | Live Arena, match centre, bracket view, standings, cross-tab sync, live simulator | P6,P7 | Two-tab live demo passes |
| **P9 Experience pass** | Choreograph hero, pinned gallery tuning, transitions, hover distortion, tear effects, parallax, sound-free polish | P3,P8 | Design DoD checklist |
| **P10 QA/Hardening** | Playwright e2e, a11y audit, perf pass, device matrix, empty/error states, README, demo script | all | Acceptance criteria §19 |

Critical path: **P1 → P5 → P6 → P7 → P8**. P2/P3 can run in parallel with P4/P5 if two developers/agents.

### Component dependency highlights
`LiveScoreCard` ← `ScoreDigits`, `StatusBadge`, `Stamp`, `useLiveMatches` ← `selectors/derived` ← `domain/scoring`.
`BracketView` ← `domain/bracket`, `FixtureCard`. `PointsBreakdownDrawer` ← `leaderboard selectors` ← `domain/leaderboard`.
`HorizontalGallery` ← `animation/horizontalGallery`, `EventPosterCard`, `useMatchMedia`.
`ResultReviewPanel` ← `domain/workflow`, `permissions`, `CalcSnapshotView`.

---

## 16. Edge cases to design for

Empty states (no live now → show "NO SIGNAL" + next up); postponed/cancelled sessions in schedule and on match cards; venue changed (old→new shown); tied results; retracted result (public shows "Result under review" instead of deleting); roster lock passed (captain actions disabled w/ reason); registration window closed/full; judge missing submission (blocks finalize with named list); localStorage unavailable or full; clock jumped backward; corrupt persisted data (schema guard → offer reset); very long team names (truncate with tooltip); deep link to non-existent slug (404 poster).

---

## 17. Testing strategy

| Layer | Tool | What |
|---|---|---|
| Domain unit | Vitest | Each scoring mode (incl. draws, impossible sets, precision), tie-breaks, bracket gen (n=2..32, byes), advancement/un-advancement, round robin, leaderboard award/retract, validation rules, overlap detection, permission matrix (table-driven, every role×action), determinism snapshots |
| Store integration | Vitest | Use-case actions: permission → validate → write → audit → broadcast; transaction rollback on failure |
| Component | RTL + jest-axe | Forms, status badges (not colour-only), score console, judge sheet range validation, accordion keyboard |
| E2E | Playwright | (1) public discovery flow; (2) scorekeeper → live → approve → bracket → leaderboard (2 contexts); (3) judge flow; (4) registration + approval; (5) role denial; (6) reset/reseed; mobile viewport runs of 1,3 |
| Animation | Playwright + manual | ScrollTrigger count baseline after route churn; reduced-motion emulate → no marquee, no pin; no horizontal overflow; screenshot tests with animations disabled |
| A11y | axe, keyboard-only script, NVDA/VoiceOver spot-check | Focus order through pinned gallery, live regions throttled |
| Perf | Lighthouse (mobile), Chrome Performance | LCP < 2.5 s on throttled mobile for Home; no long tasks > 100 ms during scroll |
| Device | Manual matrix | Desktop Chrome/Firefox/Safari, iOS Safari, Android Chrome, trackpad/mouse wheel/keyboard/touch for pinned gallery |

---

## 18. Quality gates & tooling
TypeScript `strict`, ESLint (react-hooks, a11y, import boundaries), Prettier, Husky pre-commit (typecheck + unit), bundle analyser budget: initial JS ≤ 250 KB gz (public), admin lazy chunk separate.

---

## 19. Acceptance criteria (prototype)

Mapped to requirements §11 (frontend-simulated):
1. Visitor can find an event, its venue, schedule, status and published result without login.
2. Visitor sees what's live now with last-updated time and provisional/official label.
3. Admin creates event (individual/team/both), assigns venue, schedules sessions; overlap warning appears for conflicts.
4. Admin registers/approves an individual and a team entry; unverified participants are rejected with reason.
5. Event coordinator creates fixtures (auto-bracket), assigns scorekeepers.
6. Assigned scorekeeper can enter scores; unassigned user sees disabled UI **and** store action rejects.
7. Live score updates on `/live` without refresh (same tab and second tab).
8. Totals/rankings computed per profile; provisional vs official labels correct for all 7 modes.
9. Coordinator approves/publishes; unpublished results never appear publicly.
10. Publication updates Results page, bracket advancement, and leaderboard (with breakdown).
11. Corrections and publications are present in Audit with before/after and reason.
12. Venue/session change shows on public schedule with "updated" timestamp and old→new venue.
13. No public view renders studentId/phone/email/draft results/judge comments (automated DOM scan test).
14. Reduced-motion: no pin, no marquee, no glitch movement; all pages usable on 360 px width.

**Design DoD (from NEXUS brief, rebranded):** hero shows EUPHORIA with cyan/pink offsets + collage frame; pinned horizontal event gallery (desktop) / snap row (mobile); directional reveals; marquees; brief controlled glitch; readable controls; verified on desktop, tablet, iOS Safari, Android Chrome.

---

## 20. Cut-line if time is tight
Keep (P0): public core + Live Arena, admin events/schedule/registrations/fixtures/scoring/results/audit, leaderboard, hero + pinned gallery + marquee + reveals + transitions.
Defer (P1→later): CSV import, `.ics`, personal schedule, campus-map interactivity, search palette, gallery moderation UI, parallax polish, hover distortion variants, data-flow inspector.

---

## 21. Backend hand-off notes (for later)
Repository interfaces → Supabase queries; `domain/*` → Postgres functions/Edge Functions (identical test vectors reusable); `permissions` table → RLS; `BroadcastChannel` → Realtime; `audit` middleware → DB triggers; seed → SQL seed; public selectors → sanitized views.
