import { deriveLeaderboardPoints } from '../../domain/leaderboard';
import {
  Announcement,
  AuditLog,
  Cohort,
  CompetitionStage,
  CoreTeamMember,
  EventCategory,
  EventEntry,
  EventSession,
  FaqItem,
  FestEvent,
  JudgeScore,
  JudgeScoreItem,
  JudgingCriterion,
  LeaderboardPointRule,
  LeaderboardPoints,
  Match,
  MatchEntry,
  MediaAsset,
  Profile,
  Result,
  ScheduleChange,
  ScoreUpdate,
  ScoringProfile,
  Sponsor,
  Team,
  TeamMember,
  UserRole,
  Venue,
} from '../../domain/types';
import { createPrng, getDefaultFestivalT0, offsetFromT0 } from './prng';

export interface SeedDataset {
  festivalT0: number;
  demoNowIso: string;
  cohorts: Cohort[];
  categories: EventCategory[];
  venues: Venue[];
  scoringProfiles: ScoringProfile[];
  events: FestEvent[];
  profiles: Profile[];
  userRoles: UserRole[];
  teams: Team[];
  teamMembers: TeamMember[];
  entries: EventEntry[];
  sessions: EventSession[];
  scheduleChanges: ScheduleChange[];
  stages: CompetitionStage[];
  matches: Match[];
  matchEntries: MatchEntry[];
  scoreUpdates: ScoreUpdate[];
  criteria: JudgingCriterion[];
  judgeScores: JudgeScore[];
  judgeItems: JudgeScoreItem[];
  results: Result[];
  leaderboardRules: LeaderboardPointRule[];
  leaderboardPoints: LeaderboardPoints[];
  announcements: Announcement[];
  sponsors: Sponsor[];
  mediaAssets: MediaAsset[];
  faqs: FaqItem[];
  coreTeam: CoreTeamMember[];
  auditLogs: AuditLog[];
}

const FIRST_NAMES = [
  'Aarav', 'Riya', 'Kabir', 'Zoya', 'Vivaan', 'Ananya', 'Reyansh', 'Diya',
  'Arjun', 'Ishita', 'Rohan', 'Meera', 'Dev', 'Tara', 'Aryan', 'Nisha',
  'Karan', 'Sana', 'Yash', 'Pooja', 'Nikhil', 'Kavya', 'Siddharth', 'Tanvi',
];

const SURNAMES = [
  'Sharma', 'Deshmukh', 'Kulkarni', 'Merchant', 'Fernandes', 'Patel',
  'Sawant', 'Gokhale', 'Shaikh', 'Nair', 'Joshi', 'D\'Souza',
  'Mehta', 'Rao', 'Verma', 'Chavan', 'Bhatt', 'Kamble', 'Iyer', 'Kapoor',
];

const TEAM_NAMES = [
  'Team Static', 'Static Pulse', 'Neon Alley', 'Concrete Echo', 'Subway Signal',
  'Graffiti Grid', 'Rooftop Riot', 'Midnight Loop', 'Pixel Pavement', 'Skyline Syndicate',
  'Bass Bunker', 'Feedback Loop', 'Tag Team Nine', 'Kurla Kinetic', 'Signal Breakers',
  'Acid Drift', 'Voltage Crew', 'Overclocked', 'Shadow Stencil', 'Cyber Curb',
  'Echo Chamber', 'Brutal Beat', 'Raw Frequency', 'Metro Mirage', 'Street Vandal',
  'Disbanded Crew',
];

export function buildSeedDataset(customT0?: number): SeedDataset {
  const prng = createPrng('euphoria-demo-v1');
  const t0 = customT0 ?? getDefaultFestivalT0();
  // Clock at load = Day 2, 11:30
  const demoNowIso = offsetFromT0(t0, 2, 11, 30);

  // 1. COHORTS (7 Departments: COMPS, IT, BMS, MECH, EXTC, ITI, DOMF)
  const cohorts: Cohort[] = [
    { id: 'cohort_comps', name: 'COMPS', cohortType: 'department', isActive: true, colorToken: 'pink' },
    { id: 'cohort_it', name: 'IT', cohortType: 'department', isActive: true, colorToken: 'cyan' },
    { id: 'cohort_bms', name: 'BMS', cohortType: 'department', isActive: true, colorToken: 'yellow' },
    { id: 'cohort_mech', name: 'MECH', cohortType: 'department', isActive: true, colorToken: 'green' },
    { id: 'cohort_extc', name: 'EXTC', cohortType: 'department', isActive: true, colorToken: 'blue' },
    { id: 'cohort_iti', name: 'ITI', cohortType: 'department', isActive: true, colorToken: 'orange' },
    { id: 'cohort_domf', name: 'DOMF', cohortType: 'department', isActive: true, colorToken: 'yellow' },
  ];
  const classCohortIds = cohorts.map((c) => c.id);

  // 2. CATEGORIES
  const categories: EventCategory[] = [
    { id: 'cat_dance', name: 'Dance & Cultural', slug: 'dance-cultural', sortOrder: 1, accent: 'pink', isActive: true },
    { id: 'cat_indoor', name: 'Indoor Sports', slug: 'indoor-sports', sortOrder: 2, accent: 'blue', isActive: true },
    { id: 'cat_outdoor', name: 'Outdoor Sports', slug: 'outdoor-sports', sortOrder: 3, accent: 'green', isActive: true },
    { id: 'cat_gaming', name: 'Gaming & Esports', slug: 'gaming-esports', sortOrder: 4, accent: 'cyan', isActive: true },
    { id: 'cat_other', name: 'Other', slug: 'other', sortOrder: 5, accent: 'orange', isActive: true },
  ];

  // 3. VENUES (8)
  const venues: Venue[] = [
    {
      id: 'ven_auditorium',
      name: 'Main Auditorium',
      slug: 'main-auditorium',
      venueType: 'indoor',
      building: 'Block A',
      floor: 'Ground',
      roomOrArea: 'Main Stage Hall',
      directions: 'From main gate: walk straight 40m into Block A atrium.',
      mapX: 28,
      mapY: 35,
      capacity: 400,
      accessibilityNotes: 'Step-free ramp access via east door.',
      isActive: true,
      readiness: 'ready',
    },
    {
      id: 'ven_seminar',
      name: 'Seminar Hall',
      slug: 'seminar-hall',
      venueType: 'indoor',
      building: 'Block B',
      floor: '2nd Floor',
      roomOrArea: 'Room B-204',
      directions: 'Take Block B central stairs or lift to 2nd floor.',
      mapX: 52,
      mapY: 28,
      capacity: 120,
      accessibilityNotes: 'Elevator available in Block B lobby.',
      isActive: true,
      readiness: 'ready',
    },
    {
      id: 'ven_indoor_arena',
      name: 'Indoor Games Room',
      slug: 'indoor-games-room',
      venueType: 'indoor',
      building: 'Block A',
      floor: '1st Floor',
      roomOrArea: 'Rec Wing',
      directions: 'Above main cafeteria, first right after staircase.',
      mapX: 34,
      mapY: 50,
      capacity: 90,
      accessibilityNotes: 'Wide doorway; lift nearby.',
      isActive: true,
      readiness: 'ready',
    },
    {
      id: 'ven_court',
      name: 'Open Court',
      slug: 'open-court',
      venueType: 'outdoor',
      building: 'Campus Yard',
      floor: 'Ground',
      roomOrArea: 'Court 1 & 2',
      directions: 'Behind Block A, adjacent to canteen walkway.',
      mapX: 66,
      mapY: 48,
      capacity: 220,
      accessibilityNotes: 'Paved level perimeter seating.',
      isActive: true,
      readiness: 'ready',
    },
    {
      id: 'ven_ground',
      name: 'Sports Ground',
      slug: 'sports-ground',
      venueType: 'outdoor',
      building: 'Campus Ground',
      floor: 'Ground',
      roomOrArea: 'North Turf',
      directions: 'Follow south perimeter road past Block C to main turf gate.',
      mapX: 78,
      mapY: 72,
      capacity: 500,
      accessibilityNotes: 'Level turf entrance; shaded hydration tent.',
      isActive: true,
      readiness: 'preparing',
      readinessNote: 'Line marking refresh in progress between halves',
    },
    {
      id: 'ven_quad',
      name: 'Quadrangle Stage',
      slug: 'quadrangle-stage',
      venueType: 'outdoor',
      building: 'Central Quad',
      floor: 'Ground',
      roomOrArea: 'Open Amphitheatre',
      directions: 'Centre of campus between Block A and Block B.',
      mapX: 46,
      mapY: 58,
      capacity: 300,
      isActive: true,
      readiness: 'ready',
    },
    {
      id: 'ven_esports',
      name: 'Esports Lounge',
      slug: 'esports-lounge',
      venueType: 'indoor',
      building: 'Block C',
      floor: '3rd Floor',
      roomOrArea: 'Lab C-301',
      directions: 'Block C north stairwell to 3rd floor LAN bay.',
      mapX: 82,
      mapY: 26,
      capacity: 80,
      accessibilityNotes: 'Lift service available.',
      isActive: true,
      readiness: 'issue',
      readinessNote: 'Power check on UPS line B — Valorant QF shifted to Seminar Hall',
    },
    {
      id: 'ven_lab_gallery',
      name: 'Media Corner',
      slug: 'media-corner',
      venueType: 'hybrid',
      building: 'Block B',
      floor: 'Ground',
      roomOrArea: 'Gallery Foyer',
      directions: 'Ground floor foyer next to registration desk.',
      mapX: 50,
      mapY: 76,
      capacity: 100,
      accessibilityNotes: 'Ground level access.',
      isActive: true,
      readiness: 'ready',
    },
  ];

  // 4. SCORING PROFILES (8 covering all 7 modes)
  const scoringProfiles: ScoringProfile[] = [
    {
      id: 'sp_match_4q',
      name: 'Match Points · 4 Quarters',
      inputMode: 'manual',
      scoreType: 'points',
      calculationMethod: 'sum',
      precision: 0,
      tieBreakRules: [
        { kind: 'head_to_head' },
        { kind: 'higher_metric', metricKey: 'Q4' },
        { kind: 'manual' },
      ],
      calculationConfig: { periods: ['Q1', 'Q2', 'Q3', 'Q4'], allowDraw: false },
      publicLiveScores: true,
      version: 1,
    },
    {
      id: 'sp_match_2h',
      name: 'Match Points · 2 Halves',
      inputMode: 'manual',
      scoreType: 'points',
      calculationMethod: 'sum',
      precision: 0,
      tieBreakRules: [
        { kind: 'head_to_head' },
        { kind: 'higher_metric', metricKey: 'H2' },
        { kind: 'manual' },
      ],
      calculationConfig: { periods: ['H1', 'H2'], allowDraw: false },
      publicLiveScores: true,
      version: 1,
    },
    {
      id: 'sp_sets_bo3',
      name: 'Best of 3 Sets',
      inputMode: 'manual',
      scoreType: 'sets',
      calculationMethod: 'best_of',
      precision: 0,
      tieBreakRules: [{ kind: 'manual' }],
      calculationConfig: { periods: ['S1', 'S2', 'S3'], setsToWin: 2, bestOf: 3, setTargetPoints: 21 },
      publicLiveScores: true,
      version: 1,
    },
    {
      id: 'sp_timed_low',
      name: 'Timed Sprint (Lower Wins)',
      inputMode: 'manual',
      scoreType: 'time',
      calculationMethod: 'lowest_wins',
      precision: 2,
      tieBreakRules: [{ kind: 'manual' }],
      calculationConfig: { unit: 's', direction: 'lower', periods: ['FINAL HEAT'] },
      publicLiveScores: true,
      version: 1,
    },
    {
      id: 'sp_rubric_group',
      name: 'Judge Rubric · Group Cultural',
      inputMode: 'manual',
      scoreType: 'rubric',
      calculationMethod: 'weighted_average',
      precision: 2,
      tieBreakRules: [
        { kind: 'higher_metric', metricKey: 'Choreography' },
        { kind: 'manual' },
      ],
      calculationConfig: { requiredJudges: 3, aggregation: 'weighted_average' },
      publicLiveScores: false,
      version: 1,
    },
    {
      id: 'sp_rubric_solo',
      name: 'Judge Rubric · Solo Cultural',
      inputMode: 'manual',
      scoreType: 'rubric',
      calculationMethod: 'weighted_average',
      precision: 2,
      tieBreakRules: [
        { kind: 'higher_metric', metricKey: 'Pitch & Tone' },
        { kind: 'manual' },
      ],
      calculationConfig: { requiredJudges: 3, aggregation: 'weighted_average' },
      publicLiveScores: false,
      version: 1,
    },
    {
      id: 'sp_gaming_br',
      name: 'Gaming Rounds · Placement + Kills',
      inputMode: 'manual',
      scoreType: 'custom',
      calculationMethod: 'sum',
      precision: 0,
      tieBreakRules: [
        { kind: 'higher_metric', metricKey: 'kills' },
        { kind: 'lower_metric', metricKey: 'lastRoundPlacement' },
        { kind: 'manual' },
      ],
      calculationConfig: {
        periods: ['LOBBY 1', 'LOBBY 2', 'LOBBY 3'],
        gaming: {
          placementPoints: [12, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0],
          perKill: 1,
        },
      },
      publicLiveScores: true,
      version: 1,
    },
    {
      id: 'sp_manual_final',
      name: 'Manual Final Placement',
      inputMode: 'manual',
      scoreType: 'placement',
      calculationMethod: 'manual_final',
      precision: 0,
      tieBreakRules: [{ kind: 'manual' }],
      calculationConfig: { periods: ['FINAL'] },
      publicLiveScores: true,
      version: 1,
    },
  ];

  // 5. EVENTS (18)
  const defaultRules = [
    'Rule 01 — Valid DBCL college ID card required at venue check-in.',
    'Rule 02 — Report 15 minutes prior to scheduled call time.',
    'Rule 03 — Roster locks strictly prior to opening fixture.',
    'Rule 04 — Referee / Judge panel decision is final after coordinator approval.',
    'Rule 05 — Official festival competition regulations apply to all participants.',
  ];

  const events: FestEvent[] = [
    {
      id: 'evt_group_dance',
      categoryId: 'cat_dance',
      title: 'Group Dance',
      slug: 'group-dance',
      description: 'High-voltage crew choreography channeling street rhythm on the Main Stage.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'judged',
      minTeamSize: 4,
      maxTeamSize: 10,
      registrationOpensAt: offsetFromT0(t0, 1, 8, 0),
      registrationClosesAt: offsetFromT0(t0, 1, 18, 0),
      rosterLockAt: offsetFromT0(t0, 2, 9, 0),
      eventStatus: 'in_progress',
      scoringProfileId: 'sp_rubric_group',
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant: 'A',
      coordinatorContactPublic: 'Cultural Coordinator — Desk A',
    },
    {
      id: 'evt_solo_dance',
      categoryId: 'cat_dance',
      title: 'Solo Dance',
      slug: 'solo-dance',
      description: 'One stage, one spotlight — solo freestyle and contemporary showcase.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'judged',
      maxIndividualEntries: 24,
      registrationOpensAt: offsetFromT0(t0, 1, 9, 0),
      registrationClosesAt: offsetFromT0(t0, 3, 17, 0),
      eventStatus: 'registration_open',
      scoringProfileId: 'sp_rubric_solo',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'D',
      coordinatorContactPublic: 'Cultural Coordinator — Desk A',
    },
    {
      id: 'evt_street_battle',
      categoryId: 'cat_dance',
      title: 'Street Dance Battle',
      slug: 'street-dance-battle',
      description: '1v1 cipher knockout on the Quadrangle concrete.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'knockout',
      registrationOpensAt: offsetFromT0(t0, 1, 9, 0),
      registrationClosesAt: offsetFromT0(t0, 2, 18, 0),
      eventStatus: 'published',
      scoringProfileId: 'sp_manual_final',
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant: 'F',
      coordinatorContactPublic: 'Cultural Coordinator — Desk A',
    },
    {
      id: 'evt_singing',
      categoryId: 'cat_dance',
      title: 'Solo Singing',
      slug: 'solo-singing',
      description: 'Acoustic and backing-track vocal showdown in the Main Auditorium.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'judged',
      eventStatus: 'completed',
      scoringProfileId: 'sp_rubric_solo',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'C',
      coordinatorContactPublic: 'Cultural Coordinator — Desk A',
    },
    {
      id: 'evt_tt',
      categoryId: 'cat_indoor',
      title: 'Table Tennis Singles',
      slug: 'table-tennis-singles',
      description: 'Fast-reflex best-of-3 knockout rallies in the Indoor Games Room.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'knockout',
      eventStatus: 'in_progress',
      scoringProfileId: 'sp_sets_bo3',
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant: 'B',
      coordinatorContactPublic: 'Indoor Coordinator — Desk B',
    },
    {
      id: 'evt_carrom',
      categoryId: 'cat_indoor',
      title: 'Carrom Doubles',
      slug: 'carrom-doubles',
      description: 'Precision board geometry in pairs knockout format.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'knockout',
      minTeamSize: 2,
      maxTeamSize: 2,
      eventStatus: 'published',
      scoringProfileId: 'sp_sets_bo3',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'E',
      coordinatorContactPublic: 'Indoor Coordinator — Desk B',
    },
    {
      id: 'evt_chess',
      categoryId: 'cat_indoor',
      title: 'Chess Rapid',
      slug: 'chess-rapid',
      description: '10+5 rapid time control round-robin battle of nerves.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'round_robin',
      registrationOpensAt: offsetFromT0(t0, 1, 9, 0),
      registrationClosesAt: offsetFromT0(t0, 3, 18, 0),
      eventStatus: 'registration_open',
      scoringProfileId: 'sp_match_2h',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'F',
      coordinatorContactPublic: 'Indoor Coordinator — Desk B',
    },
    {
      id: 'evt_badminton',
      categoryId: 'cat_indoor',
      title: 'Badminton Doubles',
      slug: 'badminton-doubles',
      description: 'High-tempo doubles smash bracket across three sets to 21.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'knockout',
      minTeamSize: 2,
      maxTeamSize: 2,
      eventStatus: 'in_progress',
      scoringProfileId: 'sp_sets_bo3',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'B',
      coordinatorContactPublic: 'Indoor Coordinator — Desk B',
    },
    {
      id: 'evt_football',
      categoryId: 'cat_outdoor',
      title: 'Football 7-a-side',
      slug: 'football-7-a-side',
      description: 'Turf knockout tournament under floodlights — 2 halves of relentless pace.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'knockout',
      minTeamSize: 5,
      maxTeamSize: 10,
      rosterLockAt: offsetFromT0(t0, 2, 8, 0),
      eventStatus: 'in_progress',
      scoringProfileId: 'sp_match_2h',
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant: 'A',
      coordinatorContactPublic: 'Sports Coordinator — Turf Desk',
    },
    {
      id: 'evt_box_cricket',
      categoryId: 'cat_outdoor',
      title: 'Box Cricket',
      slug: 'box-cricket',
      description: 'High-scoring tape-ball over walls in an enclosed court.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'knockout',
      minTeamSize: 5,
      maxTeamSize: 8,
      eventStatus: 'published',
      scoringProfileId: 'sp_match_2h',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'E',
      coordinatorContactPublic: 'Sports Coordinator — Turf Desk',
    },
    {
      id: 'evt_basketball',
      categoryId: 'cat_outdoor',
      title: 'Basketball 3x3',
      slug: 'basketball-3x3',
      description: 'Half-court streetball league with 4 rapid periods.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'round_robin',
      minTeamSize: 3,
      maxTeamSize: 5,
      registrationOpensAt: offsetFromT0(t0, 1, 9, 0),
      registrationClosesAt: offsetFromT0(t0, 3, 18, 0),
      rosterLockAt: offsetFromT0(t0, 3, 18, 0),
      eventStatus: 'in_progress',
      scoringProfileId: 'sp_match_4q',
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant: 'D',
      coordinatorContactPublic: 'Sports Coordinator — Turf Desk',
    },
    {
      id: 'evt_sprint',
      categoryId: 'cat_outdoor',
      title: '100m Sprint',
      slug: '100m-sprint',
      description: 'Pure electronic-timed straight-line speed down the Sports Ground track.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'timed',
      eventStatus: 'completed',
      scoringProfileId: 'sp_timed_low',
      resultPolicy: 'auto_publish_after_approval',
      isFeatured: true,
      posterVariant: 'C',
      coordinatorContactPublic: 'Sports Coordinator — Turf Desk',
    },
    {
      id: 'evt_tug',
      categoryId: 'cat_outdoor',
      title: 'Tug of War',
      slug: 'tug-of-war',
      description: 'Raw cohort strength across best-of-3 rope pulls in the Central Quad.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'knockout',
      minTeamSize: 6,
      maxTeamSize: 10,
      eventStatus: 'published',
      scoringProfileId: 'sp_sets_bo3',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'A',
      coordinatorContactPublic: 'Sports Coordinator — Turf Desk',
    },
    {
      id: 'evt_valorant',
      categoryId: 'cat_gaming',
      title: 'Valorant 5v5',
      slug: 'valorant-5v5',
      description: 'Tactical 5v5 LAN bracket across best-of-3 map vetoes.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'knockout',
      minTeamSize: 5,
      maxTeamSize: 6,
      eventStatus: 'in_progress',
      scoringProfileId: 'sp_sets_bo3',
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant: 'F',
      coordinatorContactPublic: 'Gaming Coordinator — LAN Desk',
    },
    {
      id: 'evt_br',
      categoryId: 'cat_gaming',
      title: 'Battle Royale Squads',
      slug: 'battle-royale-squads',
      description: '12-squad multi-lobby survival league — placement points plus elimination bonus.',
      rules: defaultRules,
      participationMode: 'team',
      competitionFormat: 'league',
      minTeamSize: 4,
      maxTeamSize: 4,
      eventStatus: 'in_progress',
      scoringProfileId: 'sp_gaming_br',
      resultPolicy: 'approval_required',
      isFeatured: true,
      posterVariant: 'D',
      coordinatorContactPublic: 'Gaming Coordinator — LAN Desk',
    },
    {
      id: 'evt_fc',
      categoryId: 'cat_gaming',
      title: 'Football Video Game 1v1',
      slug: 'football-video-game-1v1',
      description: 'Console 1v1 knockout cup on big screens.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'knockout',
      eventStatus: 'published',
      scoringProfileId: 'sp_match_2h',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'B',
      coordinatorContactPublic: 'Gaming Coordinator — LAN Desk',
    },
    {
      id: 'evt_quiz',
      categoryId: 'cat_other',
      title: 'Campus Quiz',
      slug: 'campus-quiz',
      description: 'General trivia competition in the Other category.',
      rules: defaultRules,
      participationMode: 'both',
      competitionFormat: 'free_form',
      eventStatus: 'draft',
      scoringProfileId: 'sp_manual_final',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'C',
      coordinatorContactPublic: 'Coordinator — Main Desk',
    },
    {
      id: 'evt_cancelled_demo',
      categoryId: 'cat_dance',
      title: 'Open Mic',
      slug: 'open-mic',
      description: 'Open stage acoustic and spoken-word session.',
      rules: defaultRules,
      participationMode: 'individual',
      competitionFormat: 'free_form',
      eventStatus: 'cancelled',
      scoringProfileId: 'sp_manual_final',
      resultPolicy: 'approval_required',
      isFeatured: false,
      posterVariant: 'E',
      coordinatorContactPublic: 'Cultural Coordinator — Desk A',
    },
  ];

  // 6. PROFILES (18 staff/persona accounts + 126 students = 144)
  const profiles: Profile[] = [];
  const userRoles: UserRole[] = [];

  const staffPersonas: {
    id: string;
    fullName: string;
    personaLabel: string;
    cohortId?: string;
    roles: Omit<UserRole, 'id' | 'userId'>[];
  }[] = [
    {
      id: 'usr_super_admin',
      fullName: 'Super Admin',
      personaLabel: 'Super Admin (Full Access)',
      roles: [{ role: 'super_admin' }],
    },
    {
      id: 'usr_fest_coord',
      fullName: 'Festival Coordinator',
      personaLabel: 'Festival Coordinator (Indoor & Outdoor)',
      roles: [
        { role: 'festival_coordinator', categoryId: 'cat_indoor' },
        { role: 'festival_coordinator', categoryId: 'cat_outdoor' },
      ],
    },
    {
      id: 'usr_dance_coord',
      fullName: 'Dance Coordinator',
      personaLabel: 'Event Coordinator (Dance & Cultural)',
      roles: [
        { role: 'event_coordinator', eventId: 'evt_group_dance' },
        { role: 'event_coordinator', eventId: 'evt_solo_dance' },
        { role: 'event_coordinator', eventId: 'evt_street_battle' },
        { role: 'event_coordinator', eventId: 'evt_singing' },
      ],
    },
    {
      id: 'usr_sports_coord',
      fullName: 'Sports Coordinator',
      personaLabel: 'Event Coordinator (Outdoor Sports)',
      roles: [
        { role: 'event_coordinator', eventId: 'evt_football' },
        { role: 'event_coordinator', eventId: 'evt_basketball' },
        { role: 'event_coordinator', eventId: 'evt_box_cricket' },
        { role: 'event_coordinator', eventId: 'evt_tug' },
        { role: 'event_coordinator', eventId: 'evt_sprint' },
      ],
    },
    {
      id: 'usr_indoor_coord',
      fullName: 'Indoor Coordinator',
      personaLabel: 'Event Coordinator (Indoor Sports)',
      roles: [
        { role: 'event_coordinator', eventId: 'evt_tt' },
        { role: 'event_coordinator', eventId: 'evt_carrom' },
        { role: 'event_coordinator', eventId: 'evt_badminton' },
        { role: 'event_coordinator', eventId: 'evt_chess' },
      ],
    },
    {
      id: 'usr_gaming_coord',
      fullName: 'Gaming Coordinator',
      personaLabel: 'Event Coordinator (Gaming & Esports)',
      roles: [
        { role: 'event_coordinator', eventId: 'evt_valorant' },
        { role: 'event_coordinator', eventId: 'evt_br' },
        { role: 'event_coordinator', eventId: 'evt_fc' },
      ],
    },
    {
      id: 'usr_scorekeeper_a',
      fullName: 'Scorekeeper A',
      personaLabel: 'Scorekeeper A (Football, Basketball, Sprint)',
      roles: [
        { role: 'scorekeeper', eventId: 'evt_football' },
        { role: 'scorekeeper', eventId: 'evt_basketball' },
        { role: 'scorekeeper', eventId: 'evt_sprint' },
      ],
    },
    {
      id: 'usr_scorekeeper_b',
      fullName: 'Scorekeeper B',
      personaLabel: 'Scorekeeper B (TT, Badminton, Carrom, Tug)',
      roles: [
        { role: 'scorekeeper', eventId: 'evt_tt' },
        { role: 'scorekeeper', eventId: 'evt_badminton' },
        { role: 'scorekeeper', eventId: 'evt_carrom' },
        { role: 'scorekeeper', eventId: 'evt_tug' },
      ],
    },
    {
      id: 'usr_scorekeeper_c',
      fullName: 'Scorekeeper C',
      personaLabel: 'Scorekeeper C (Valorant, Battle Royale, FC)',
      roles: [
        { role: 'scorekeeper', eventId: 'evt_valorant' },
        { role: 'scorekeeper', eventId: 'evt_br' },
        { role: 'scorekeeper', eventId: 'evt_fc' },
      ],
    },
    {
      id: 'usr_judge_1',
      fullName: 'Judge 1',
      personaLabel: 'Judge 1 (Dance & Singing)',
      roles: [
        { role: 'judge', eventId: 'evt_group_dance' },
        { role: 'judge', eventId: 'evt_solo_dance' },
        { role: 'judge', eventId: 'evt_singing' },
      ],
    },
    {
      id: 'usr_judge_2',
      fullName: 'Judge 2',
      personaLabel: 'Judge 2 (Dance & Singing)',
      roles: [
        { role: 'judge', eventId: 'evt_group_dance' },
        { role: 'judge', eventId: 'evt_solo_dance' },
        { role: 'judge', eventId: 'evt_singing' },
      ],
    },
    {
      id: 'usr_judge_3',
      fullName: 'Judge 3',
      personaLabel: 'Judge 3 (Has Draft Sheets in Group Dance)',
      roles: [
        { role: 'judge', eventId: 'evt_group_dance' },
        { role: 'judge', eventId: 'evt_solo_dance' },
        { role: 'judge', eventId: 'evt_singing' },
      ],
    },
    {
      id: 'usr_venue_mgr',
      fullName: 'Venue Manager',
      personaLabel: 'Venue Manager (Esports Lounge & Sports Ground)',
      roles: [
        { role: 'venue_manager', venueId: 'ven_esports' },
        { role: 'venue_manager', venueId: 'ven_ground' },
      ],
    },
    {
      id: 'usr_media_editor',
      fullName: 'Media Editor',
      personaLabel: 'Media Editor (Gallery, Sponsors, FAQ)',
      roles: [{ role: 'media_editor' }],
    },
    {
      id: 'usr_student_captain',
      fullName: 'Aarav Deshmukh',
      personaLabel: 'Participant · Captain of Team Static (COMPS)',
      cohortId: 'cohort_comps',
      roles: [{ role: 'participant' }],
    },
    {
      id: 'usr_student_member',
      fullName: 'Zoya Merchant',
      personaLabel: 'Participant · Team Member (IT)',
      cohortId: 'cohort_it',
      roles: [{ role: 'participant' }],
    },
    {
      id: 'usr_student_unverified',
      fullName: 'Kabir Sawant',
      personaLabel: 'Participant · Pending Verification (BMS)',
      cohortId: 'cohort_bms',
      roles: [{ role: 'participant' }],
    },
    {
      id: 'usr_simulator',
      fullName: 'Live Simulator Bot',
      personaLabel: 'Automated Scorekeeper Bot',
      roles: [{ role: 'scorekeeper' }],
    },
  ];

  staffPersonas.forEach((sp, idx) => {
    const isPending = sp.id === 'usr_student_unverified';
    profiles.push({
      id: sp.id,
      fullName: sp.fullName,
      displayName: sp.fullName,
      studentId: `DBCL-90${String(idx + 1).padStart(2, '0')}`,
      email: `staff${idx + 1}@dbcl.edu`,
      phone: `+91 98000 900${String(idx + 1).padStart(2, '0')}`,
      cohortId: sp.cohortId || 'cohort_comps',
      verificationStatus: isPending ? 'pending' : 'verified',
      profileVisibility: 'public_name_only',
      personaLabel: sp.personaLabel,
      isDemo: true,
    });
    sp.roles.forEach((r, rIdx) => {
      userRoles.push({
        id: `role_${sp.id}_${rIdx}`,
        userId: sp.id,
        ...r,
      });
    });
  });

  // 126 Students (7 departments × 18 students = 126)
  const usedNames = new Set<string>();
  let studentCounter = 1;

  for (const cohortId of classCohortIds) {
    for (let s = 0; s < 18; s++) {
      let fullName = '';
      let guard = 0;
      do {
        const fn = prng.pick(FIRST_NAMES);
        const sn = prng.pick(SURNAMES);
        fullName = `${fn} ${sn}`;
        guard++;
      } while (usedNames.has(`${fullName}_${cohortId}`) && guard < 50);
      usedNames.add(`${fullName}_${cohortId}`);

      const numStr = String(studentCounter).padStart(4, '0');
      const roll = prng.next();
      const verificationStatus: Profile['verificationStatus'] =
        roll < 0.85 ? 'verified' : roll < 0.95 ? 'pending' : 'rejected';
      const profileVisibility: Profile['profileVisibility'] =
        prng.next() < 0.65 ? 'public_name_only' : 'private';

      const pid = `stu_${numStr}`;
      profiles.push({
        id: pid,
        fullName,
        displayName: fullName,
        studentId: `DBCL-${numStr}`,
        email: `student${numStr}@dbcl.edu`,
        phone: `+91 98000 ${String(studentCounter).padStart(5, '0')}`,
        cohortId,
        verificationStatus,
        profileVisibility,
        isDemo: true,
      });
      userRoles.push({
        id: `role_${pid}`,
        userId: pid,
        role: 'participant',
      });
      studentCounter++;
    }
  }

  const verifiedStudents = profiles.filter(
    (p) => p.id.startsWith('stu_') && p.verificationStatus === 'verified'
  );

  // 7. TEAMS (26) & TEAM MEMBERS
  const teams: Team[] = [];
  const teamMembers: TeamMember[] = [];

  TEAM_NAMES.forEach((tName, idx) => {
    const teamId = `team_${String(idx + 1).padStart(2, '0')}`;
    const cohortId = classCohortIds[idx % classCohortIds.length];
    const teamStatus: Team['teamStatus'] =
      idx === 25 ? 'disbanded' : idx === 23 || idx === 24 ? 'draft' : 'active';

    const captainId =
      idx === 0
        ? 'usr_student_captain'
        : verifiedStudents[(idx * 4) % verifiedStudents.length].id;

    teams.push({
      id: teamId,
      name: tName,
      cohortId,
      createdBy: captainId,
      teamStatus,
    });

    const targetMemberCount = idx === 21 ? 11 : idx < 8 ? 7 : idx < 16 ? 5 : 4;

    teamMembers.push({
      id: `tm_${teamId}_cap`,
      teamId,
      participantId: captainId,
      teamRole: 'captain',
      membershipStatus: 'active',
      joinedAt: offsetFromT0(t0, 1, 9, 15),
    });

    const cohortPool = verifiedStudents.filter(
      (p) => p.cohortId === cohortId && p.id !== captainId
    );
    for (let m = 1; m < targetMemberCount; m++) {
      const memberProfile =
        idx === 0 && m === 1
          ? profiles.find((p) => p.id === 'usr_student_member')!
          : cohortPool[(idx + m) % cohortPool.length] ||
            verifiedStudents[(idx * 7 + m) % verifiedStudents.length];

      teamMembers.push({
        id: `tm_${teamId}_${m}`,
        teamId,
        participantId: memberProfile.id,
        teamRole: 'member',
        membershipStatus: 'active',
        joinedAt: offsetFromT0(t0, 1, 9, 30),
      });
    }
  });

  // 8. EVENT ENTRIES (~190)
  const entries: EventEntry[] = [];
  const addTeamEntries = (
    eventId: string,
    count: number,
    teamStartIdx = 0,
    statusMix: 'all_approved' | 'with_pending' = 'all_approved'
  ) => {
    const list: EventEntry[] = [];
    for (let i = 0; i < count; i++) {
      const team = teams[(teamStartIdx + i) % 23];
      const id = `ent_${eventId}_${String(i + 1).padStart(2, '0')}`;
      const status: EventEntry['registrationStatus'] =
        statusMix === 'with_pending' && i >= count - 2 ? 'pending' : 'approved';
      const entry: EventEntry = {
        id,
        eventId,
        entryType: 'team',
        teamId: team.id,
        displayName: team.name,
        cohortId: team.cohortId,
        registrationStatus: status,
        seedNumber: i + 1,
        registeredBy: team.createdBy,
        approvedBy: status === 'approved' ? 'usr_sports_coord' : undefined,
        approvedAt: status === 'approved' ? offsetFromT0(t0, 1, 12, 0) : undefined,
      };
      entries.push(entry);
      list.push(entry);
    }
    return list;
  };

  const addIndividualEntries = (
    eventId: string,
    count: number,
    stuStartIdx = 0,
    statusMix: 'all_approved' | 'mixed' = 'all_approved'
  ) => {
    const list: EventEntry[] = [];
    for (let i = 0; i < count; i++) {
      const stu = verifiedStudents[(stuStartIdx + i * 3) % verifiedStudents.length];
      const id = `ent_${eventId}_${String(i + 1).padStart(2, '0')}`;
      let status: EventEntry['registrationStatus'] = 'approved';
      let rejectionReason: string | undefined;
      if (statusMix === 'mixed') {
        if (i === count - 1) {
          status = 'rejected';
          rejectionReason = 'Duplicate slot / incomplete college ID verification';
        } else if (i === count - 2) {
          status = 'withdrawn';
        } else if (i >= count - 5) {
          status = 'pending';
        }
      }
      const entry: EventEntry = {
        id,
        eventId,
        entryType: 'individual',
        participantId: stu.id,
        displayName:
          stu.profileVisibility === 'public_name_only'
            ? stu.displayName || stu.fullName
            : `Participant #${i + 1} (${stu.cohortId?.replace('cohort_', '').toUpperCase()})`,
        cohortId: stu.cohortId,
        registrationStatus: status,
        rejectionReason,
        seedNumber: i + 1,
        registeredBy: stu.id,
        approvedBy: status === 'approved' ? 'usr_indoor_coord' : undefined,
        approvedAt: status === 'approved' ? offsetFromT0(t0, 1, 12, 30) : undefined,
      };
      entries.push(entry);
      list.push(entry);
    }
    return list;
  };

  const footballEntries = addTeamEntries('evt_football', 8, 0);
  const basketballEntries = addTeamEntries('evt_basketball', 6, 0);
  const boxCricketEntries = addTeamEntries('evt_box_cricket', 6, 4);
  const tugEntries = addTeamEntries('evt_tug', 8, 2);
  const valorantEntries = addTeamEntries('evt_valorant', 8, 6);
  const brEntries = addTeamEntries('evt_br', 12, 1);
  const carromEntries = addTeamEntries('evt_carrom', 8, 8);
  const badmintonEntries = addTeamEntries('evt_badminton', 8, 10);
  const groupDanceEntries = addTeamEntries('evt_group_dance', 7, 3);

  const ttEntries = addIndividualEntries('evt_tt', 16, 0);
  addIndividualEntries('evt_chess', 12, 10, 'mixed');
  const fcEntries = addIndividualEntries('evt_fc', 16, 20);
  const sprintEntries = addIndividualEntries('evt_sprint', 18, 5);
  addIndividualEntries('evt_solo_dance', 12, 30, 'mixed');
  const streetBattleEntries = addIndividualEntries('evt_street_battle', 8, 40);
  const singingEntries = addIndividualEntries('evt_singing', 10, 50);

  for (let p = 0; p < 6; p++) {
    const stu = verifiedStudents[(90 + p) % verifiedStudents.length];
    entries.push({
      id: `ent_pending_extra_${p + 1}`,
      eventId: p % 2 === 0 ? 'evt_solo_dance' : 'evt_chess',
      entryType: 'individual',
      participantId: stu.id,
      displayName: stu.fullName,
      cohortId: stu.cohortId,
      registrationStatus: 'pending',
      registeredBy: stu.id,
    });
  }
  entries.push({
    id: 'ent_violation_team22',
    eventId: 'evt_football',
    entryType: 'team',
    teamId: 'team_22',
    displayName: teams[21].name,
    cohortId: teams[21].cohortId,
    registrationStatus: 'pending',
    registeredBy: teams[21].createdBy,
  });

  // 9. SESSIONS (~48) & SCHEDULE CHANGES
  const sessions: EventSession[] = [
    {
      id: 'ses_football_qf',
      eventId: 'evt_football',
      venueId: 'ven_ground',
      sessionTitle: 'Football 7-a-side — Quarter-Finals Block',
      sessionType: 'Quarter-Finals',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 10, 30),
      endsAt: offsetFromT0(t0, 2, 13, 0),
      sessionStatus: 'live',
      publicNotes: 'QF3 currently on pitch; QF4 warms up next.',
    },
    {
      id: 'ses_basketball_rr',
      eventId: 'evt_basketball',
      venueId: 'ven_court',
      sessionTitle: 'Basketball 3x3 — Round Robin Block B',
      sessionType: 'Group Stage',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 10, 45),
      endsAt: offsetFromT0(t0, 2, 12, 45),
      sessionStatus: 'live',
      publicNotes: 'Court 1 live scoreboard active.',
    },
    {
      id: 'ses_group_dance_r1',
      eventId: 'evt_group_dance',
      venueId: 'ven_auditorium',
      sessionTitle: 'Group Dance — Main Stage Showcase',
      sessionType: 'Judged Round',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 10, 0),
      endsAt: offsetFromT0(t0, 2, 12, 30),
      sessionStatus: 'live',
      publicNotes: 'Live judge scoring in progress — scores hidden until official publication.',
    },
    {
      id: 'ses_badminton_qf',
      eventId: 'evt_badminton',
      venueId: 'ven_indoor_arena',
      sessionTitle: 'Badminton Doubles — Quarter-Finals',
      sessionType: 'Knockout',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 11, 0),
      endsAt: offsetFromT0(t0, 2, 12, 30),
      sessionStatus: 'live',
    },
    {
      id: 'ses_valorant_qf',
      eventId: 'evt_valorant',
      venueId: 'ven_seminar',
      previousVenueId: 'ven_esports',
      sessionTitle: 'Valorant 5v5 — Quarter-Final 1 & 2',
      sessionType: 'LAN Knockout',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 10, 30),
      endsAt: offsetFromT0(t0, 2, 13, 30),
      sessionStatus: 'live',
      publicNotes: 'Relocated from Esports Lounge to Seminar Hall due to UPS power check.',
      lastScheduleChangeAt: offsetFromT0(t0, 2, 9, 45),
    },
    {
      id: 'ses_tt_qf',
      eventId: 'evt_tt',
      venueId: 'ven_indoor_arena',
      sessionTitle: 'Table Tennis Singles — Quarter-Finals',
      sessionType: 'Knockout',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 11, 0),
      endsAt: offsetFromT0(t0, 2, 12, 30),
      sessionStatus: 'paused',
      publicNotes: 'Table 2 paused briefly for net tension & lighting check.',
    },
    {
      id: 'ses_carrom_final',
      eventId: 'evt_carrom',
      venueId: 'ven_indoor_arena',
      sessionTitle: 'Carrom Doubles — Trophy Presentation & Exhibition',
      sessionType: 'Final',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 16, 30),
      previousStartsAt: offsetFromT0(t0, 2, 14, 0),
      endsAt: offsetFromT0(t0, 2, 17, 30),
      sessionStatus: 'postponed',
      publicNotes: 'Shifted from 14:00 to 16:30 to avoid TT overlap.',
      lastScheduleChangeAt: offsetFromT0(t0, 2, 10, 15),
    },
    {
      id: 'ses_br_lobby3',
      eventId: 'evt_br',
      venueId: 'ven_seminar',
      sessionTitle: 'Battle Royale Squads — Final Lobby 3',
      sessionType: 'League Round 3',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 15, 30),
      previousStartsAt: offsetFromT0(t0, 2, 13, 30),
      endsAt: offsetFromT0(t0, 2, 17, 0),
      sessionStatus: 'postponed',
      publicNotes: 'Moved +2h following Esports Lounge shift.',
      lastScheduleChangeAt: offsetFromT0(t0, 2, 10, 20),
    },
    {
      id: 'ses_open_mic',
      eventId: 'evt_cancelled_demo',
      venueId: 'ven_quad',
      sessionTitle: 'Open Mic — Acoustic Session',
      sessionType: 'Showcase',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 14, 0),
      endsAt: offsetFromT0(t0, 2, 16, 0),
      sessionStatus: 'cancelled',
      publicNotes: 'Session cancelled by organizing committee.',
    },
    {
      id: 'ses_opening',
      eventId: 'evt_group_dance',
      venueId: 'ven_quad',
      sessionTitle: 'EUPHORIA 27 — Opening Signal & Curtain Raiser',
      sessionType: 'Ceremony',
      dayNumber: 1,
      startsAt: offsetFromT0(t0, 1, 9, 0),
      endsAt: offsetFromT0(t0, 1, 10, 30),
      sessionStatus: 'completed',
    },
    {
      id: 'ses_singing_final',
      eventId: 'evt_singing',
      venueId: 'ven_auditorium',
      sessionTitle: 'Solo Singing — Grand Finale',
      sessionType: 'Final',
      dayNumber: 1,
      startsAt: offsetFromT0(t0, 1, 11, 0),
      endsAt: offsetFromT0(t0, 1, 13, 30),
      sessionStatus: 'completed',
    },
    {
      id: 'ses_sprint_final',
      eventId: 'evt_sprint',
      venueId: 'ven_ground',
      sessionTitle: '100m Sprint — Timed Heats & Final',
      sessionType: 'Final',
      dayNumber: 1,
      startsAt: offsetFromT0(t0, 1, 14, 0),
      endsAt: offsetFromT0(t0, 1, 16, 0),
      sessionStatus: 'completed',
    },
    {
      id: 'ses_street_battle',
      eventId: 'evt_street_battle',
      venueId: 'ven_quad',
      sessionTitle: 'Street Dance Battle — Cipher Knockout',
      sessionType: 'Final',
      dayNumber: 1,
      startsAt: offsetFromT0(t0, 1, 16, 0),
      endsAt: offsetFromT0(t0, 1, 18, 0),
      sessionStatus: 'completed',
    },
    {
      id: 'ses_box_cricket',
      eventId: 'evt_box_cricket',
      venueId: 'ven_court',
      sessionTitle: 'Box Cricket — Knockout Showdown',
      sessionType: 'Final',
      dayNumber: 1,
      startsAt: offsetFromT0(t0, 1, 13, 0),
      endsAt: offsetFromT0(t0, 1, 17, 0),
      sessionStatus: 'completed',
    },
    {
      id: 'ses_fc_cup',
      eventId: 'evt_fc',
      venueId: 'ven_seminar',
      sessionTitle: 'Football Video Game 1v1 — Console Cup',
      sessionType: 'Final',
      dayNumber: 1,
      startsAt: offsetFromT0(t0, 1, 11, 0),
      endsAt: offsetFromT0(t0, 1, 15, 0),
      sessionStatus: 'completed',
    },
    {
      id: 'ses_br_lobby12',
      eventId: 'evt_br',
      venueId: 'ven_seminar',
      sessionTitle: 'Battle Royale Squads — Lobbies 1 & 2',
      sessionType: 'League',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 9, 0),
      endsAt: offsetFromT0(t0, 2, 11, 0),
      sessionStatus: 'completed',
    },
    {
      id: 'ses_tug_sf',
      eventId: 'evt_tug',
      venueId: 'ven_quad',
      sessionTitle: 'Tug of War — Semi-Finals & Final Pulls',
      sessionType: 'Semi-Finals',
      dayNumber: 2,
      startsAt: offsetFromT0(t0, 2, 14, 0),
      endsAt: offsetFromT0(t0, 2, 16, 0),
      sessionStatus: 'scheduled',
    },
    {
      id: 'ses_football_sf',
      eventId: 'evt_football',
      venueId: 'ven_ground',
      sessionTitle: 'Football 7-a-side — Semi-Finals Under Lights',
      sessionType: 'Semi-Finals',
      dayNumber: 3,
      startsAt: offsetFromT0(t0, 3, 15, 0),
      endsAt: offsetFromT0(t0, 3, 17, 30),
      sessionStatus: 'scheduled',
    },
    {
      id: 'ses_solo_dance',
      eventId: 'evt_solo_dance',
      venueId: 'ven_auditorium',
      sessionTitle: 'Solo Dance — Stage Preliminaries & Finale',
      sessionType: 'Judged Round',
      dayNumber: 3,
      startsAt: offsetFromT0(t0, 3, 10, 30),
      endsAt: offsetFromT0(t0, 3, 13, 30),
      sessionStatus: 'scheduled',
    },
    {
      id: 'ses_chess_rr',
      eventId: 'evt_chess',
      venueId: 'ven_seminar',
      sessionTitle: 'Chess Rapid — Rounds 1 to 5',
      sessionType: 'Round Robin',
      dayNumber: 3,
      startsAt: offsetFromT0(t0, 3, 11, 0),
      endsAt: offsetFromT0(t0, 3, 15, 0),
      sessionStatus: 'scheduled',
    },
    {
      id: 'ses_valorant_final',
      eventId: 'evt_valorant',
      venueId: 'ven_auditorium',
      sessionTitle: 'Valorant 5v5 — Grand Final on Big Screen',
      sessionType: 'Final',
      dayNumber: 4,
      startsAt: offsetFromT0(t0, 4, 11, 0),
      endsAt: offsetFromT0(t0, 4, 14, 0),
      sessionStatus: 'scheduled',
    },
    {
      id: 'ses_football_final',
      eventId: 'evt_football',
      venueId: 'ven_ground',
      sessionTitle: 'Football 7-a-side — Championship Final',
      sessionType: 'Final',
      dayNumber: 4,
      startsAt: offsetFromT0(t0, 4, 15, 0),
      endsAt: offsetFromT0(t0, 4, 16, 45),
      sessionStatus: 'scheduled',
    },
    {
      id: 'ses_closing',
      eventId: 'evt_group_dance',
      venueId: 'ven_auditorium',
      sessionTitle: 'EUPHORIA 27 — Trophy Ceremony & Closing Echo',
      sessionType: 'Ceremony',
      dayNumber: 4,
      startsAt: offsetFromT0(t0, 4, 17, 0),
      endsAt: offsetFromT0(t0, 4, 18, 30),
      sessionStatus: 'scheduled',
    },
  ];

  const scheduleChanges: ScheduleChange[] = [
    {
      id: 'sc_valorant_venue',
      sessionId: 'ses_valorant_qf',
      at: offsetFromT0(t0, 2, 9, 45),
      field: 'venue',
      from: 'Esports Lounge',
      to: 'Seminar Hall',
      reason: 'UPS power check on Line B in Esports Lounge',
    },
    {
      id: 'sc_carrom_time',
      sessionId: 'ses_carrom_final',
      at: offsetFromT0(t0, 2, 10, 15),
      field: 'time',
      from: '14:00',
      to: '16:30',
      reason: 'Postponed to clear Table Tennis quarter-final tables',
    },
  ];

  const stages: CompetitionStage[] = [
    { id: 'stg_fb_qf', eventId: 'evt_football', name: 'Quarter-Finals', stageOrder: 1, stageType: 'knockout' },
    { id: 'stg_fb_sf', eventId: 'evt_football', name: 'Semi-Finals', stageOrder: 2, stageType: 'knockout' },
    { id: 'stg_fb_f', eventId: 'evt_football', name: 'Final', stageOrder: 3, stageType: 'final' },
  ];

  // 10. MATCHES & SCORE UPDATES
  const matches: Match[] = [];
  const matchEntries: MatchEntry[] = [];
  const scoreUpdates: ScoreUpdate[] = [];
  let seq = 1;

  const pushScore = (
    eventId: string,
    eventEntryId: string,
    matchId: string | undefined,
    periodLabel: string,
    numericValue: number,
    status: ScoreUpdate['updateStatus'] = 'provisional',
    payload: Record<string, unknown> = {},
    voidReason?: string
  ) => {
    scoreUpdates.push({
      id: `su_${String(seq).padStart(4, '0')}`,
      eventId,
      eventEntryId,
      matchId,
      periodLabel,
      numericValue,
      scorePayload: payload,
      source: 'manual',
      updateStatus: status,
      sequenceNumber: seq++,
      enteredBy: 'usr_scorekeeper_a',
      createdAt: offsetFromT0(t0, 2, 11, Math.min(29, (seq % 28) + 1)),
      voidReason,
    });
  };

  // --- A. FOOTBALL 7-A-SIDE ---
  const fbQF1: Match = {
    id: 'm_fb_qf1',
    eventId: 'evt_football',
    sessionId: 'ses_football_qf',
    venueId: 'ven_ground',
    matchNumber: 1,
    roundLabel: 'QUARTER-FINAL 1',
    scheduledAt: offsetFromT0(t0, 2, 9, 30),
    startedAt: offsetFromT0(t0, 2, 9, 32),
    endedAt: offsetFromT0(t0, 2, 10, 20),
    matchStatus: 'completed',
    winnerEventEntryId: footballEntries[0].id,
    assignedScorekeeperId: 'usr_scorekeeper_a',
    bracketRound: 1,
    bracketPos: 1,
    feedsToMatchId: 'm_fb_sf1',
    feedsToSlot: 'A',
    currentPeriod: 'FT',
  };
  const fbQF2: Match = {
    id: 'm_fb_qf2',
    eventId: 'evt_football',
    sessionId: 'ses_football_qf',
    venueId: 'ven_ground',
    matchNumber: 2,
    roundLabel: 'QUARTER-FINAL 2',
    scheduledAt: offsetFromT0(t0, 2, 10, 25),
    startedAt: offsetFromT0(t0, 2, 10, 25),
    endedAt: offsetFromT0(t0, 2, 11, 10),
    matchStatus: 'completed',
    winnerEventEntryId: footballEntries[1].id,
    publicNotes: 'Final score submitted by Scorekeeper A — awaiting Event Coordinator approval',
    assignedScorekeeperId: 'usr_scorekeeper_a',
    bracketRound: 1,
    bracketPos: 2,
    feedsToMatchId: 'm_fb_sf1',
    feedsToSlot: 'B',
    currentPeriod: 'FT',
  };
  const fbQF3: Match = {
    id: 'm_fb_qf3',
    eventId: 'evt_football',
    sessionId: 'ses_football_qf',
    venueId: 'ven_ground',
    matchNumber: 3,
    roundLabel: 'QUARTER-FINAL 3',
    scheduledAt: offsetFromT0(t0, 2, 11, 15),
    startedAt: offsetFromT0(t0, 2, 11, 15),
    matchStatus: 'live',
    assignedScorekeeperId: 'usr_scorekeeper_a',
    bracketRound: 1,
    bracketPos: 3,
    feedsToMatchId: 'm_fb_sf2',
    feedsToSlot: 'A',
    currentPeriod: 'H2',
  };
  const fbQF4: Match = {
    id: 'm_fb_qf4',
    eventId: 'evt_football',
    sessionId: 'ses_football_qf',
    venueId: 'ven_ground',
    matchNumber: 4,
    roundLabel: 'QUARTER-FINAL 4',
    scheduledAt: offsetFromT0(t0, 2, 12, 10),
    matchStatus: 'scheduled',
    assignedScorekeeperId: 'usr_scorekeeper_a',
    bracketRound: 1,
    bracketPos: 4,
    feedsToMatchId: 'm_fb_sf2',
    feedsToSlot: 'B',
  };
  const fbSF1: Match = {
    id: 'm_fb_sf1',
    eventId: 'evt_football',
    sessionId: 'ses_football_sf',
    venueId: 'ven_ground',
    matchNumber: 5,
    roundLabel: 'SEMI-FINAL 1',
    scheduledAt: offsetFromT0(t0, 3, 15, 0),
    matchStatus: 'scheduled',
    assignedScorekeeperId: 'usr_scorekeeper_a',
    bracketRound: 2,
    bracketPos: 1,
    feedsToMatchId: 'm_fb_final',
    feedsToSlot: 'A',
  };
  const fbSF2: Match = {
    id: 'm_fb_sf2',
    eventId: 'evt_football',
    sessionId: 'ses_football_sf',
    venueId: 'ven_ground',
    matchNumber: 6,
    roundLabel: 'SEMI-FINAL 2',
    scheduledAt: offsetFromT0(t0, 3, 16, 15),
    matchStatus: 'scheduled',
    assignedScorekeeperId: 'usr_scorekeeper_a',
    bracketRound: 2,
    bracketPos: 2,
    feedsToMatchId: 'm_fb_final',
    feedsToSlot: 'B',
  };
  const fbFinal: Match = {
    id: 'm_fb_final',
    eventId: 'evt_football',
    sessionId: 'ses_football_final',
    venueId: 'ven_ground',
    matchNumber: 7,
    roundLabel: 'FINAL',
    scheduledAt: offsetFromT0(t0, 4, 15, 0),
    matchStatus: 'scheduled',
    assignedScorekeeperId: 'usr_scorekeeper_a',
    bracketRound: 3,
    bracketPos: 1,
  };

  matches.push(fbQF1, fbQF2, fbQF3, fbQF4, fbSF1, fbSF2, fbFinal);
  matchEntries.push(
    { id: 'me_fb_qf1_a', matchId: 'm_fb_qf1', eventEntryId: footballEntries[0].id, slotLabel: 'A', seedNumber: 1, isWinner: true },
    { id: 'me_fb_qf1_b', matchId: 'm_fb_qf1', eventEntryId: footballEntries[7].id, slotLabel: 'B', seedNumber: 8, isWinner: false },
    { id: 'me_fb_qf2_a', matchId: 'm_fb_qf2', eventEntryId: footballEntries[1].id, slotLabel: 'A', seedNumber: 2, isWinner: true },
    { id: 'me_fb_qf2_b', matchId: 'm_fb_qf2', eventEntryId: footballEntries[6].id, slotLabel: 'B', seedNumber: 7, isWinner: false },
    { id: 'me_fb_qf3_a', matchId: 'm_fb_qf3', eventEntryId: footballEntries[2].id, slotLabel: 'A', seedNumber: 3 },
    { id: 'me_fb_qf3_b', matchId: 'm_fb_qf3', eventEntryId: footballEntries[5].id, slotLabel: 'B', seedNumber: 6 },
    { id: 'me_fb_qf4_a', matchId: 'm_fb_qf4', eventEntryId: footballEntries[3].id, slotLabel: 'A', seedNumber: 4 },
    { id: 'me_fb_qf4_b', matchId: 'm_fb_qf4', eventEntryId: footballEntries[4].id, slotLabel: 'B', seedNumber: 5 },
    { id: 'me_fb_sf1_a', matchId: 'm_fb_sf1', eventEntryId: footballEntries[0].id, slotLabel: 'A', seedNumber: 1 }
  );

  pushScore('evt_football', footballEntries[0].id, 'm_fb_qf1', 'H1', 2, 'confirmed');
  pushScore('evt_football', footballEntries[7].id, 'm_fb_qf1', 'H1', 1, 'confirmed');
  pushScore('evt_football', footballEntries[0].id, 'm_fb_qf1', 'H2', 1, 'confirmed');

  pushScore('evt_football', footballEntries[1].id, 'm_fb_qf2', 'H1', 1, 'confirmed');
  pushScore('evt_football', footballEntries[6].id, 'm_fb_qf2', 'H1', 1, 'confirmed');
  pushScore('evt_football', footballEntries[1].id, 'm_fb_qf2', 'H2', 1, 'confirmed');

  pushScore('evt_football', footballEntries[2].id, 'm_fb_qf3', 'H1', 1, 'provisional');
  pushScore('evt_football', footballEntries[5].id, 'm_fb_qf3', 'H1', 1, 'provisional');
  pushScore(
    'evt_football',
    footballEntries[5].id,
    'm_fb_qf3',
    'H2',
    1,
    'voided',
    {},
    'Correction: Offside flag raised by linesman'
  );
  pushScore('evt_football', footballEntries[2].id, 'm_fb_qf3', 'H2', 1, 'provisional');

  // --- B. BASKETBALL 3x3 ROUND ROBIN ---
  const bballPairs = [
    [0, 1, 'completed', [21, 17]],
    [2, 3, 'completed', [19, 15]],
    [4, 5, 'completed', [14, 18]],
    [0, 2, 'completed', [20, 18]],
    [1, 3, 'completed', [16, 21]],
    [0, 4, 'live', [18, 16]],
    [1, 5, 'scheduled', [0, 0]],
    [2, 4, 'scheduled', [0, 0]],
    [3, 5, 'scheduled', [0, 0]],
  ] as const;

  bballPairs.forEach(([idxA, idxB, status, [scA, scB]], mIdx) => {
    const matchId = `m_bb_rr_${mIdx + 1}`;
    const eA = basketballEntries[idxA];
    const eB = basketballEntries[idxB];
    matches.push({
      id: matchId,
      eventId: 'evt_basketball',
      sessionId: 'ses_basketball_rr',
      venueId: 'ven_court',
      matchNumber: mIdx + 1,
      roundLabel: `ROUND ROBIN #${mIdx + 1}`,
      scheduledAt: offsetFromT0(t0, 2, 10, mIdx * 12),
      startedAt: status !== 'scheduled' ? offsetFromT0(t0, 2, 10, mIdx * 12) : undefined,
      endedAt: status === 'completed' ? offsetFromT0(t0, 2, 10, mIdx * 12 + 10) : undefined,
      matchStatus: status,
      winnerEventEntryId:
        status === 'completed' ? (scA > scB ? eA.id : eB.id) : undefined,
      assignedScorekeeperId: 'usr_scorekeeper_a',
      currentPeriod: status === 'live' ? 'Q3' : status === 'completed' ? 'FT' : 'Q1',
    });
    matchEntries.push(
      { id: `${matchId}_a`, matchId, eventEntryId: eA.id, slotLabel: 'A', isWinner: status === 'completed' && scA > scB },
      { id: `${matchId}_b`, matchId, eventEntryId: eB.id, slotLabel: 'B', isWinner: status === 'completed' && scB > scA }
    );

    if (status === 'completed') {
      const q1A = Math.floor(scA * 0.3);
      const q2A = Math.floor(scA * 0.25);
      const q3A = Math.floor(scA * 0.25);
      const q4A = scA - q1A - q2A - q3A;
      const q1B = Math.floor(scB * 0.3);
      const q2B = Math.floor(scB * 0.25);
      const q3B = Math.floor(scB * 0.25);
      const q4B = scB - q1B - q2B - q3B;
      pushScore('evt_basketball', eA.id, matchId, 'Q1', q1A, 'confirmed');
      pushScore('evt_basketball', eB.id, matchId, 'Q1', q1B, 'confirmed');
      pushScore('evt_basketball', eA.id, matchId, 'Q2', q2A, 'confirmed');
      pushScore('evt_basketball', eB.id, matchId, 'Q2', q2B, 'confirmed');
      pushScore('evt_basketball', eA.id, matchId, 'Q3', q3A, 'confirmed');
      pushScore('evt_basketball', eB.id, matchId, 'Q3', q3B, 'confirmed');
      pushScore('evt_basketball', eA.id, matchId, 'Q4', q4A, 'confirmed');
      pushScore('evt_basketball', eB.id, matchId, 'Q4', q4B, 'confirmed');
    } else if (status === 'live') {
      pushScore('evt_basketball', eA.id, matchId, 'Q1', 6, 'provisional');
      pushScore('evt_basketball', eB.id, matchId, 'Q1', 5, 'provisional');
      pushScore('evt_basketball', eA.id, matchId, 'Q2', 7, 'provisional');
      pushScore('evt_basketball', eB.id, matchId, 'Q2', 6, 'provisional');
      pushScore('evt_basketball', eA.id, matchId, 'Q3', 2, 'voided', {}, 'Correction: Foot on line — changed +2 to +1');
      pushScore('evt_basketball', eA.id, matchId, 'Q3', 3, 'provisional');
      pushScore('evt_basketball', eA.id, matchId, 'Q3', 2, 'provisional');
      pushScore('evt_basketball', eB.id, matchId, 'Q3', 5, 'provisional');
    }
  });

  // --- C. TABLE TENNIS SINGLES ---
  matches.push(
    {
      id: 'm_tt_qf1',
      eventId: 'evt_tt',
      sessionId: 'ses_tt_qf',
      venueId: 'ven_indoor_arena',
      matchNumber: 1,
      roundLabel: 'QUARTER-FINAL 1',
      scheduledAt: offsetFromT0(t0, 2, 11, 0),
      startedAt: offsetFromT0(t0, 2, 11, 2),
      matchStatus: 'live',
      assignedScorekeeperId: 'usr_scorekeeper_b',
      bracketRound: 1,
      bracketPos: 1,
      feedsToMatchId: 'm_tt_sf1',
      feedsToSlot: 'A',
      currentPeriod: 'S3',
    },
    {
      id: 'm_tt_qf2',
      eventId: 'evt_tt',
      sessionId: 'ses_tt_qf',
      venueId: 'ven_indoor_arena',
      matchNumber: 2,
      roundLabel: 'QUARTER-FINAL 2',
      scheduledAt: offsetFromT0(t0, 2, 11, 5),
      startedAt: offsetFromT0(t0, 2, 11, 6),
      matchStatus: 'paused',
      publicNotes: 'Paused in Set 2 at 11–9 for net clamp replacement',
      assignedScorekeeperId: 'usr_scorekeeper_b',
      bracketRound: 1,
      bracketPos: 2,
      feedsToMatchId: 'm_tt_sf1',
      feedsToSlot: 'B',
      currentPeriod: 'S2',
    },
    {
      id: 'm_tt_sf1',
      eventId: 'evt_tt',
      sessionId: 'ses_tt_qf',
      venueId: 'ven_indoor_arena',
      matchNumber: 3,
      roundLabel: 'SEMI-FINAL 1',
      scheduledAt: offsetFromT0(t0, 2, 12, 0),
      matchStatus: 'scheduled',
      assignedScorekeeperId: 'usr_scorekeeper_b',
      bracketRound: 2,
      bracketPos: 1,
    }
  );
  matchEntries.push(
    { id: 'me_tt_qf1_a', matchId: 'm_tt_qf1', eventEntryId: ttEntries[0].id, slotLabel: 'A', seedNumber: 1 },
    { id: 'me_tt_qf1_b', matchId: 'm_tt_qf1', eventEntryId: ttEntries[7].id, slotLabel: 'B', seedNumber: 8 },
    { id: 'me_tt_qf2_a', matchId: 'm_tt_qf2', eventEntryId: ttEntries[1].id, slotLabel: 'A', seedNumber: 2 },
    { id: 'me_tt_qf2_b', matchId: 'm_tt_qf2', eventEntryId: ttEntries[6].id, slotLabel: 'B', seedNumber: 7 }
  );
  pushScore('evt_tt', ttEntries[0].id, 'm_tt_qf1', 'S1', 21, 'provisional');
  pushScore('evt_tt', ttEntries[7].id, 'm_tt_qf1', 'S1', 17, 'provisional');
  pushScore('evt_tt', ttEntries[0].id, 'm_tt_qf1', 'S2', 18, 'provisional');
  pushScore('evt_tt', ttEntries[7].id, 'm_tt_qf1', 'S2', 21, 'provisional');
  pushScore('evt_tt', ttEntries[0].id, 'm_tt_qf1', 'S3', 14, 'provisional');
  pushScore('evt_tt', ttEntries[7].id, 'm_tt_qf1', 'S3', 12, 'provisional');
  pushScore('evt_tt', ttEntries[1].id, 'm_tt_qf2', 'S1', 21, 'provisional');
  pushScore('evt_tt', ttEntries[6].id, 'm_tt_qf2', 'S1', 15, 'provisional');
  pushScore('evt_tt', ttEntries[1].id, 'm_tt_qf2', 'S2', 11, 'provisional');
  pushScore('evt_tt', ttEntries[6].id, 'm_tt_qf2', 'S2', 9, 'provisional');

  // --- D. BADMINTON DOUBLES ---
  matches.push({
    id: 'm_bad_qf1',
    eventId: 'evt_badminton',
    sessionId: 'ses_badminton_qf',
    venueId: 'ven_indoor_arena',
    matchNumber: 1,
    roundLabel: 'QUARTER-FINAL 1',
    scheduledAt: offsetFromT0(t0, 2, 11, 0),
    startedAt: offsetFromT0(t0, 2, 11, 4),
    matchStatus: 'live',
    assignedScorekeeperId: 'usr_scorekeeper_b',
    bracketRound: 1,
    bracketPos: 1,
    currentPeriod: 'S2',
  });
  matchEntries.push(
    { id: 'me_bad_qf1_a', matchId: 'm_bad_qf1', eventEntryId: badmintonEntries[0].id, slotLabel: 'A', seedNumber: 1 },
    { id: 'me_bad_qf1_b', matchId: 'm_bad_qf1', eventEntryId: badmintonEntries[7].id, slotLabel: 'B', seedNumber: 8 }
  );
  pushScore('evt_badminton', badmintonEntries[0].id, 'm_bad_qf1', 'S1', 21, 'provisional');
  pushScore('evt_badminton', badmintonEntries[7].id, 'm_bad_qf1', 'S1', 18, 'provisional');
  pushScore('evt_badminton', badmintonEntries[0].id, 'm_bad_qf1', 'S2', 16, 'provisional');
  pushScore('evt_badminton', badmintonEntries[7].id, 'm_bad_qf1', 'S2', 15, 'provisional');

  // --- E. VALORANT 5V5 ---
  matches.push({
    id: 'm_val_qf1',
    eventId: 'evt_valorant',
    sessionId: 'ses_valorant_qf',
    venueId: 'ven_seminar',
    matchNumber: 1,
    roundLabel: 'QUARTER-FINAL 1 (BO3 MAPS)',
    scheduledAt: offsetFromT0(t0, 2, 10, 45),
    startedAt: offsetFromT0(t0, 2, 10, 50),
    matchStatus: 'live',
    publicNotes: 'Map 1 Ascent won by Skyline Syndicate; Map 2 Bind live now',
    assignedScorekeeperId: 'usr_scorekeeper_c',
    bracketRound: 1,
    bracketPos: 1,
    currentPeriod: 'S2',
  });
  matchEntries.push(
    { id: 'me_val_qf1_a', matchId: 'm_val_qf1', eventEntryId: valorantEntries[0].id, slotLabel: 'A', seedNumber: 1 },
    { id: 'me_val_qf1_b', matchId: 'm_val_qf1', eventEntryId: valorantEntries[7].id, slotLabel: 'B', seedNumber: 8 }
  );
  pushScore('evt_valorant', valorantEntries[0].id, 'm_val_qf1', 'S1', 13, 'provisional');
  pushScore('evt_valorant', valorantEntries[7].id, 'm_val_qf1', 'S1', 10, 'provisional');
  pushScore('evt_valorant', valorantEntries[0].id, 'm_val_qf1', 'S2', 9, 'provisional');
  pushScore('evt_valorant', valorantEntries[7].id, 'm_val_qf1', 'S2', 11, 'provisional');

  // --- F. 100M SPRINT TIMED EVENT ---
  const sprintTimes = [
    11.82, 12.04, 12.19, 12.45, 12.45,
    12.68, 12.81, 12.95, 13.10, 13.24,
    13.42, 13.59, 13.77, 13.91, 14.12,
    14.35, 14.60, 14.88,
  ];
  sprintEntries.forEach((se, idx) => {
    pushScore('evt_sprint', se.id, undefined, 'FINAL HEAT', sprintTimes[idx], 'confirmed');
  });

  // --- G. BATTLE ROYALE SQUADS ---
  brEntries.forEach((bre, idx) => {
    const place1 = idx + 1;
    const kills1 = Math.max(0, 10 - idx);
    pushScore('evt_br', bre.id, undefined, 'LOBBY 1', 0, 'confirmed', {
      placement: place1,
      kills: kills1,
    });
    const place2 = ((idx + 3) % 12) + 1;
    const kills2 = Math.max(1, 8 - (idx % 7));
    pushScore('evt_br', bre.id, undefined, 'LOBBY 2', 0, 'provisional', {
      placement: place2,
      kills: kills2,
    });
  });

  // 11. JUDGING CRITERIA (12) & JUDGE SHEETS / ITEMS
  const criteria: JudgingCriterion[] = [
    { id: 'crit_gd_1', eventId: 'evt_group_dance', name: 'Choreography', weight: 30, maxScore: 10, sortOrder: 1, isActive: true },
    { id: 'crit_gd_2', eventId: 'evt_group_dance', name: 'Synchronisation', weight: 25, maxScore: 10, sortOrder: 2, isActive: true },
    { id: 'crit_gd_3', eventId: 'evt_group_dance', name: 'Costume & Theme', weight: 20, maxScore: 10, sortOrder: 3, isActive: true },
    { id: 'crit_gd_4', eventId: 'evt_group_dance', name: 'Stage Presence', weight: 25, maxScore: 10, sortOrder: 4, isActive: true },
    { id: 'crit_sd_1', eventId: 'evt_solo_dance', name: 'Technique', weight: 30, maxScore: 10, sortOrder: 1, isActive: true },
    { id: 'crit_sd_2', eventId: 'evt_solo_dance', name: 'Expression', weight: 25, maxScore: 10, sortOrder: 2, isActive: true },
    { id: 'crit_sd_3', eventId: 'evt_solo_dance', name: 'Originality', weight: 25, maxScore: 10, sortOrder: 3, isActive: true },
    { id: 'crit_sd_4', eventId: 'evt_solo_dance', name: 'Music Sync', weight: 20, maxScore: 10, sortOrder: 4, isActive: true },
    { id: 'crit_ss_1', eventId: 'evt_singing', name: 'Pitch & Tone', weight: 35, maxScore: 10, sortOrder: 1, isActive: true },
    { id: 'crit_ss_2', eventId: 'evt_singing', name: 'Rhythm', weight: 25, maxScore: 10, sortOrder: 2, isActive: true },
    { id: 'crit_ss_3', eventId: 'evt_singing', name: 'Expression', weight: 20, maxScore: 10, sortOrder: 3, isActive: true },
    { id: 'crit_ss_4', eventId: 'evt_singing', name: 'Song Selection', weight: 20, maxScore: 10, sortOrder: 4, isActive: true },
  ];

  const judgeScores: JudgeScore[] = [];
  const judgeItems: JudgeScoreItem[] = [];
  const judgeIds = ['usr_judge_1', 'usr_judge_2', 'usr_judge_3'];

  const gdCriteria = criteria.filter((c) => c.eventId === 'evt_group_dance');
  groupDanceEntries.forEach((entry, eIdx) => {
    judgeIds.forEach((jId, jIdx) => {
      const isDraft = jId === 'usr_judge_3' && eIdx >= 5;
      const jsId = `js_gd_${eIdx + 1}_${jIdx + 1}`;
      judgeScores.push({
        id: jsId,
        eventId: 'evt_group_dance',
        eventEntryId: entry.id,
        sessionId: 'ses_group_dance_r1',
        judgeId: jId,
        submissionStatus: isDraft ? 'draft' : 'locked',
        submittedAt: isDraft ? undefined : offsetFromT0(t0, 2, 11, 10),
      });
      gdCriteria.forEach((crit, cIdx) => {
        const base = Math.max(6, 9.5 - eIdx * 0.4 + (jIdx - 1) * 0.5);
        const val = Math.min(10, Math.round(base * 2) / 2);
        judgeItems.push({
          id: `${jsId}_c${cIdx + 1}`,
          judgeScoreId: jsId,
          criterionId: crit.id,
          score: val,
          comment: `PRIVATE_JUDGE_NOTE: Strong stage energy by ${entry.displayName}`,
        });
      });
    });
  });

  const ssCriteria = criteria.filter((c) => c.eventId === 'evt_singing');
  singingEntries.forEach((entry, eIdx) => {
    judgeIds.forEach((jId, jIdx) => {
      const jsId = `js_ss_${eIdx + 1}_${jIdx + 1}`;
      judgeScores.push({
        id: jsId,
        eventId: 'evt_singing',
        eventEntryId: entry.id,
        sessionId: 'ses_singing_final',
        judgeId: jId,
        submissionStatus: 'locked',
        submittedAt: offsetFromT0(t0, 1, 13, 15),
      });
      ssCriteria.forEach((crit, cIdx) => {
        const base = Math.max(5.5, 9.5 - eIdx * 0.35);
        const val = Math.min(10, Math.round(base * 2) / 2);
        judgeItems.push({
          id: `${jsId}_c${cIdx + 1}`,
          judgeScoreId: jsId,
          criterionId: crit.id,
          score: val,
          comment: `PRIVATE_JUDGE_NOTE: Vocal tone evaluation for ${entry.displayName}`,
        });
      });
    });
  });

  // 12. RESULTS
  const results: Result[] = [];
  const addEventPodiumResults = (
    eventId: string,
    eventEntries: EventEntry[],
    status: Result['resultStatus'],
    scores: string[],
    numericScores: number[]
  ) => {
    for (let place = 1; place <= Math.min(4, eventEntries.length); place++) {
      const ent = eventEntries[place - 1];
      results.push({
        id: `res_${eventId}_${place}`,
        eventId,
        eventEntryId: ent.id,
        placement: place,
        finalScore: numericScores[place - 1] ?? (5 - place) * 10,
        resultLabel: scores[place - 1] || `Rank #${place}`,
        resultStatus: status,
        calculationSnapshot: {
          profileVersion: 1,
          inputs: { placement: place, scoreLabel: scores[place - 1] },
          computedAt: offsetFromT0(t0, 1, 17, 0),
        },
        approvedBy: status !== 'draft' ? 'usr_super_admin' : undefined,
        approvedAt: status !== 'draft' ? offsetFromT0(t0, 1, 17, 15) : undefined,
        publishedAt: status === 'published' ? offsetFromT0(t0, 1, 17, 30) : undefined,
        revision: 1,
      });
    }
  };

  addEventPodiumResults(
    'evt_singing',
    singingEntries,
    'published',
    ['94.50 / 100', '91.00 / 100', '87.50 / 100', '84.00 / 100'],
    [94.5, 91.0, 87.5, 84.0]
  );
  addEventPodiumResults(
    'evt_sprint',
    sprintEntries,
    'published',
    ['11.82s', '12.04s', '12.19s', '12.45s'],
    [11.82, 12.04, 12.19, 12.45]
  );
  addEventPodiumResults(
    'evt_carrom',
    carromEntries,
    'published',
    ['2–0 SETS', '1–2 SETS', 'SF WINNER', 'SF RUNNER'],
    [2, 1, 1, 0]
  );
  addEventPodiumResults(
    'evt_street_battle',
    streetBattleEntries,
    'published',
    ['CHAMPION', 'FINALIST', '3RD PLACE', '4TH PLACE'],
    [1, 2, 3, 4]
  );
  addEventPodiumResults(
    'evt_box_cricket',
    boxCricketEntries,
    'published',
    ['68 RUNS', '61 RUNS', '54 RUNS', '49 RUNS'],
    [68, 61, 54, 49]
  );
  addEventPodiumResults(
    'evt_fc',
    fcEntries,
    'published',
    ['4–2 FT', '2–4 FT', '3–1 3RD', '1–3 4TH'],
    [4, 2, 3, 1]
  );

  results.push(
    {
      id: 'res_m_fb_qf1',
      eventId: 'evt_football',
      matchId: 'm_fb_qf1',
      eventEntryId: footballEntries[0].id,
      placement: 1,
      finalScore: 3,
      resultLabel: '3–1 WIN (QF1)',
      resultStatus: 'published',
      calculationSnapshot: {
        profileVersion: 1,
        inputs: { H1: '2-1', H2: '1-0' },
        computedAt: offsetFromT0(t0, 2, 10, 22),
      },
      approvedBy: 'usr_sports_coord',
      approvedAt: offsetFromT0(t0, 2, 10, 25),
      publishedAt: offsetFromT0(t0, 2, 10, 26),
      revision: 1,
    },
    {
      id: 'res_m_fb_qf2',
      eventId: 'evt_football',
      matchId: 'm_fb_qf2',
      eventEntryId: footballEntries[1].id,
      placement: 1,
      finalScore: 2,
      resultLabel: '2–1 WIN (QF2 — Awaiting Coordinator Approval)',
      resultStatus: 'draft',
      calculationSnapshot: {
        profileVersion: 1,
        inputs: { H1: '1-1', H2: '1-0', opponent: footballEntries[6].displayName },
        computedAt: offsetFromT0(t0, 2, 11, 12),
      },
      revision: 1,
    }
  );

  for (let place = 1; place <= 3; place++) {
    results.push({
      id: `res_evt_tug_${place}`,
      eventId: 'evt_tug',
      eventEntryId: tugEntries[place - 1].id,
      placement: place,
      finalScore: 4 - place,
      resultLabel: `Tug Placement #${place} (Approved · Ready to Publish)`,
      resultStatus: 'approved',
      calculationSnapshot: {
        profileVersion: 1,
        inputs: { pullsWon: 2 },
        computedAt: offsetFromT0(t0, 2, 10, 50),
      },
      approvedBy: 'usr_sports_coord',
      approvedAt: offsetFromT0(t0, 2, 11, 0),
      revision: 1,
    });
  }

  results.push({
    id: 'res_retracted_demo',
    eventId: 'evt_badminton',
    eventEntryId: badmintonEntries[2].id,
    placement: 1,
    finalScore: 2,
    resultLabel: 'Retracted Preliminary Sheet',
    resultStatus: 'retracted',
    retractReason: 'Scorekeeper noted court-side swap in Set 2; result under review',
    calculationSnapshot: {
      profileVersion: 1,
      inputs: { sets: '2-1' },
      computedAt: offsetFromT0(t0, 2, 10, 15),
    },
    approvedBy: 'usr_indoor_coord',
    approvedAt: offsetFromT0(t0, 2, 10, 20),
    revision: 2,
  });

  // 13. LEADERBOARD POINT RULES & DERIVED POINTS
  const leaderboardRules: LeaderboardPointRule[] = [
    { id: 'lbr_default_1', placement: 1, points: 10, ruleLabel: 'Festival Standard · 1st Place (Gold)' },
    { id: 'lbr_default_2', placement: 2, points: 7, ruleLabel: 'Festival Standard · 2nd Place (Silver)' },
    { id: 'lbr_default_3', placement: 3, points: 5, ruleLabel: 'Festival Standard · 3rd Place (Bronze)' },
    { id: 'lbr_default_4', placement: 4, points: 3, ruleLabel: 'Festival Standard · 4th Place' },
    { id: 'lbr_fb_1', eventId: 'evt_football', placement: 1, points: 15, ruleLabel: 'Team Sport 1.5× · Football 1st' },
    { id: 'lbr_fb_2', eventId: 'evt_football', placement: 2, points: 11, ruleLabel: 'Team Sport 1.5× · Football 2nd' },
    { id: 'lbr_fb_3', eventId: 'evt_football', placement: 3, points: 8, ruleLabel: 'Team Sport 1.5× · Football 3rd' },
    { id: 'lbr_bc_1', eventId: 'evt_box_cricket', placement: 1, points: 15, ruleLabel: 'Team Sport 1.5× · Box Cricket 1st' },
  ];

  const entriesById = Object.fromEntries(entries.map((e) => [e.id, e]));
  const profilesById = Object.fromEntries(profiles.map((p) => [p.id, p]));
  const teamsById = Object.fromEntries(teams.map((t) => [t.id, t]));

  const leaderboardPoints = deriveLeaderboardPoints(
    results,
    leaderboardRules,
    entriesById,
    profilesById,
    teamsById
  );

  // 14. ANNOUNCEMENTS (12)
  const announcements: Announcement[] = [
    {
      id: 'ann_01',
      title: 'Welcome to EUPHORIA 27',
      body: 'Live scores, venue schedules, brackets and official results are active across all DBCL Kurla arenas.',
      priority: 'normal',
      scopeType: 'global',
      status: 'published',
      publishAt: offsetFromT0(t0, 1, 8, 30),
      createdBy: 'usr_super_admin',
    },
    {
      id: 'ann_02',
      title: 'URGENT // Football QF3 live on Sports Ground · Valorant QF shifted to Seminar Hall',
      body: 'Football Quarter-Final 3 is currently live at Sports Ground. Valorant 5v5 QF1 has moved to Seminar Hall (Block B 2nd Floor) during UPS power check.',
      priority: 'urgent',
      scopeType: 'event',
      eventId: 'evt_football',
      status: 'published',
      publishAt: offsetFromT0(t0, 2, 11, 5),
      createdBy: 'usr_sports_coord',
    },
    {
      id: 'ann_03',
      title: 'Esports Lounge: power check, Valorant moved to Seminar Hall',
      body: 'Technicians are inspecting UPS Line B in Block C 3rd Floor. All LAN matches run at Seminar Hall until 14:00.',
      priority: 'important',
      scopeType: 'venue',
      venueId: 'ven_esports',
      status: 'published',
      publishAt: offsetFromT0(t0, 2, 9, 46),
      createdBy: 'usr_venue_mgr',
    },
    {
      id: 'ann_04',
      title: 'Registration for Solo Dance & Chess Rapid closes soon',
      body: 'Verified DBCL students can submit individual registrations before the Day 3 window closes.',
      priority: 'important',
      scopeType: 'event',
      eventId: 'evt_solo_dance',
      status: 'published',
      publishAt: offsetFromT0(t0, 2, 10, 0),
      createdBy: 'usr_dance_coord',
    },
    {
      id: 'ann_05',
      title: 'Official Results Published: Solo Singing & 100m Sprint',
      body: 'Full podiums, judge rubric totals, and cohort leaderboard points are now live on the Results page.',
      priority: 'normal',
      scopeType: 'event',
      eventId: 'evt_singing',
      status: 'published',
      publishAt: offsetFromT0(t0, 1, 17, 35),
      createdBy: 'usr_dance_coord',
    },
    {
      id: 'ann_06',
      title: 'Day 3 Semi-Final Schedule Released',
      body: 'Check the updated Day 3 timetable for Football under lights and Solo Dance stage call times.',
      priority: 'normal',
      scopeType: 'global',
      status: 'scheduled',
      publishAt: offsetFromT0(t0, 2, 14, 0),
      createdBy: 'usr_fest_coord',
    },
    {
      id: 'ann_07',
      title: 'Lost & Found Desk at Media Corner',
      body: 'Found ID lanyards or water bottles can be claimed at Block B Ground Floor Media Corner.',
      priority: 'normal',
      scopeType: 'venue',
      venueId: 'ven_lab_gallery',
      status: 'published',
      publishAt: offsetFromT0(t0, 2, 9, 15),
      createdBy: 'usr_venue_mgr',
    },
    {
      id: 'ann_08',
      title: 'Prize Ceremony Lineup TBA',
      body: 'Closing trophy distribution order for Day 4.',
      priority: 'normal',
      scopeType: 'global',
      status: 'draft',
      createdBy: 'usr_super_admin',
    },
    {
      id: 'ann_09',
      title: 'Expired: Day 1 Morning Check-in Notice',
      body: 'Opening ceremony check-in desk closed at 09:30 Day 1.',
      priority: 'normal',
      scopeType: 'global',
      status: 'expired',
      publishAt: offsetFromT0(t0, 1, 8, 0),
      expiresAt: offsetFromT0(t0, 1, 12, 0),
      createdBy: 'usr_fest_coord',
    },
    {
      id: 'ann_10',
      title: 'Carrom Doubles Final Exhibition Rescheduled to 16:30',
      body: 'Updated timestamp is reflected on the Schedule and Venue detail pages.',
      priority: 'important',
      scopeType: 'event',
      eventId: 'evt_carrom',
      status: 'published',
      publishAt: offsetFromT0(t0, 2, 10, 16),
      createdBy: 'usr_indoor_coord',
    },
    {
      id: 'ann_11',
      title: 'Hydration Points & First Aid Tent at Sports Ground',
      body: 'Medical volunteers and chilled water stations are stationed at the north turf gate.',
      priority: 'normal',
      scopeType: 'venue',
      venueId: 'ven_ground',
      status: 'published',
      publishAt: offsetFromT0(t0, 1, 10, 0),
      createdBy: 'usr_venue_mgr',
    },
    {
      id: 'ann_12',
      title: 'Student Photographers: Submit Day 2 Reels at Media Corner',
      body: 'Tag your campus frames for the EUPHORIA 27 gallery wall.',
      priority: 'normal',
      scopeType: 'global',
      status: 'published',
      publishAt: offsetFromT0(t0, 2, 10, 30),
      createdBy: 'usr_media_editor',
    },
  ];

  // 15. SPONSORS (8), GALLERY (24), FAQ (10), CORE TEAM (8)
  const sponsors: Sponsor[] = [
    {
      id: 'sp_bob',
      name: 'Bank of Baroda',
      tier: 'title',
      logoText: 'BANK OF BARODA // TITLE SPONSOR',
      displayOrder: 1,
      isPublished: true,
    },
    {
      id: 'sp_gravitees',
      name: 'Gravitees',
      tier: 'clothing',
      logoText: 'GRAVITEES // CLOTHING PARTNER',
      displayOrder: 2,
      isPublished: true,
    },
    { id: 'sp_demo_1', name: 'Metro Pulse Audio', tier: 'gold', logoText: 'METRO PULSE AUDIO // GOLD PARTNER', displayOrder: 3, isPublished: true },
    { id: 'sp_demo_2', name: 'Kurla Brew Co.', tier: 'gold', logoText: 'KURLA BREW CO. // BEVERAGE PARTNER', displayOrder: 4, isPublished: true },
    { id: 'sp_demo_3', name: 'Signal Fibre Net', tier: 'silver', logoText: 'SIGNAL FIBRE NET // CONNECTIVITY', displayOrder: 5, isPublished: true },
    { id: 'sp_demo_4', name: 'Vertex Gaming Gear', tier: 'silver', logoText: 'VERTEX GAMING GEAR // ESPORTS', displayOrder: 6, isPublished: true },
    { id: 'sp_demo_5', name: 'Street Print Press', tier: 'partner', logoText: 'STREET PRINT PRESS // PRINT', displayOrder: 7, isPublished: true },
    { id: 'sp_demo_6', name: 'Apex Campus Media', tier: 'partner', logoText: 'APEX CAMPUS MEDIA', displayOrder: 8, isPublished: false },
  ];

  const patternThemes = [
    'skyline-orange',
    'halftone-pink',
    'scan-cyan',
    'acid-grid',
    'stencil-yellow',
    'cobalt-collage',
  ];
  const mediaAssets: MediaAsset[] = Array.from({ length: 24 }, (_, idx) => {
    const evt = events[idx % 16];
    const modStatus: MediaAsset['moderationStatus'] =
      idx < 18 ? 'approved' : idx < 22 ? 'pending' : 'rejected';
    return {
      id: `gal_${String(idx + 1).padStart(2, '0')}`,
      kind: idx === 3 || idx === 11 ? 'video' : 'image',
      srcOrPatternId: patternThemes[idx % patternThemes.length],
      caption: `Frame #${String(idx + 1).padStart(2, '0')} — ${evt.title} (${evt.posterVariant} Series)`,
      eventId: evt.id,
      uploadedBy: 'usr_media_editor',
      moderationStatus: modStatus,
      isPublished: modStatus === 'approved',
    };
  });

  const faqs: FaqItem[] = [
    {
      id: 'faq_01',
      question: 'Who is eligible to participate in EUPHORIA 27?',
      answer: 'EUPHORIA is the annual intra-collegiate cultural & sports festival of Don Bosco Centre for Learning (DBCL), Kurla. Verified students with an active college profile can register.',
      sortOrder: 1,
    },
    {
      id: 'faq_02',
      question: 'What is the difference between PROVISIONAL and OFFICIAL scores?',
      answer: 'PROVISIONAL scores are live court/stage updates entered by assigned scorekeepers in real time. Once a match or event concludes and the Event Coordinator verifies and approves the calculation snapshot, the result is stamped OFFICIAL.',
      sortOrder: 2,
    },
    {
      id: 'faq_03',
      question: 'Why are live scores hidden for Group Dance and Solo Singing?',
      answer: 'Events using Judge Rubric profiles have publicLiveScores disabled so individual judge marks remain confidential until all required judges lock their sheets and the coordinator publishes the official ranking.',
      sortOrder: 3,
    },
    {
      id: 'faq_04',
      question: 'How do team registrations and roster locks work?',
      answer: 'A verified student captain creates a team, adds verified teammates within the event min/max team size, and submits the entry. Captains can edit their roster until the event Roster Lock timestamp passes.',
      sortOrder: 4,
    },
    {
      id: 'faq_05',
      question: 'How are Overall Cohort Leaderboard points calculated?',
      answer: 'Points are automatically derived whenever an event result is published (Default: 1st = 10 pts, 2nd = 7 pts, 3rd = 5 pts, 4th = 3 pts; Team Sports carry a 1.5× multiplier). Leaderboard totals are never manually edited.',
      sortOrder: 5,
    },
    {
      id: 'faq_06',
      question: 'What happens if a session venue or time changes?',
      answer: 'The Schedule and Venue pages immediately display an UPDATED stamp showing the previous venue/time struck through alongside the new assignment and an urgent announcement banner if applicable.',
      sortOrder: 6,
    },
    {
      id: 'faq_07',
      question: 'How do live cross-tab updates work?',
      answer: 'Open /live in one browser tab and /admin/scoring in a second tab, or toggle the Live Simulator in System Controls to watch digits tick across tabs via BroadcastChannel.',
      sortOrder: 7,
    },
    {
      id: 'faq_08',
      question: 'Why was EUPHORIA formerly known as Hysteria?',
      answer: 'EUPHORIA carries forward DBCL Kurla’s intra-collegiate festival heritage (formerly Hysteria) into Edition 27.',
      sortOrder: 8,
    },
    {
      id: 'faq_09',
      question: 'Where do I report lost items or request venue assistance?',
      answer: 'Visit the Media Corner on Block B Ground Floor or check the Venues directory for accessibility and readiness notes.',
      sortOrder: 9,
    },
    {
      id: 'faq_10',
      question: 'Where can I view my team roster and personal match schedule?',
      answer: 'Open the My Euphoria portal (/my-euphoria) to inspect your registrations, manage team members before roster lock, and check your upcoming fixtures.',
      sortOrder: 10,
    },
  ];

  const coreTeam: CoreTeamMember[] = [
    { id: 'ct_01', name: 'Core Member 01', roleTitle: 'Festival Lead', isPublished: true },
    { id: 'ct_02', name: 'Core Member 02', roleTitle: 'Cultural Lead', isPublished: true },
    { id: 'ct_03', name: 'Core Member 03', roleTitle: 'Sports Lead', isPublished: true },
    { id: 'ct_04', name: 'Core Member 04', roleTitle: 'Gaming & Esports Lead', isPublished: true },
    { id: 'ct_05', name: 'Core Member 05', roleTitle: 'Technical Systems Lead', isPublished: true },
    { id: 'ct_06', name: 'Core Member 06', roleTitle: 'Design & Art Direction Lead', isPublished: true },
    { id: 'ct_07', name: 'Core Member 07', roleTitle: 'Media & Coverage Lead', isPublished: true },
    { id: 'ct_08', name: 'Core Member 08', roleTitle: 'Venue Operations Lead', isPublished: true },
  ];

  // 16. AUDIT LOGS
  const auditLogs: AuditLog[] = [
    {
      id: 'aud_001',
      actorUserId: 'usr_super_admin',
      actorRole: 'super_admin',
      action: 'system.initialized',
      entityType: 'festival',
      entityId: 'euphoria-27',
      afterData: { version: 'v3', events: events.length, entries: entries.length },
      reason: 'Initial festival dataset initialized',
      createdAt: offsetFromT0(t0, 1, 8, 0),
    },
    {
      id: 'aud_002',
      actorUserId: 'usr_dance_coord',
      actorRole: 'event_coordinator',
      action: 'result.published',
      entityType: 'result',
      entityId: 'res_evt_singing_1',
      beforeData: { resultStatus: 'approved' },
      afterData: { resultStatus: 'published', placement: 1, finalScore: 94.5 },
      reason: 'All 3 judges locked sheets; podium verified',
      createdAt: offsetFromT0(t0, 1, 17, 30),
    },
    {
      id: 'aud_003',
      actorUserId: 'usr_sports_coord',
      actorRole: 'event_coordinator',
      action: 'result.published',
      entityType: 'result',
      entityId: 'res_evt_sprint_1',
      beforeData: { resultStatus: 'approved' },
      afterData: { resultStatus: 'published', placement: 1, finalScore: 11.82 },
      reason: 'Auto-published on approval per Sprint event policy',
      createdAt: offsetFromT0(t0, 1, 16, 15),
    },
    {
      id: 'aud_004',
      actorUserId: 'usr_venue_mgr',
      actorRole: 'venue_manager',
      action: 'session.venue_changed',
      entityType: 'session',
      entityId: 'ses_valorant_qf',
      beforeData: { venueId: 'ven_esports' },
      afterData: { venueId: 'ven_seminar' },
      reason: 'UPS power check on Line B in Esports Lounge',
      createdAt: offsetFromT0(t0, 2, 9, 45),
    },
    {
      id: 'aud_005',
      actorUserId: 'usr_indoor_coord',
      actorRole: 'event_coordinator',
      action: 'result.retracted',
      entityType: 'result',
      entityId: 'res_retracted_demo',
      beforeData: { resultStatus: 'published' },
      afterData: { resultStatus: 'retracted' },
      reason: 'Scorekeeper noted court-side swap in Set 2; result under review',
      createdAt: offsetFromT0(t0, 2, 10, 20),
    },
    {
      id: 'aud_006',
      actorUserId: 'usr_scorekeeper_a',
      actorRole: 'scorekeeper',
      action: 'score.voided',
      entityType: 'scoreUpdate',
      entityId: 'su_0009',
      beforeData: { updateStatus: 'provisional', numericValue: 1, periodLabel: 'H2' },
      afterData: { updateStatus: 'voided' },
      reason: 'Correction: Offside flag raised by linesman',
      createdAt: offsetFromT0(t0, 2, 11, 20),
    },
  ];

  return {
    festivalT0: t0,
    demoNowIso,
    cohorts,
    categories,
    venues,
    scoringProfiles,
    events,
    profiles,
    userRoles,
    teams,
    teamMembers,
    entries,
    sessions,
    scheduleChanges,
    stages,
    matches,
    matchEntries,
    scoreUpdates,
    criteria,
    judgeScores,
    judgeItems,
    results,
    leaderboardRules,
    leaderboardPoints,
    announcements,
    sponsors,
    mediaAssets,
    faqs,
    coreTeam,
    auditLogs,
  };
}
