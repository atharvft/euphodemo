export type ISO = string;

export type Role =
  | 'super_admin'
  | 'festival_coordinator'
  | 'event_coordinator'
  | 'scorekeeper'
  | 'judge'
  | 'venue_manager'
  | 'media_editor'
  | 'participant';

export type CohortType = 'department' | 'class' | 'division' | 'batch' | 'house' | 'other';
export type ColorToken = 'pink' | 'cyan' | 'yellow' | 'green' | 'blue' | 'orange';

export interface Cohort {
  id: string;
  name: string;
  cohortType: CohortType;
  parentId?: string;
  isActive: boolean;
  colorToken?: ColorToken;
}

export interface Profile {
  id: string;
  fullName: string;
  displayName?: string;
  studentId?: string;
  email?: string;
  phone?: string;
  cohortId?: string;
  houseId?: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  profileVisibility: 'private' | 'public_name_only';
  personaLabel?: string;
  isDemo: true;
}

export interface UserRole {
  id: string;
  userId: string;
  role: Role;
  categoryId?: string;
  eventId?: string;
  venueId?: string;
  matchId?: string;
}

export interface Team {
  id: string;
  name: string;
  cohortId?: string;
  createdBy: string;
  teamStatus: 'draft' | 'active' | 'disbanded';
}

export interface TeamMember {
  id: string;
  teamId: string;
  participantId: string;
  teamRole: 'captain' | 'member';
  membershipStatus: 'invited' | 'active' | 'removed';
  joinedAt?: ISO;
}

export interface EventCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  accent: ColorToken;
  isActive: boolean;
}

export type ParticipationMode = 'individual' | 'team' | 'both';
export type CompetitionFormat = 'knockout' | 'round_robin' | 'league' | 'timed' | 'judged' | 'free_form';
export type EventStatus = 'draft' | 'published' | 'registration_open' | 'in_progress' | 'completed' | 'cancelled';
export type PosterVariant = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface FestEvent {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  description?: string;
  rules?: string[];
  participationMode: ParticipationMode;
  competitionFormat: CompetitionFormat;
  minTeamSize?: number;
  maxTeamSize?: number;
  maxIndividualEntries?: number;
  registrationOpensAt?: ISO;
  registrationClosesAt?: ISO;
  rosterLockAt?: ISO;
  eventStatus: EventStatus;
  scoringProfileId?: string;
  resultPolicy: 'approval_required' | 'auto_publish_after_approval';
  isFeatured: boolean;
  posterVariant: PosterVariant;
  coordinatorContactPublic?: string;
}

export interface EventEntry {
  id: string;
  eventId: string;
  entryType: 'individual' | 'team';
  participantId?: string;
  teamId?: string;
  displayName?: string;
  cohortId?: string;
  registrationStatus: 'draft' | 'pending' | 'approved' | 'rejected' | 'withdrawn';
  rejectionReason?: string;
  seedNumber?: number;
  registeredBy?: string;
  approvedBy?: string;
  approvedAt?: ISO;
}

export interface Venue {
  id: string;
  name: string;
  slug: string;
  venueType: 'indoor' | 'outdoor' | 'hybrid';
  building?: string;
  floor?: string;
  roomOrArea?: string;
  directions?: string;
  mapX?: number;
  mapY?: number;
  capacity?: number;
  accessibilityNotes?: string;
  isActive: boolean;
  readiness: 'ready' | 'preparing' | 'issue';
  readinessNote?: string;
}

export type SessionStatus = 'scheduled' | 'live' | 'paused' | 'completed' | 'postponed' | 'cancelled';

export interface EventSession {
  id: string;
  eventId: string;
  venueId?: string;
  previousVenueId?: string;
  sessionTitle: string;
  sessionType?: string;
  dayNumber: number;
  startsAt: ISO;
  previousStartsAt?: ISO;
  endsAt: ISO;
  sessionStatus: SessionStatus;
  publicNotes?: string;
  lastScheduleChangeAt?: ISO;
}

export interface ScheduleChange {
  id: string;
  sessionId: string;
  at: ISO;
  field: 'time' | 'venue' | 'status';
  from: string;
  to: string;
  reason?: string;
}

export interface CompetitionStage {
  id: string;
  eventId: string;
  name: string;
  stageOrder: number;
  stageType: 'group' | 'knockout' | 'final' | 'other';
}

export interface Match {
  id: string;
  eventId: string;
  sessionId?: string;
  stageId?: string;
  venueId?: string;
  matchNumber?: number;
  roundLabel?: string;
  scheduledAt?: ISO;
  startedAt?: ISO;
  endedAt?: ISO;
  matchStatus: SessionStatus;
  winnerEventEntryId?: string;
  publicNotes?: string;
  assignedScorekeeperId?: string;
  bracketRound?: number;
  bracketPos?: number;
  feedsToMatchId?: string;
  feedsToSlot?: 'A' | 'B';
  currentPeriod?: string;
}

export interface MatchEntry {
  id: string;
  matchId: string;
  eventEntryId: string;
  slotLabel?: 'A' | 'B' | string;
  seedNumber?: number;
  isWinner?: boolean;
}

export type TieBreak = {
  kind: 'head_to_head' | 'higher_metric' | 'lower_metric' | 'judge_count_first' | 'seed' | 'manual';
  metricKey?: string;
};

export interface CalcConfig {
  periods?: string[];
  allowDraw?: boolean;
  setsToWin?: number;
  bestOf?: number;
  setTargetPoints?: number;
  metricKeys?: string[];
  direction?: 'lower' | 'higher';
  aggregation?: 'weighted_average' | 'sum' | 'trimmed_mean';
  requiredJudges?: number;
  gaming?: {
    placementPoints: number[];
    perKill?: number;
  };
  unit?: string;
}

export interface ScoringProfile {
  id: string;
  name: string;
  inputMode: 'manual' | 'integration' | 'mixed';
  scoreType: 'points' | 'sets' | 'time' | 'distance' | 'rubric' | 'placement' | 'custom';
  calculationMethod:
    | 'sum'
    | 'average'
    | 'weighted_average'
    | 'best_of'
    | 'lowest_wins'
    | 'highest_wins'
    | 'placement'
    | 'manual_final'
    | 'custom';
  precision: number;
  tieBreakRules: TieBreak[];
  calculationConfig: CalcConfig;
  publicLiveScores: boolean;
  version: number;
}

export interface ScoreUpdate {
  id: string;
  eventId: string;
  eventEntryId: string;
  matchId?: string;
  periodLabel?: string;
  metricKey?: string;
  numericValue?: number;
  scorePayload: Record<string, unknown>;
  source: 'manual' | 'integration' | 'import';
  updateStatus: 'provisional' | 'confirmed' | 'voided';
  sequenceNumber: number;
  enteredBy?: string;
  createdAt: ISO;
  voidReason?: string;
}

export interface JudgingCriterion {
  id: string;
  eventId: string;
  name: string;
  description?: string;
  weight: number;
  maxScore: number;
  sortOrder: number;
  isActive: boolean;
}

export interface JudgeScore {
  id: string;
  eventId: string;
  eventEntryId: string;
  sessionId?: string;
  judgeId: string;
  submissionStatus: 'draft' | 'submitted' | 'locked' | 'voided';
  submittedAt?: ISO;
}

export interface JudgeScoreItem {
  id: string;
  judgeScoreId: string;
  criterionId: string;
  score: number;
  comment?: string;
}

export interface Result {
  id: string;
  eventId: string;
  matchId?: string;
  eventEntryId: string;
  placement?: number;
  finalScore?: number;
  resultLabel?: string;
  resultStatus: 'draft' | 'approved' | 'published' | 'retracted';
  retractReason?: string;
  calculationSnapshot: {
    profileVersion: number;
    inputs: unknown;
    computedAt: ISO;
  };
  approvedBy?: string;
  approvedAt?: ISO;
  publishedAt?: ISO;
  revision: number;
}

export interface LeaderboardPointRule {
  id: string;
  eventId?: string;
  placement: number;
  points: number;
  ruleLabel?: string;
}

export interface LeaderboardPoints {
  id: string;
  eventId: string;
  resultId: string;
  cohortId?: string;
  houseId?: string;
  teamId?: string;
  points: number;
  awardedAt: ISO;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: 'normal' | 'important' | 'urgent';
  scopeType: 'global' | 'event' | 'venue';
  eventId?: string;
  venueId?: string;
  status: 'draft' | 'scheduled' | 'published' | 'expired';
  publishAt?: ISO;
  expiresAt?: ISO;
  createdBy: string;
}

export interface Sponsor {
  id: string;
  name: string;
  tier: 'title' | 'gold' | 'silver' | 'partner' | 'clothing';
  logoText?: string;
  logoDataUrl?: string;
  websiteUrl?: string;
  note?: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface MediaAsset {
  id: string;
  kind: 'image' | 'video';
  srcOrPatternId: string;
  caption?: string;
  eventId?: string;
  uploadedBy: string;
  moderationStatus: 'pending' | 'approved' | 'rejected';
  isPublished: boolean;
}

export interface AuditLog {
  id: string;
  actorUserId?: string;
  actorRole: Role | 'public' | 'simulator';
  action: string;
  entityType: string;
  entityId?: string;
  beforeData?: unknown;
  afterData?: unknown;
  reason?: string;
  createdAt: ISO;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface CoreTeamMember {
  id: string;
  name: string;
  roleTitle: string;
  isPublished: boolean;
}

