import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  ChevronRight,
  Info,
  Trophy,
  X,
} from 'lucide-react';
import { CohortStanding } from '../../domain/leaderboard';
import {
  selectPublicCategories,
  selectPublicLeaderboard,
  selectPublicResults,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import { CategoryChip, Stamp, StatusBadge } from '../../components/primitives';

// ============================================================================
// 1. OVERALL COHORT LEADERBOARD PAGE (/leaderboard) WITH BREAKDOWN DRAWER
// ============================================================================
export const LeaderboardPage: React.FC = () => {
  const state = useEuphoriaStore();
  const groupBy = state.leaderboardGroupBy;
  const standings = selectPublicLeaderboard(state, groupBy);
  const [selectedCohort, setSelectedCohort] = useState<CohortStanding | null>(
    null
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="pb-8 border-b-4 border-line flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
            // DERIVED FROM PUBLISHED RESULTS ONLY · NEVER MANUALLY EDITED (BR-13)
          </div>
          <h1
            data-text="COHORT LEADERBOARD"
            className="rgb-split text-display-xl text-signal-yellow"
          >
            COHORT LEADERBOARD
          </h1>
          <p className="mt-2 text-sm text-paper/85 max-w-2xl">
            Click any cohort row to inspect the full event-by-event Points
            Breakdown Drawer. Approve and publish pending results in Admin to
            watch rows re-sort live.
          </p>
        </div>

        {/* Department Badge */}
        <div className="inline-flex border-4 border-ink bg-signal-yellow text-ink shadow-hard-pink px-5 py-2.5 font-mono text-xs font-bold uppercase">
          7 DEPARTMENTS · COMPS · IT · BMS · MECH · EXTC · ITI · DOMF
        </div>
      </div>

      {/* Leaderboard Rows with Framer Motion FLIP layout animation (design.md §16 G-18) */}
      <div className="mt-8 space-y-4">
        {standings.map((row) => (
          <motion.div
            key={row.cohortId}
            layout
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            onClick={() => setSelectedCohort(row)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedCohort(row);
              }
            }}
            className={clsx(
              'p-5 bg-ink-2 border-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-ink-3 transition-colors',
              row.rank === 1
                ? 'border-signal-yellow shadow-hard-pink'
                : row.rank === 2
                  ? 'border-electric-cyan shadow-hard-cyan'
                  : row.rank === 3
                    ? 'border-hot-pink shadow-hard-yellow'
                    : 'border-line'
            )}
          >
            <div className="flex items-center gap-5">
              <div className="font-display text-5xl md:text-6xl text-signal-yellow w-16 text-center leading-none">
                #{row.rank}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-3xl text-paper">
                    {row.cohortName}
                  </h2>
                  {row.isTied && (
                    <span className="px-2 py-0.5 bg-warning-orange text-ink font-mono text-[10px] font-bold uppercase">
                      TIED RANK
                    </span>
                  )}
                  <Stamp kind="DEMO" />
                </div>

                <div className="mt-1 flex items-center gap-4 font-mono text-xs text-muted-grey">
                  <span className="text-signal-yellow font-bold">
                    🥇 {row.goldCount} GOLD
                  </span>
                  <span className="text-electric-cyan font-bold">
                    🥈 {row.silverCount} SILVER
                  </span>
                  <span className="text-hot-pink font-bold">
                    🥉 {row.bronzeCount} BRONZE
                  </span>
                  <span>· {row.breakdown.length} SCORING EVENTS</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-line">
              <div className="text-right">
                <div className="font-mono text-4xl font-bold text-signal-yellow">
                  {row.totalPoints}
                </div>
                <div className="font-mono text-[10px] text-muted-grey uppercase">
                  TOTAL POINTS
                </div>
              </div>

              <span className="px-3 py-2 bg-ink border-2 border-line font-mono text-xs text-electric-cyan inline-flex items-center gap-1">
                <span>BREAKDOWN</span>
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Point Rules Summary Box */}
      <div className="mt-10 p-6 bg-ink-2 border-2 border-line flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-3">
          <Info className="w-5 h-5 text-electric-cyan shrink-0" />
          <span>
            DEFAULT POINT RULES: 1ST = 10 PTS · 2ND = 7 PTS · 3RD = 5 PTS · 4TH = 3 PTS (TEAM SPORTS 1.5× OVERRIDE).
          </span>
        </div>
        <Link
          to="/admin/leaderboard"
          className="text-signal-yellow font-bold hover:underline uppercase shrink-0"
        >
          EDIT RULES IN ADMIN →
        </Link>
      </div>

      {/* POINTS BREAKDOWN DRAWER */}
      {selectedCohort && (
        <div className="fixed inset-0 z-toast bg-ink/80 flex justify-end">
          <div
            className="fixed inset-0"
            onClick={() => setSelectedCohort(null)}
          />
          <div className="relative w-full max-w-lg bg-ink-2 border-l-4 border-signal-yellow h-full p-6 flex flex-col justify-between overflow-y-auto z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b-2 border-line">
                <div>
                  <span className="font-mono text-xs text-signal-yellow uppercase">
                    POINTS BREAKDOWN DRAWER
                  </span>
                  <h3 className="font-display text-3xl text-paper">
                    #{selectedCohort.rank} · {selectedCohort.cohortName}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedCohort(null)}
                  className="p-2 bg-danger-red text-ink border-2 border-ink font-bold"
                  aria-label="Close breakdown drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="my-4 p-4 bg-ink border-2 border-signal-yellow flex items-center justify-between font-mono">
                <span className="text-xs uppercase text-muted-grey">
                  DERIVED PUBLISHED TOTAL
                </span>
                <span className="text-3xl font-bold text-signal-yellow">
                  {selectedCohort.totalPoints} PTS
                </span>
              </div>

              {selectedCohort.breakdown.length === 0 ? (
                <p className="py-8 text-center font-mono text-xs text-muted-grey">
                  No published podium placements for this cohort yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedCohort.breakdown.map((b) => (
                    <div
                      key={b.resultId}
                      className="p-3 bg-ink border-2 border-line flex items-center justify-between font-mono text-xs"
                    >
                      <div>
                        <div className="font-sans font-bold text-sm text-paper">
                          {b.eventTitle}
                        </div>
                        <div className="text-muted-grey">
                          Entry: {b.entryDisplayName} · Placement #{b.placement}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 bg-acid-green text-ink font-bold text-sm">
                        +{b.points} PTS
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedCohort(null)}
              className="mt-6 w-full py-3 bg-signal-yellow text-ink border-2 border-ink font-mono text-xs font-bold uppercase"
            >
              CLOSE DRAWER
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. OFFICIAL RESULTS ARCHIVE (/results) WITH PODIUM COMPOSITION
// ============================================================================
export const ResultsPage: React.FC = () => {
  const state = useEuphoriaStore();
  const results = selectPublicResults(state);
  const categories = selectPublicCategories(state);
  const [catFilter, setCatFilter] = useState<string>('ALL');

  // Group results by eventId
  const groupedByEvent = useMemo(() => {
    const map = new Map<
      string,
      {
        eventId: string;
        eventTitle: string;
        eventSlug: string;
        categoryId: string;
        categoryName: string;
        categoryAccent: string;
        rows: typeof results;
      }
    >();

    for (const r of results) {
      if (catFilter !== 'ALL' && r.categoryId !== catFilter) continue;
      if (!map.has(r.eventId)) {
        map.set(r.eventId, {
          eventId: r.eventId,
          eventTitle: r.eventTitle,
          eventSlug: r.eventSlug,
          categoryId: r.categoryId,
          categoryName: r.categoryName,
          categoryAccent: r.categoryAccent,
          rows: [],
        });
      }
      map.get(r.eventId)!.rows.push(r);
    }

    return Array.from(map.values());
  }, [results, catFilter]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="pb-8 border-b-4 border-line">
        <div className="font-mono text-xs font-bold text-acid-green uppercase tracking-widest mb-2">
          // OFFICIAL RESULTS ARCHIVE · PUBLISHED & VERIFIED PODIUMS ONLY
        </div>
        <h1
          data-text="OFFICIAL RESULTS"
          className="rgb-split text-display-xl text-signal-yellow"
        >
          OFFICIAL RESULTS
        </h1>
        <p className="mt-2 text-sm text-paper/85 max-w-2xl">
          Draft and unapproved results are strictly hidden from this page.
          Retracted results display an explicit &ldquo;RESULT UNDER REVIEW&rdquo; notice.
        </p>
      </div>

      {/* Category Filter */}
      <div className="my-6 flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setCatFilter('ALL')}
          className={clsx(
            'px-4 py-2 border-2 font-mono text-xs font-bold uppercase',
            catFilter === 'ALL'
              ? 'bg-signal-yellow text-ink border-ink'
              : 'bg-ink-2 text-paper border-line'
          )}
        >
          ALL CATEGORIES
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCatFilter(c.id)}
            className={clsx(
              'px-4 py-2 border-2 font-mono text-xs font-bold uppercase',
              catFilter === c.id
                ? 'bg-signal-yellow text-ink border-ink'
                : 'bg-ink-2 text-paper border-line'
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Event Podium Blocks (design.md §12) */}
      <div className="space-y-12">
        {groupedByEvent.map((grp) => {
          const retractedRows = grp.rows.filter((r) => r.status === 'retracted');
          const publishedRows = grp.rows
            .filter((r) => r.status === 'published')
            .sort((a, b) => (a.placement || 99) - (b.placement || 99));

          const first = publishedRows.find((r) => r.placement === 1);
          const second = publishedRows.find((r) => r.placement === 2);
          const third = publishedRows.find((r) => r.placement === 3);

          return (
            <section
              key={grp.eventId}
              className="p-6 md:p-8 bg-ink-2 border-4 border-paper shadow-hard-cyan"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b-2 border-line">
                <div className="flex items-center gap-3 flex-wrap">
                  <CategoryChip
                    name={grp.categoryName}
                    accent={grp.categoryAccent}
                  />
                  <h2 className="text-display-m text-paper">
                    <Link
                      to={`/events/${grp.eventSlug}`}
                      className="hover:text-signal-yellow"
                    >
                      {grp.eventTitle}
                    </Link>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Stamp kind="OFFICIAL" />
                  <Stamp kind="DEMO" />
                </div>
              </div>

              {/* Retracted result banner if any */}
              {retractedRows.map((ret) => (
                <div
                  key={ret.id}
                  className="mb-4 p-4 bg-warning-orange text-ink border-2 border-ink font-mono text-xs font-bold flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    <span>
                      RESULT UNDER REVIEW — A preliminary sheet for {grp.eventTitle} was retracted by the Event Coordinator for verification.
                    </span>
                  </div>
                  <StatusBadge status="retracted" />
                </div>
              ))}

              {/* 1st / 2nd / 3rd Brutalist Podium Composition */}
              {publishedRows.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                  {/* 2ND PLACE (CYAN) */}
                  {second && (
                    <div className="order-2 md:order-1 p-5 bg-electric-cyan text-ink border-4 border-ink shadow-hard-ink min-h-[180px] flex flex-col justify-between">
                      <div className="flex items-center justify-between font-mono text-xs font-bold">
                        <span>2ND PLACE // SILVER</span>
                        <Award className="w-5 h-5" />
                      </div>
                      <div className="my-3">
                        <div className="font-display text-3xl uppercase leading-none">
                          {second.competitorName}
                        </div>
                        <div className="font-mono text-xs mt-1">
                          {second.cohortName}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 bg-ink text-electric-cyan font-mono text-xs font-bold self-start">
                        {second.resultLabel}
                      </div>
                    </div>
                  )}

                  {/* 1ST PLACE (TALLEST YELLOW BLOCK) */}
                  {first && (
                    <div className="order-1 md:order-2 p-6 bg-signal-yellow text-ink border-4 border-ink shadow-hard-pink min-h-[220px] flex flex-col justify-between">
                      <div className="flex items-center justify-between font-mono text-xs font-bold">
                        <span>1ST PLACE // CHAMPION</span>
                        <Trophy className="w-6 h-6" />
                      </div>
                      <div className="my-4">
                        <div className="font-display text-4xl uppercase leading-none">
                          {first.competitorName}
                        </div>
                        <div className="font-mono text-xs mt-1 font-bold">
                          {first.cohortName}
                        </div>
                      </div>
                      <div className="px-3 py-1 bg-ink text-signal-yellow font-mono text-sm font-bold self-start">
                        ★ {first.resultLabel}
                      </div>
                    </div>
                  )}

                  {/* 3RD PLACE (PINK) */}
                  {third && (
                    <div className="order-3 p-5 bg-hot-pink text-ink border-4 border-ink shadow-hard-ink min-h-[165px] flex flex-col justify-between">
                      <div className="flex items-center justify-between font-mono text-xs font-bold">
                        <span>3RD PLACE // BRONZE</span>
                        <Award className="w-5 h-5" />
                      </div>
                      <div className="my-3">
                        <div className="font-display text-3xl uppercase leading-none">
                          {third.competitorName}
                        </div>
                        <div className="font-mono text-xs mt-1">
                          {third.cohortName}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 bg-ink text-hot-pink font-mono text-xs font-bold self-start">
                        {third.resultLabel}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

