import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Lock,
  MapPin,
  Share2,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { computeRoundRobinStandings } from '../../domain/bracket';
import { calculateScores } from '../../domain/scoring';
import {
  selectPublicCategories,
  selectPublicEvents,
  selectPublicMatches,
  selectPublicResults,
  selectPublicSchedule,
  selectSafeEntryDisplayName,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import { EventPosterCard } from '../../components/domain/EventPosterCard';
import {
  BracketView,
  LiveScoreCard,
  StandingsTable,
} from '../../components/domain/LiveScoreCard';
import {
  Button,
  CategoryChip,
  Stamp,
  StatusBadge,
} from '../../components/primitives';

// ============================================================================
// 1. EVENTS DIRECTORY PAGE (/events)
// ============================================================================
export const EventsPage: React.FC = () => {
  const state = useEuphoriaStore();
  const events = selectPublicEvents(state);
  const categories = selectPublicCategories(state);

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [modeFilter, setModeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (categoryFilter !== 'ALL' && e.categoryId !== categoryFilter) return false;
      if (modeFilter !== 'ALL' && e.participationMode !== modeFilter) return false;
      if (statusFilter !== 'ALL' && e.eventStatus !== statusFilter) return false;
      if (
        search.trim() &&
        !e.title.toLowerCase().includes(search.toLowerCase()) &&
        !e.description?.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [events, categoryFilter, modeFilter, statusFilter, search]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      {/* Header */}
      <div className="pb-8 border-b-4 border-line">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
          // FESTIVAL DIRECTORY · {events.length} PUBLIC ARENAS
        </div>
        <h1
          data-text="EVENTS DIRECTORY"
          className="rgb-split text-display-xl text-signal-yellow"
        >
          EVENTS DIRECTORY
        </h1>
        <p className="mt-3 text-base text-paper/85 max-w-2xl">
          Browse all cultural, indoor, outdoor, and gaming competitions. Each
          card uses one of 6 unique art-directed poster variants (A–F).
        </p>
      </div>

      {/* Sticky Filter Bar */}
      <div className="sticky top-14 lg:top-16 z-30 bg-ink/95 border-b-2 border-line py-4 my-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={clsx(
              'px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase',
              categoryFilter === 'ALL'
                ? 'bg-signal-yellow text-ink border-ink'
                : 'bg-ink-2 text-paper border-line hover:border-signal-yellow'
            )}
          >
            ALL CATEGORIES
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={clsx(
                'px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase',
                categoryFilter === cat.id
                  ? 'bg-signal-yellow text-ink border-ink'
                  : 'bg-ink-2 text-paper border-line hover:border-signal-yellow'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter by participation mode"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="px-3 py-1.5 bg-ink-3 border-2 border-line font-mono text-xs text-paper uppercase"
          >
            <option value="ALL">ALL MODES</option>
            <option value="individual">INDIVIDUAL / SOLO</option>
            <option value="team">TEAM</option>
            <option value="both">BOTH</option>
          </select>

          <select
            aria-label="Filter by event status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-ink-3 border-2 border-line font-mono text-xs text-paper uppercase"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="in_progress">LIVE / IN PROGRESS</option>
            <option value="registration_open">REGISTRATION OPEN</option>
            <option value="published">UPCOMING / PUBLISHED</option>
            <option value="completed">COMPLETED</option>
            <option value="cancelled">CANCELLED</option>
          </select>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter title..."
            className="px-3 py-1.5 bg-ink-3 border-2 border-line font-mono text-xs text-paper"
          />

          {(categoryFilter !== 'ALL' ||
            modeFilter !== 'ALL' ||
            statusFilter !== 'ALL' ||
            search) && (
            <button
              onClick={() => {
                setCategoryFilter('ALL');
                setModeFilter('ALL');
                setStatusFilter('ALL');
                setSearch('');
              }}
              className="px-2.5 py-1.5 bg-danger-red text-ink font-mono text-xs font-bold uppercase"
            >
              CLEAR
            </button>
          )}
        </div>
      </div>

      {/* Count announcer */}
      <div aria-live="polite" className="mb-6 font-mono text-xs text-muted-grey uppercase">
        SHOWING {filtered.length} OF {events.length} PUBLIC EVENTS
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 bg-ink-2 border-4 border-line text-center">
          <div className="font-display text-4xl text-signal-yellow uppercase">
            NO SIGNAL // 0 EVENTS MATCH FILTER
          </div>
          <p className="mt-2 font-mono text-xs text-muted-grey">
            Note: Categories with only draft events (such as &ldquo;Other / Campus Quiz&rdquo;) are hidden publicly until published in Admin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filtered.map((evt, idx) => {
            const cat = categories.find((c) => c.id === evt.categoryId);
            const firstSession = state.sessions.find((s) => s.eventId === evt.id);
            const ven = state.venues.find((v) => v.id === firstSession?.venueId);
            const liveCount = state.matches.filter(
              (m) => m.eventId === evt.id && m.matchStatus === 'live'
            ).length;

            return (
              <EventPosterCard
                key={evt.id}
                event={evt}
                index={idx}
                category={cat}
                compact
                nextSessionText={
                  firstSession
                    ? `DAY 0${firstSession.dayNumber} · ${new Date(firstSession.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                    : 'DAY 02 · 11:00'
                }
                venueName={ven?.name}
                liveCount={liveCount}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. EVENT DETAIL PAGE (/events/:slug)
// ============================================================================
export const EventDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const state = useEuphoriaStore();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'schedule' | 'fixtures' | 'bracket' | 'results' | 'rules'
  >('overview');

  const event = selectPublicEvents(state).find((e) => e.slug === slug);
  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="font-display text-6xl text-danger-red">
          NO SIGNAL // EVENT NOT FOUND
        </div>
        <p className="mt-3 font-mono text-sm text-muted-grey">
          The requested event slug &ldquo;{slug}&rdquo; is either a draft or does not exist.
        </p>
        <Link
          to="/events"
          className="mt-6 inline-block px-6 py-3 bg-signal-yellow text-ink font-mono text-xs font-bold uppercase"
        >
          ← BACK TO EVENTS DIRECTORY
        </Link>
      </div>
    );
  }

  const category = state.categories.find((c) => c.id === event.categoryId);
  const profile = state.scoringProfiles.find((p) => p.id === event.scoringProfileId);
  const eventSessions = selectPublicSchedule(state).filter(
    (s) => s.eventId === event.id
  );
  const eventMatches = selectPublicMatches(state).filter(
    (m) => m.eventId === event.id
  );
  const eventResults = selectPublicResults(state).filter(
    (r) => r.eventId === event.id
  );
  const approvedEntries = state.entries.filter(
    (e) => e.eventId === event.id && e.registrationStatus === 'approved'
  );

  // Compute Round-Robin Standings if round_robin format
  const rrStandings = useMemo(() => {
    if (event.competitionFormat !== 'round_robin') return [];
    const rawMatches = state.matches.filter((m) => m.eventId === event.id);
    const rawMatchEntries = state.matchEntries.filter((me) =>
      rawMatches.some((m) => m.id === me.matchId)
    );
    const matchScores: Record<string, Record<string, number>> = {};
    for (const m of rawMatches) {
      matchScores[m.id] = {};
      for (const u of state.scoreUpdates) {
        if (u.matchId === m.id && u.updateStatus !== 'voided') {
          matchScores[m.id][u.eventEntryId] =
            (matchScores[m.id][u.eventEntryId] || 0) + (u.numericValue || 0);
        }
      }
    }
    const table = computeRoundRobinStandings(
      approvedEntries.map((e) => e.id),
      rawMatches,
      rawMatchEntries,
      matchScores
    );
    return table.map((row) => {
      const meta = selectSafeEntryDisplayName(state, row.entryId);
      return {
        ...row,
        displayName: meta.displayName,
        cohortName: meta.cohortName,
      };
    });
  }, [event, approvedEntries, state]);

  // Compute Timed / Gaming / Non-match event leaderboard if publicLiveScores allowed
  const nonMatchCalc = useMemo(() => {
    if (!profile) return null;
    const isOfficial = eventResults.some((r) => r.status === 'published');
    if (!profile.publicLiveScores && !isOfficial) return null;

    return calculateScores(profile, {
      entryIds: approvedEntries.map((e) => e.id),
      scoreUpdates: state.scoreUpdates.filter(
        (u) => u.eventId === event.id && !u.matchId
      ),
      criteria: state.criteria.filter((c) => c.eventId === event.id),
      judgeScores: state.judgeScores.filter((js) => js.eventId === event.id),
      judgeItems: state.judgeItems,
    });
  }, [profile, event.id, approvedEntries, state, eventResults]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
    }
    state.pushToast({
      title: 'EVENT LINK COPIED',
      detail: window.location.href,
      variant: 'info',
    });
  };

  const tabs = [
    { id: 'overview', label: 'OVERVIEW' },
    { id: 'schedule', label: `SCHEDULE (${eventSessions.length})` },
    { id: 'fixtures', label: `FIXTURES & SCORES (${eventMatches.length})` },
    { id: 'bracket', label: event.competitionFormat === 'round_robin' ? 'STANDINGS' : 'BRACKET / TABLE' },
    { id: 'results', label: `OFFICIAL RESULTS (${eventResults.length})` },
    { id: 'rules', label: 'RULES & SCORING' },
  ] as const;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 font-mono text-xs text-signal-yellow hover:underline uppercase"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO EVENTS DIRECTORY</span>
        </Link>
        <div className="flex items-center gap-2">
          <Stamp kind="DEMO" />
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink-2 border-2 border-line hover:border-signal-yellow font-mono text-xs uppercase"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>SHARE</span>
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="p-6 md:p-10 bg-ink-2 border-4 border-signal-yellow shadow-hard-pink">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          {category && (
            <CategoryChip name={category.name} accent={category.accent} />
          )}
          <StatusBadge status={event.eventStatus} />
          <span className="px-2.5 py-1 bg-ink border-2 border-line font-mono text-xs uppercase">
            FORMAT: <strong className="text-signal-yellow">{event.competitionFormat.replace('_', ' ')}</strong>
          </span>
          <span className="px-2.5 py-1 bg-ink border-2 border-line font-mono text-xs uppercase">
            MODE: <strong className="text-electric-cyan">{event.participationMode}</strong>
          </span>
        </div>

        <h1
          data-text={event.title.toUpperCase()}
          className="rgb-split text-display-xl text-signal-yellow"
        >
          {event.title}
        </h1>

        {event.description && (
          <p className="mt-4 text-lg text-paper/90 max-w-3xl">
            {event.description}
          </p>
        )}

        <div className="mt-6 pt-6 border-t-2 border-line flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-muted-grey">
            <span>
              <Users className="w-4 h-4 inline mr-1.5 text-signal-yellow" />
              APPROVED ENTRIES: <strong className="text-paper">{approvedEntries.length}</strong>
            </span>
            {profile && (
              <span>
                SCORING PROFILE: <strong className="text-electric-cyan">{profile.name}</strong>
              </span>
            )}
            {event.coordinatorContactPublic && (
              <span>CONTACT: {event.coordinatorContactPublic}</span>
            )}
          </div>

          {event.eventStatus === 'registration_open' && (
            <Link to={`/register/${event.slug}`}>
              <Button variant="primary" size="lg">
                <Sparkles className="w-4 h-4" />
                <span>REGISTER FOR {event.title.toUpperCase()} →</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div
        role="tablist"
        className="mt-8 flex items-center gap-2 overflow-x-auto border-b-4 border-line pb-1"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            className={clsx(
              'px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider border-2 whitespace-nowrap transition-colors',
              activeTab === t.id
                ? 'bg-signal-yellow text-ink border-ink'
                : 'bg-ink-2 text-paper border-line hover:border-signal-yellow'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              {/* Live or Recent Matches */}
              {eventMatches.length > 0 && (
                <div>
                  <h2 className="text-display-m text-paper mb-4">
                    LIVE & FEATURED FIXTURES
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {eventMatches.slice(0, 4).map((m) => (
                      <LiveScoreCard key={m.id} match={m} />
                    ))}
                  </div>
                </div>
              )}

              {/* If judged event with hidden live scores */}
              {profile && !profile.publicLiveScores && eventResults.length === 0 && (
                <div className="p-6 bg-ink-2 border-4 border-signal-yellow">
                  <div className="flex items-center gap-3 font-mono text-sm font-bold text-signal-yellow uppercase">
                    <Lock className="w-5 h-5" />
                    <span>JUDGE RUBRIC EVENT — SCORES HIDDEN UNTIL OFFICIAL PUBLICATION</span>
                  </div>
                  <p className="mt-2 text-sm text-paper/85">
                    Assigned judges are scoring performances across weighted criteria. Individual judge scores and comments remain confidential until all sheets are locked and the Event Coordinator publishes the official podium.
                  </p>
                </div>
              )}

              {/* If non-match leaderboard (Sprint / Battle Royale) */}
              {nonMatchCalc && eventMatches.length === 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-display-m text-paper">
                      {event.competitionFormat === 'timed'
                        ? 'TIMED HEAT STANDINGS'
                        : 'LEAGUE STANDINGS'}
                    </h2>
                    <Stamp
                      kind={
                        eventResults.some((r) => r.status === 'published')
                          ? 'OFFICIAL'
                          : 'PROVISIONAL'
                      }
                    />
                  </div>
                  <div className="bg-ink-2 border-2 border-line overflow-x-auto">
                    <table className="w-full text-left font-mono text-xs">
                      <thead>
                        <tr className="border-b-2 border-line bg-ink text-muted-grey uppercase">
                          <th className="py-3 px-4">RANK</th>
                          <th className="py-3 px-4">COMPETITOR / SQUAD</th>
                          <th className="py-3 px-4">COHORT</th>
                          <th className="py-3 px-4 text-right">SCORE / TIME</th>
                        </tr>
                      </thead>
                      <tbody>
                        {nonMatchCalc.ranking.slice(0, 12).map((rk) => {
                          const meta = selectSafeEntryDisplayName(state, rk.entryId);
                          return (
                            <tr
                              key={rk.entryId}
                              className="border-b border-line hover:bg-ink-3"
                            >
                              <td className="py-3 px-4 font-display text-xl text-signal-yellow">
                                #{rk.placement}
                              </td>
                              <td className="py-3 px-4 font-sans font-bold text-sm text-paper">
                                {meta.displayName}
                                {rk.tieInfo && (
                                  <span className="ml-2 px-1.5 py-0.5 bg-warning-orange text-ink font-mono text-[10px] font-bold">
                                    TIED
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-muted-grey">
                                {meta.cohortName || '—'}
                              </td>
                              <td className="py-3 px-4 text-right font-bold text-signal-yellow text-sm">
                                {rk.formattedScore}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar: Approved Entries & Sessions */}
            <div className="lg:col-span-4 space-y-6">
              <div className="p-5 bg-ink-2 border-2 border-line">
                <h3 className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-3">
                  SESSIONS & VENUES ({eventSessions.length})
                </h3>
                <div className="space-y-3">
                  {eventSessions.map((s) => (
                    <div key={s.id} className="p-3 bg-ink border border-line font-mono text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-signal-yellow font-bold">
                          DAY 0{s.dayNumber} ·{' '}
                          {new Date(s.startsAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <StatusBadge status={s.sessionStatus} />
                      </div>
                      <div className="font-sans font-bold text-paper">{s.sessionTitle}</div>
                      <div className="mt-1 text-electric-cyan flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{s.venueName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 bg-ink-2 border-2 border-line">
                <h3 className="font-mono text-xs font-bold text-electric-cyan uppercase tracking-widest mb-3">
                  APPROVED PARTICIPANTS / TEAMS ({approvedEntries.length})
                </h3>
                <div className="max-h-72 overflow-y-auto space-y-1.5 font-mono text-xs">
                  {approvedEntries.map((ent, idx) => {
                    const meta = selectSafeEntryDisplayName(state, ent.id);
                    return (
                      <div
                        key={ent.id}
                        className="px-3 py-2 bg-ink border border-line flex items-center justify-between"
                      >
                        <span className="text-paper font-bold truncate">
                          {idx + 1}. {meta.displayName}
                        </span>
                        <span className="text-muted-grey text-[10px]">
                          {meta.cohortName?.split('·')[0] || 'DBCL'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="space-y-4">
            {eventSessions.map((ses) => (
              <div
                key={ses.id}
                className="p-5 bg-ink-2 border-2 border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="font-mono text-xs text-signal-yellow font-bold">
                    DAY 0{ses.dayNumber} ·{' '}
                    {new Date(ses.startsAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    –{' '}
                    {new Date(ses.endsAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  <div className="mt-1 font-display text-2xl text-paper">
                    {ses.sessionTitle}
                  </div>
                  {ses.publicNotes && (
                    <div className="mt-1 font-mono text-xs text-warning-orange">
                      // {ses.publicNotes}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-ink border border-line font-mono text-xs text-electric-cyan">
                    {ses.venueName}
                  </span>
                  <StatusBadge status={ses.sessionStatus} />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'fixtures' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {eventMatches.length === 0 ? (
              <div className="col-span-2 p-8 bg-ink-2 border-2 border-line text-center font-mono text-sm text-muted-grey">
                This event uses {event.competitionFormat.toUpperCase()} scoring rather than head-to-head match cards. Check Overview or Results tabs.
              </div>
            ) : (
              eventMatches.map((m) => <LiveScoreCard key={m.id} match={m} />)
            )}
          </div>
        )}

        {activeTab === 'bracket' && (
          <div>
            {event.competitionFormat === 'round_robin' ? (
              <StandingsTable rows={rrStandings} />
            ) : (
              <BracketView matches={eventMatches} />
            )}
          </div>
        )}

        {activeTab === 'results' && (
          <div>
            {eventResults.length === 0 ? (
              <div className="p-10 bg-ink-2 border-2 border-line text-center font-mono text-sm text-muted-grey">
                OFFICIAL RESULTS NOT YET PUBLISHED FOR {event.title.toUpperCase()}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {eventResults.map((res) => (
                  <div
                    key={res.id}
                    className={clsx(
                      'p-6 border-4 flex flex-col justify-between',
                      res.status === 'retracted'
                        ? 'bg-ink-2 border-warning-orange'
                        : res.placement === 1
                          ? 'bg-signal-yellow text-ink border-ink shadow-hard-pink'
                          : res.placement === 2
                            ? 'bg-electric-cyan text-ink border-ink shadow-hard-yellow'
                            : 'bg-hot-pink text-ink border-ink shadow-hard-cyan'
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-4xl">
                          {res.status === 'retracted'
                            ? 'UNDER REVIEW'
                            : `#${res.placement} PLACE`}
                        </span>
                        <Trophy className="w-6 h-6" />
                      </div>
                      <div className="mt-3 font-sans font-bold text-xl">
                        {res.competitorName}
                      </div>
                      {res.cohortName && (
                        <div className="font-mono text-xs opacity-80">
                          {res.cohortName}
                        </div>
                      )}
                    </div>
                    <div className="mt-6 pt-3 border-t-2 border-current/20 flex items-center justify-between font-mono text-xs font-bold">
                      <span>{res.resultLabel}</span>
                      <span>{res.status.toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-ink-2 border-2 border-line">
              <h3 className="font-display text-2xl text-signal-yellow mb-4">
                EVENT RULES
              </h3>
              <ul className="space-y-2.5 font-mono text-xs text-paper/90">
                {(event.rules || []).map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-acid-green shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {profile && (
              <div className="p-6 bg-ink-2 border-2 border-line font-mono text-xs space-y-3">
                <h3 className="font-display text-2xl text-electric-cyan mb-2">
                  SCORING ENGINE PROFILE
                </h3>
                <div>PROFILE NAME: <strong className="text-paper">{profile.name}</strong></div>
                <div>SCORE TYPE: <strong className="text-signal-yellow uppercase">{profile.scoreType}</strong></div>
                <div>CALCULATION METHOD: <strong className="text-signal-yellow uppercase">{profile.calculationMethod}</strong></div>
                <div>PUBLIC LIVE SCORES: <strong className="text-acid-green">{profile.publicLiveScores ? 'ENABLED' : 'HIDDEN UNTIL OFFICIAL'}</strong></div>
                <div>RESULT POLICY: <strong className="text-paper uppercase">{event.resultPolicy}</strong></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

