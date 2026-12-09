import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Gavel,
  Lock,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Sliders,
  Trophy,
  Unlock,
} from 'lucide-react';
import { calculateScores } from '../../domain/scoring';
import {
  buildPublicMatchView,
  selectPublicLeaderboard,
  selectPublicMatches,
  selectPublicScoreTimeline,
  selectSafeEntryDisplayName,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import {
  Button,
  Stamp,
  StatusBadge,
} from '../../components/primitives';

// ============================================================================
// 1. ADMIN OPERATIONS DASHBOARD (/admin) — design.md §14
// ============================================================================
export const AdminDashboardPage: React.FC = () => {
  const state = useEuphoriaStore();

  const liveMatches = selectPublicMatches(state).filter(
    (m) => m.matchStatus === 'live' || m.matchStatus === 'paused'
  );
  const awaitingResults = state.results.filter(
    (r) => r.resultStatus === 'draft' || r.resultStatus === 'approved'
  );
  const pendingRegs = state.entries.filter(
    (e) => e.registrationStatus === 'pending'
  );
  const venueIssues = state.venues.filter((v) => v.readiness !== 'ready');
  const draftJudgeSheets = state.judgeScores.filter(
    (js) => js.submissionStatus === 'draft'
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b-2 border-line">
        <div>
          <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest">
            // LIVE FESTIVAL COMMAND & OPERATIONS
          </div>
          <h1 className="font-display text-4xl uppercase text-paper mt-1">
            OPERATIONS DASHBOARD
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/scoring">
            <Button variant="primary" size="sm">
              <Activity className="w-3.5 h-3.5" />
              <span>OPEN SCOREKEEPER CONSOLE</span>
            </Button>
          </Link>
          <Link to="/admin/results">
            <Button variant="cyan" size="sm">
              <Award className="w-3.5 h-3.5" />
              <span>RESULTS QUEUE ({awaitingResults.length})</span>
            </Button>
          </Link>
          <Link to="/admin/demo">
            <Button variant="secondary" size="sm">
              <Sliders className="w-3.5 h-3.5" />
              <span>SYSTEM CONTROLS</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Top KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-4 bg-ink-2 border-2 border-acid-green">
          <div className="text-xs text-muted-grey uppercase">LIVE / PAUSED MATCHES</div>
          <div className="mt-1 font-display text-4xl text-acid-green">
            {liveMatches.length}
          </div>
          <Link to="/admin/scoring" className="text-xs text-signal-yellow hover:underline">
            ENTER SCORES →
          </Link>
        </div>

        <div className="p-4 bg-ink-2 border-2 border-hot-pink">
          <div className="text-xs text-muted-grey uppercase">RESULTS AWAITING ACTION</div>
          <div className="mt-1 font-display text-4xl text-hot-pink">
            {awaitingResults.length}
          </div>
          <Link to="/admin/results" className="text-xs text-signal-yellow hover:underline">
            REVIEW & PUBLISH →
          </Link>
        </div>

        <div className="p-4 bg-ink-2 border-2 border-signal-yellow">
          <div className="text-xs text-muted-grey uppercase">PENDING REGISTRATIONS</div>
          <div className="mt-1 font-display text-4xl text-signal-yellow">
            {pendingRegs.length}
          </div>
          <Link to="/admin/registrations" className="text-xs text-signal-yellow hover:underline">
            APPROVE / REJECT →
          </Link>
        </div>

        <div className="p-4 bg-ink-2 border-2 border-electric-cyan">
          <div className="text-xs text-muted-grey uppercase">IMMUTABLE AUDIT LOGS</div>
          <div className="mt-1 font-display text-4xl text-electric-cyan">
            {state.auditLogs.length}
          </div>
          <Link to="/admin/audit" className="text-xs text-signal-yellow hover:underline">
            INSPECT DIFFS →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Widget 1: LIVE NOW list with quick-open console */}
        <div className="lg:col-span-7 p-6 bg-ink-2 border-2 border-line space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="font-display text-2xl text-paper uppercase">
              LIVE NOW // ACTIVE MATCH CONSOLES ({liveMatches.length})
            </h2>
            <Link
              to="/admin/scoring"
              className="font-mono text-xs text-signal-yellow hover:underline uppercase"
            >
              ALL MATCHES →
            </Link>
          </div>

          <div className="space-y-3">
            {liveMatches.map((m) => (
              <div
                key={m.id}
                className="p-4 bg-ink border-2 border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={m.matchStatus} />
                    <span className="font-mono text-xs text-muted-grey">
                      {m.eventTitle} · {m.roundLabel}
                    </span>
                  </div>
                  <div className="font-sans font-bold text-base text-paper">
                    {m.sideA?.displayName}{' '}
                    <span className="text-signal-yellow font-mono">
                      ({m.sideA?.formattedScore})
                    </span>{' '}
                    vs {m.sideB?.displayName}{' '}
                    <span className="text-signal-yellow font-mono">
                      ({m.sideB?.formattedScore})
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-electric-cyan mt-0.5">
                    VENUE: {m.venueName} · PERIOD: {m.currentPeriod || 'LIVE'}
                  </div>
                </div>

                <Link to={`/admin/scoring/match/${m.id}`}>
                  <Button variant="primary" size="sm">
                    OPEN CONSOLE →
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Widget 2: ALERTS & AWAITING APPROVAL QUEUE */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-ink-2 border-2 border-warning-orange space-y-3">
            <h2 className="font-display text-2xl text-warning-orange uppercase flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span>OPERATIONAL ALERTS</span>
            </h2>
            <div className="space-y-2 font-mono text-xs">
              {venueIssues.map((v) => (
                <div key={v.id} className="p-3 bg-ink border border-warning-orange">
                  <strong className="text-warning-orange uppercase">{v.name}:</strong>{' '}
                  {v.readinessNote || v.readiness}
                </div>
              ))}
              {draftJudgeSheets.length > 0 && (
                <div className="p-3 bg-ink border border-hot-pink">
                  <strong className="text-hot-pink">MISSING JUDGE LOCKS:</strong>{' '}
                  {draftJudgeSheets.length} judge sheet(s) in Group Dance are still in DRAFT (blocks finalization until locked).{' '}
                  <Link to="/admin/judging" className="text-signal-yellow underline">
                    OPEN JUDGE SHEETS →
                  </Link>
                </div>
              )}
              <div className="p-3 bg-ink border border-electric-cyan">
                <strong className="text-electric-cyan">TIE RESOLUTION:</strong>{' '}
                100m Sprint has a tie at 12.45s ready for coordinator tie-break inspection.
              </div>
            </div>
          </div>

          <div className="p-6 bg-ink-2 border-2 border-line space-y-3">
            <h2 className="font-display text-2xl text-paper uppercase">
              AWAITING APPROVAL / PUBLISH ({awaitingResults.length})
            </h2>
            <div className="space-y-2 font-mono text-xs">
              {awaitingResults.map((r) => {
                const evt = state.events.find((e) => e.id === r.eventId);
                return (
                  <div
                    key={r.id}
                    className="p-3 bg-ink border border-line flex items-center justify-between gap-2"
                  >
                    <div className="truncate">
                      <div className="text-paper font-bold truncate">
                        {evt?.title} — {r.resultLabel}
                      </div>
                      <div className="text-muted-grey">
                        STATUS: {r.resultStatus.toUpperCase()}
                      </div>
                    </div>
                    <Link
                      to="/admin/results"
                      className="px-2.5 py-1 bg-signal-yellow text-ink font-bold uppercase shrink-0"
                    >
                      REVIEW →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. MOBILE-FIRST SCOREKEEPER CONSOLE (/admin/scoring & /admin/scoring/match/:id)
// ============================================================================
export const AdminScoringPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const state = useEuphoriaStore();

  const [customPointsA, setCustomPointsA] = useState<string>('5');
  const [customPointsB, setCustomPointsB] = useState<string>('5');
  const [voidReason, setVoidReason] = useState<string>('Mis-tap correction by scorekeeper');
  const [statusError, setStatusError] = useState<string | null>(null);

  const rawMatch = id
    ? state.matches.find((m) => m.id === id)
    : state.matches.find((m) => m.matchStatus === 'live') || state.matches[0];

  const matchView = rawMatch ? buildPublicMatchView(state, rawMatch) : null;
  const event = rawMatch ? state.events.find((e) => e.id === rawMatch.eventId) : undefined;
  const profile = event
    ? state.scoringProfiles.find((p) => p.id === event.scoringProfileId)
    : undefined;

  const perm = state.checkPermission('score.enter', {
    event,
    match: rawMatch,
  });

  const periods = profile?.calculationConfig.periods || ['H1', 'H2'];
  const activePeriod = rawMatch?.currentPeriod || periods[0];

  const matchUpdates = useMemo(() => {
    if (!rawMatch) return [];
    return state.scoreUpdates
      .filter((u) => u.matchId === rawMatch.id)
      .sort((a, b) => b.sequenceNumber - a.sequenceNumber);
  }, [rawMatch, state.scoreUpdates]);

  const handleAddScore = (entryId: string | undefined, delta: number) => {
    if (!rawMatch || !entryId) return;
    setStatusError(null);
    const res = state.enterScoreUpdate({
      eventId: rawMatch.eventId,
      eventEntryId: entryId,
      matchId: rawMatch.id,
      periodLabel: activePeriod,
      numericValue: delta,
    });
    if (!res.ok) setStatusError(res.error || 'Permission denied');
  };

  const handleUndoLast = (entryId: string | undefined) => {
    if (!rawMatch || !entryId) return;
    setStatusError(null);
    const latestActive = matchUpdates.find(
      (u) => u.eventEntryId === entryId && u.updateStatus !== 'voided'
    );
    if (!latestActive) {
      setStatusError('No active score updates to undo for this competitor.');
      return;
    }
    const res = state.voidScoreUpdate(
      latestActive.id,
      voidReason || 'Scorekeeper undo correction'
    );
    if (!res.ok) setStatusError(res.error || 'Failed to void score update');
  };

  const handleFinalSubmit = () => {
    if (!rawMatch) return;
    setStatusError(null);
    const res = state.submitMatchFinalScore(rawMatch.id);
    if (!res.ok) {
      setStatusError(res.error || 'Cannot submit final score');
    } else {
      state.pushToast({
        title: 'FINAL SCORE SUBMITTED',
        detail: 'Match marked COMPLETED and draft Result queued for Coordinator approval.',
        variant: 'success',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-line">
        <div>
          <div className="font-mono text-xs font-bold text-acid-green uppercase">
            // MOBILE-FIRST VENUE SCOREKEEPER CONSOLE
          </div>
          <h1 className="font-display text-3xl text-paper uppercase">
            LIVE SCOREKEEPER CONSOLE
          </h1>
        </div>

        {/* Match Selector Dropdown */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs text-muted-grey uppercase">
            SELECT MATCH:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {state.matches.slice(0, 8).map((m) => {
              const ev = state.events.find((e) => e.id === m.eventId);
              return (
                <Link
                  key={m.id}
                  to={`/admin/scoring/match/${m.id}`}
                  className={clsx(
                    'px-2.5 py-1.5 border font-mono text-xs uppercase',
                    rawMatch?.id === m.id
                      ? 'bg-signal-yellow text-ink border-ink font-bold'
                      : 'bg-ink-2 text-paper border-line hover:border-signal-yellow'
                  )}
                >
                  {ev?.title.split(' ')[0]} · {m.roundLabel} ({m.matchStatus.toUpperCase()})
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {!perm.allowed && (
        <div
          role="alert"
          className="p-4 bg-ink-2 border-2 border-danger-red text-danger-red font-mono text-xs flex items-center justify-between gap-4"
        >
          <div>
            <strong>PERMISSION GUARD:</strong> {perm.reason}. Controls below are
            disabled for your current persona, and store actions will reject.
          </div>
          <Button
            size="sm"
            variant="primary"
            onClick={() =>
              state.switchPersona(rawMatch?.assignedScorekeeperId || 'usr_scorekeeper_a')
            }
          >
            SWITCH TO ASSIGNED SCOREKEEPER →
          </Button>
        </div>
      )}

      {statusError && (
        <div
          role="alert"
          className="p-4 bg-ink border-2 border-danger-red text-danger-red font-mono text-xs font-bold"
        >
          ⚠ {statusError}
        </div>
      )}

      {rawMatch && matchView && (
        <div className="space-y-6">
          {/* Top Match Controls Bar: Period Stepper + Pause/Resume + View Public */}
          <div className="p-4 bg-ink-2 border-2 border-line flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <StatusBadge status={rawMatch.matchStatus} />
              <Stamp kind={matchView.stamp} />
              <span className="font-mono text-xs text-paper font-bold">
                {matchView.eventTitle} — {matchView.roundLabel}
              </span>
            </div>

            {/* Period Stepper */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-mono text-xs text-muted-grey mr-1">
                ACTIVE PERIOD / SET:
              </span>
              {periods.map((p) => (
                <button
                  key={p}
                  disabled={!perm.allowed}
                  onClick={() =>
                    state.setMatchStatus(rawMatch.id, rawMatch.matchStatus, p)
                  }
                  className={clsx(
                    'px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase',
                    activePeriod === p
                      ? 'bg-signal-yellow text-ink border-ink'
                      : 'bg-ink text-paper border-line'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Match Lifecycle Buttons */}
            <div className="flex items-center gap-2">
              {rawMatch.matchStatus !== 'live' && (
                <Button
                  size="sm"
                  variant="green"
                  disabled={!perm.allowed}
                  disabledReason={perm.reason}
                  onClick={() =>
                    state.setMatchStatus(rawMatch.id, 'live', activePeriod)
                  }
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>SET LIVE / RESUME</span>
                </Button>
              )}
              {rawMatch.matchStatus === 'live' && (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!perm.allowed}
                  disabledReason={perm.reason}
                  onClick={() =>
                    state.setMatchStatus(rawMatch.id, 'paused', activePeriod)
                  }
                >
                  <PauseCircle className="w-4 h-4" />
                  <span>PAUSE MATCH</span>
                </Button>
              )}
              <Link
                to={`/matches/${rawMatch.id}`}
                className="px-3 py-2 bg-ink border border-electric-cyan font-mono text-xs text-electric-cyan"
              >
                PUBLIC VIEW ↗
              </Link>
            </div>
          </div>

          {/* Two Huge Competitor Panels with +1 / +2 / +3 / Custom & Undo (design.md §14) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                label: 'COMPETITOR A',
                side: matchView.sideA,
                customVal: customPointsA,
                setCustomVal: setCustomPointsA,
              },
              {
                label: 'COMPETITOR B',
                side: matchView.sideB,
                customVal: customPointsB,
                setCustomVal: setCustomPointsB,
              },
            ].map((panel, idx) => (
              <div
                key={idx}
                className="p-6 bg-ink-2 border-4 border-paper shadow-hard-yellow flex flex-col justify-between space-y-6"
              >
                <div className="flex items-start justify-between gap-4 border-b-2 border-line pb-4">
                  <div>
                    <div className="font-mono text-xs text-muted-grey uppercase">
                      {panel.label} · PERIOD: {activePeriod}
                    </div>
                    <h2 className="font-display text-3xl text-paper mt-1">
                      {panel.side?.displayName || 'TBD'}
                    </h2>
                    <div className="font-mono text-xs text-electric-cyan">
                      {panel.side?.cohortName}
                    </div>
                  </div>
                  <div className="text-score-xl text-signal-yellow">
                    {panel.side?.formattedScore ?? '0'}
                  </div>
                </div>

                {/* Big 56px Touch Increment Buttons */}
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3].map((inc) => (
                    <Button
                      key={inc}
                      size="xl"
                      variant="primary"
                      disabled={!perm.allowed || !panel.side}
                      disabledReason={perm.reason}
                      onClick={() => handleAddScore(panel.side?.entryId, inc)}
                      className="text-xl"
                    >
                      +{inc}
                    </Button>
                  ))}
                </div>

                {/* Custom Value & Undo Last */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="number"
                    value={panel.customVal}
                    onChange={(e) => panel.setCustomVal(e.target.value)}
                    aria-label={`Custom score increment for ${panel.side?.displayName || panel.label}`}
                    className="w-20 min-h-[48px] px-3 bg-ink-3 border-2 border-line font-mono text-sm text-paper text-center"
                  />
                  <Button
                    size="md"
                    variant="cyan"
                    disabled={!perm.allowed || !panel.side}
                    disabledReason={perm.reason}
                    onClick={() =>
                      handleAddScore(
                        panel.side?.entryId,
                        Number(panel.customVal) || 1
                      )
                    }
                  >
                    + CUSTOM
                  </Button>

                  <Button
                    size="md"
                    variant="destructive"
                    disabled={!perm.allowed || !panel.side}
                    disabledReason={perm.reason}
                    onClick={() => handleUndoLast(panel.side?.entryId)}
                    className="ml-auto"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>− UNDO LAST</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Sticky Final Submit & Correction Log Bar */}
          <div className="p-5 bg-ink-2 border-4 border-acid-green flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <label className="block font-mono text-xs text-muted-grey uppercase mb-1">
                CORRECTION / VOID REASON (USED WHEN PRESSING &ldquo;− UNDO LAST&rdquo; OR VOIDING BELOW):
              </label>
              <input
                type="text"
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                className="w-full max-w-md px-3 py-2 bg-ink-3 border-2 border-line font-mono text-xs text-paper"
              />
            </div>

            <Button
              size="xl"
              variant="green"
              disabled={!perm.allowed}
              disabledReason={perm.reason}
              onClick={handleFinalSubmit}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>SUBMIT FINAL SCORE (QUEUE FOR APPROVAL) →</span>
            </Button>
          </div>

          {/* Match Updates History with Individual Void Action */}
          <div className="p-5 bg-ink-2 border-2 border-line">
            <h3 className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-3">
              MATCH SCORE UPDATE LOG ({matchUpdates.length} RECORDS)
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto font-mono text-xs">
              {matchUpdates.map((u) => {
                const meta = selectSafeEntryDisplayName(state, u.eventEntryId);
                return (
                  <div
                    key={u.id}
                    className="p-2.5 bg-ink border border-line flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-muted-grey">#{u.sequenceNumber}</span> ·{' '}
                      <strong className="text-signal-yellow">{u.periodLabel}</strong> ·{' '}
                      <span
                        className={clsx(
                          u.updateStatus === 'voided' && 'line-through text-muted-grey'
                        )}
                      >
                        {meta.displayName} (+{u.numericValue})
                      </span>
                      {u.voidReason && (
                        <span className="ml-2 text-warning-orange">
                          [VOIDED: {u.voidReason}]
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-ink-3 uppercase text-[10px]">
                        {u.updateStatus}
                      </span>
                      {u.updateStatus !== 'voided' && (
                        <button
                          disabled={!perm.allowed}
                          onClick={() =>
                            state.voidScoreUpdate(
                              u.id,
                              voidReason || 'Scorekeeper manual void'
                            )
                          }
                          className="px-2 py-0.5 bg-danger-red text-ink font-bold uppercase text-[10px] disabled:opacity-40"
                        >
                          VOID
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. JUDGE RUBRIC SCORING SHEETS (/admin/judging) — design.md §14
// ============================================================================
export const AdminJudgingPage: React.FC = () => {
  const state = useEuphoriaStore();
  const judgedEvents = state.events.filter((e) => e.competitionFormat === 'judged');

  const [selectedEventId, setSelectedEventId] = useState<string>('evt_group_dance');
  const [selectedJudgeId, setSelectedJudgeId] = useState<string>('usr_judge_3');

  const event = state.events.find((e) => e.id === selectedEventId) || judgedEvents[0];
  const eventCriteria = state.criteria
    .filter((c) => c.eventId === event.id && c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const eventEntries = state.entries.filter(
    (e) => e.eventId === event.id && e.registrationStatus === 'approved'
  );

  const [selectedEntryId, setSelectedEntryId] = useState<string>(
    eventEntries[5]?.id || eventEntries[0]?.id || ''
  );

  const activeEntryId = eventEntries.some((e) => e.id === selectedEntryId)
    ? selectedEntryId
    : eventEntries[0]?.id || '';

  const existingSheet = state.judgeScores.find(
    (js) =>
      js.eventId === event.id &&
      js.eventEntryId === activeEntryId &&
      js.judgeId === selectedJudgeId
  );

  const [localScores, setLocalScores] = useState<Record<string, number>>({});
  const [localComment, setLocalComment] = useState<string>(
    'Strong synchronization and high-energy street staging'
  );

  const getScoreForCriterion = (critId: string): number => {
    if (localScores[critId] !== undefined) return localScores[critId];
    if (existingSheet) {
      const item = state.judgeItems.find(
        (ji) => ji.judgeScoreId === existingSheet.id && ji.criterionId === critId
      );
      if (item) return item.score;
    }
    return 8.0;
  };

  const totalWeight = eventCriteria.reduce((acc, c) => acc + c.weight, 0) || 100;
  const runningWeightedTotal = useMemo(() => {
    let sum = 0;
    for (const c of eventCriteria) {
      const sc = getScoreForCriterion(c.id);
      sum += (sc / c.maxScore) * c.weight;
    }
    return ((sum / totalWeight) * 100).toFixed(2);
  }, [eventCriteria, localScores, existingSheet, totalWeight]);

  const isLocked = existingSheet?.submissionStatus === 'locked';

  const handleSave = (lock: boolean) => {
    // Switch persona to the selected judge if not already a judge or super_admin
    if (
      state.currentUserId !== selectedJudgeId &&
      state.currentUserId !== 'usr_super_admin'
    ) {
      state.switchPersona(selectedJudgeId);
    }

    const items = eventCriteria.map((c) => ({
      criterionId: c.id,
      score: getScoreForCriterion(c.id),
      comment: localComment,
    }));

    const res = state.saveJudgeSheet({
      eventId: event.id,
      eventEntryId: activeEntryId,
      judgeId: selectedJudgeId,
      items,
      lock,
    });

    if (!res.ok) {
      state.pushToast({
        title: 'JUDGE SHEET ERROR',
        detail: res.error,
        variant: 'danger',
      });
    } else {
      state.pushToast({
        title: lock ? 'JUDGE SHEET SUBMITTED & LOCKED' : 'JUDGE DRAFT SAVED',
        detail: `Weighted Score: ${runningWeightedTotal} / 100`,
        variant: 'success',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-bold text-hot-pink uppercase">
            // WEIGHTED RUBRIC JUDGING CONSOLE · STEP 0.5 SLIDERS
          </div>
          <h1 className="font-display text-3xl text-paper uppercase">
            JUDGE RUBRIC SHEETS
          </h1>
        </div>

        <div className="flex items-center gap-3 flex-wrap font-mono text-xs">
          <select
            aria-label="Select Judged Event"
            value={event.id}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="px-3 py-2 bg-ink-3 border-2 border-line text-paper uppercase"
          >
            {judgedEvents.map((je) => (
              <option key={je.id} value={je.id}>
                {je.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Select Judge Persona"
            value={selectedJudgeId}
            onChange={(e) => {
              setSelectedJudgeId(e.target.value);
              setLocalScores({});
            }}
            className="px-3 py-2 bg-ink-3 border-2 border-signal-yellow text-signal-yellow font-bold uppercase"
          >
            <option value="usr_judge_1">JUDGE 1</option>
            <option value="usr_judge_2">JUDGE 2</option>
            <option value="usr_judge_3">JUDGE 3 (HAS DRAFT SHEETS)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Entry List & Submission Status */}
        <div className="lg:col-span-4 space-y-2">
          <div className="font-mono text-xs font-bold text-muted-grey uppercase mb-2">
            PERFORMANCES FOR {event.title.toUpperCase()} ({eventEntries.length})
          </div>
          {eventEntries.map((ent, idx) => {
            const sheet = state.judgeScores.find(
              (js) =>
                js.eventId === event.id &&
                js.eventEntryId === ent.id &&
                js.judgeId === selectedJudgeId
            );
            const active = ent.id === activeEntryId;

            return (
              <button
                key={ent.id}
                onClick={() => {
                  setSelectedEntryId(ent.id);
                  setLocalScores({});
                }}
                className={clsx(
                  'w-full p-3.5 text-left border-2 flex items-center justify-between transition-colors',
                  active
                    ? 'bg-ink-3 border-signal-yellow'
                    : 'bg-ink-2 border-line hover:border-paper'
                )}
              >
                <div>
                  <div className="font-mono text-[10px] text-muted-grey">
                    SLOT #{idx + 1}
                  </div>
                  <div className="font-sans font-bold text-sm text-paper">
                    {ent.displayName}
                  </div>
                </div>
                <StatusBadge
                  status={
                    sheet?.submissionStatus === 'locked' ? 'locked' : 'draft'
                  }
                />
              </button>
            );
          })}
        </div>

        {/* Right: Active Judge Rubric Sliders */}
        <div className="lg:col-span-8">
          <div className="p-6 bg-ink-2 border-4 border-paper shadow-hard-pink space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-line">
              <div>
                <div className="font-mono text-xs text-electric-cyan uppercase">
                  SCORING SHEET · {selectedJudgeId.toUpperCase()}
                </div>
                <h2 className="font-display text-3xl text-paper">
                  {eventEntries.find((e) => e.id === activeEntryId)?.displayName || 'Select Entry'}
                </h2>
              </div>

              <div className="text-right">
                <div className="font-mono text-xs text-muted-grey">
                  WEIGHTED TOTAL
                </div>
                <div className="font-mono text-4xl font-bold text-signal-yellow">
                  {runningWeightedTotal} <span className="text-base">/ 100</span>
                </div>
              </div>
            </div>

            {isLocked && (
              <div className="p-3 bg-ink border-2 border-electric-cyan flex items-center justify-between gap-4 font-mono text-xs">
                <span className="text-electric-cyan flex items-center gap-2 font-bold">
                  <Lock className="w-4 h-4" />
                  THIS SHEET IS LOCKED AND READ-ONLY.
                </span>
                { existingSheet && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const res = state.reopenJudgeSheet(
                        existingSheet.id,
                        'Coordinator reopened judge sheet for amendment'
                      );
                      if (!res.ok) {
                        state.pushToast({
                          title: 'REQUIRES COORDINATOR / SUPER ADMIN',
                          detail: res.error,
                          variant: 'danger',
                        });
                      }
                    }}
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>COORDINATOR: REOPEN SHEET</span>
                  </Button>
                )}
              </div>
            )}

            {/* Criteria Sliders */}
            <div className="space-y-5">
              {eventCriteria.map((crit) => {
                const val = getScoreForCriterion(crit.id);
                return (
                  <div
                    key={crit.id}
                    className="p-4 bg-ink border-2 border-line space-y-2"
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <div>
                        <strong className="text-paper text-sm uppercase">
                          {crit.name}
                        </strong>
                        <span className="ml-2 px-2 py-0.5 bg-ink-3 text-signal-yellow">
                          WEIGHT: {crit.weight}%
                        </span>
                      </div>
                      <div className="text-xl font-bold text-signal-yellow">
                        {val.toFixed(1)} / {crit.maxScore}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min={0}
                        max={crit.maxScore}
                        step={0.5}
                        disabled={isLocked}
                        value={val}
                        onChange={(e) =>
                          setLocalScores({
                            ...localScores,
                            [crit.id]: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-signal-yellow"
                      />
                      <input
                        type="number"
                        min={0}
                        max={crit.maxScore}
                        step={0.5}
                        disabled={isLocked}
                        value={val}
                        onChange={(e) =>
                          setLocalScores({
                            ...localScores,
                            [crit.id]: Number(e.target.value),
                          })
                        }
                        className="w-20 p-1.5 bg-ink-3 border border-line font-mono text-sm text-center text-paper"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="block font-mono text-xs text-muted-grey uppercase mb-1">
                PRIVATE JUDGE COMMENT (NEVER EXPOSED ON PUBLIC DOM):
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={localComment}
                onChange={(e) => setLocalComment(e.target.value)}
                className="w-full p-2.5 bg-ink-3 border-2 border-line font-mono text-xs text-paper"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                disabled={isLocked}
                onClick={() => handleSave(false)}
              >
                SAVE DRAFT
              </Button>
              <Button
                variant="primary"
                disabled={isLocked}
                onClick={() => handleSave(true)}
              >
                <Lock className="w-4 h-4" />
                <span>SUBMIT & LOCK SHEET</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. RESULTS APPROVAL QUEUE & LEADERBOARD RULES (/admin/results & /admin/leaderboard)
// ============================================================================
export const AdminResultsAndLeaderboardPage: React.FC<{
  mode?: 'results' | 'leaderboard';
}> = ({ mode = 'results' }) => {
  const state = useEuphoriaStore();
  const [retractReason, setRetractReason] = useState<string>(
    'Coordinator verification: score sheet audit requested'
  );
  const [selectedCalcEventId, setSelectedCalcEventId] = useState<string>('evt_group_dance');
  const [tieWinnerOverride, setTieWinnerOverride] = useState<string>('');
  const [calcFeedback, setCalcFeedback] = useState<string | null>(null);

  if (mode === 'leaderboard') {
    const standings = selectPublicLeaderboard(state, state.leaderboardGroupBy);
    return (
      <div className="space-y-8">
        <div className="pb-4 border-b-2 border-line">
          <div className="font-mono text-xs font-bold text-signal-yellow uppercase">
            // COHORT POINT RULES & RECALCULATION PREVIEW
          </div>
          <h1 className="font-display text-3xl text-paper uppercase">
            LEADERBOARD POINT RULES
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 p-6 bg-ink-2 border-2 border-line space-y-4">
            <h2 className="font-display text-2xl text-signal-yellow">
              ACTIVE PLACEMENT POINT RULES
            </h2>
            <div className="space-y-2.5 font-mono text-xs">
              {state.leaderboardRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-3 bg-ink border border-line flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-paper font-bold">
                      {rule.ruleLabel || `Placement #${rule.placement}`}
                    </div>
                    <div className="text-muted-grey">
                      PLACEMENT: #{rule.placement} · SCOPE:{' '}
                      {rule.eventId || 'GLOBAL DEFAULT'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={rule.points}
                      onChange={(e) =>
                        state.saveLeaderboardRule({
                          ...rule,
                          points: Math.max(0, Number(e.target.value)),
                        })
                      }
                      aria-label={`Points for ${rule.ruleLabel || rule.id}`}
                      className="w-20 p-1.5 bg-ink-3 border border-signal-yellow text-signal-yellow font-bold text-center"
                    />
                    <span>PTS</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 p-6 bg-ink-2 border-2 border-line space-y-4">
            <h2 className="font-display text-2xl text-electric-cyan">
              LIVE DERIVED STANDINGS PREVIEW
            </h2>
            <div className="space-y-2 font-mono text-xs">
              {standings.map((s) => (
                <div
                  key={s.cohortId}
                  className="p-3 bg-ink border border-line flex items-center justify-between"
                >
                  <span>
                    <strong>#{s.rank}</strong> {s.cohortName}
                  </span>
                  <strong className="text-signal-yellow text-sm">
                    {s.totalPoints} PTS
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const calcEvent = state.events.find((e) => e.id === selectedCalcEventId);
  const calcProfile = state.scoringProfiles.find(
    (p) => p.id === calcEvent?.scoringProfileId
  );
  const calcEntries = state.entries.filter(
    (e) => e.eventId === selectedCalcEventId && e.registrationStatus === 'approved'
  );
  const previewCalc =
    calcProfile && calcEvent
      ? calculateScores(calcProfile, {
          entryIds: calcEntries.map((e) => e.id),
          scoreUpdates: state.scoreUpdates.filter(
            (u) => u.eventId === calcEvent.id && !u.matchId
          ),
          criteria: state.criteria.filter((c) => c.eventId === calcEvent.id),
          judgeScores: state.judgeScores.filter((js) => js.eventId === calcEvent.id),
          judgeItems: state.judgeItems,
          tieBreakOverrides: tieWinnerOverride
            ? { [tieWinnerOverride]: 1 }
            : undefined,
        })
      : null;

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b-2 border-line">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase">
          // TRANSACTIONAL RESULT WORKFLOW: DRAFT → APPROVED → PUBLISHED → RETRACTED
        </div>
        <h1 className="font-display text-3xl text-paper uppercase">
          RESULTS REVIEW & APPROVAL QUEUE
        </h1>
      </div>

      {/* Live Calculation & Tie-Resolution Engine Panel */}
      <div className="p-6 bg-ink-2 border-4 border-electric-cyan space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-electric-cyan">
              DOMAIN CALCULATION ENGINE & TIE-RESOLUTION INSPECTOR
            </h2>
            <p className="font-mono text-xs text-muted-grey">
              Test missing judge warnings (Group Dance) or tie-break resolution (100m Sprint tie at 12.45s).
            </p>
          </div>
          <select
            value={selectedCalcEventId}
            onChange={(e) => {
              setSelectedCalcEventId(e.target.value);
              setCalcFeedback(null);
            }}
            className="px-3 py-2 bg-ink-3 border-2 border-electric-cyan font-mono text-xs text-paper uppercase"
          >
            <option value="evt_group_dance">GROUP DANCE (MISSING JUDGE 3 LOCKS)</option>
            <option value="evt_sprint">100M SPRINT (HAS 12.45s TIE)</option>
            <option value="evt_br">BATTLE ROYALE SQUADS (PLACEMENT + KILLS)</option>
            <option value="evt_singing">SOLO SINGING (ALL LOCKED)</option>
          </select>
        </div>

        {previewCalc && previewCalc.warnings.length > 0 && (
          <div className="p-4 bg-ink border-2 border-warning-orange font-mono text-xs text-warning-orange space-y-1">
            <div className="font-bold uppercase">
              ⚠ FINALIZATION BLOCKED BY DOMAIN WARNINGS ({previewCalc.warnings.length}):
            </div>
            {previewCalc.warnings.map((w, idx) => (
              <div key={idx}>• {w}</div>
            ))}
          </div>
        )}

        {calcFeedback && (
          <div className="p-3 bg-ink border border-signal-yellow font-mono text-xs text-signal-yellow">
            {calcFeedback}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              const res = state.generateEventDraftResults(
                selectedCalcEventId,
                tieWinnerOverride ? { [tieWinnerOverride]: 1 } : undefined
              );
              if (!res.ok) {
                setCalcFeedback(`BLOCKED: ${res.error}`);
              } else {
                setCalcFeedback('✓ Draft results generated and added to approval queue below!');
              }
            }}
          >
            COMPUTE & QUEUE DRAFT RESULTS
          </Button>
          <Button
            variant="green"
            size="sm"
            onClick={() => {
              const res = state.approveAndPublishEventResults(selectedCalcEventId);
              if (!res.ok) {
                setCalcFeedback(`ERROR: ${res.error}`);
              } else {
                setCalcFeedback(
                  '✓ All results for this event approved & published! Leaderboard points updated.'
                );
              }
            }}
          >
            APPROVE & PUBLISH ALL FOR EVENT →
          </Button>
        </div>
      </div>

      {/* Results Queue Table */}
      <div className="p-6 bg-ink-2 border-2 border-line space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl text-paper">
            ALL RESULT RECORDS ({state.results.length})
          </h2>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-muted-grey">RETRACT REASON:</span>
            <input
              type="text"
              value={retractReason}
              onChange={(e) => setRetractReason(e.target.value)}
              className="w-64 px-2.5 py-1 bg-ink-3 border border-line text-paper"
            />
          </div>
        </div>

        <div className="space-y-3">
          {state.results.map((r) => {
            const evt = state.events.find((e) => e.id === r.eventId);
            const meta = selectSafeEntryDisplayName(state, r.eventEntryId);

            return (
              <div
                key={r.id}
                className="p-4 bg-ink border-2 border-line flex flex-col lg:flex-row lg:items-center justify-between gap-4 font-mono text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge
                      status={
                        r.resultStatus === 'published'
                          ? 'published'
                          : r.resultStatus === 'approved'
                            ? 'approved'
                            : r.resultStatus === 'retracted'
                              ? 'retracted'
                              : 'draft'
                      }
                    />
                    <strong className="text-signal-yellow uppercase">
                      {evt?.title}
                    </strong>
                    {r.matchId && (
                      <span className="px-2 py-0.5 bg-ink-3 text-electric-cyan">
                        MATCH RESULT ({r.matchId})
                      </span>
                    )}
                  </div>

                  <div className="font-sans font-bold text-base text-paper">
                    {r.placement ? `#${r.placement} ` : ''}
                    {meta.displayName} — {r.resultLabel}
                  </div>

                  <div className="text-[11px] text-muted-grey">
                    SNAPSHOT: Profile v{r.calculationSnapshot.profileVersion} · Rev{' '}
                    {r.revision} · Computed{' '}
                    {new Date(r.calculationSnapshot.computedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {r.retractReason && (
                      <span className="text-warning-orange ml-2">
                        [RETRACT REASON: {r.retractReason}]
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {r.resultStatus === 'draft' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        const res = state.approveResult(r.id);
                        if (!res.ok) {
                          state.pushToast({
                            title: 'APPROVAL DENIED',
                            detail: res.error,
                            variant: 'danger',
                          });
                        } else {
                          state.pushToast({
                            title: 'RESULT APPROVED',
                            detail: r.matchId
                              ? 'Winner advanced to next bracket round!'
                              : 'Result marked approved.',
                            variant: 'success',
                          });
                        }
                      }}
                    >
                      APPROVE {r.matchId ? '(& ADVANCE BRACKET)' : ''}
                    </Button>
                  )}

                  {r.resultStatus === 'approved' && (
                    <Button
                      size="sm"
                      variant="green"
                      onClick={() => {
                        const res = state.publishResult(r.id);
                        if (!res.ok) {
                          state.pushToast({
                            title: 'PUBLISH DENIED',
                            detail: res.error,
                            variant: 'danger',
                          });
                        } else {
                          state.pushToast({
                            title: 'RESULT PUBLISHED',
                            detail: 'Public Results & Leaderboard points updated!',
                            variant: 'success',
                          });
                        }
                      }}
                    >
                      PUBLISH TO PUBLIC →
                    </Button>
                  )}

                  {(r.resultStatus === 'published' ||
                    r.resultStatus === 'approved') && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        const res = state.retractResult(r.id, retractReason);
                        if (!res.ok) {
                          state.pushToast({
                            title: 'RETRACT BLOCKED',
                            detail: res.error,
                            variant: 'danger',
                          });
                        } else {
                          state.pushToast({
                            title: 'RESULT RETRACTED',
                            detail: 'Derived leaderboard points removed and audit logged.',
                            variant: 'warning',
                          });
                        }
                      }}
                    >
                      RETRACT
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

