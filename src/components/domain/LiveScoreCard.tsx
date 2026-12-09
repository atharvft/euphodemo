import React, { useCallback, useState } from 'react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, MapPin, TrendingUp, Trophy } from 'lucide-react';
import { RoundRobinStandingRow } from '../../domain/bracket';
import { PublicMatchView } from '../../selectors/public';
import { ScoreDigits } from '../motion';
import { CategoryChip, Stamp, StatusBadge } from '../primitives';

// 1. DATA-FIRST LIVE SCORE CARD (design.md §10)
export const LiveScoreCard: React.FC<{
  match: PublicMatchView;
  showDetailLink?: boolean;
}> = ({ match, showDetailLink = true }) => {
  const [flashing, setFlashing] = useState(false);

  const triggerFlash = useCallback(() => {
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 360);
  }, []);

  const frameBorder: Record<string, string> = {
    pink: 'border-hot-pink',
    blue: 'border-electric-blue',
    green: 'border-acid-green',
    cyan: 'border-electric-cyan',
    orange: 'border-warning-orange',
    yellow: 'border-signal-yellow',
  };

  const sideA = match.sideA;
  const sideB = match.sideB;

  return (
    <article
      className={clsx(
        'relative bg-ink-2 border-4 flex flex-col justify-between shadow-hard-ink transition-transform',
        frameBorder[match.categoryAccent] || 'border-signal-yellow'
      )}
    >
      {/* Top 150ms single yellow underline flash on score change (design.md §10) */}
      {flashing && (
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1.5 bg-signal-yellow animate-score-flash z-20"
        />
      )}

      {/* Header: Event, Round, Venue, Status */}
      <div className="p-4 border-b-2 border-line flex items-start justify-between gap-2 flex-wrap bg-ink">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <CategoryChip name={match.categoryName} accent={match.categoryAccent} />
            <span className="font-mono text-xs text-muted-grey uppercase tracking-wider">
              {match.roundLabel}
            </span>
            {match.currentPeriod && (
              <span className="px-2 py-0.5 bg-ink-3 text-signal-yellow border border-signal-yellow font-mono text-[11px] font-bold">
                {match.currentPeriod}
              </span>
            )}
          </div>
          <h3 className="mt-2 font-sans font-bold text-lg text-paper">
            <Link to={`/events/${match.eventSlug}`} className="hover:text-signal-yellow">
              {match.eventTitle}
            </Link>
          </h3>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <StatusBadge status={match.matchStatus} />
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-electric-cyan">
            <MapPin className="w-3 h-3" aria-hidden="true" />
            <span>{match.venueName}</span>
          </span>
        </div>
      </div>

      {/* Body: Competitor A vs Competitor B */}
      <div className="p-4 flex-1 flex flex-col justify-center">
        {!match.publicLiveScores && match.stamp !== 'OFFICIAL' ? (
          <div className="py-6 px-4 bg-ink border-2 border-dashed border-signal-yellow text-center">
            <Lock className="w-6 h-6 text-signal-yellow mx-auto mb-2" aria-hidden="true" />
            <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest">
              SCORES HIDDEN UNTIL OFFICIAL PUBLICATION
            </div>
            <p className="mt-1 text-xs text-muted-grey">
              Judges are actively scoring this session. Official results appear after coordinator approval.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Competitor A */}
            <div
              className={clsx(
                'p-3 bg-ink border-2 flex flex-col justify-between',
                sideA?.isLeader ? 'border-signal-yellow' : 'border-line'
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-muted-grey uppercase">
                    SLOT A {sideA?.seedNumber ? `· SEED #${sideA.seedNumber}` : ''}
                  </span>
                  {sideA?.isLeader && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-signal-yellow text-ink font-mono text-[10px] font-bold">
                      <TrendingUp className="w-3 h-3" aria-hidden="true" />
                      <span>▲ LEADING</span>
                    </span>
                  )}
                </div>
                <div
                  className="mt-1 font-sans font-bold text-base text-paper truncate"
                  title={sideA?.displayName || 'TBD'}
                >
                  {sideA?.displayName || 'TBD'}
                </div>
                {sideA?.cohortName && (
                  <div className="font-mono text-[11px] text-muted-grey">
                    {sideA.cohortName}
                  </div>
                )}
              </div>

              <div className="mt-3 pt-2 border-t border-line flex items-baseline justify-between">
                <ScoreDigits
                  value={sideA?.formattedScore ?? '0'}
                  isLeader={sideA?.isLeader}
                  onFlash={triggerFlash}
                />
                {sideA?.isWinner && (
                  <span className="px-2 py-0.5 bg-acid-green text-ink font-mono text-[10px] font-bold uppercase">
                    ★ WINNER
                  </span>
                )}
              </div>
            </div>

            {/* Competitor B */}
            <div
              className={clsx(
                'p-3 bg-ink border-2 flex flex-col justify-between',
                sideB?.isLeader ? 'border-signal-yellow' : 'border-line'
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-muted-grey uppercase">
                    SLOT B {sideB?.seedNumber ? `· SEED #${sideB.seedNumber}` : ''}
                  </span>
                  {sideB?.isLeader && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-signal-yellow text-ink font-mono text-[10px] font-bold">
                      <TrendingUp className="w-3 h-3" aria-hidden="true" />
                      <span>▲ LEADING</span>
                    </span>
                  )}
                </div>
                <div
                  className="mt-1 font-sans font-bold text-base text-paper truncate"
                  title={sideB?.displayName || 'TBD'}
                >
                  {sideB?.displayName || 'TBD'}
                </div>
                {sideB?.cohortName && (
                  <div className="font-mono text-[11px] text-muted-grey">
                    {sideB.cohortName}
                  </div>
                )}
              </div>

              <div className="mt-3 pt-2 border-t border-line flex items-baseline justify-between">
                <ScoreDigits
                  value={sideB?.formattedScore ?? '0'}
                  isLeader={sideB?.isLeader}
                  onFlash={triggerFlash}
                />
                {sideB?.isWinner && (
                  <span className="px-2 py-0.5 bg-acid-green text-ink font-mono text-[10px] font-bold uppercase">
                    ★ WINNER
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Per-period / Per-set breakdown strip */}
        {match.publicLiveScores && (sideA || sideB) && (
          <div className="mt-3 px-3 py-2 bg-ink border border-line flex items-center gap-3 overflow-x-auto font-mono text-xs">
            <span className="text-muted-grey uppercase text-[10px] shrink-0">PERIODS:</span>
            {match.periods.map((p) => {
              const pA = sideA?.periodScores[p];
              const pB = sideB?.periodScores[p];
              if (pA === undefined && pB === undefined) return null;
              return (
                <span
                  key={p}
                  className="px-2 py-0.5 bg-ink-3 text-paper border border-line whitespace-nowrap"
                >
                  <strong className="text-signal-yellow">{p}</strong> {pA ?? 0}–{pB ?? 0}
                </span>
              );
            })}
          </div>
        )}

        {match.publicNotes && (
          <p className="mt-2 font-mono text-[11px] text-warning-orange">
            // {match.publicNotes}
          </p>
        )}
      </div>

      {/* Footer: Updated timestamp, PROVISIONAL / OFFICIAL stamp, Match Centre link */}
      <div className="px-4 py-2.5 bg-ink border-t-2 border-line flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Stamp kind={match.stamp} />
          <Stamp kind="DEMO" />
          <time
            dateTime={match.lastUpdatedAt}
            title={new Date(match.lastUpdatedAt).toLocaleString()}
            className="font-mono text-[11px] text-muted-grey"
          >
            UPDATED {new Date(match.lastUpdatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </time>
        </div>

        {showDetailLink && (
          <Link
            to={`/matches/${match.id}`}
            className="inline-flex items-center gap-1 font-mono text-xs font-bold text-signal-yellow hover:text-hot-pink uppercase"
          >
            <span>MATCH CENTRE</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
};

// 2. KNOCKOUT BRACKET TREE VIEW (design.md §16 G-19)
export const BracketView: React.FC<{
  matches: PublicMatchView[];
}> = ({ matches }) => {
  const bracketMatches = matches.filter((m) => typeof m.bracketRound === 'number');
  if (bracketMatches.length === 0) {
    return (
      <div className="p-8 bg-ink-2 border-2 border-line text-center font-mono text-sm text-muted-grey">
        NO KNOCKOUT BRACKET TREE CONFIGURED FOR THIS EVENT YET.
      </div>
    );
  }

  const maxRound = Math.max(...bracketMatches.map((m) => m.bracketRound || 1));
  const rounds = Array.from({ length: maxRound }, (_, i) => i + 1);

  return (
    <div className="overflow-x-auto pb-4 snap-x snap-mandatory">
      <div className="flex items-stretch gap-8 min-w-[780px]">
        {rounds.map((r) => {
          const rMatches = bracketMatches
            .filter((m) => m.bracketRound === r)
            .sort((a, b) => (a.bracketPos || 1) - (b.bracketPos || 1));

          const roundTitle =
            r === maxRound
              ? 'FINAL'
              : r === maxRound - 1
                ? 'SEMI-FINALS'
                : 'QUARTER-FINALS / OPENING';

          return (
            <div
              key={r}
              className="flex-1 min-w-[260px] snap-start flex flex-col justify-around gap-6"
            >
              <div className="px-3 py-1.5 bg-ink-3 border-2 border-line font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest flex items-center justify-between">
                <span>ROUND 0{r} // {roundTitle}</span>
                <span>({rMatches.length})</span>
              </div>

              <div className="flex-1 flex flex-col justify-around gap-6">
                {rMatches.map((m) => (
                  <div
                    key={m.id}
                    className="relative bg-ink-2 border-2 border-paper p-3 shadow-hard-cyan"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-line">
                      <span className="font-mono text-[10px] text-muted-grey uppercase">
                        {m.roundLabel}
                      </span>
                      <StatusBadge status={m.matchStatus} />
                    </div>

                    {/* Slot A */}
                    <div
                      className={clsx(
                        'flex items-center justify-between px-2.5 py-2 border mb-1.5 font-mono text-xs',
                        m.sideA?.isWinner
                          ? 'bg-acid-green text-ink border-ink font-bold'
                          : 'bg-ink text-paper border-line'
                      )}
                    >
                      <span className="truncate">
                        {m.sideA?.displayName || 'TBD (Awaiting Upstream)'}
                      </span>
                      <span className="ml-2 font-bold">
                        {m.sideA ? m.sideA.formattedScore : '—'}
                      </span>
                    </div>

                    {/* Slot B */}
                    <div
                      className={clsx(
                        'flex items-center justify-between px-2.5 py-2 border font-mono text-xs',
                        m.sideB?.isWinner
                          ? 'bg-acid-green text-ink border-ink font-bold'
                          : 'bg-ink text-paper border-line'
                      )}
                    >
                      <span className="truncate">
                        {m.sideB?.displayName || 'TBD (Awaiting Upstream)'}
                      </span>
                      <span className="ml-2 font-bold">
                        {m.sideB ? m.sideB.formattedScore : '—'}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-muted-grey">
                      <span>{m.stamp}</span>
                      <Link
                        to={`/matches/${m.id}`}
                        className="text-signal-yellow hover:underline"
                      >
                        OPEN MATCH →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 3. ROUND-ROBIN STANDINGS TABLE (design.md §10)
export const StandingsTable: React.FC<{
  rows: (RoundRobinStandingRow & { displayName: string; cohortName?: string })[];
}> = ({ rows }) => {
  return (
    <div className="overflow-x-auto border-2 border-line bg-ink-2">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-line bg-ink font-mono text-xs text-muted-grey uppercase">
            <th scope="col" className="py-3 px-4">RANK</th>
            <th scope="col" className="py-3 px-4">COMPETITOR / TEAM</th>
            <th scope="col" className="py-3 px-3 text-center">P</th>
            <th scope="col" className="py-3 px-3 text-center">W</th>
            <th scope="col" className="py-3 px-3 text-center">D</th>
            <th scope="col" className="py-3 px-3 text-center">L</th>
            <th scope="col" className="py-3 px-3 text-center">PF</th>
            <th scope="col" className="py-3 px-3 text-center">PA</th>
            <th scope="col" className="py-3 px-3 text-center">DIFF</th>
            <th scope="col" className="py-3 px-4 text-right text-signal-yellow">PTS</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr
              key={r.entryId}
              className={clsx(
                'border-b-2 border-line hover:bg-ink-3 transition-colors font-mono text-sm',
                idx === 0 && 'border-l-4 border-l-signal-yellow'
              )}
            >
              <td className="py-3 px-4 font-display text-2xl text-signal-yellow">
                #{r.rank}
              </td>
              <td className="py-3 px-4 font-sans font-bold text-paper">
                <div className="flex items-center gap-2">
                  <span>{r.displayName}</span>
                  {idx === 0 && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-signal-yellow text-ink font-mono text-[10px] font-bold">
                      <Trophy className="w-3 h-3" /> LEADER
                    </span>
                  )}
                </div>
                {r.cohortName && (
                  <div className="font-mono text-xs text-muted-grey">{r.cohortName}</div>
                )}
              </td>
              <td className="py-3 px-3 text-center">{r.played}</td>
              <td className="py-3 px-3 text-center text-acid-green">{r.won}</td>
              <td className="py-3 px-3 text-center">{r.drawn}</td>
              <td className="py-3 px-3 text-center text-danger-red">{r.lost}</td>
              <td className="py-3 px-3 text-center">{r.pointsFor}</td>
              <td className="py-3 px-3 text-center">{r.pointsAgainst}</td>
              <td className="py-3 px-3 text-center">
                {r.pointsDiff > 0 ? `+${r.pointsDiff}` : r.pointsDiff}
              </td>
              <td className="py-3 px-4 text-right font-bold text-lg text-signal-yellow">
                {r.tablePoints}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

