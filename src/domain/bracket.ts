import { EventEntry, Match, MatchEntry } from './types';

export interface GeneratedBracket {
  matches: Match[];
  matchEntries: MatchEntry[];
}

function nextPowerOfTwo(n: number): number {
  let p = 2;
  while (p < n) p *= 2;
  return p;
}

function getRoundLabel(totalRounds: number, roundIndex: number): string {
  const remaining = totalRounds - roundIndex;
  if (remaining === 1) return 'FINAL';
  if (remaining === 2) return 'SEMI-FINAL';
  if (remaining === 3) return 'QUARTER-FINAL';
  return `ROUND OF ${Math.pow(2, remaining)}`;
}

/**
 * Generates a single-elimination knockout bracket (§11.4):
 * - Pads to power of 2
 * - Assigns byes to top seeds and auto-advances single-bye slots in round 1
 * - Wires `feedsToMatchId` and `feedsToSlot` ('A' | 'B')
 */
export function generateKnockoutBracket(
  eventId: string,
  entries: EventEntry[],
  idPrefix = `m_${eventId}`
): GeneratedBracket {
  const approved = [...entries]
    .filter((e) => e.registrationStatus === 'approved')
    .sort((a, b) => (a.seedNumber ?? 999) - (b.seedNumber ?? 999));

  const count = Math.max(2, approved.length);
  const size = nextPowerOfTwo(count);
  const totalRounds = Math.log2(size);

  const matches: Match[] = [];
  const matchEntries: MatchEntry[] = [];

  // Create matches per round
  const roundMatches: Match[][] = [];
  let matchCounter = 1;

  for (let r = 1; r <= totalRounds; r++) {
    const matchesInRound = size / Math.pow(2, r);
    const label = getRoundLabel(totalRounds, r - 1);
    const currentRoundList: Match[] = [];

    for (let pos = 0; pos < matchesInRound; pos++) {
      const m: Match = {
        id: `${idPrefix}_r${r}_${pos + 1}`,
        eventId,
        matchNumber: matchCounter++,
        roundLabel: matchesInRound > 1 ? `${label} ${pos + 1}` : label,
        matchStatus: 'scheduled',
        bracketRound: r,
        bracketPos: pos + 1,
      };
      currentRoundList.push(m);
      matches.push(m);
    }
    roundMatches.push(currentRoundList);
  }

  // Wire feedsToMatchId / feedsToSlot
  for (let r = 0; r < totalRounds - 1; r++) {
    const curr = roundMatches[r];
    const next = roundMatches[r + 1];
    curr.forEach((m, idx) => {
      const targetMatch = next[Math.floor(idx / 2)];
      m.feedsToMatchId = targetMatch.id;
      m.feedsToSlot = idx % 2 === 0 ? 'A' : 'B';
    });
  }

  // Seed Round 1 slots (standard pairing: top vs bottom or sequential pairs)
  const round1 = roundMatches[0];
  for (let i = 0; i < round1.length; i++) {
    const match = round1[i];
    const entryA = approved[i];
    const entryB = approved[size - 1 - i];

    if (entryA) {
      matchEntries.push({
        id: `${match.id}_A`,
        matchId: match.id,
        eventEntryId: entryA.id,
        slotLabel: 'A',
        seedNumber: entryA.seedNumber ?? i + 1,
      });
    }
    if (entryB) {
      matchEntries.push({
        id: `${match.id}_B`,
        matchId: match.id,
        eventEntryId: entryB.id,
        slotLabel: 'B',
        seedNumber: entryB.seedNumber ?? size - i,
      });
    }

    // If entryA has a BYE (no entryB), auto-complete and advance to Round 2
    if (entryA && !entryB) {
      match.matchStatus = 'completed';
      match.winnerEventEntryId = entryA.id;
      match.publicNotes = 'BYE ADVANCEMENT';
      const me = matchEntries.find((x) => x.matchId === match.id && x.slotLabel === 'A');
      if (me) me.isWinner = true;

      if (match.feedsToMatchId && match.feedsToSlot) {
        matchEntries.push({
          id: `${match.feedsToMatchId}_${match.feedsToSlot}`,
          matchId: match.feedsToMatchId,
          eventEntryId: entryA.id,
          slotLabel: match.feedsToSlot,
          seedNumber: entryA.seedNumber,
        });
      }
    }
  }

  return { matches, matchEntries };
}

/**
 * Advances the approved winner of `matchId` into its feeder match slot (§11.4).
 */
export function advanceBracketWinner(
  matchId: string,
  winnerEntryId: string,
  allMatches: Match[],
  allMatchEntries: MatchEntry[]
): { updatedMatches: Match[]; updatedMatchEntries: MatchEntry[] } {
  const updatedMatches = allMatches.map((m) => ({ ...m }));
  const updatedMatchEntries = allMatchEntries.map((me) => ({ ...me }));

  const sourceMatch = updatedMatches.find((m) => m.id === matchId);
  if (!sourceMatch) return { updatedMatches, updatedMatchEntries };

  sourceMatch.winnerEventEntryId = winnerEntryId;
  for (const me of updatedMatchEntries) {
    if (me.matchId === matchId) {
      me.isWinner = me.eventEntryId === winnerEntryId;
    }
  }

  if (sourceMatch.feedsToMatchId && sourceMatch.feedsToSlot) {
    const targetMatchId = sourceMatch.feedsToMatchId;
    const slot = sourceMatch.feedsToSlot;
    const existingIdx = updatedMatchEntries.findIndex(
      (me) => me.matchId === targetMatchId && me.slotLabel === slot
    );
    if (existingIdx >= 0) {
      updatedMatchEntries[existingIdx].eventEntryId = winnerEntryId;
      updatedMatchEntries[existingIdx].isWinner = false;
    } else {
      updatedMatchEntries.push({
        id: `${targetMatchId}_${slot}`,
        matchId: targetMatchId,
        eventEntryId: winnerEntryId,
        slotLabel: slot,
      });
    }
  }

  return { updatedMatches, updatedMatchEntries };
}

/**
 * Un-advances a winner when an upstream result is retracted (§11.4).
 * Blocks if the downstream match has already started (live/paused/completed).
 */
export function unadvanceBracketWinner(
  matchId: string,
  allMatches: Match[],
  allMatchEntries: MatchEntry[]
): {
  allowed: boolean;
  reason?: string;
  updatedMatches: Match[];
  updatedMatchEntries: MatchEntry[];
} {
  const sourceMatch = allMatches.find((m) => m.id === matchId);
  if (!sourceMatch) {
    return {
      allowed: false,
      reason: 'Match not found',
      updatedMatches: allMatches,
      updatedMatchEntries: allMatchEntries,
    };
  }

  if (sourceMatch.feedsToMatchId) {
    const downstream = allMatches.find((m) => m.id === sourceMatch.feedsToMatchId);
    if (
      downstream &&
      (downstream.matchStatus === 'live' ||
        downstream.matchStatus === 'paused' ||
        downstream.matchStatus === 'completed')
    ) {
      return {
        allowed: false,
        reason: `Cannot retract result: downstream match (${downstream.roundLabel}) has already started or completed.`,
        updatedMatches: allMatches,
        updatedMatchEntries: allMatchEntries,
      };
    }
  }

  const updatedMatches = allMatches.map((m) =>
    m.id === matchId ? { ...m, winnerEventEntryId: undefined } : { ...m }
  );
  const updatedMatchEntries = allMatchEntries
    .map((me) => (me.matchId === matchId ? { ...me, isWinner: false } : { ...me }))
    .filter(
      (me) =>
        !(
          sourceMatch.feedsToMatchId &&
          me.matchId === sourceMatch.feedsToMatchId &&
          me.slotLabel === sourceMatch.feedsToSlot
        )
    );

  return {
    allowed: true,
    updatedMatches,
    updatedMatchEntries,
  };
}

export interface RoundRobinStandingRow {
  entryId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pointsFor: number;
  pointsAgainst: number;
  pointsDiff: number;
  tablePoints: number;
  rank: number;
}

/**
 * Generates Round-Robin fixtures using circle method and computes standings table.
 */
export function generateRoundRobinFixtures(
  eventId: string,
  entries: EventEntry[],
  idPrefix = `m_${eventId}_rr`
): GeneratedBracket {
  const approved = entries.filter((e) => e.registrationStatus === 'approved');
  const matches: Match[] = [];
  const matchEntries: MatchEntry[] = [];
  let matchNum = 1;

  for (let i = 0; i < approved.length; i++) {
    for (let j = i + 1; j < approved.length; j++) {
      const matchId = `${idPrefix}_${matchNum}`;
      matches.push({
        id: matchId,
        eventId,
        matchNumber: matchNum,
        roundLabel: `GROUP MATCH #${matchNum}`,
        matchStatus: 'scheduled',
      });
      matchEntries.push(
        {
          id: `${matchId}_A`,
          matchId,
          eventEntryId: approved[i].id,
          slotLabel: 'A',
        },
        {
          id: `${matchId}_B`,
          matchId,
          eventEntryId: approved[j].id,
          slotLabel: 'B',
        }
      );
      matchNum++;
    }
  }

  return { matches, matchEntries };
}

export function computeRoundRobinStandings(
  entryIds: string[],
  matches: Match[],
  matchEntries: MatchEntry[],
  matchScores: Record<string, Record<string, number>> // matchId -> { entryId: score }
): RoundRobinStandingRow[] {
  const map = new Map<string, RoundRobinStandingRow>();
  for (const id of entryIds) {
    map.set(id, {
      entryId: id,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      pointsDiff: 0,
      tablePoints: 0,
      rank: 1,
    });
  }

  for (const m of matches) {
    if (m.matchStatus !== 'completed') continue;
    const entriesForMatch = matchEntries.filter((me) => me.matchId === m.id);
    if (entriesForMatch.length !== 2) continue;

    const [a, b] = entriesForMatch;
    const rowA = map.get(a.eventEntryId);
    const rowB = map.get(b.eventEntryId);
    if (!rowA || !rowB) continue;

    const scores = matchScores[m.id] || {};
    const scoreA = scores[a.eventEntryId] ?? 0;
    const scoreB = scores[b.eventEntryId] ?? 0;

    rowA.played += 1;
    rowB.played += 1;
    rowA.pointsFor += scoreA;
    rowA.pointsAgainst += scoreB;
    rowB.pointsFor += scoreB;
    rowB.pointsAgainst += scoreA;

    if (scoreA > scoreB || m.winnerEventEntryId === a.eventEntryId) {
      rowA.won += 1;
      rowA.tablePoints += 2;
      rowB.lost += 1;
    } else if (scoreB > scoreA || m.winnerEventEntryId === b.eventEntryId) {
      rowB.won += 1;
      rowB.tablePoints += 2;
      rowA.lost += 1;
    } else {
      rowA.drawn += 1;
      rowB.drawn += 1;
      rowA.tablePoints += 1;
      rowB.tablePoints += 1;
    }
  }

  const rows = Array.from(map.values()).map((r) => ({
    ...r,
    pointsDiff: r.pointsFor - r.pointsAgainst,
  }));

  rows.sort((a, b) => {
    if (b.tablePoints !== a.tablePoints) return b.tablePoints - a.tablePoints;
    if (b.pointsDiff !== a.pointsDiff) return b.pointsDiff - a.pointsDiff;
    return b.pointsFor - a.pointsFor;
  });

  rows.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  return rows;
}

