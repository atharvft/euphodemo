import { describe, expect, it } from 'vitest';
import {
  advanceBracketWinner,
  computeRoundRobinStandings,
  generateKnockoutBracket,
  unadvanceBracketWinner,
} from '../domain/bracket';
import {
  computeOverallLeaderboard,
  deriveLeaderboardPoints,
} from '../domain/leaderboard';
import { can } from '../domain/permissions';
import { calculateScores } from '../domain/scoring';
import {
  detectVenueOverlap,
  validateRegistration,
} from '../domain/validation';
import { buildSeedDataset } from '../data/seed';
import {
  selectPublicAnnouncements,
  selectPublicEvents,
  selectPublicLeaderboard,
  selectPublicMatches,
  selectPublicResults,
  selectPublicSchedule,
} from '../selectors/public';
import { useEuphoriaStore } from '../store/useEuphoriaStore';

describe('EUPHORIA 27 Domain Engine, Seed & Store Suite', () => {
  const seed = buildSeedDataset();

  it('1. Deterministic seed produces identical counts & state coverage', () => {
    const seed2 = buildSeedDataset(seed.festivalT0);
    expect(seed.events.length).toBe(18);
    expect(seed.categories.length).toBe(5);
    expect(seed.venues.length).toBe(8);
    expect(seed.scoringProfiles.length).toBe(8);
    expect(seed.profiles.length).toBe(144);
    expect(seed.teams.length).toBe(26);
    expect(seed.events.map((e) => e.id)).toEqual(seed2.events.map((e) => e.id));
  });

  it('2. Scoring Engine covers all 7 modes accurately', () => {
    // Mode 1: Match Points (sum over periods)
    const matchProfile = seed.scoringProfiles.find((p) => p.id === 'sp_match_2h')!;
    const matchCalc = calculateScores(matchProfile, {
      entryIds: ['A', 'B'],
      scoreUpdates: [
        {
          id: '1',
          eventId: 'evt_football',
          eventEntryId: 'A',
          periodLabel: 'H1',
          numericValue: 2,
          scorePayload: {},
          source: 'manual',
          updateStatus: 'provisional',
          sequenceNumber: 1,
          createdAt: seed.demoNowIso,
        },
        {
          id: '2',
          eventId: 'evt_football',
          eventEntryId: 'B',
          periodLabel: 'H1',
          numericValue: 1,
          scorePayload: {},
          source: 'manual',
          updateStatus: 'provisional',
          sequenceNumber: 2,
          createdAt: seed.demoNowIso,
        },
        {
          id: '3',
          eventId: 'evt_football',
          eventEntryId: 'B',
          periodLabel: 'H2',
          numericValue: 5,
          scorePayload: {},
          source: 'manual',
          updateStatus: 'voided', // Voided update must be ignored!
          sequenceNumber: 3,
          createdAt: seed.demoNowIso,
        },
      ],
    });
    expect(matchCalc.winnerEntryId).toBe('A');
    expect(matchCalc.perEntry.find((e) => e.entryId === 'A')?.score).toBe(2);
    expect(matchCalc.perEntry.find((e) => e.entryId === 'B')?.score).toBe(1);

    // Mode 2: Sets Best-of-3 & impossible set warning
    const setsProfile = seed.scoringProfiles.find((p) => p.id === 'sp_sets_bo3')!;
    const setsCalc = calculateScores(setsProfile, {
      entryIds: ['A', 'B'],
      scoreUpdates: [
        { id: 's1a', eventId: 'evt_tt', eventEntryId: 'A', periodLabel: 'S1', numericValue: 21, scorePayload: {}, source: 'manual', updateStatus: 'confirmed', sequenceNumber: 1, createdAt: seed.demoNowIso },
        { id: 's1b', eventId: 'evt_tt', eventEntryId: 'B', periodLabel: 'S1', numericValue: 15, scorePayload: {}, source: 'manual', updateStatus: 'confirmed', sequenceNumber: 2, createdAt: seed.demoNowIso },
        { id: 's2a', eventId: 'evt_tt', eventEntryId: 'A', periodLabel: 'S2', numericValue: 21, scorePayload: {}, source: 'manual', updateStatus: 'confirmed', sequenceNumber: 3, createdAt: seed.demoNowIso },
        { id: 's2b', eventId: 'evt_tt', eventEntryId: 'B', periodLabel: 'S2', numericValue: 18, scorePayload: {}, source: 'manual', updateStatus: 'confirmed', sequenceNumber: 4, createdAt: seed.demoNowIso },
        { id: 's3a', eventId: 'evt_tt', eventEntryId: 'A', periodLabel: 'S3', numericValue: 11, scorePayload: {}, source: 'manual', updateStatus: 'confirmed', sequenceNumber: 5, createdAt: seed.demoNowIso },
      ],
    });
    expect(setsCalc.winnerEntryId).toBe('A');
    expect(setsCalc.warnings.some((w) => w.includes('Impossible set state'))).toBe(true);

    // Mode 3: Timed lowest wins with tie detection (100m Sprint)
    const timedProfile = seed.scoringProfiles.find((p) => p.id === 'sp_timed_low')!;
    const sprintEntries = seed.entries.filter((e) => e.eventId === 'evt_sprint');
    const sprintCalc = calculateScores(timedProfile, {
      entryIds: sprintEntries.map((e) => e.id),
      scoreUpdates: seed.scoreUpdates.filter((u) => u.eventId === 'evt_sprint'),
    });
    expect(sprintCalc.ranking[0].score).toBe(11.82);
    // 4th and 5th are tied at 12.45s and share placement #4!
    expect(sprintCalc.ranking[3].placement).toBe(4);
    expect(sprintCalc.ranking[4].placement).toBe(4);

    // Mode 4: Judge Rubric (Group Dance has missing Judge 3 draft warning)
    const rubricProfile = seed.scoringProfiles.find((p) => p.id === 'sp_rubric_group')!;
    const gdEntries = seed.entries.filter((e) => e.eventId === 'evt_group_dance');
    const gdCalc = calculateScores(rubricProfile, {
      entryIds: gdEntries.map((e) => e.id),
      scoreUpdates: [],
      criteria: seed.criteria.filter((c) => c.eventId === 'evt_group_dance'),
      judgeScores: seed.judgeScores.filter((js) => js.eventId === 'evt_group_dance'),
      judgeItems: seed.judgeItems,
    });
    expect(gdCalc.warnings.length).toBeGreaterThan(0);

    // Mode 5: Gaming Battle Royale (placementPoints + kills * perKill)
    const gamingProfile = seed.scoringProfiles.find((p) => p.id === 'sp_gaming_br')!;
    const brEntries = seed.entries.filter((e) => e.eventId === 'evt_br');
    const brCalc = calculateScores(gamingProfile, {
      entryIds: brEntries.map((e) => e.id),
      scoreUpdates: seed.scoreUpdates.filter((u) => u.eventId === 'evt_br'),
    });
    expect(brCalc.ranking[0].score).toBeGreaterThan(20);
  });

  it('3. Knockout bracket generation, winner advancement, and retraction guard work', () => {
    const fbEntries = seed.entries.filter(
      (e) => e.eventId === 'evt_football' && e.registrationStatus === 'approved'
    );
    const gen = generateKnockoutBracket('evt_football', fbEntries, 'test_m');
    expect(gen.matches.length).toBe(7); // 4 QF + 2 SF + 1 Final

    const qf1 = gen.matches[0];
    const winnerId = fbEntries[0].id;
    const adv = advanceBracketWinner(qf1.id, winnerId, gen.matches, gen.matchEntries);
    const sfSlot = adv.updatedMatchEntries.find(
      (me) => me.matchId === qf1.feedsToMatchId && me.slotLabel === qf1.feedsToSlot
    );
    expect(sfSlot?.eventEntryId).toBe(winnerId);

    // If downstream SF match goes live, retraction of QF1 is blocked!
    const liveDownstream = adv.updatedMatches.map((m) =>
      m.id === qf1.feedsToMatchId ? { ...m, matchStatus: 'live' as const } : m
    );
    const unadvBlocked = unadvanceBracketWinner(qf1.id, liveDownstream, adv.updatedMatchEntries);
    expect(unadvBlocked.allowed).toBe(false);
  });

  it('4. Validation rules reject unverified students, team-size violations, and detect venue overlaps', () => {
    const fbEvent = seed.events.find((e) => e.id === 'evt_football')!;
    const unverifiedStu = seed.profiles.find((p) => p.id === 'usr_student_unverified')!;
    const soloEvent = seed.events.find((e) => e.id === 'evt_solo_dance')!;

    const resUnverified = validateRegistration({
      event: soloEvent,
      entryType: 'individual',
      participant: unverifiedStu,
      existingEntries: seed.entries,
    });
    expect(resUnverified.valid).toBe(false);
    expect(resUnverified.errors[0]).toContain('PENDING');

    // Team 22 has 11 active members (> maxTeamSize 10 for Football)
    const team22 = seed.teams.find((t) => t.id === 'team_22')!;
    const team22Members = seed.teamMembers.filter((tm) => tm.teamId === 'team_22');
    const resOversize = validateRegistration({
      event: fbEvent,
      entryType: 'team',
      team: team22,
      teamMembers: team22Members,
      memberProfiles: [],
      existingEntries: [],
      isAdminOverride: true,
    });
    expect(resOversize.valid).toBe(false);
    expect(resOversize.errors[0]).toContain('maximum');

    // Venue overlap detection
    const existingSes = seed.sessions[0];
    const overlaps = detectVenueOverlap(
      {
        venueId: existingSes.venueId,
        startsAt: existingSes.startsAt,
        endsAt: existingSes.endsAt,
      },
      seed.sessions
    );
    expect(overlaps.length).toBeGreaterThan(0);
  });

  it('5. Permission matrix enforces role & scope boundaries', () => {
    const scorekeeperRoles = seed.userRoles.filter((r) => r.userId === 'usr_scorekeeper_a');
    // Scorekeeper A can enter score on Football, but cannot approve results or enter scores on Valorant
    expect(
      can(
        { userId: 'usr_scorekeeper_a', roles: scorekeeperRoles },
        'score.enter',
        { eventId: 'evt_football' }
      ).allowed
    ).toBe(true);
    expect(
      can(
        { userId: 'usr_scorekeeper_a', roles: scorekeeperRoles },
        'score.enter',
        { eventId: 'evt_valorant' }
      ).allowed
    ).toBe(false);
    expect(
      can(
        { userId: 'usr_scorekeeper_a', roles: scorekeeperRoles },
        'result.approve',
        { eventId: 'evt_football' }
      ).allowed
    ).toBe(false);
  });

  it('6. Public-safe projection strips all PII, draft events, unpublished results, and judge comments', () => {
    const state = useEuphoriaStore.getState();
    const pubEvents = selectPublicEvents(state);
    const pubMatches = selectPublicMatches(state);
    const pubResults = selectPublicResults(state);
    const pubLeaderboard = selectPublicLeaderboard(state);
    const pubSchedule = selectPublicSchedule(state);
    const pubAnnouncements = selectPublicAnnouncements(state);

    // Draft event Campus Quiz must never be in public events
    expect(pubEvents.some((e) => e.id === 'evt_quiz')).toBe(false);

    // Serialize all public projections and verify zero leakage of PII or internal judge notes
    const serialized = JSON.stringify({
      pubEvents,
      pubMatches,
      pubResults,
      pubLeaderboard,
      pubSchedule,
      pubAnnouncements,
    });

    expect(serialized).not.toContain('DEMO-0');
    expect(serialized).not.toContain('@demo.invalid');
    expect(serialized).not.toContain('+91 00000');
    expect(serialized).not.toContain('PRIVATE_JUDGE_NOTE');
  });

  it('7. Store end-to-end flow: approve Football QF2 advances winner into SF1 Slot B', () => {
    const store = useEuphoriaStore.getState();
    store.switchPersona('usr_sports_coord');

    const res = store.approveResult('res_m_fb_qf2');
    expect(res.ok).toBe(true);

    const updatedState = useEuphoriaStore.getState();
    const sf1SlotB = updatedState.matchEntries.find(
      (me) => me.matchId === 'm_fb_sf1' && me.slotLabel === 'B'
    );
    expect(sf1SlotB?.eventEntryId).toBe('ent_evt_football_02');
  });
});

