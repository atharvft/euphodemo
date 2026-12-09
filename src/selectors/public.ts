import { computeOverallLeaderboard, CohortStanding } from '../domain/leaderboard';
import { calculateScores, EntryScoreBreakdown } from '../domain/scoring';
import {
  Announcement,
  EventCategory,
  EventSession,
  FestEvent,
  Match,
  ScoringProfile,
  Venue,
} from '../domain/types';
import { EuphoriaStoreState } from '../store/useEuphoriaStore';

/**
 * PUBLIC-SAFE PROJECTION LAYER (§3 & MOCK_DATA_SPECIFICATION §15)
 * Strictly strips:
 * - studentId, email, phone, verificationStatus
 * - judge comments & unpublished judge scores
 * - draft / approved-but-unpublished results
 * - draft events (e.g. Campus Quiz)
 */

export interface PublicCompetitorSide {
  entryId: string;
  displayName: string;
  cohortName?: string;
  cohortColor?: string;
  score: number;
  formattedScore: string;
  periodScores: Record<string, number>;
  setWins?: number;
  isLeader: boolean;
  isWinner: boolean;
  seedNumber?: number;
}

export interface PublicMatchView {
  id: string;
  eventId: string;
  eventTitle: string;
  eventSlug: string;
  categoryName: string;
  categoryAccent: string;
  venueId?: string;
  venueName: string;
  roundLabel: string;
  matchStatus: Match['matchStatus'];
  currentPeriod?: string;
  scheduledAt?: string;
  startedAt?: string;
  endedAt?: string;
  publicNotes?: string;
  publicLiveScores: boolean;
  stamp: 'OFFICIAL' | 'PROVISIONAL';
  lastUpdatedAt: string;
  periods: string[];
  sideA?: PublicCompetitorSide;
  sideB?: PublicCompetitorSide;
  bracketRound?: number;
  bracketPos?: number;
  feedsToMatchId?: string;
  feedsToSlot?: 'A' | 'B';
}

export interface PublicScoreTimelineItem {
  id: string;
  sequenceNumber: number;
  createdAt: string;
  periodLabel: string;
  competitorName: string;
  deltaText: string;
  status: 'PROVISIONAL' | 'CONFIRMED' | 'CORRECTED';
}

export function selectPublicEvents(state: EuphoriaStoreState): FestEvent[] {
  return state.events.filter((e) => e.eventStatus !== 'draft');
}

export function selectPublicCategories(state: EuphoriaStoreState): EventCategory[] {
  return [...state.categories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function selectSafeEntryDisplayName(
  state: EuphoriaStoreState,
  entryId: string
): { displayName: string; cohortName?: string; cohortColor?: string } {
  const entry = state.entries.find((e) => e.id === entryId);
  if (!entry) return { displayName: 'TBD' };

  const cohort = state.cohorts.find((c) => c.id === entry.cohortId);

  if (entry.entryType === 'team') {
    const team = state.teams.find((t) => t.id === entry.teamId);
    return {
      displayName: team?.name || entry.displayName || 'Team Entry',
      cohortName: cohort?.name,
      cohortColor: cohort?.colorToken,
    };
  }

  const profile = state.profiles.find((p) => p.id === entry.participantId);
  if (!profile) {
    return {
      displayName: entry.displayName || 'Participant',
      cohortName: cohort?.name,
      cohortColor: cohort?.colorToken,
    };
  }

  // Respect profileVisibility: never expose studentId, email, or phone
  const safeName =
    profile.profileVisibility === 'public_name_only'
      ? profile.displayName || profile.fullName
      : `Participant (${cohort?.name.split('·')[0]?.trim() || 'DBCL'})`;

  return {
    displayName: safeName,
    cohortName: cohort?.name,
    cohortColor: cohort?.colorToken,
  };
}

export function buildPublicMatchView(
  state: EuphoriaStoreState,
  match: Match
): PublicMatchView | null {
  const event = state.events.find((e) => e.id === match.eventId);
  if (!event || event.eventStatus === 'draft') return null;

  const category = state.categories.find((c) => c.id === event.categoryId);
  const venue = state.venues.find((v) => v.id === match.venueId);
  const profile: ScoringProfile | undefined = state.scoringProfiles.find(
    (p) => p.id === event.scoringProfileId
  );

  const mEntries = state.matchEntries.filter((me) => me.matchId === match.id);
  const slotA = mEntries.find((me) => me.slotLabel === 'A') || mEntries[0];
  const slotB = mEntries.find((me) => me.slotLabel === 'B') || mEntries[1];

  const mUpdates = state.scoreUpdates.filter((u) => u.matchId === match.id);
  const linkedResult = state.results.find((r) => r.matchId === match.id);
  const isOfficial = linkedResult?.resultStatus === 'published';
  const publicLiveScores = profile ? profile.publicLiveScores : true;

  let breakdownA: EntryScoreBreakdown | undefined;
  let breakdownB: EntryScoreBreakdown | undefined;

  if (profile && (publicLiveScores || isOfficial)) {
    const calc = calculateScores(profile, {
      entryIds: mEntries.map((me) => me.eventEntryId),
      scoreUpdates: mUpdates,
    });
    if (slotA) breakdownA = calc.perEntry.find((pe) => pe.entryId === slotA.eventEntryId);
    if (slotB) breakdownB = calc.perEntry.find((pe) => pe.entryId === slotB.eventEntryId);
  }

  const scoreA = breakdownA?.score ?? 0;
  const scoreB = breakdownB?.score ?? 0;

  const buildSide = (
    slot: typeof slotA,
    bd: EntryScoreBreakdown | undefined,
    otherScore: number
  ): PublicCompetitorSide | undefined => {
    if (!slot) return undefined;
    const meta = selectSafeEntryDisplayName(state, slot.eventEntryId);
    const sc = bd?.score ?? 0;
    return {
      entryId: slot.eventEntryId,
      displayName: meta.displayName,
      cohortName: meta.cohortName,
      cohortColor: meta.cohortColor,
      score: sc,
      formattedScore: publicLiveScores || isOfficial ? bd?.formattedScore || '0' : '🔒',
      periodScores: publicLiveScores || isOfficial ? bd?.periodScores || {} : {},
      setWins: bd?.setWins,
      isLeader: (publicLiveScores || isOfficial) && sc > otherScore,
      isWinner:
        match.winnerEventEntryId === slot.eventEntryId || Boolean(slot.isWinner),
      seedNumber: slot.seedNumber,
    };
  };

  const latestUpdate = [...mUpdates].sort((a, b) => b.sequenceNumber - a.sequenceNumber)[0];
  const lastUpdatedAt =
    latestUpdate?.createdAt ||
    match.endedAt ||
    match.startedAt ||
    match.scheduledAt ||
    state.demoNowIso;

  return {
    id: match.id,
    eventId: event.id,
    eventTitle: event.title,
    eventSlug: event.slug,
    categoryName: category?.name || 'Festival',
    categoryAccent: category?.accent || 'yellow',
    venueId: venue?.id,
    venueName: venue?.name || 'TBA Venue',
    roundLabel: match.roundLabel || `MATCH #${match.matchNumber || 1}`,
    matchStatus: match.matchStatus,
    currentPeriod: match.currentPeriod,
    scheduledAt: match.scheduledAt,
    startedAt: match.startedAt,
    endedAt: match.endedAt,
    publicNotes: match.publicNotes,
    publicLiveScores,
    stamp: isOfficial ? 'OFFICIAL' : 'PROVISIONAL',
    lastUpdatedAt,
    periods: profile?.calculationConfig.periods || ['TOTAL'],
    sideA: buildSide(slotA, breakdownA, scoreB),
    sideB: buildSide(slotB, breakdownB, scoreA),
    bracketRound: match.bracketRound,
    bracketPos: match.bracketPos,
    feedsToMatchId: match.feedsToMatchId,
    feedsToSlot: match.feedsToSlot,
  };
}

export function selectPublicMatches(state: EuphoriaStoreState): PublicMatchView[] {
  return state.matches
    .map((m) => buildPublicMatchView(state, m))
    .filter(Boolean) as PublicMatchView[];
}

export function selectPublicScoreTimeline(
  state: EuphoriaStoreState,
  matchId: string
): PublicScoreTimelineItem[] {
  const match = state.matches.find((m) => m.id === matchId);
  if (!match) return [];
  const event = state.events.find((e) => e.id === match.eventId);
  const profile = state.scoringProfiles.find((p) => p.id === event?.scoringProfileId);
  const linkedResult = state.results.find((r) => r.matchId === matchId);
  const isOfficial = linkedResult?.resultStatus === 'published';
  if (profile && !profile.publicLiveScores && !isOfficial) {
    return [];
  }

  return state.scoreUpdates
    .filter((u) => u.matchId === matchId)
    .sort((a, b) => b.sequenceNumber - a.sequenceNumber)
    .map((u) => {
      const meta = selectSafeEntryDisplayName(state, u.eventEntryId);
      const val = typeof u.numericValue === 'number' ? u.numericValue : 0;
      return {
        id: u.id,
        sequenceNumber: u.sequenceNumber,
        createdAt: u.createdAt,
        periodLabel: u.periodLabel || 'SCORE',
        competitorName: meta.displayName,
        deltaText: u.updateStatus === 'voided' ? `VOIDED (+${val})` : `+${val}`,
        status:
          u.updateStatus === 'voided'
            ? 'CORRECTED'
            : u.updateStatus === 'confirmed' || isOfficial
              ? 'CONFIRMED'
              : 'PROVISIONAL',
      };
    });
}

export interface PublicPublishedResultView {
  id: string;
  eventId: string;
  eventTitle: string;
  eventSlug: string;
  categoryId: string;
  categoryName: string;
  categoryAccent: string;
  placement?: number;
  finalScore?: number;
  resultLabel: string;
  competitorName: string;
  cohortName?: string;
  cohortColor?: string;
  publishedAt: string;
  status: 'published' | 'retracted';
  retractNote?: string;
}

export function selectPublicResults(state: EuphoriaStoreState): PublicPublishedResultView[] {
  const list: PublicPublishedResultView[] = [];
  for (const r of state.results) {
    // Only event-level published or retracted results (never draft or approved-unpublished!)
    if (r.matchId) continue;
    if (r.resultStatus !== 'published' && r.resultStatus !== 'retracted') continue;

    const event = state.events.find((e) => e.id === r.eventId);
    if (!event || event.eventStatus === 'draft') continue;
    const cat = state.categories.find((c) => c.id === event.categoryId);
    const meta = selectSafeEntryDisplayName(state, r.eventEntryId);

    list.push({
      id: r.id,
      eventId: event.id,
      eventTitle: event.title,
      eventSlug: event.slug,
      categoryId: event.categoryId,
      categoryName: cat?.name || 'Festival',
      categoryAccent: cat?.accent || 'yellow',
      placement: r.placement,
      finalScore: r.finalScore,
      resultLabel: r.resultStatus === 'retracted' ? 'RESULT UNDER REVIEW' : r.resultLabel || `#${r.placement}`,
      competitorName: meta.displayName,
      cohortName: meta.cohortName,
      cohortColor: meta.cohortColor,
      publishedAt: r.publishedAt || r.approvedAt || state.demoNowIso,
      status: r.resultStatus,
      retractNote: r.resultStatus === 'retracted' ? 'Result under review by Event Coordinator' : undefined,
    });
  }
  return list.sort((a, b) => (a.placement || 99) - (b.placement || 99));
}

export function selectPublicLeaderboard(
  state: EuphoriaStoreState,
  groupBy?: 'class' | 'house'
): CohortStanding[] {
  const mode = groupBy || state.leaderboardGroupBy || 'class';
  const resultsById = Object.fromEntries(state.results.map((r) => [r.id, r]));
  const eventsById = Object.fromEntries(state.events.map((e) => [e.id, e]));
  // Sanitize entriesById so breakdown drawer also uses public-safe display names
  const safeEntriesById = Object.fromEntries(
    state.entries.map((e) => [
      e.id,
      {
        ...e,
        displayName: selectSafeEntryDisplayName(state, e.id).displayName,
      },
    ])
  );

  return computeOverallLeaderboard(
    state.cohorts,
    state.leaderboardPoints,
    resultsById,
    eventsById,
    safeEntriesById,
    mode
  );
}

export function selectPublicAnnouncements(state: EuphoriaStoreState): Announcement[] {
  return state.announcements.filter((a) => a.status === 'published');
}

export function selectPublicSchedule(state: EuphoriaStoreState): (EventSession & {
  eventTitle: string;
  eventSlug: string;
  categoryId: string;
  categoryName: string;
  categoryAccent: string;
  venueName: string;
  previousVenueName?: string;
})[] {
  return state.sessions
    .map((s) => {
      const evt = state.events.find((e) => e.id === s.eventId);
      if (!evt || evt.eventStatus === 'draft') return null;
      const cat = state.categories.find((c) => c.id === evt.categoryId);
      const ven = state.venues.find((v) => v.id === s.venueId);
      const prevVen = s.previousVenueId
        ? state.venues.find((v) => v.id === s.previousVenueId)
        : undefined;
      return {
        ...s,
        eventTitle: evt.title,
        eventSlug: evt.slug,
        categoryId: evt.categoryId,
        categoryName: cat?.name || 'Festival',
        categoryAccent: cat?.accent || 'yellow',
        venueName: ven?.name || 'TBA Venue',
        previousVenueName: prevVen?.name,
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(a!.startsAt).getTime() - new Date(b!.startsAt).getTime()) as (EventSession & {
    eventTitle: string;
    eventSlug: string;
    categoryId: string;
    categoryName: string;
    categoryAccent: string;
    venueName: string;
    previousVenueName?: string;
  })[];
}

export function selectPublicVenues(state: EuphoriaStoreState): (Venue & {
  liveSession?: EventSession & { eventTitle: string; eventSlug: string };
  nextSession?: EventSession & { eventTitle: string; eventSlug: string };
})[] {
  const schedule = selectPublicSchedule(state);
  return state.venues
    .filter((v) => v.isActive)
    .map((v) => {
      const venueSessions = schedule.filter((s) => s.venueId === v.id);
      const liveSession = venueSessions.find(
        (s) => s.sessionStatus === 'live' || s.sessionStatus === 'paused'
      );
      const nextSession = venueSessions.find((s) => s.sessionStatus === 'scheduled');
      return {
        ...v,
        liveSession,
        nextSession,
      };
    });
}

