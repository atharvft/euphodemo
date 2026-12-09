import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import {
  selectPublicCategories,
  selectPublicMatches,
  selectPublicScoreTimeline,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import { LiveScoreCard } from '../../components/domain/LiveScoreCard';
import { CategoryChip, Stamp, StatusBadge } from '../../components/primitives';

// ============================================================================
// 1. LIVE ARENA PAGE (/live) — design.md §11
// ============================================================================
export const LiveArenaPage: React.FC = () => {
  const state = useEuphoriaStore();
  const allMatches = selectPublicMatches(state);
  const categories = selectPublicCategories(state);

  const [tab, setTab] = useState<'LIVE' | 'UPCOMING' | 'COMPLETED' | 'ALL'>('LIVE');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [venueFilter, setVenueFilter] = useState<string>('ALL');

  const liveList = allMatches.filter(
    (m) => m.matchStatus === 'live' || m.matchStatus === 'paused'
  );
  const upcomingList = allMatches.filter((m) => m.matchStatus === 'scheduled');
  const completedList = allMatches.filter((m) => m.matchStatus === 'completed');

  const filtered = useMemo(() => {
    const base =
      tab === 'LIVE'
        ? liveList
        : tab === 'UPCOMING'
          ? upcomingList
          : tab === 'COMPLETED'
            ? completedList
            : allMatches;

    return base.filter((m) => {
      if (catFilter !== 'ALL' && m.categoryName !== catFilter) return false;
      if (venueFilter !== 'ALL' && m.venueId !== venueFilter) return false;
      return true;
    });
  }, [tab, catFilter, venueFilter, liveList, upcomingList, completedList, allMatches]);

  // Polite throttled screen-reader summary announcer (design.md §11)
  const liveSummaryAnnouncement = useMemo(() => {
    if (liveList.length === 0) return 'No matches currently live.';
    return liveList
      .map(
        (m) =>
          `${m.eventTitle} ${m.roundLabel}: ${m.sideA?.displayName || 'A'} ${m.sideA?.formattedScore ?? 0} vs ${m.sideB?.displayName || 'B'} ${m.sideB?.formattedScore ?? 0}.`
      )
      .join(' ');
  }, [liveList]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="sr-only" aria-live="polite">
        {liveSummaryAnnouncement}
      </div>

      {/* Header */}
      <div className="pb-8 border-b-4 border-line flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap mb-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-acid-green text-ink border-2 border-ink font-mono text-xs font-bold uppercase">
              <span className="w-2 h-2 bg-ink animate-ping" />
              <span>CONNECTED · SYNC: {state.lastSyncedSource}</span>
            </span>
            <button
              onClick={() =>
                state.setLiveSimulatorActive(!state.liveSimulatorActive)
              }
              className={clsx(
                'px-3 py-1 border-2 font-mono text-xs font-bold uppercase transition-colors',
                state.liveSimulatorActive
                  ? 'bg-hot-pink text-ink border-ink'
                  : 'bg-ink-2 text-signal-yellow border-signal-yellow hover:bg-signal-yellow hover:text-ink'
              )}
            >
              {state.liveSimulatorActive
                ? '● LIVE SIMULATOR RUNNING (CLICK TO PAUSE)'
                : '▶ START LIVE SCORE SIMULATOR'}
            </button>
          </div>

          <h1
            data-text="LIVE ARENA"
            className="rgb-split text-display-xl text-signal-yellow"
          >
            LIVE ARENA
          </h1>
        </div>

        {/* Counters */}
        <div className="grid grid-cols-3 gap-3 font-mono">
          <div className="p-3 bg-ink-2 border-2 border-acid-green text-center">
            <div className="text-2xl font-display text-acid-green">
              {liveList.length}
            </div>
            <div className="text-[10px] text-muted-grey uppercase">LIVE / PAUSED</div>
          </div>
          <div className="p-3 bg-ink-2 border-2 border-electric-cyan text-center">
            <div className="text-2xl font-display text-electric-cyan">
              {upcomingList.length}
            </div>
            <div className="text-[10px] text-muted-grey uppercase">UPCOMING</div>
          </div>
          <div className="p-3 bg-ink-2 border-2 border-paper text-center">
            <div className="text-2xl font-display text-paper">
              {completedList.length}
            </div>
            <div className="text-[10px] text-muted-grey uppercase">COMPLETED</div>
          </div>
        </div>
      </div>

      {/* Sticky State Tabs & Filters */}
      <div className="sticky top-14 lg:top-16 z-30 bg-ink/95 border-b-2 border-line py-4 my-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {(['LIVE', 'UPCOMING', 'COMPLETED', 'ALL'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx(
                'px-4 py-2 border-2 font-mono text-xs font-bold uppercase',
                tab === t
                  ? 'bg-signal-yellow text-ink border-ink shadow-hard-pink'
                  : 'bg-ink-2 text-paper border-line hover:border-signal-yellow'
              )}
            >
              {t}{' '}
              {t === 'LIVE'
                ? `(${liveList.length})`
                : t === 'UPCOMING'
                  ? `(${upcomingList.length})`
                  : t === 'COMPLETED'
                    ? `(${completedList.length})`
                    : `(${allMatches.length})`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter by Category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 bg-ink-3 border-2 border-line font-mono text-xs text-paper uppercase"
          >
            <option value="ALL">ALL CATEGORIES</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Venue"
            value={venueFilter}
            onChange={(e) => setVenueFilter(e.target.value)}
            className="px-3 py-2 bg-ink-3 border-2 border-line font-mono text-xs text-paper uppercase"
          >
            <option value="ALL">ALL VENUES</option>
            {state.venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Match Cards Grid or NO SIGNAL Empty State */}
      {filtered.length === 0 ? (
        <div className="p-12 bg-ink-2 border-4 border-signal-yellow text-center relative overflow-hidden">
          <Radio className="w-12 h-12 text-signal-yellow mx-auto mb-3 animate-pulse" />
          <div className="text-display-l text-signal-yellow">
            NO SIGNAL // 0 MATCHES IN THIS FILTER
          </div>
          <p className="mt-2 font-mono text-xs text-muted-grey max-w-md mx-auto">
            Switch tabs to view Upcoming or Completed fixtures, or open the Admin Scorekeeper Console to set a match live.
          </p>
          {upcomingList.length > 0 && (
            <div className="mt-6 max-w-lg mx-auto text-left p-4 bg-ink border-2 border-line">
              <div className="font-mono text-xs font-bold text-electric-cyan uppercase mb-2">
                NEXT UP IN QUEUE:
              </div>
              {upcomingList.slice(0, 3).map((u) => (
                <Link
                  key={u.id}
                  to={`/matches/${u.id}`}
                  className="block py-1.5 font-mono text-xs text-paper hover:text-signal-yellow"
                >
                  • {u.eventTitle} ({u.roundLabel}): {u.sideA?.displayName || 'TBD'} vs{' '}
                  {u.sideB?.displayName || 'TBD'}
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((m) => (
            <LiveScoreCard key={m.id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. MATCH DETAIL CENTRE (/matches/:id) — design.md §10
// ============================================================================
export const MatchDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const state = useEuphoriaStore();

  const match = selectPublicMatches(state).find((m) => m.id === id);
  if (!match) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="font-display text-6xl text-danger-red">
          NO SIGNAL // MATCH NOT FOUND
        </div>
        <Link
          to="/live"
          className="mt-6 inline-block px-6 py-3 bg-signal-yellow text-ink font-mono text-xs font-bold uppercase"
        >
          ← BACK TO LIVE ARENA
        </Link>
      </div>
    );
  }

  const timeline = selectPublicScoreTimeline(state, match.id);
  const feederMatch = match.feedsToMatchId
    ? selectPublicMatches(state).find((m) => m.id === match.feedsToMatchId)
    : undefined;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <Link
          to="/live"
          className="inline-flex items-center gap-2 font-mono text-xs text-signal-yellow hover:underline uppercase"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO LIVE ARENA</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to={`/events/${match.eventSlug}`}
            className="px-3 py-1.5 bg-ink-2 border-2 border-line hover:border-signal-yellow font-mono text-xs uppercase"
          >
            EVENT PAGE: {match.eventTitle} →
          </Link>
          <Link
            to={`/admin/scoring/match/${match.id}`}
            className="px-3 py-1.5 bg-hot-pink text-ink border-2 border-ink font-mono text-xs font-bold uppercase"
          >
            OPEN IN SCOREKEEPER CONSOLE ↗
          </Link>
        </div>
      </div>

      {/* Main Scoreboard Card */}
      <LiveScoreCard match={match} showDetailLink={false} />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Public-Safe Score History Timeline */}
        <div className="lg:col-span-8">
          <div className="p-6 bg-ink-2 border-4 border-line">
            <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b-2 border-line">
              <h2 className="text-display-m text-paper flex items-center gap-2">
                <Activity className="w-6 h-6 text-signal-yellow" />
                <span>SCORE HISTORY TIMELINE</span>
              </h2>
              <Stamp kind={match.stamp} />
            </div>

            {timeline.length === 0 ? (
              <p className="font-mono text-xs text-muted-grey py-6 text-center">
                NO SCORE UPDATES RECORDED FOR THIS MATCH YET.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {timeline.map((item) => (
                  <div
                    key={item.id}
                    className={clsx(
                      'p-3 bg-ink border-2 flex items-center justify-between gap-4 font-mono text-xs',
                      item.status === 'CORRECTED'
                        ? 'border-warning-orange/70 opacity-75'
                        : 'border-line'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 bg-ink-3 text-muted-grey border border-line">
                        #{String(item.sequenceNumber).padStart(3, '0')}
                      </span>
                      <span className="px-2 py-0.5 bg-signal-yellow text-ink font-bold">
                        {item.periodLabel}
                      </span>
                      <span
                        className={clsx(
                          'font-sans font-bold text-sm',
                          item.status === 'CORRECTED'
                            ? 'line-through text-muted-grey'
                            : 'text-paper'
                        )}
                      >
                        {item.competitorName}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={clsx(
                          'font-bold text-sm',
                          item.status === 'CORRECTED'
                            ? 'line-through text-warning-orange'
                            : 'text-acid-green'
                        )}
                      >
                        {item.deltaText}
                      </span>

                      <span
                        className={clsx(
                          'px-2 py-0.5 text-[10px] font-bold uppercase border',
                          item.status === 'CORRECTED'
                            ? 'bg-warning-orange text-ink border-ink'
                            : item.status === 'CONFIRMED'
                              ? 'bg-acid-green text-ink border-ink'
                              : 'bg-ink-3 text-hot-pink border-hot-pink'
                        )}
                      >
                        {item.status}
                      </span>

                      <time
                        dateTime={item.createdAt}
                        className="text-muted-grey hidden sm:inline"
                      >
                        {new Date(item.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Period Table & Bracket Progression Context */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 bg-ink-2 border-2 border-line">
            <h3 className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-4">
              PERIOD / SET BREAKDOWN
            </h3>
            <table className="w-full font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-line text-muted-grey">
                  <th className="py-2 text-left">COMPETITOR</th>
                  {match.periods.map((p) => (
                    <th key={p} className="py-2 text-center">
                      {p}
                    </th>
                  ))}
                  <th className="py-2 text-right text-signal-yellow">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {[match.sideA, match.sideB].map((side, idx) => (
                  <tr key={idx} className="border-b border-line">
                    <td className="py-2.5 font-sans font-bold text-paper truncate max-w-[120px]">
                      {side?.displayName || 'TBD'}
                    </td>
                    {match.periods.map((p) => (
                      <td key={p} className="py-2.5 text-center">
                        {side?.periodScores[p] ?? 0}
                      </td>
                    ))}
                    <td className="py-2.5 text-right font-bold text-signal-yellow">
                      {side?.formattedScore ?? 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {feederMatch && (
            <div className="p-6 bg-ink-2 border-2 border-electric-cyan">
              <div className="font-mono text-xs font-bold text-electric-cyan uppercase tracking-widest mb-2">
                BRACKET ADVANCEMENT PATH
              </div>
              <p className="text-sm text-paper/90">
                Upon Event Coordinator approval of this match result, the winner
                automatically advances into{' '}
                <strong className="text-signal-yellow">
                  {feederMatch.roundLabel} (Slot {match.feedsToSlot})
                </strong>
                .
              </p>
              <Link
                to={`/matches/${feederMatch.id}`}
                className="mt-4 inline-block font-mono text-xs font-bold text-signal-yellow hover:underline uppercase"
              >
                VIEW DOWNSTREAM MATCH ({feederMatch.roundLabel}) →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

