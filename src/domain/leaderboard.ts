import {
  Cohort,
  EventEntry,
  FestEvent,
  LeaderboardPointRule,
  LeaderboardPoints,
  Profile,
  Result,
  Team,
} from './types';

export interface CohortStanding {
  cohortId: string;
  cohortName: string;
  cohortType: Cohort['cohortType'];
  colorToken?: Cohort['colorToken'];
  totalPoints: number;
  goldCount: number;
  silverCount: number;
  bronzeCount: number;
  rank: number;
  isTied: boolean;
  breakdown: {
    resultId: string;
    eventId: string;
    eventTitle: string;
    entryDisplayName: string;
    placement: number;
    points: number;
    awardedAt: string;
  }[];
}

/**
 * Derives LeaderboardPoints rows from published results (§11.5).
 * Never manually editable (BR-13).
 */
export function deriveLeaderboardPoints(
  results: Result[],
  rules: LeaderboardPointRule[],
  entriesById: Record<string, EventEntry>,
  profilesById: Record<string, Profile>,
  teamsById: Record<string, Team>
): LeaderboardPoints[] {
  const derived: LeaderboardPoints[] = [];

  for (const res of results) {
    if (res.resultStatus !== 'published' || !res.placement) continue;
    // Only event-level placement results (no intermediate match results unless it's a medal match)
    if (res.matchId) continue;

    const entry = entriesById[res.eventEntryId];
    if (!entry) continue;

    // Lookup event-specific rule first, then festival default
    const specificRule = rules.find(
      (r) => r.eventId === res.eventId && r.placement === res.placement
    );
    const defaultRule = rules.find(
      (r) => !r.eventId && r.placement === res.placement
    );
    const rule = specificRule || defaultRule;
    if (!rule || rule.points <= 0) continue;

    let cohortId = entry.cohortId;
    let houseId: string | undefined;

    if (entry.participantId && profilesById[entry.participantId]) {
      const p = profilesById[entry.participantId];
      cohortId = cohortId || p.cohortId;
      houseId = p.houseId;
    } else if (entry.teamId && teamsById[entry.teamId]) {
      const t = teamsById[entry.teamId];
      cohortId = cohortId || t.cohortId;
    }

    derived.push({
      id: `lbp_${res.id}`,
      eventId: res.eventId,
      resultId: res.id,
      cohortId,
      houseId,
      teamId: entry.teamId,
      points: rule.points,
      awardedAt: res.publishedAt || res.approvedAt || res.calculationSnapshot.computedAt,
    });
  }

  return derived;
}

/**
 * Computes overall leaderboard standings grouped by class/department or house (§11.5).
 */
export function computeOverallLeaderboard(
  cohorts: Cohort[],
  pointsRows: LeaderboardPoints[],
  resultsById: Record<string, Result>,
  eventsById: Record<string, FestEvent>,
  entriesById: Record<string, EventEntry>,
  groupBy: 'class' | 'house' = 'class'
): CohortStanding[] {
  const filteredCohorts = cohorts.filter(
    (c) => c.isActive && (groupBy === 'house' ? c.cohortType === 'house' : c.cohortType !== 'house')
  );

  const standingsMap = new Map<string, CohortStanding>();
  for (const c of filteredCohorts) {
    standingsMap.set(c.id, {
      cohortId: c.id,
      cohortName: c.name,
      cohortType: c.cohortType,
      colorToken: c.colorToken,
      totalPoints: 0,
      goldCount: 0,
      silverCount: 0,
      bronzeCount: 0,
      rank: 1,
      isTied: false,
      breakdown: [],
    });
  }

  for (const row of pointsRows) {
    const res = resultsById[row.resultId];
    if (!res || res.resultStatus !== 'published') continue;

    let targetCohortId = groupBy === 'house' ? row.houseId : row.cohortId;
    // Fallback deterministic mapping from class cohort to house if houseId not directly set on team
    if (groupBy === 'house' && !targetCohortId && row.cohortId) {
      targetCohortId =
        row.cohortId.endsWith('_a') ? 'house_ember' : 'house_tide';
    }
    if (!targetCohortId) continue;

    const standing = standingsMap.get(targetCohortId);
    if (!standing) continue;

    const evt = eventsById[row.eventId];
    const entry = entriesById[res.eventEntryId];
    const placement = res.placement || 0;

    standing.totalPoints += row.points;
    if (placement === 1) standing.goldCount += 1;
    if (placement === 2) standing.silverCount += 1;
    if (placement === 3) standing.bronzeCount += 1;

    standing.breakdown.push({
      resultId: res.id,
      eventId: row.eventId,
      eventTitle: evt?.title || row.eventId,
      entryDisplayName: entry?.displayName || 'Participant',
      placement,
      points: row.points,
      awardedAt: row.awardedAt,
    });
  }

  const list = Array.from(standingsMap.values()).sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.goldCount !== a.goldCount) return b.goldCount - a.goldCount;
    if (b.silverCount !== a.silverCount) return b.silverCount - a.silverCount;
    return a.cohortName.localeCompare(b.cohortName);
  });

  for (let i = 0; i < list.length; i++) {
    const curr = list[i];
    const prev = i > 0 ? list[i - 1] : null;
    const next = i < list.length - 1 ? list[i + 1] : null;
    if (prev && prev.totalPoints === curr.totalPoints) {
      curr.rank = prev.rank;
      curr.isTied = true;
    } else {
      curr.rank = i + 1;
    }
    if (next && next.totalPoints === curr.totalPoints) {
      curr.isTied = true;
    }
  }

  return list;
}

