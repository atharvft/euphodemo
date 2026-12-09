import React, { useState } from 'react';
import clsx from 'clsx';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  Plus,
  RefreshCw,
  Sliders,
  Upload,
} from 'lucide-react';
import {
  CompetitionFormat,
  EventSession,
  EventStatus,
  FestEvent,
  ParticipationMode,
  PosterVariant,
  Role,
} from '../../domain/types';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import { Button, StatusBadge } from '../../components/primitives';

// ============================================================================
// 1. ADMIN EVENTS CRUD (/admin/events)
// ============================================================================
export const AdminEventsPage: React.FC = () => {
  const state = useEuphoriaStore();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('cat_outdoor');
  const [mode, setMode] = useState<ParticipationMode>('team');
  const [format, setFormat] = useState<CompetitionFormat>('knockout');
  const [posterVariant, setPosterVariant] = useState<PosterVariant>('A');
  const [scoringProfileId, setScoringProfileId] = useState('sp_match_2h');

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const newEvt: FestEvent = {
      id: `evt_${Date.now()}`,
      categoryId,
      title: title.trim(),
      slug: `${slug}-${Date.now().toString().slice(-3)}`,
      description: `Official festival competition (${title.trim()}).`,
      rules: ['Rule 01 — Valid DBCL ID required.'],
      participationMode: mode,
      competitionFormat: format,
      minTeamSize: mode !== 'individual' ? 2 : undefined,
      maxTeamSize: mode !== 'individual' ? 8 : undefined,
      eventStatus: 'registration_open',
      scoringProfileId,
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant,
    };

    const res = state.saveEvent(newEvt);
    if (!res.ok) {
      state.pushToast({
        title: 'PERMISSION DENIED',
        detail: res.error,
        variant: 'danger',
      });
    } else {
      setTitle('');
      state.pushToast({
        title: 'EVENT CREATED & PUBLISHED',
        detail: `"${newEvt.title}" is now live on the public site!`,
        variant: 'success',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase">
          // EVENT CATALOG & LIFECYCLE MANAGEMENT
        </div>
        <h1 className="font-display text-3xl text-paper uppercase">
          EVENTS MANAGEMENT ({state.events.length})
        </h1>
      </div>

      {/* Quick Create Event Form */}
      <form
        onSubmit={handleCreateEvent}
        className="p-6 bg-ink-2 border-4 border-signal-yellow space-y-4 font-mono text-xs"
      >
        <h2 className="font-display text-2xl text-signal-yellow">
          + CREATE NEW FESTIVAL EVENT
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event Title (e.g. Futsal 5v5)"
            className="lg:col-span-2 p-2.5 bg-ink-3 border-2 border-line text-paper"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="p-2.5 bg-ink-3 border-2 border-line text-paper"
          >
            {state.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as ParticipationMode)}
            className="p-2.5 bg-ink-3 border-2 border-line text-paper uppercase"
          >
            <option value="individual">INDIVIDUAL</option>
            <option value="team">TEAM</option>
            <option value="both">BOTH</option>
          </select>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as CompetitionFormat)}
            className="p-2.5 bg-ink-3 border-2 border-line text-paper uppercase"
          >
            <option value="knockout">KNOCKOUT</option>
            <option value="round_robin">ROUND ROBIN</option>
            <option value="timed">TIMED</option>
            <option value="judged">JUDGED RUBRIC</option>
            <option value="league">GAMING LEAGUE</option>
          </select>
          <select
            value={posterVariant}
            onChange={(e) => setPosterVariant(e.target.value as PosterVariant)}
            className="p-2.5 bg-ink-3 border-2 border-line text-paper"
          >
            {(['A', 'B', 'C', 'D', 'E', 'F'] as const).map((v) => (
              <option key={v} value={v}>
                POSTER VARIANT {v}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-4">
          <select
            value={scoringProfileId}
            onChange={(e) => setScoringProfileId(e.target.value)}
            className="p-2.5 bg-ink-3 border-2 border-line text-paper"
          >
            {state.scoringProfiles.map((sp) => (
              <option key={sp.id} value={sp.id}>
                PROFILE: {sp.name}
              </option>
            ))}
          </select>

          <Button type="submit" variant="primary">
            <Plus className="w-4 h-4" />
            <span>CREATE & PUBLISH EVENT</span>
          </Button>
        </div>
      </form>

      {/* Events List */}
      <div className="space-y-2.5 font-mono text-xs">
        {state.events.map((evt) => (
          <div
            key={evt.id}
            className="p-4 bg-ink-2 border-2 border-line flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={evt.eventStatus} />
                <span className="px-2 py-0.5 bg-ink border border-line text-signal-yellow">
                  VARIANT {evt.posterVariant}
                </span>
                <span className="text-muted-grey uppercase">
                  {evt.participationMode} · {evt.competitionFormat}
                </span>
              </div>
              <div className="mt-1 font-sans font-bold text-lg text-paper">
                {evt.title}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                aria-label={`Status for ${evt.title}`}
                value={evt.eventStatus}
                onChange={(e) =>
                  state.saveEvent({
                    ...evt,
                    eventStatus: e.target.value as EventStatus,
                  })
                }
                className="p-2 bg-ink-3 border border-line text-paper uppercase"
              >
                <option value="draft">DRAFT (HIDDEN PUBLICLY)</option>
                <option value="published">PUBLISHED</option>
                <option value="registration_open">REGISTRATION OPEN</option>
                <option value="in_progress">IN PROGRESS</option>
                <option value="completed">COMPLETED</option>
                <option value="cancelled">CANCELLED</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 2. CATEGORIES & VENUES MANAGEMENT (/admin/categories & /admin/venues)
// ============================================================================
export const AdminCategoriesAndVenuesPage: React.FC<{
  mode: 'categories' | 'venues';
}> = ({ mode }) => {
  const state = useEuphoriaStore();
  const [newCatName, setNewCatName] = useState('');

  if (mode === 'categories') {
    return (
      <div className="space-y-8">
        <div className="pb-4 border-b-2 border-line">
          <h1 className="font-display text-3xl text-paper uppercase">
            EVENT CATEGORIES ({state.categories.length})
          </h1>
        </div>

        <div className="p-4 bg-ink-2 border-2 border-line flex gap-3">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New Category Name..."
            className="flex-1 p-2.5 bg-ink-3 border border-line font-mono text-xs text-paper"
          />
          <Button
            variant="primary"
            onClick={() => {
              if (!newCatName.trim()) return;
              state.saveCategory({
                id: `cat_${Date.now()}`,
                name: newCatName.trim(),
                slug: newCatName.toLowerCase().replace(/\s+/g, '-'),
                sortOrder: state.categories.length + 1,
                accent: 'yellow',
                isActive: true,
              });
              setNewCatName('');
            }}
          >
            + ADD CATEGORY
          </Button>
        </div>

        <div className="space-y-2.5 font-mono text-xs">
          {state.categories.map((cat) => (
            <div
              key={cat.id}
              className="p-4 bg-ink-2 border-2 border-line flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-sans font-bold text-base text-paper">
                  {cat.name}
                </div>
                <div className="text-muted-grey">
                  SLUG: {cat.slug} · ACCENT: {cat.accent.toUpperCase()}
                </div>
              </div>
              <button
                onClick={() =>
                  state.saveCategory({ ...cat, isActive: !cat.isActive })
                }
                className="px-3 py-1.5 bg-ink border border-line text-signal-yellow uppercase"
              >
                {cat.isActive ? 'ACTIVE' : 'ARCHIVED'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line">
        <h1 className="font-display text-3xl text-paper uppercase">
          CAMPUS VENUES & READINESS ({state.venues.length})
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
        {state.venues.map((v) => (
          <div
            key={v.id}
            className="p-5 bg-ink-2 border-2 border-line space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="font-sans font-bold text-lg text-paper">
                {v.name}
              </div>
              <StatusBadge status={v.readiness} />
            </div>
            <div className="text-muted-grey">
              {v.building} · {v.floor} · CAP {v.capacity}
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label={`Readiness for ${v.name}`}
                value={v.readiness}
                onChange={(e) =>
                  state.saveVenue({
                    ...v,
                    readiness: e.target.value as typeof v.readiness,
                  })
                }
                className="p-2 bg-ink-3 border border-line text-paper uppercase"
              >
                <option value="ready">VENUE READY</option>
                <option value="preparing">PREPARING</option>
                <option value="issue">VENUE ISSUE</option>
              </select>
              <input
                type="text"
                value={v.readinessNote || ''}
                placeholder="Readiness / issue note..."
                onChange={(e) =>
                  state.saveVenue({ ...v, readinessNote: e.target.value })
                }
                className="flex-1 p-2 bg-ink-3 border border-line text-paper"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 3. SCHEDULE & VENUE OVERLAP DETECTOR (/admin/schedule)
// ============================================================================
export const AdminSchedulePage: React.FC = () => {
  const state = useEuphoriaStore();

  const [sessionTitle, setSessionTitle] = useState('Football Exhibition Match');
  const [eventId, setEventId] = useState('evt_football');
  const [venueId, setVenueId] = useState('ven_ground');
  const [startsAt, setStartsAt] = useState(state.sessions[0]?.startsAt || state.demoNowIso);
  const [endsAt, setEndsAt] = useState(state.sessions[0]?.endsAt || state.demoNowIso);
  const [overrideReason, setOverrideReason] = useState('');
  const [detectedOverlaps, setDetectedOverlaps] = useState<EventSession[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const candidate: EventSession = {
      id: `ses_${Date.now()}`,
      eventId,
      venueId,
      sessionTitle,
      sessionType: 'Special',
      dayNumber: 2,
      startsAt,
      endsAt,
      sessionStatus: 'scheduled',
    };

    const res = state.saveSession(candidate, overrideReason || undefined);
    if (!res.ok) {
      if (res.overlaps) setDetectedOverlaps(res.overlaps);
      setErrorMsg(res.error || 'Failed to save session');
    } else {
      setDetectedOverlaps([]);
      setOverrideReason('');
      state.pushToast({
        title: 'SESSION SCHEDULED',
        detail: `${sessionTitle} added to public timetable.`,
        variant: 'success',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase">
          // TIMETABLE CRUD WITH AUTOMATIC VENUE OVERLAP DETECTION (FR-SCH-05)
        </div>
        <h1 className="font-display text-3xl text-paper uppercase">
          SCHEDULE & SESSIONS ({state.sessions.length})
        </h1>
      </div>

      {/* Create Session / Test Overlap Warning Form */}
      <form
        onSubmit={handleCreateSession}
        className="p-6 bg-ink-2 border-4 border-electric-cyan space-y-4 font-mono text-xs"
      >
        <h2 className="font-display text-2xl text-electric-cyan">
          + SCHEDULE SESSION (TESTS VENUE OVERLAP WARNING)
        </h2>

        {errorMsg && (
          <div
            role="alert"
            className="p-4 bg-ink border-2 border-warning-orange text-warning-orange space-y-2"
          >
            <div className="font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
            {detectedOverlaps.length > 0 && (
              <div>
                <label className="block text-paper uppercase mb-1">
                  ENTER OVERRIDE REASON TO CONFIRM DOUBLE-BOOKING:
                </label>
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="e.g., Split North/South turf pitch approved by Venue Manager"
                  className="w-full p-2 bg-ink-3 border border-warning-orange text-paper"
                />
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder="Session Title"
            className="p-2.5 bg-ink-3 border border-line text-paper"
          />
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="p-2.5 bg-ink-3 border border-line text-paper"
          >
            {state.events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
          <select
            value={venueId}
            onChange={(e) => setVenueId(e.target.value)}
            className="p-2.5 bg-ink-3 border border-line text-paper"
          >
            {state.venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" variant="primary">
          {detectedOverlaps.length > 0
            ? 'CONFIRM OVERRIDE & SAVE SESSION'
            : 'SCHEDULE SESSION (CHECK OVERLAPS)'}
        </Button>
      </form>

      {/* Sessions Table with Live Venue Move & Status Controls */}
      <div className="space-y-2.5 font-mono text-xs">
        {state.sessions.map((s) => (
          <div
            key={s.id}
            className="p-4 bg-ink-2 border-2 border-line flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={s.sessionStatus} />
                <span className="text-signal-yellow font-bold">
                  DAY 0{s.dayNumber} ·{' '}
                  {new Date(s.startsAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <div className="font-sans font-bold text-base text-paper">
                {s.sessionTitle}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                aria-label={`Venue for ${s.sessionTitle}`}
                value={s.venueId || ''}
                onChange={(e) =>
                  state.saveSession(
                    { ...s, venueId: e.target.value },
                    'Admin venue relocation'
                  )
                }
                className="p-2 bg-ink-3 border border-line text-electric-cyan"
              >
                {state.venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>

              <select
                aria-label={`Status for ${s.sessionTitle}`}
                value={s.sessionStatus}
                onChange={(e) =>
                  state.saveSession(
                    {
                      ...s,
                      sessionStatus: e.target.value as EventSession['sessionStatus'],
                    },
                    'Admin status update'
                  )
                }
                className="p-2 bg-ink-3 border border-line text-paper uppercase"
              >
                <option value="scheduled">SCHEDULED</option>
                <option value="live">LIVE</option>
                <option value="paused">PAUSED</option>
                <option value="postponed">POSTPONED</option>
                <option value="completed">COMPLETED</option>
                <option value="cancelled">CANCELLED</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 4. FIXTURES & AUTO-BRACKET GENERATOR (/admin/fixtures)
// ============================================================================
export const AdminFixturesPage: React.FC = () => {
  const state = useEuphoriaStore();
  const [selectedEventId, setSelectedEventId] = useState('evt_carrom');

  const eventMatches = state.matches.filter((m) => m.eventId === selectedEventId);
  const scorekeepers = state.profiles.filter((p) =>
    p.id.includes('scorekeeper')
  );

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-bold text-signal-yellow uppercase">
            // AUTO-BRACKET GENERATOR & SCOREKEEPER ASSIGNMENT
          </div>
          <h1 className="font-display text-3xl text-paper uppercase">
            FIXTURES & BRACKET BUILDER
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="p-2.5 bg-ink-3 border-2 border-signal-yellow font-mono text-xs text-paper uppercase"
          >
            {state.events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} ({ev.competitionFormat})
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              const res = state.generateFixturesForEvent(
                selectedEventId,
                'knockout'
              );
              if (!res.ok) {
                state.pushToast({
                  title: 'CANNOT GENERATE BRACKET',
                  detail: res.error,
                  variant: 'danger',
                });
              } else {
                state.pushToast({
                  title: 'KNOCKOUT BRACKET GENERATED',
                  detail: 'Power-of-2 bracket seeded and feeder slots wired!',
                  variant: 'success',
                });
              }
            }}
          >
            AUTO-GENERATE KNOCKOUT BRACKET
          </Button>

          <Button
            variant="cyan"
            size="sm"
            onClick={() => {
              const res = state.generateFixturesForEvent(
                selectedEventId,
                'round_robin'
              );
              if (res.ok) {
                state.pushToast({
                  title: 'ROUND ROBIN GENERATED',
                  detail: 'All-play-all circle fixtures created!',
                  variant: 'success',
                });
              }
            }}
          >
            GENERATE ROUND-ROBIN
          </Button>
        </div>
      </div>

      <div className="space-y-2.5 font-mono text-xs">
        {eventMatches.length === 0 ? (
          <div className="p-8 bg-ink-2 border-2 border-line text-center text-muted-grey">
            No matches generated for this event yet. Click &ldquo;AUTO-GENERATE KNOCKOUT BRACKET&rdquo; above!
          </div>
        ) : (
          eventMatches.map((m) => (
            <div
              key={m.id}
              className="p-4 bg-ink-2 border-2 border-line flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <div className="text-signal-yellow font-bold">
                  {m.roundLabel} (Match #{m.matchNumber})
                </div>
                <div className="text-muted-grey">
                  ID: {m.id}{' '}
                  {m.feedsToMatchId &&
                    `→ Feeds into ${m.feedsToMatchId} (Slot ${m.feedsToSlot})`}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-muted-grey">SCOREKEEPER:</span>
                <select
                  aria-label={`Assign scorekeeper for ${m.roundLabel}`}
                  value={m.assignedScorekeeperId || 'usr_scorekeeper_a'}
                  onChange={(e) =>
                    state.assignMatchScorekeeper(m.id, e.target.value)
                  }
                  className="p-2 bg-ink-3 border border-line text-paper"
                >
                  {scorekeepers.map((sk) => (
                    <option key={sk.id} value={sk.id}>
                      {sk.fullName}
                    </option>
                  ))}
                </select>
                <StatusBadge status={m.matchStatus} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 5. REGISTRATIONS QUEUE, PARTICIPANTS & USERS (/admin/registrations, /admin/participants, /admin/users)
// ============================================================================
export const AdminRegistrationsAndPeoplePage: React.FC<{
  mode: 'registrations' | 'participants' | 'users';
}> = ({ mode }) => {
  const state = useEuphoriaStore();
  const [filterStatus, setFilterStatus] = useState<string>('pending');

  if (mode === 'participants') {
    return (
      <div className="space-y-8">
        <div className="pb-4 border-b-2 border-line">
          <h1 className="font-display text-3xl text-paper uppercase">
            PARTICIPANTS & STUDENT VERIFICATION ({state.profiles.length})
          </h1>
        </div>
        <div className="space-y-2 max-h-[600px] overflow-y-auto font-mono text-xs">
          {state.profiles.slice(0, 50).map((p) => (
            <div
              key={p.id}
              className="p-3.5 bg-ink-2 border border-line flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-sans font-bold text-sm text-paper">
                  {p.fullName}
                </div>
                <div className="text-muted-grey">
                  ID: {p.studentId} · EMAIL: {p.email} · COHORT: {p.cohortId}
                </div>
              </div>
              <select
                aria-label={`Verification status for ${p.fullName}`}
                value={p.verificationStatus}
                onChange={(e) =>
                  state.updateParticipantVerification(
                    p.id,
                    e.target.value as typeof p.verificationStatus
                  )
                }
                className="p-2 bg-ink-3 border border-line text-signal-yellow uppercase font-bold"
              >
                <option value="verified">VERIFIED</option>
                <option value="pending">PENDING</option>
                <option value="rejected">REJECTED</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'users') {
    const staffProfiles = state.profiles.filter((p) => p.personaLabel);
    return (
      <div className="space-y-8">
        <div className="pb-4 border-b-2 border-line">
          <h1 className="font-display text-3xl text-paper uppercase">
            USERS & ROLE SCOPES ({ staffProfiles.length })
          </h1>
        </div>
        <div className="space-y-3 font-mono text-xs">
          {staffProfiles.map((sp) => {
            const roles = state.userRoles.filter((r) => r.userId === sp.id);
            return (
              <div
                key={sp.id}
                className="p-4 bg-ink-2 border-2 border-line flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="font-sans font-bold text-base text-paper">
                    {sp.fullName}
                  </div>
                  <div className="text-electric-cyan">{sp.personaLabel}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {roles.map((r) => (
                      <span
                        key={r.id}
                        className="px-2 py-0.5 bg-ink border border-line text-signal-yellow"
                      >
                        {r.role.toUpperCase()}
                        {r.eventId ? ` (${r.eventId})` : ''}
                        {r.categoryId ? ` (${r.categoryId})` : ''}
                        {r.venueId ? ` (${r.venueId})` : ''}
                      </span>
                    ))}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => state.switchPersona(sp.id)}
                >
                  TEST THIS PERSONA →
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Registrations Queue
  const entries = state.entries.filter(
    (e) => filterStatus === 'ALL' || e.registrationStatus === filterStatus
  );

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-bold text-signal-yellow uppercase">
            // REGISTRATION APPROVAL QUEUE · ENFORCES VERIFICATION & TEAM SIZE LIMITS
          </div>
          <h1 className="font-display text-3xl text-paper uppercase">
            REGISTRATIONS REVIEW ({entries.length})
          </h1>
        </div>

        <div className="flex gap-2 font-mono text-xs">
          {(['pending', 'approved', 'rejected', 'withdrawn', 'ALL'] as const).map(
            (st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={clsx(
                  'px-3 py-1.5 border-2 font-bold uppercase',
                  filterStatus === st
                    ? 'bg-signal-yellow text-ink border-ink'
                    : 'bg-ink-2 text-paper border-line'
                )}
              >
                {st}
              </button>
            )
          )}
        </div>
      </div>

      <div className="space-y-3 font-mono text-xs">
        {entries.map((ent) => {
          const evt = state.events.find((e) => e.id === ent.eventId);
          const teamMembersCount = ent.teamId
            ? state.teamMembers.filter(
                (tm) => tm.teamId === ent.teamId && tm.membershipStatus === 'active'
              ).length
            : 1;

          return (
            <div
              key={ent.id}
              className="p-4 bg-ink-2 border-2 border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={ent.registrationStatus} />
                  <strong className="text-signal-yellow uppercase">
                    {evt?.title}
                  </strong>
                  <span className="text-muted-grey">
                    ({ent.entryType.toUpperCase()} · {teamMembersCount} MEMBER
                    {teamMembersCount > 1 ? 'S' : ''})
                  </span>
                </div>
                <div className="font-sans font-bold text-base text-paper">
                  {ent.displayName}
                </div>
                {ent.rejectionReason && (
                  <div className="text-danger-red mt-0.5">
                    REASON: {ent.rejectionReason}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="green"
                  onClick={() => {
                    const res = state.reviewRegistration(ent.id, 'approved');
                    if (!res.ok) {
                      state.pushToast({
                        title: 'APPROVAL BLOCKED BY VALIDATION',
                        detail: res.error,
                        variant: 'danger',
                      });
                    } else {
                      state.pushToast({
                        title: 'ENTRY APPROVED',
                        detail: `${ent.displayName} approved for ${evt?.title}`,
                        variant: 'success',
                      });
                    }
                  }}
                >
                  APPROVE
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    state.reviewRegistration(
                      ent.id,
                      'rejected',
                      'Rejected by Event Coordinator during queue review'
                    )
                  }
                >
                  REJECT
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 6. ANNOUNCEMENTS, CMS, AUDIT LOGS & DEMO CONTROLS (/admin/announcements, /admin/cms, /admin/audit, /admin/demo)
// ============================================================================
export const AdminContentAndSystemPage: React.FC<{
  mode: 'announcements' | 'cms' | 'audit' | 'demo';
}> = ({ mode }) => {
  const state = useEuphoriaStore();
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'important' | 'urgent'>('urgent');
  const [importJsonText, setImportJsonText] = useState('');

  if (mode === 'announcements') {
    return (
      <div className="space-y-8">
        <div className="pb-4 border-b-2 border-line">
          <h1 className="font-display text-3xl text-paper uppercase">
            ANNOUNCEMENTS & URGENT BANNERS ({state.announcements.length})
          </h1>
        </div>

        <div className="p-6 bg-ink-2 border-4 border-warning-orange space-y-3 font-mono text-xs">
          <h2 className="font-display text-2xl text-warning-orange">
            + PUBLISH DISPATCH / URGENT BANNER
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement Headline..."
              className="md:col-span-2 p-2.5 bg-ink-3 border border-line text-paper"
            />
            <select
              value={annPriority}
              onChange={(e) =>
                setAnnPriority(e.target.value as typeof annPriority)
              }
              className="p-2.5 bg-ink-3 border border-line text-paper uppercase"
            >
              <option value="urgent">URGENT (SHOWS GLOBAL BANNER)</option>
              <option value="important">IMPORTANT</option>
              <option value="normal">NORMAL</option>
            </select>
            <Button
              variant="primary"
              onClick={() => {
                if (!annTitle.trim()) return;
                state.saveAnnouncement({
                  id: `ann_${Date.now()}`,
                  title: annTitle.trim(),
                  body:
                    annBody.trim() ||
                    'Live operational dispatch from EUPHORIA 27 Admin Console.',
                  priority: annPriority,
                  scopeType: 'global',
                  status: 'published',
                  publishAt: state.demoNowIso,
                  createdBy: state.currentUserId || 'usr_super_admin',
                });
                setAnnTitle('');
                setAnnBody('');
              }}
            >
              PUBLISH NOW
            </Button>
          </div>
        </div>

        <div className="space-y-2.5 font-mono text-xs">
          {state.announcements.map((a) => (
            <div
              key={a.id}
              className="p-4 bg-ink-2 border-2 border-line flex items-center justify-between gap-4"
            >
              <div>
                <span className="px-2 py-0.5 bg-ink text-signal-yellow font-bold uppercase mr-2">
                  {a.priority} · {a.status}
                </span>
                <strong className="text-paper text-sm">{a.title}</strong>
              </div>
              <button
                onClick={() =>
                  state.saveAnnouncement({
                    ...a,
                    status: a.status === 'published' ? 'expired' : 'published',
                  })
                }
                className="px-3 py-1 bg-ink border border-line text-electric-cyan uppercase"
              >
                {a.status === 'published' ? 'EXPIRE' : 'PUBLISH'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'cms') {
    return (
      <div className="space-y-8">
        <div className="pb-4 border-b-2 border-line">
          <h1 className="font-display text-3xl text-paper uppercase">
            CMS // SPONSORS, GALLERY MODERATION & FAQ
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 font-mono text-xs">
          {/* Sponsors publish toggle */}
          <div className="p-5 bg-ink-2 border-2 border-line space-y-3">
            <h2 className="font-display text-2xl text-signal-yellow">
              SPONSORS ({state.sponsors.length})
            </h2>
            {state.sponsors.map((sp) => (
              <div
                key={sp.id}
                className="p-3 bg-ink border border-line flex items-center justify-between"
              >
                <div>
                  <strong className="text-paper">{sp.name}</strong> ({sp.tier})
                </div>
                <button
                  onClick={() =>
                    state.saveSponsor({ ...sp, isPublished: !sp.isPublished })
                  }
                  className={clsx(
                    'px-2.5 py-1 font-bold uppercase',
                    sp.isPublished
                      ? 'bg-acid-green text-ink'
                      : 'bg-ink-3 text-muted-grey'
                  )}
                >
                  {sp.isPublished ? 'PUBLISHED' : 'DRAFT'}
                </button>
              </div>
            ))}
          </div>

          {/* Gallery Moderation Queue */}
          <div className="p-5 bg-ink-2 border-2 border-line space-y-3">
            <h2 className="font-display text-2xl text-electric-cyan">
              GALLERY MODERATION ({state.mediaAssets.length})
            </h2>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {state.mediaAssets.map((m) => (
                <div
                  key={m.id}
                  className="p-3 bg-ink border border-line flex items-center justify-between gap-2"
                >
                  <span className="truncate">{m.caption}</span>
                  <button
                    onClick={() =>
                      state.saveMediaAsset({
                        ...m,
                        moderationStatus:
                          m.moderationStatus === 'approved' ? 'pending' : 'approved',
                        isPublished: m.moderationStatus !== 'approved',
                      })
                    }
                    className={clsx(
                      'px-2 py-1 font-bold uppercase shrink-0',
                      m.isPublished
                        ? 'bg-acid-green text-ink'
                        : 'bg-hot-pink text-ink'
                    )}
                  >
                    {m.isPublished ? 'APPROVED' : 'APPROVE'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'audit') {
    return (
      <div className="space-y-8">
        <div className="pb-4 border-b-2 border-line">
          <div className="font-mono text-xs font-bold text-electric-cyan uppercase">
            // IMMUTABLE SYSTEM AUDIT LOG WITH BEFORE / AFTER SNAPSHOTS (FR-ADM-08)
          </div>
          <h1 className="font-display text-3xl text-paper uppercase">
            AUDIT TRAIL ({state.auditLogs.length} RECORDS)
          </h1>
        </div>

        <div className="space-y-3 font-mono text-xs">
          {state.auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 bg-ink-2 border-2 border-line space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-signal-yellow text-ink font-bold uppercase">
                    {log.action}
                  </span>
                  <span className="text-electric-cyan uppercase">
                    ACTOR: {log.actorUserId || 'PUBLIC'} ({log.actorRole})
                  </span>
                  <span className="text-muted-grey">
                    ENTITY: {log.entityType} #{log.entityId}
                  </span>
                </div>
                <time className="text-muted-grey">
                  {new Date(log.createdAt).toLocaleString()}
                </time>
              </div>
              {log.reason && (
                <div className="text-warning-orange">REASON: {log.reason}</div>
              )}
              {(Boolean(log.beforeData) || Boolean(log.afterData)) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                  {Boolean(log.beforeData) && (
                    <pre className="p-2 bg-ink border border-line text-[10px] text-muted-grey overflow-x-auto">
                      BEFORE: {JSON.stringify(log.beforeData)}
                    </pre>
                  )}
                  {Boolean(log.afterData) && (
                    <pre className="p-2 bg-ink border border-line text-[10px] text-acid-green overflow-x-auto">
                      AFTER: {JSON.stringify(log.afterData)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // DEMO CONTROLS PAGE (/admin/demo)
  const handleDownloadJson = () => {
    const json = state.exportDemoJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'euphoria-27-snapshot.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase">
          // TIME-MACHINE, LIVE SIMULATOR, ACCESSIBILITY & SNAPSHOT CONTROLS
        </div>
        <h1 className="font-display text-3xl text-paper uppercase">
          SYSTEM & SIMULATOR CONTROLS
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
        {/* 1. Festival Clock Time-Machine */}
        <div className="p-6 bg-ink-2 border-4 border-signal-yellow space-y-4">
          <h2 className="font-display text-2xl text-signal-yellow flex items-center gap-2">
            <Clock className="w-6 h-6" />
            <span>FESTIVAL CLOCK TIME-MACHINE</span>
          </h2>
          <p className="text-paper/85">
            Current Timestamp:{' '}
            <strong className="text-electric-cyan">
              {new Date(state.demoNowIso).toLocaleString()}
            </strong>
          </p>
          <p className="text-muted-grey">
            Jumping to Day 1 unlocks team rosters whose lock timestamp is Day 2 08:00.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => state.jumpDemoClock(1, 10, 0)}
            >
              DAY 01 · 10:00 (ROSTERS UNLOCKED)
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => state.jumpDemoClock(2, 11, 30)}
            >
              DAY 02 · 11:30 (DEFAULT LIVE PEAK)
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => state.jumpDemoClock(3, 15, 0)}
            >
              DAY 03 · 15:00 (SEMI-FINALS)
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => state.jumpDemoClock(4, 16, 0)}
            >
              DAY 04 · 16:00 (FINALS)
            </Button>
          </div>
        </div>

        {/* 2. Live Score Simulator & Data-Flow Inspector */}
        <div className="p-6 bg-ink-2 border-4 border-acid-green space-y-4">
          <h2 className="font-display text-2xl text-acid-green">
            LIVE SCORE SIMULATOR & INSPECTOR
          </h2>
          <p className="text-paper/85">
            Simulates scorekeepers entering live points every 4 seconds through
            the real Zustand store & BroadcastChannel pipeline.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant={state.liveSimulatorActive ? 'destructive' : 'green'}
              onClick={() =>
                state.setLiveSimulatorActive(!state.liveSimulatorActive)
              }
            >
              {state.liveSimulatorActive
                ? '■ STOP LIVE SIMULATOR'
                : '▶ START LIVE SIMULATOR'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                state.setLiveSimulatorActive(true);
                state.runSimulatorTick();
              }}
            >
              TRIGGER 1 SCORE TICK NOW
            </Button>
          </div>

          <div className="pt-3 border-t border-line flex flex-wrap gap-3">
            <Button
              size="sm"
              variant={state.dataFlowInspector ? 'primary' : 'secondary'}
              onClick={() =>
                state.setDataFlowInspector(!state.dataFlowInspector)
              }
            >
              DATA-FLOW INSPECTOR: {state.dataFlowInspector ? 'ON' : 'OFF'}
            </Button>
            <Button
              size="sm"
              variant={state.reducedMotion ? 'primary' : 'secondary'}
              onClick={() => state.setReducedMotion(!state.reducedMotion)}
            >
              REDUCED MOTION: {state.reducedMotion ? 'ON' : 'OFF'}
            </Button>
          </div>
        </div>

        {/* 3. Deterministic Reset & Reseed */}
        <div className="p-6 bg-ink-2 border-4 border-hot-pink space-y-4">
          <h2 className="font-display text-2xl text-hot-pink">
            DETERMINISTIC SEED & FACTORY RESET
          </h2>
          <p className="text-paper/85">
            Restores the deterministic <code>mulberry32(&quot;euphoria-demo-v1&quot;)</code>{' '}
            dataset across all 28 localStorage entity keys.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="destructive"
              onClick={() => state.resetDemoData(false)}
            >
              <RefreshCw className="w-4 h-4" />
              <span>FULL FACTORY RESET</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => state.resetDemoData(true)}
            >
              RESEED (KEEP USERS & ROLES)
            </Button>
          </div>
        </div>

        {/* 4. JSON Export / Import */}
        <div className="p-6 bg-ink-2 border-4 border-electric-cyan space-y-4">
          <h2 className="font-display text-2xl text-electric-cyan">
            EXPORT / IMPORT JSON SNAPSHOT
          </h2>
          <Button variant="cyan" onClick={handleDownloadJson}>
            <Download className="w-4 h-4" />
            <span>EXPORT FULL JSON SNAPSHOT</span>
          </Button>
          <div className="space-y-2 pt-2">
            <textarea
              rows={3}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Paste exported JSON snapshot here to import..."
              className="w-full p-2 bg-ink-3 border border-line text-paper"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                if (!importJsonText.trim()) return;
                state.importDemoJson(importJsonText);
                setImportJsonText('');
              }}
            >
              <Upload className="w-4 h-4" />
              <span>IMPORT JSON</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

