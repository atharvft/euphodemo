import { create } from 'zustand';
import {
  advanceBracketWinner,
  generateKnockoutBracket,
  generateRoundRobinFixtures,
  unadvanceBracketWinner,
} from '../domain/bracket';
import { deriveLeaderboardPoints } from '../domain/leaderboard';
import { PermissionAction, ResourceScope, can, getPrimaryRole } from '../domain/permissions';
import { calculateScores } from '../domain/scoring';
import {
  Announcement,
  AuditLog,
  Cohort,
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
  Role,
  ScheduleChange,
  ScoreUpdate,
  ScoringProfile,
  SessionStatus,
  Sponsor,
  Team,
  TeamMember,
  UserRole,
  Venue,
} from '../domain/types';
import { detectVenueOverlap, validateRegistration } from '../domain/validation';
import { PersistedSession, localRepo } from '../data/repository/localStorageRepo';
import { SeedDataset } from '../data/seed';
import { offsetFromT0 } from '../data/seed/prng';

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  variant: 'info' | 'success' | 'warning' | 'danger' | 'inspector';
  createdAt: number;
}

export interface EuphoriaStoreState extends SeedDataset, PersistedSession {
  toasts: ToastMessage[];
  lastSyncedSource: 'LOCAL' | 'CROSS-TAB';

  // Toast & UI helpers
  pushToast: (msg: Omit<ToastMessage, 'id' | 'createdAt'>) => void;
  dismissToast: (id: string) => void;
  setReducedMotion: (enabled: boolean) => void;
  setDataFlowInspector: (enabled: boolean) => void;
  setLeaderboardGroupBy: (groupBy: 'class' | 'house') => void;
  rehydrateFromStorage: () => void;

  // Identity / Persona switcher
  switchPersona: (userId: string | null) => void;
  checkPermission: (action: PermissionAction, resource?: ResourceScope) => {
    allowed: boolean;
    reason?: string;
  };
  assignUserRole: (role: Omit<UserRole, 'id'>) => { ok: boolean; error?: string };
  removeUserRole: (roleId: string) => { ok: boolean; error?: string };

  // Events & Categories & Venues
  saveEvent: (event: FestEvent) => { ok: boolean; error?: string };
  saveCategory: (category: EventCategory) => { ok: boolean; error?: string };
  saveVenue: (venue: Venue) => { ok: boolean; error?: string };
  saveScoringProfile: (profile: ScoringProfile) => { ok: boolean; error?: string };

  // Schedule & Sessions (with overlap detection + override reason)
  saveSession: (
    session: EventSession,
    overrideReason?: string
  ) => { ok: boolean; overlaps?: EventSession[]; error?: string };

  // Registrations & Teams
  submitRegistration: (params: {
    eventId: string;
    entryType: 'individual' | 'team';
    participantId?: string;
    teamId?: string;
    newTeamName?: string;
    newTeamCohortId?: string;
    newTeamMemberIds?: string[];
    isAdminWalkIn?: boolean;
  }) => { ok: boolean; errors?: string[]; entryId?: string };
  reviewRegistration: (
    entryId: string,
    decision: 'approved' | 'rejected' | 'withdrawn',
    reason?: string
  ) => { ok: boolean; error?: string };
  updateParticipantVerification: (
    profileId: string,
    status: Profile['verificationStatus']
  ) => { ok: boolean; error?: string };
  manageTeamMember: (params: {
    teamId: string;
    participantId: string;
    op: 'add' | 'remove';
  }) => { ok: boolean; error?: string };

  // Fixtures & Brackets
  generateFixturesForEvent: (
    eventId: string,
    format: 'knockout' | 'round_robin'
  ) => { ok: boolean; error?: string };
  assignMatchScorekeeper: (matchId: string, scorekeeperId: string) => { ok: boolean; error?: string };
  setMatchStatus: (
    matchId: string,
    status: SessionStatus,
    currentPeriod?: string
  ) => { ok: boolean; error?: string };

  // Scorekeeper Console & Live Scoring
  enterScoreUpdate: (params: {
    eventId: string;
    eventEntryId: string;
    matchId?: string;
    periodLabel: string;
    numericValue: number;
    scorePayload?: Record<string, unknown>;
    isSimulator?: boolean;
  }) => { ok: boolean; error?: string };
  voidScoreUpdate: (scoreUpdateId: string, reason: string) => { ok: boolean; error?: string };
  submitMatchFinalScore: (matchId: string) => { ok: boolean; error?: string };

  // Judge Scoring
  saveJudgeSheet: (params: {
    eventId: string;
    eventEntryId: string;
    sessionId?: string;
    judgeId: string;
    items: { criterionId: string; score: number; comment?: string }[];
    lock: boolean;
  }) => { ok: boolean; error?: string };
  reopenJudgeSheet: (judgeScoreId: string, reason: string) => { ok: boolean; error?: string };
  generateEventDraftResults: (
    eventId: string,
    tieBreakOverrides?: Record<string, number>
  ) => { ok: boolean; warnings?: string[]; error?: string };

  // Results & Leaderboard Workflow
  approveResult: (resultId: string) => { ok: boolean; error?: string };
  publishResult: (resultId: string) => { ok: boolean; error?: string };
  approveAndPublishEventResults: (eventId: string) => { ok: boolean; error?: string };
  retractResult: (resultId: string, reason: string) => { ok: boolean; error?: string };
  saveLeaderboardRule: (rule: LeaderboardPointRule) => { ok: boolean; error?: string };

  // Announcements & CMS
  saveAnnouncement: (ann: Announcement) => { ok: boolean; error?: string };
  saveSponsor: (sp: Sponsor) => { ok: boolean; error?: string };
  saveMediaAsset: (asset: MediaAsset) => { ok: boolean; error?: string };
  saveFaqItem: (faq: FaqItem) => { ok: boolean; error?: string };
  saveCoreTeamMember: (member: CoreTeamMember) => { ok: boolean; error?: string };

  // Demo Controls (Clock, Simulator, Reset, Export/Import)
  jumpDemoClock: (dayNumber: number, hour: number, minute?: number) => void;
  setLiveSimulatorActive: (active: boolean) => void;
  runSimulatorTick: () => void;
  resetDemoData: (keepUsers?: boolean) => void;
  exportDemoJson: () => string;
  importDemoJson: (jsonStr: string) => { ok: boolean; error?: string };
}

const initial = localRepo.loadOrSeed();

export const useEuphoriaStore = create<EuphoriaStoreState>((set, get) => {
  const recordAudit = (params: {
    action: string;
    entityType: string;
    entityId?: string;
    beforeData?: unknown;
    afterData?: unknown;
    reason?: string;
    isSimulator?: boolean;
  }): AuditLog => {
    const state = get();
    const userRoles = state.userRoles.filter((r) => r.userId === state.currentUserId);
    const actorRole = params.isSimulator ? 'simulator' : getPrimaryRole(userRoles);
    const log: AuditLog = {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      actorUserId: params.isSimulator ? 'usr_simulator' : state.currentUserId || undefined,
      actorRole,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      beforeData: params.beforeData,
      afterData: params.afterData,
      reason: params.reason,
      createdAt: state.demoNowIso,
    };
    const nextLogs = [log, ...state.auditLogs];
    localRepo.saveEntity('auditLogs', nextLogs);
    return log;
  };

  const emitInspector = (flowMessage: string) => {
    const state = get();
    if (!state.dataFlowInspector) return;
    state.pushToast({
      title: 'DATA-FLOW INSPECTOR',
      detail: flowMessage,
      variant: 'inspector',
    });
  };

  return {
    ...initial.dataset,
    ...initial.session,
    toasts: [],
    lastSyncedSource: 'LOCAL',

    pushToast: (msg) => {
      const id = `tst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      set((s) => ({
        toasts: [...s.toasts.slice(-4), { ...msg, id, createdAt: Date.now() }],
      }));
      if (typeof window !== 'undefined') {
        window.setTimeout(() => {
          get().dismissToast(id);
        }, 4200);
      }
    },

    dismissToast: (id) => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    },

    setReducedMotion: (enabled) => {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-reduced-motion', String(enabled));
      }
      set({ reducedMotion: enabled });
      const s = get();
      localRepo.saveSession({
        currentUserId: s.currentUserId,
        demoNowIso: s.demoNowIso,
        festivalT0: s.festivalT0,
        leaderboardGroupBy: s.leaderboardGroupBy,
        reducedMotion: enabled,
        dataFlowInspector: s.dataFlowInspector,
        liveSimulatorActive: s.liveSimulatorActive,
      });
    },

    setDataFlowInspector: (enabled) => {
      set({ dataFlowInspector: enabled });
      const s = get();
      localRepo.saveSession({
        currentUserId: s.currentUserId,
        demoNowIso: s.demoNowIso,
        festivalT0: s.festivalT0,
        leaderboardGroupBy: s.leaderboardGroupBy,
        reducedMotion: s.reducedMotion,
        dataFlowInspector: enabled,
        liveSimulatorActive: s.liveSimulatorActive,
      });
    },

    setLeaderboardGroupBy: (groupBy) => {
      set({ leaderboardGroupBy: groupBy });
      const s = get();
      localRepo.saveSession({
        currentUserId: s.currentUserId,
        demoNowIso: s.demoNowIso,
        festivalT0: s.festivalT0,
        leaderboardGroupBy: groupBy,
        reducedMotion: s.reducedMotion,
        dataFlowInspector: s.dataFlowInspector,
        liveSimulatorActive: s.liveSimulatorActive,
      });
    },

    rehydrateFromStorage: () => {
      const loaded = localRepo.loadOrSeed();
      set({
        ...loaded.dataset,
        ...loaded.session,
        lastSyncedSource: 'CROSS-TAB',
      });
    },

    switchPersona: (userId) => {
      set({ currentUserId: userId });
      const s = get();
      localRepo.saveSession({
        currentUserId: userId,
        demoNowIso: s.demoNowIso,
        festivalT0: s.festivalT0,
        leaderboardGroupBy: s.leaderboardGroupBy,
        reducedMotion: s.reducedMotion,
        dataFlowInspector: s.dataFlowInspector,
        liveSimulatorActive: s.liveSimulatorActive,
      });
      const persona = s.profiles.find((p) => p.id === userId);
      s.pushToast({
        title: `VIEWING AS: ${persona ? persona.fullName.toUpperCase() : 'PUBLIC VISITOR'}`,
        detail: persona?.personaLabel || 'Unauthenticated public view',
        variant: 'info',
      });
    },

    checkPermission: (action, resource) => {
      const s = get();
      const roles = s.userRoles.filter((ur) => ur.userId === s.currentUserId);
      return can({ userId: s.currentUserId, roles }, action, resource);
    },

    assignUserRole: (newRole) => {
      const perm = get().checkPermission('user.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const roleRow: UserRole = {
        ...newRole,
        id: `role_${Date.now()}`,
      };
      const next = [...get().userRoles, roleRow];
      const log = recordAudit({
        action: 'role.assigned',
        entityType: 'userRole',
        entityId: roleRow.id,
        afterData: roleRow,
      });
      set((s) => ({ userRoles: next, auditLogs: [log, ...s.auditLogs] }));
      localRepo.saveEntity('userRoles', next);
      return { ok: true };
    },

    removeUserRole: (roleId) => {
      const perm = get().checkPermission('user.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const existing = get().userRoles.find((r) => r.id === roleId);
      const next = get().userRoles.filter((r) => r.id !== roleId);
      const log = recordAudit({
        action: 'role.removed',
        entityType: 'userRole',
        entityId: roleId,
        beforeData: existing,
      });
      set((s) => ({ userRoles: next, auditLogs: [log, ...s.auditLogs] }));
      localRepo.saveEntity('userRoles', next);
      return { ok: true };
    },

    saveEvent: (event) => {
      const perm = get().checkPermission('event.manage', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const s = get();
      const idx = s.events.findIndex((e) => e.id === event.id);
      const before = idx >= 0 ? s.events[idx] : undefined;
      const next =
        idx >= 0 ? s.events.map((e) => (e.id === event.id ? event : e)) : [...s.events, event];

      const log = recordAudit({
        action: idx >= 0 ? 'event.updated' : 'event.created',
        entityType: 'event',
        entityId: event.id,
        beforeData: before,
        afterData: event,
      });
      set({ events: next, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('events', next);
      emitInspector(`event.saved (${event.slug}) → Public Events directory & Poster Gallery updated`);
      return { ok: true };
    },

    saveCategory: (category) => {
      const perm = get().checkPermission('category.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.categories.findIndex((c) => c.id === category.id);
      const next =
        idx >= 0
          ? s.categories.map((c) => (c.id === category.id ? category : c))
          : [...s.categories, category];
      const log = recordAudit({
        action: idx >= 0 ? 'category.updated' : 'category.created',
        entityType: 'category',
        entityId: category.id,
        afterData: category,
      });
      set({ categories: next, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('categories', next);
      return { ok: true };
    },

    saveVenue: (venue) => {
      const perm = get().checkPermission('venue.manage', { venue });
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.venues.findIndex((v) => v.id === venue.id);
      const before = idx >= 0 ? s.venues[idx] : undefined;
      const next =
        idx >= 0 ? s.venues.map((v) => (v.id === venue.id ? venue : v)) : [...s.venues, venue];
      const log = recordAudit({
        action: idx >= 0 ? 'venue.updated' : 'venue.created',
        entityType: 'venue',
        entityId: venue.id,
        beforeData: before,
        afterData: venue,
      });
      set({ venues: next, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('venues', next);
      emitInspector(`venue.updated (${venue.name}) → Public Venues & Campus Map updated`);
      return { ok: true };
    },

    saveScoringProfile: (profile) => {
      const perm = get().checkPermission('event.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.scoringProfiles.findIndex((p) => p.id === profile.id);
      const next =
        idx >= 0
          ? s.scoringProfiles.map((p) => (p.id === profile.id ? profile : p))
          : [...s.scoringProfiles, profile];
      set({ scoringProfiles: next });
      localRepo.saveEntity('scoringProfiles', next);
      return { ok: true };
    },

    saveSession: (session, overrideReason) => {
      const s = get();
      const evt = s.events.find((e) => e.id === session.eventId);
      const perm = s.checkPermission('schedule.manage', {
        event: evt,
        venueId: session.venueId,
      });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const overlaps = detectVenueOverlap(session, s.sessions);
      if (overlaps.length > 0 && !overrideReason) {
        return {
          ok: false,
          overlaps,
          error: `Venue conflict detected with ${overlaps.map((o) => o.sessionTitle).join(', ')}. Provide an override reason to save.`,
        };
      }

      const existing = s.sessions.find((x) => x.id === session.id);
      const nextChanges = [...s.scheduleChanges];
      const updatedSession = { ...session };

      if (existing) {
        if (existing.venueId && session.venueId && existing.venueId !== session.venueId) {
          updatedSession.previousVenueId = existing.venueId;
          updatedSession.lastScheduleChangeAt = s.demoNowIso;
          const oldV = s.venues.find((v) => v.id === existing.venueId)?.name || existing.venueId;
          const newV = s.venues.find((v) => v.id === session.venueId)?.name || session.venueId;
          nextChanges.unshift({
            id: `sc_${Date.now()}`,
            sessionId: session.id,
            at: s.demoNowIso,
            field: 'venue',
            from: oldV,
            to: newV,
            reason: overrideReason || 'Admin venue reassignment',
          });
        }
        if (existing.startsAt !== session.startsAt) {
          updatedSession.previousStartsAt = existing.startsAt;
          updatedSession.lastScheduleChangeAt = s.demoNowIso;
          nextChanges.unshift({
            id: `sc_${Date.now()}_t`,
            sessionId: session.id,
            at: s.demoNowIso,
            field: 'time',
            from: existing.startsAt,
            to: session.startsAt,
            reason: overrideReason || 'Admin schedule update',
          });
        }
      }

      const nextSessions = existing
        ? s.sessions.map((x) => (x.id === session.id ? updatedSession : x))
        : [...s.sessions, updatedSession];

      const log = recordAudit({
        action: existing ? 'session.updated' : 'session.created',
        entityType: 'session',
        entityId: session.id,
        beforeData: existing,
        afterData: updatedSession,
        reason: overrideReason,
      });

      set({
        sessions: nextSessions,
        scheduleChanges: nextChanges,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('sessions', nextSessions);
      localRepo.saveEntity('scheduleChanges', nextChanges);
      emitInspector(`session.saved (${session.sessionTitle}) → Public Schedule & Venue timetable updated`);
      return { ok: true };
    },

    submitRegistration: (params) => {
      const s = get();
      const event = s.events.find((e) => e.id === params.eventId);
      if (!event) return { ok: false, errors: ['Event not found'] };

      let team = params.teamId ? s.teams.find((t) => t.id === params.teamId) : undefined;
      let nextTeams = s.teams;
      let nextTeamMembers = s.teamMembers;

      if (params.entryType === 'team' && !team && params.newTeamName) {
        const capId = params.participantId || s.currentUserId || 'usr_student_captain';
        const newTeamId = `team_new_${Date.now()}`;
        team = {
          id: newTeamId,
          name: params.newTeamName.trim(),
          cohortId: params.newTeamCohortId || 'cohort_comps',
          createdBy: capId,
          teamStatus: 'active',
        };
        nextTeams = [...s.teams, team];
        const memberIds = Array.from(new Set([capId, ...(params.newTeamMemberIds || [])]));
        const addedMembers: TeamMember[] = memberIds.map((pid, idx) => ({
          id: `tm_${newTeamId}_${idx}`,
          teamId: newTeamId,
          participantId: pid,
          teamRole: pid === capId ? 'captain' : 'member',
          membershipStatus: 'active',
          joinedAt: s.demoNowIso,
        }));
        nextTeamMembers = [...s.teamMembers, ...addedMembers];
      }

      const participant = params.participantId
        ? s.profiles.find((p) => p.id === params.participantId)
        : s.profiles.find((p) => p.id === s.currentUserId);

      const tMembers = team
        ? nextTeamMembers.filter((tm) => tm.teamId === team!.id && tm.membershipStatus === 'active')
        : [];
      const memberProfiles = tMembers
        .map((tm) => s.profiles.find((p) => p.id === tm.participantId))
        .filter(Boolean) as Profile[];

      const validation = validateRegistration({
        event,
        entryType: params.entryType,
        participant,
        team,
        teamMembers: nextTeamMembers,
        memberProfiles,
        existingEntries: s.entries,
        isAdminOverride: params.isAdminWalkIn,
      });

      if (!validation.valid) {
        return { ok: false, errors: validation.errors };
      }

      const newEntry: EventEntry = {
        id: `ent_${Date.now()}`,
        eventId: event.id,
        entryType: params.entryType,
        participantId: params.entryType === 'individual' ? participant?.id : undefined,
        teamId: params.entryType === 'team' ? team?.id : undefined,
        displayName:
          params.entryType === 'individual'
            ? participant?.displayName || participant?.fullName
            : team?.name,
        cohortId:
          params.entryType === 'individual' ? participant?.cohortId : team?.cohortId,
        registrationStatus: params.isAdminWalkIn ? 'approved' : 'pending',
        seedNumber: s.entries.filter((e) => e.eventId === event.id).length + 1,
        registeredBy: s.currentUserId || participant?.id,
        approvedBy: params.isAdminWalkIn ? s.currentUserId || 'usr_super_admin' : undefined,
        approvedAt: params.isAdminWalkIn ? s.demoNowIso : undefined,
      };

      const nextEntries = [...s.entries, newEntry];
      const log = recordAudit({
        action: 'registration.submitted',
        entityType: 'eventEntry',
        entityId: newEntry.id,
        afterData: newEntry,
      });

      set({
        teams: nextTeams,
        teamMembers: nextTeamMembers,
        entries: nextEntries,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('teams', nextTeams);
      localRepo.saveEntity('teamMembers', nextTeamMembers);
      localRepo.saveEntity('entries', nextEntries);
      emitInspector(`registration.submitted (${newEntry.displayName}) → Admin Review Queue updated`);
      return { ok: true, entryId: newEntry.id };
    },

    reviewRegistration: (entryId, decision, reason) => {
      const s = get();
      const entry = s.entries.find((e) => e.id === entryId);
      if (!entry) return { ok: false, error: 'Entry not found' };
      const event = s.events.find((e) => e.id === entry.eventId);

      const perm = s.checkPermission('registration.review', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      // Check verification before approving!
      if (decision === 'approved' && event) {
        const participant = entry.participantId
          ? s.profiles.find((p) => p.id === entry.participantId)
          : undefined;
        const team = entry.teamId ? s.teams.find((t) => t.id === entry.teamId) : undefined;
        const tMembers = team
          ? s.teamMembers.filter((tm) => tm.teamId === team.id && tm.membershipStatus === 'active')
          : [];
        const memberProfiles = tMembers
          .map((tm) => s.profiles.find((p) => p.id === tm.participantId))
          .filter(Boolean) as Profile[];

        const v = validateRegistration({
          event,
          entryType: entry.entryType,
          participant,
          team,
          teamMembers: s.teamMembers,
          memberProfiles,
          existingEntries: s.entries.filter((x) => x.id !== entry.id),
          isAdminOverride: true,
        });
        if (!v.valid) {
          return { ok: false, error: v.errors.join(' ') };
        }
      }

      const updated: EventEntry = {
        ...entry,
        registrationStatus: decision,
        rejectionReason: decision === 'rejected' ? reason || 'Rejected by coordinator' : undefined,
        approvedBy: decision === 'approved' ? s.currentUserId || 'usr_super_admin' : entry.approvedBy,
        approvedAt: decision === 'approved' ? s.demoNowIso : entry.approvedAt,
      };

      const nextEntries = s.entries.map((e) => (e.id === entryId ? updated : e));
      const log = recordAudit({
        action: `registration.${decision}`,
        entityType: 'eventEntry',
        entityId: entryId,
        beforeData: entry,
        afterData: updated,
        reason,
      });

      set({ entries: nextEntries, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('entries', nextEntries);
      emitInspector(`registration.${decision} (${entry.displayName}) → Event Entries updated`);
      return { ok: true };
    },

    updateParticipantVerification: (profileId, status) => {
      const perm = get().checkPermission('registration.review');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const existing = s.profiles.find((p) => p.id === profileId);
      if (!existing) return { ok: false, error: 'Profile not found' };
      const updated = { ...existing, verificationStatus: status };
      const next = s.profiles.map((p) => (p.id === profileId ? updated : p));
      const log = recordAudit({
        action: 'participant.verification_changed',
        entityType: 'profile',
        entityId: profileId,
        beforeData: { verificationStatus: existing.verificationStatus },
        afterData: { verificationStatus: status },
      });
      set({ profiles: next, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('profiles', next);
      return { ok: true };
    },

    manageTeamMember: ({ teamId, participantId, op }) => {
      const s = get();
      const team = s.teams.find((t) => t.id === teamId);
      if (!team) return { ok: false, error: 'Team not found' };

      // Check if any event this team is registered in has passed rosterLockAt
      const teamEntries = s.entries.filter(
        (e) => e.teamId === teamId && e.registrationStatus === 'approved'
      );
      for (const te of teamEntries) {
        const evt = s.events.find((ev) => ev.id === te.eventId);
        if (evt && evt.rosterLockAt && new Date(s.demoNowIso) >= new Date(evt.rosterLockAt)) {
          return {
            ok: false,
            error: `Roster is locked for "${evt.title}" (lock passed at ${new Date(evt.rosterLockAt).toLocaleTimeString()}).`,
          };
        }
      }

      let nextMembers = [...s.teamMembers];
      if (op === 'add') {
        const exists = nextMembers.find(
          (tm) => tm.teamId === teamId && tm.participantId === participantId && tm.membershipStatus === 'active'
        );
        if (exists) return { ok: false, error: 'Participant is already an active member of this team.' };
        nextMembers.push({
          id: `tm_${teamId}_${Date.now()}`,
          teamId,
          participantId,
          teamRole: 'member',
          membershipStatus: 'active',
          joinedAt: s.demoNowIso,
        });
      } else {
        nextMembers = nextMembers.map((tm) =>
          tm.teamId === teamId && tm.participantId === participantId
            ? { ...tm, membershipStatus: 'removed' }
            : tm
        );
      }

      set({ teamMembers: nextMembers });
      localRepo.saveEntity('teamMembers', nextMembers);
      return { ok: true };
    },

    generateFixturesForEvent: (eventId, format) => {
      const s = get();
      const event = s.events.find((e) => e.id === eventId);
      if (!event) return { ok: false, error: 'Event not found' };
      const perm = s.checkPermission('fixture.manage', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const eventEntries = s.entries.filter(
        (e) => e.eventId === eventId && e.registrationStatus === 'approved'
      );
      if (eventEntries.length < 2) {
        return { ok: false, error: 'At least 2 approved entries are required to generate fixtures.' };
      }

      const generated =
        format === 'knockout'
          ? generateKnockoutBracket(eventId, eventEntries, `m_${eventId}_gen`)
          : generateRoundRobinFixtures(eventId, eventEntries, `m_${eventId}_rr`);

      const otherMatches = s.matches.filter((m) => m.eventId !== eventId);
      const removedMatchIds = new Set(s.matches.filter((m) => m.eventId === eventId).map((m) => m.id));
      const otherMatchEntries = s.matchEntries.filter((me) => !removedMatchIds.has(me.matchId));

      const nextMatches = [...otherMatches, ...generated.matches];
      const nextMatchEntries = [...otherMatchEntries, ...generated.matchEntries];

      const log = recordAudit({
        action: `fixtures.generated_${format}`,
        entityType: 'event',
        entityId: eventId,
        afterData: { matchesCreated: generated.matches.length },
      });

      set({
        matches: nextMatches,
        matchEntries: nextMatchEntries,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('matches', nextMatches);
      localRepo.saveEntity('matchEntries', nextMatchEntries);
      emitInspector(`fixtures.generated (${event.title}) → Bracket & Match Centre updated`);
      return { ok: true };
    },

    assignMatchScorekeeper: (matchId, scorekeeperId) => {
      const s = get();
      const match = s.matches.find((m) => m.id === matchId);
      if (!match) return { ok: false, error: 'Match not found' };
      const event = s.events.find((e) => e.id === match.eventId);
      const perm = s.checkPermission('fixture.manage', { event, match });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const nextMatches = s.matches.map((m) =>
        m.id === matchId ? { ...m, assignedScorekeeperId: scorekeeperId } : m
      );
      const log = recordAudit({
        action: 'match.scorekeeper_assigned',
        entityType: 'match',
        entityId: matchId,
        beforeData: { assignedScorekeeperId: match.assignedScorekeeperId },
        afterData: { assignedScorekeeperId: scorekeeperId },
      });
      set({ matches: nextMatches, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('matches', nextMatches);
      return { ok: true };
    },

    setMatchStatus: (matchId, status, currentPeriod) => {
      const s = get();
      const match = s.matches.find((m) => m.id === matchId);
      if (!match) return { ok: false, error: 'Match not found' };
      const event = s.events.find((e) => e.id === match.eventId);
      const perm = s.checkPermission('score.enter', { event, match });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const updated: Match = {
        ...match,
        matchStatus: status,
        currentPeriod: currentPeriod ?? match.currentPeriod,
        startedAt: status === 'live' && !match.startedAt ? s.demoNowIso : match.startedAt,
        endedAt: status === 'completed' ? s.demoNowIso : match.endedAt,
      };
      const nextMatches = s.matches.map((m) => (m.id === matchId ? updated : m));
      const log = recordAudit({
        action: `match.status_${status}`,
        entityType: 'match',
        entityId: matchId,
        beforeData: { matchStatus: match.matchStatus },
        afterData: { matchStatus: status, currentPeriod: updated.currentPeriod },
      });
      set({ matches: nextMatches, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('matches', nextMatches);
      emitInspector(`match.status → ${status.toUpperCase()} (${match.roundLabel}) → Live Arena updated`);
      return { ok: true };
    },

    enterScoreUpdate: (params) => {
      const s = get();
      const match = params.matchId ? s.matches.find((m) => m.id === params.matchId) : undefined;
      const event = s.events.find((e) => e.id === params.eventId);
      if (!event) return { ok: false, error: 'Event not found' };

      if (!params.isSimulator) {
        const perm = s.checkPermission('score.enter', { event, match });
        if (!perm.allowed) return { ok: false, error: perm.reason };
      }

      const nextSeq =
        s.scoreUpdates.reduce((max, u) => Math.max(max, u.sequenceNumber), 0) + 1;

      const update: ScoreUpdate = {
        id: `su_${Date.now()}_${nextSeq}`,
        eventId: params.eventId,
        eventEntryId: params.eventEntryId,
        matchId: params.matchId,
        periodLabel: params.periodLabel,
        numericValue: params.numericValue,
        scorePayload: params.scorePayload || {},
        source: params.isSimulator ? 'integration' : 'manual',
        updateStatus: 'provisional',
        sequenceNumber: nextSeq,
        enteredBy: params.isSimulator ? 'usr_simulator' : s.currentUserId || 'usr_scorekeeper_a',
        createdAt: s.demoNowIso,
      };

      const nextUpdates = [...s.scoreUpdates, update];
      const log = recordAudit({
        action: 'score.created',
        entityType: 'scoreUpdate',
        entityId: update.id,
        afterData: update,
        isSimulator: params.isSimulator,
      });

      set({ scoreUpdates: nextUpdates, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('scoreUpdates', nextUpdates);
      const entryName =
        s.entries.find((e) => e.id === params.eventEntryId)?.displayName || params.eventEntryId;
      emitInspector(
        `score.created (${entryName} +${params.numericValue} in ${params.periodLabel}) → selector recomputed → LiveArena & MatchCentre updated`
      );
      return { ok: true };
    },

    voidScoreUpdate: (scoreUpdateId, reason) => {
      const s = get();
      const target = s.scoreUpdates.find((u) => u.id === scoreUpdateId);
      if (!target) return { ok: false, error: 'Score update not found' };
      const match = target.matchId ? s.matches.find((m) => m.id === target.matchId) : undefined;
      const event = s.events.find((e) => e.id === target.eventId);

      const perm = s.checkPermission('score.enter', { event, match });
      if (!perm.allowed) return { ok: false, error: perm.reason };
      if (!reason.trim()) return { ok: false, error: 'A correction reason is required to void a score.' };

      const updated: ScoreUpdate = {
        ...target,
        updateStatus: 'voided',
        voidReason: reason.trim(),
      };
      const nextUpdates = s.scoreUpdates.map((u) => (u.id === scoreUpdateId ? updated : u));
      const log = recordAudit({
        action: 'score.voided',
        entityType: 'scoreUpdate',
        entityId: scoreUpdateId,
        beforeData: target,
        afterData: updated,
        reason,
      });
      set({ scoreUpdates: nextUpdates, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('scoreUpdates', nextUpdates);
      emitInspector(`score.voided (#${target.sequenceNumber}) → Match timeline marked CORRECTED`);
      return { ok: true };
    },

    submitMatchFinalScore: (matchId) => {
      const s = get();
      const match = s.matches.find((m) => m.id === matchId);
      if (!match) return { ok: false, error: 'Match not found' };
      const event = s.events.find((e) => e.id === match.eventId);
      if (!event) return { ok: false, error: 'Event not found' };

      const perm = s.checkPermission('score.enter', { event, match });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const profile = s.scoringProfiles.find((p) => p.id === event.scoringProfileId);
      if (!profile) return { ok: false, error: 'Scoring profile not found' };

      const mEntries = s.matchEntries.filter((me) => me.matchId === matchId);
      const mUpdates = s.scoreUpdates.filter((u) => u.matchId === matchId);

      const calc = calculateScores(profile, {
        entryIds: mEntries.map((me) => me.eventEntryId),
        scoreUpdates: mUpdates,
      });

      if (!calc.winnerEntryId && profile.calculationConfig.allowDraw === false) {
        return {
          ok: false,
          error: 'Cannot submit final score while match is tied (allowDraw is false). Enter tie-breaker/overtime points first.',
        };
      }

      // Confirm all provisional updates for this match
      const nextUpdates = s.scoreUpdates.map((u) =>
        u.matchId === matchId && u.updateStatus === 'provisional'
          ? { ...u, updateStatus: 'confirmed' as const }
          : u
      );

      const updatedMatch: Match = {
        ...match,
        matchStatus: 'completed',
        endedAt: s.demoNowIso,
        winnerEventEntryId: calc.winnerEntryId,
        currentPeriod: 'FT',
        publicNotes: 'Final score submitted — awaiting Coordinator approval',
      };
      const nextMatches = s.matches.map((m) => (m.id === matchId ? updatedMatch : m));

      // Create or update a draft Result for coordinator approval queue
      const winnerEntryId = calc.winnerEntryId || mEntries[0]?.eventEntryId;
      const existingDraft = s.results.find((r) => r.matchId === matchId);
      const scoreSummary = calc.perEntry
        .map((pe) => {
          const name = s.entries.find((e) => e.id === pe.entryId)?.displayName || pe.entryId;
          return `${name}: ${pe.formattedScore}`;
        })
        .join(' vs ');

      const draftResult: Result = {
        id: existingDraft?.id || `res_${matchId}`,
        eventId: event.id,
        matchId,
        eventEntryId: winnerEntryId,
        placement: 1,
        finalScore: calc.ranking[0]?.score ?? 0,
        resultLabel: `${scoreSummary} (${match.roundLabel})`,
        resultStatus: 'draft',
        calculationSnapshot: {
          profileVersion: profile.version,
          inputs: calc.perEntry,
          computedAt: s.demoNowIso,
        },
        revision: (existingDraft?.revision || 0) + 1,
      };

      const nextResults = existingDraft
        ? s.results.map((r) => (r.id === draftResult.id ? draftResult : r))
        : [...s.results, draftResult];

      const log = recordAudit({
        action: 'match.final_submitted',
        entityType: 'match',
        entityId: matchId,
        afterData: { winnerEntryId, resultId: draftResult.id, summary: scoreSummary },
      });

      set({
        scoreUpdates: nextUpdates,
        matches: nextMatches,
        results: nextResults,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('scoreUpdates', nextUpdates);
      localRepo.saveEntity('matches', nextMatches);
      localRepo.saveEntity('results', nextResults);
      emitInspector(
        `match.final_submitted (${match.roundLabel}) → Result{draft} queued in Coordinator Results Approval Queue`
      );
      return { ok: true };
    },

    saveJudgeSheet: (params) => {
      const s = get();
      const event = s.events.find((e) => e.id === params.eventId);
      if (!event) return { ok: false, error: 'Event not found' };
      const perm = s.checkPermission('judge.score', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const eventCriteria = s.criteria.filter((c) => c.eventId === params.eventId && c.isActive);
      for (const item of params.items) {
        const crit = eventCriteria.find((c) => c.id === item.criterionId);
        if (!crit) continue;
        if (item.score < 0 || item.score > crit.maxScore) {
          return {
            ok: false,
            error: `Score for "${crit.name}" must be between 0 and ${crit.maxScore}.`,
          };
        }
      }

      const existing = s.judgeScores.find(
        (js) => js.eventId === params.eventId && js.eventEntryId === params.eventEntryId && js.judgeId === params.judgeId
      );
      if (existing && existing.submissionStatus === 'locked') {
        return { ok: false, error: 'This judge sheet is already locked. Ask the Event Coordinator to reopen it.' };
      }

      const sheetId = existing?.id || `js_${params.eventId}_${params.eventEntryId}_${params.judgeId}`;
      const newSheet: JudgeScore = {
        id: sheetId,
        eventId: params.eventId,
        eventEntryId: params.eventEntryId,
        sessionId: params.sessionId,
        judgeId: params.judgeId,
        submissionStatus: params.lock ? 'locked' : 'draft',
        submittedAt: params.lock ? s.demoNowIso : existing?.submittedAt,
      };

      const nextSheets = existing
        ? s.judgeScores.map((js) => (js.id === sheetId ? newSheet : js))
        : [...s.judgeScores, newSheet];

      const otherItems = s.judgeItems.filter((ji) => ji.judgeScoreId !== sheetId);
      const newItems: JudgeScoreItem[] = params.items.map((it, idx) => ({
        id: `${sheetId}_item_${idx + 1}`,
        judgeScoreId: sheetId,
        criterionId: it.criterionId,
        score: it.score,
        comment: it.comment,
      }));
      const nextItems = [...otherItems, ...newItems];

      const log = recordAudit({
        action: params.lock ? 'judge.sheet_locked' : 'judge.sheet_saved',
        entityType: 'judgeScore',
        entityId: sheetId,
        afterData: { status: newSheet.submissionStatus, itemsCount: newItems.length },
      });

      set({
        judgeScores: nextSheets,
        judgeItems: nextItems,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('judgeScores', nextSheets);
      localRepo.saveEntity('judgeItems', nextItems);
      emitInspector(
        `judge.${params.lock ? 'sheet_locked' : 'sheet_saved'} → Rubric weighted average recomputed`
      );
      return { ok: true };
    },

    reopenJudgeSheet: (judgeScoreId, reason) => {
      const s = get();
      const sheet = s.judgeScores.find((js) => js.id === judgeScoreId);
      if (!sheet) return { ok: false, error: 'Judge sheet not found' };
      const event = s.events.find((e) => e.id === sheet.eventId);
      const perm = s.checkPermission('result.approve', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const updated: JudgeScore = { ...sheet, submissionStatus: 'draft' };
      const nextSheets = s.judgeScores.map((js) => (js.id === judgeScoreId ? updated : js));
      const log = recordAudit({
        action: 'judge.sheet_reopened',
        entityType: 'judgeScore',
        entityId: judgeScoreId,
        beforeData: { submissionStatus: sheet.submissionStatus },
        afterData: { submissionStatus: 'draft' },
        reason,
      });
      set({ judgeScores: nextSheets, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('judgeScores', nextSheets);
      return { ok: true };
    },

    generateEventDraftResults: (eventId, tieBreakOverrides) => {
      const s = get();
      const event = s.events.find((e) => e.id === eventId);
      if (!event) return { ok: false, error: 'Event not found' };
      const perm = s.checkPermission('result.approve', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const profile = s.scoringProfiles.find((p) => p.id === event.scoringProfileId);
      if (!profile) return { ok: false, error: 'Scoring profile not found' };

      const approvedEntries = s.entries.filter(
        (e) => e.eventId === eventId && e.registrationStatus === 'approved'
      );
      const calc = calculateScores(profile, {
        entryIds: approvedEntries.map((e) => e.id),
        scoreUpdates: s.scoreUpdates.filter((u) => u.eventId === eventId && !u.matchId),
        criteria: s.criteria.filter((c) => c.eventId === eventId),
        judgeScores: s.judgeScores.filter((js) => js.eventId === eventId),
        judgeItems: s.judgeItems,
        tieBreakOverrides,
      });

      if (calc.warnings.length > 0) {
        return {
          ok: false,
          warnings: calc.warnings,
          error: calc.warnings[0],
        };
      }

      const topRanked = calc.ranking.slice(0, 4);
      const otherResults = s.results.filter((r) => !(r.eventId === eventId && !r.matchId));
      const generatedDrafts: Result[] = topRanked.map((rk) => ({
        id: `res_${eventId}_${rk.placement}`,
        eventId,
        eventEntryId: rk.entryId,
        placement: rk.placement,
        finalScore: rk.score,
        resultLabel: rk.formattedScore,
        resultStatus: 'draft',
        calculationSnapshot: {
          profileVersion: profile.version,
          inputs: calc.perEntry.find((pe) => pe.entryId === rk.entryId),
          computedAt: s.demoNowIso,
        },
        revision: 1,
      }));

      const nextResults = [...otherResults, ...generatedDrafts];
      const log = recordAudit({
        action: 'results.draft_computed',
        entityType: 'event',
        entityId: eventId,
        afterData: { count: generatedDrafts.length, topWinner: topRanked[0]?.entryId },
      });

      set({ results: nextResults, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('results', nextResults);
      emitInspector(`results.draft_computed (${event.title}) → Ready for approval`);
      return { ok: true };
    },

    approveResult: (resultId) => {
      const s = get();
      const res = s.results.find((r) => r.id === resultId);
      if (!res) return { ok: false, error: 'Result not found' };
      const event = s.events.find((e) => e.id === res.eventId);
      if (!event) return { ok: false, error: 'Event not found' };

      const perm = s.checkPermission('result.approve', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const autoPublish = event.resultPolicy === 'auto_publish_after_approval';
      const nextStatus: Result['resultStatus'] = autoPublish ? 'published' : 'approved';

      const updatedRes: Result = {
        ...res,
        resultStatus: nextStatus,
        approvedBy: s.currentUserId || 'usr_super_admin',
        approvedAt: s.demoNowIso,
        publishedAt: autoPublish ? s.demoNowIso : res.publishedAt,
      };

      const nextResults = s.results.map((r) => (r.id === resultId ? updatedRes : r));

      // If match result, advance winner in bracket!
      let nextMatches = s.matches;
      let nextMatchEntries = s.matchEntries;
      if (res.matchId && res.eventEntryId) {
        const adv = advanceBracketWinner(res.matchId, res.eventEntryId, s.matches, s.matchEntries);
        nextMatches = adv.updatedMatches;
        nextMatchEntries = adv.updatedMatchEntries;
      }

      // Recompute derived leaderboard points atomically
      const entriesById = Object.fromEntries(s.entries.map((e) => [e.id, e]));
      const profilesById = Object.fromEntries(s.profiles.map((p) => [p.id, p]));
      const teamsById = Object.fromEntries(s.teams.map((t) => [t.id, t]));
      const nextLbPoints = deriveLeaderboardPoints(
        nextResults,
        s.leaderboardRules,
        entriesById,
        profilesById,
        teamsById
      );

      const log = recordAudit({
        action: autoPublish ? 'result.approved_and_published' : 'result.approved',
        entityType: 'result',
        entityId: resultId,
        beforeData: { resultStatus: res.resultStatus },
        afterData: { resultStatus: nextStatus, matchAdvanced: Boolean(res.matchId) },
      });

      set({
        results: nextResults,
        matches: nextMatches,
        matchEntries: nextMatchEntries,
        leaderboardPoints: nextLbPoints,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('results', nextResults);
      localRepo.saveEntity('matches', nextMatches);
      localRepo.saveEntity('matchEntries', nextMatchEntries);
      localRepo.saveEntity('leaderboardPoints', nextLbPoints);
      emitInspector(
        `result.approved (${event.title}) → ${res.matchId ? 'Bracket Winner Advanced to Next Round' : 'Ready for Publish'}`
      );
      return { ok: true };
    },

    publishResult: (resultId) => {
      const s = get();
      const res = s.results.find((r) => r.id === resultId);
      if (!res) return { ok: false, error: 'Result not found' };
      const event = s.events.find((e) => e.id === res.eventId);
      if (!event) return { ok: false, error: 'Event not found' };

      const perm = s.checkPermission('result.publish', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      if (res.resultStatus === 'draft') {
        return { ok: false, error: 'Result must be approved before publishing.' };
      }

      const updatedRes: Result = {
        ...res,
        resultStatus: 'published',
        publishedAt: s.demoNowIso,
      };
      const nextResults = s.results.map((r) => (r.id === resultId ? updatedRes : r));

      const entriesById = Object.fromEntries(s.entries.map((e) => [e.id, e]));
      const profilesById = Object.fromEntries(s.profiles.map((p) => [p.id, p]));
      const teamsById = Object.fromEntries(s.teams.map((t) => [t.id, t]));
      const nextLbPoints = deriveLeaderboardPoints(
        nextResults,
        s.leaderboardRules,
        entriesById,
        profilesById,
        teamsById
      );

      const log = recordAudit({
        action: 'result.published',
        entityType: 'result',
        entityId: resultId,
        beforeData: { resultStatus: res.resultStatus },
        afterData: { resultStatus: 'published' },
      });

      set({
        results: nextResults,
        leaderboardPoints: nextLbPoints,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('results', nextResults);
      localRepo.saveEntity('leaderboardPoints', nextLbPoints);
      emitInspector(
        `result.published (${event.title}) → Public Results Page & Cohort Leaderboard recomputed`
      );
      return { ok: true };
    },

    approveAndPublishEventResults: (eventId) => {
      const s = get();
      const event = s.events.find((e) => e.id === eventId);
      if (!event) return { ok: false, error: 'Event not found' };
      const perm = s.checkPermission('result.publish', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const targetResults = s.results.filter(
        (r) => r.eventId === eventId && (r.resultStatus === 'draft' || r.resultStatus === 'approved')
      );
      if (targetResults.length === 0) {
        return { ok: false, error: 'No draft or approved results found for this event.' };
      }

      const nextResults = s.results.map((r) =>
        r.eventId === eventId && (r.resultStatus === 'draft' || r.resultStatus === 'approved')
          ? {
              ...r,
              resultStatus: 'published' as const,
              approvedBy: r.approvedBy || s.currentUserId || 'usr_super_admin',
              approvedAt: r.approvedAt || s.demoNowIso,
              publishedAt: s.demoNowIso,
            }
          : r
      );

      const entriesById = Object.fromEntries(s.entries.map((e) => [e.id, e]));
      const profilesById = Object.fromEntries(s.profiles.map((p) => [p.id, p]));
      const teamsById = Object.fromEntries(s.teams.map((t) => [t.id, t]));
      const nextLbPoints = deriveLeaderboardPoints(
        nextResults,
        s.leaderboardRules,
        entriesById,
        profilesById,
        teamsById
      );

      const log = recordAudit({
        action: 'event.results_published',
        entityType: 'event',
        entityId: eventId,
        afterData: { count: targetResults.length },
      });

      set({
        results: nextResults,
        leaderboardPoints: nextLbPoints,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('results', nextResults);
      localRepo.saveEntity('leaderboardPoints', nextLbPoints);
      emitInspector(
        `event.results_published (${event.title}) → Public Results Podium & Overall Leaderboard FLIP re-sorted`
      );
      return { ok: true };
    },

    retractResult: (resultId, reason) => {
      const s = get();
      const res = s.results.find((r) => r.id === resultId);
      if (!res) return { ok: false, error: 'Result not found' };
      const event = s.events.find((e) => e.id === res.eventId);
      const perm = s.checkPermission('result.retract', { event });
      if (!perm.allowed) return { ok: false, error: perm.reason };
      if (!reason.trim()) return { ok: false, error: 'Retraction reason is mandatory.' };

      let nextMatches = s.matches;
      let nextMatchEntries = s.matchEntries;
      if (res.matchId) {
        const unadv = unadvanceBracketWinner(res.matchId, s.matches, s.matchEntries);
        if (!unadv.allowed) {
          return { ok: false, error: unadv.reason };
        }
        nextMatches = unadv.updatedMatches;
        nextMatchEntries = unadv.updatedMatchEntries;
      }

      const updated: Result = {
        ...res,
        resultStatus: 'retracted',
        retractReason: reason.trim(),
        revision: res.revision + 1,
      };
      const nextResults = s.results.map((r) => (r.id === resultId ? updated : r));

      const entriesById = Object.fromEntries(s.entries.map((e) => [e.id, e]));
      const profilesById = Object.fromEntries(s.profiles.map((p) => [p.id, p]));
      const teamsById = Object.fromEntries(s.teams.map((t) => [t.id, t]));
      const nextLbPoints = deriveLeaderboardPoints(
        nextResults,
        s.leaderboardRules,
        entriesById,
        profilesById,
        teamsById
      );

      const log = recordAudit({
        action: 'result.retracted',
        entityType: 'result',
        entityId: resultId,
        beforeData: { resultStatus: res.resultStatus },
        afterData: { resultStatus: 'retracted' },
        reason,
      });

      set({
        results: nextResults,
        matches: nextMatches,
        matchEntries: nextMatchEntries,
        leaderboardPoints: nextLbPoints,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('results', nextResults);
      localRepo.saveEntity('matches', nextMatches);
      localRepo.saveEntity('matchEntries', nextMatchEntries);
      localRepo.saveEntity('leaderboardPoints', nextLbPoints);
      emitInspector(`result.retracted → Derived LeaderboardPoints removed & Public status set to UNDER REVIEW`);
      return { ok: true };
    },

    saveLeaderboardRule: (rule) => {
      const perm = get().checkPermission('leaderboard.rules');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.leaderboardRules.findIndex((r) => r.id === rule.id);
      const nextRules =
        idx >= 0
          ? s.leaderboardRules.map((r) => (r.id === rule.id ? rule : r))
          : [...s.leaderboardRules, rule];

      const entriesById = Object.fromEntries(s.entries.map((e) => [e.id, e]));
      const profilesById = Object.fromEntries(s.profiles.map((p) => [p.id, p]));
      const teamsById = Object.fromEntries(s.teams.map((t) => [t.id, t]));
      const nextLbPoints = deriveLeaderboardPoints(
        s.results,
        nextRules,
        entriesById,
        profilesById,
        teamsById
      );

      const log = recordAudit({
        action: 'leaderboard.rule_saved',
        entityType: 'leaderboardPointRule',
        entityId: rule.id,
        afterData: rule,
      });

      set({
        leaderboardRules: nextRules,
        leaderboardPoints: nextLbPoints,
        auditLogs: [log, ...s.auditLogs],
      });
      localRepo.saveEntity('leaderboardRules', nextRules);
      localRepo.saveEntity('leaderboardPoints', nextLbPoints);
      emitInspector(`leaderboard.rule_saved → Overall Cohort Standings recalculated`);
      return { ok: true };
    },

    saveAnnouncement: (ann) => {
      const s = get();
      const perm = s.checkPermission('announcement.manage', {
        eventId: ann.eventId,
        venueId: ann.venueId,
      });
      if (!perm.allowed) return { ok: false, error: perm.reason };

      const idx = s.announcements.findIndex((a) => a.id === ann.id);
      const next =
        idx >= 0
          ? s.announcements.map((a) => (a.id === ann.id ? ann : a))
          : [ann, ...s.announcements];
      const log = recordAudit({
        action: idx >= 0 ? 'announcement.updated' : 'announcement.created',
        entityType: 'announcement',
        entityId: ann.id,
        afterData: ann,
      });
      set({ announcements: next, auditLogs: [log, ...s.auditLogs] });
      localRepo.saveEntity('announcements', next);
      emitInspector(`announcement.saved (${ann.priority.toUpperCase()}) → Urgent Banner & Feed updated`);
      return { ok: true };
    },

    saveSponsor: (sp) => {
      const perm = get().checkPermission('cms.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.sponsors.findIndex((x) => x.id === sp.id);
      const next =
        idx >= 0 ? s.sponsors.map((x) => (x.id === sp.id ? sp : x)) : [...s.sponsors, sp];
      set({ sponsors: next });
      localRepo.saveEntity('sponsors', next);
      return { ok: true };
    },

    saveMediaAsset: (asset) => {
      const perm = get().checkPermission('cms.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.mediaAssets.findIndex((x) => x.id === asset.id);
      const next =
        idx >= 0
          ? s.mediaAssets.map((x) => (x.id === asset.id ? asset : x))
          : [asset, ...s.mediaAssets];
      set({ mediaAssets: next });
      localRepo.saveEntity('mediaAssets', next);
      return { ok: true };
    },

    saveFaqItem: (faq) => {
      const perm = get().checkPermission('cms.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.faqs.findIndex((x) => x.id === faq.id);
      const next = idx >= 0 ? s.faqs.map((x) => (x.id === faq.id ? faq : x)) : [...s.faqs, faq];
      set({ faqs: next });
      localRepo.saveEntity('faqs', next);
      return { ok: true };
    },

    saveCoreTeamMember: (member) => {
      const perm = get().checkPermission('cms.manage');
      if (!perm.allowed) return { ok: false, error: perm.reason };
      const s = get();
      const idx = s.coreTeam.findIndex((x) => x.id === member.id);
      const next =
        idx >= 0 ? s.coreTeam.map((x) => (x.id === member.id ? member : x)) : [...s.coreTeam, member];
      set({ coreTeam: next });
      localRepo.saveEntity('coreTeam', next);
      return { ok: true };
    },

    jumpDemoClock: (dayNumber, hour, minute = 0) => {
      const s = get();
      const nextIso = offsetFromT0(s.festivalT0, dayNumber, hour, minute);
      set({ demoNowIso: nextIso });
      localRepo.saveSession({
        currentUserId: s.currentUserId,
        demoNowIso: nextIso,
        festivalT0: s.festivalT0,
        leaderboardGroupBy: s.leaderboardGroupBy,
        reducedMotion: s.reducedMotion,
        dataFlowInspector: s.dataFlowInspector,
        liveSimulatorActive: s.liveSimulatorActive,
      });
      s.pushToast({
        title: `FESTIVAL CLOCK JUMPED TO DAY 0${dayNumber} · ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
        detail: 'All relative timestamps & roster-lock checks updated',
        variant: 'info',
      });
    },

    setLiveSimulatorActive: (active) => {
      set({ liveSimulatorActive: active });
      const s = get();
      localRepo.saveSession({
        currentUserId: s.currentUserId,
        demoNowIso: s.demoNowIso,
        festivalT0: s.festivalT0,
        leaderboardGroupBy: s.leaderboardGroupBy,
        reducedMotion: s.reducedMotion,
        dataFlowInspector: s.dataFlowInspector,
        liveSimulatorActive: active,
      });
      s.pushToast({
        title: active ? 'LIVE SIMULATOR STARTED' : 'LIVE SIMULATOR PAUSED',
        detail: active
          ? 'Posting provisional score increments to live matches every 4s'
          : 'Automatic live score ticks stopped',
        variant: active ? 'success' : 'info',
      });
    },

    runSimulatorTick: () => {
      const s = get();
      if (!s.liveSimulatorActive) return;
      const liveMatches = s.matches.filter((m) => m.matchStatus === 'live');
      if (liveMatches.length === 0) return;

      const pickMatch = liveMatches[Math.floor(Math.random() * liveMatches.length)];
      const mEntries = s.matchEntries.filter((me) => me.matchId === pickMatch.id);
      if (mEntries.length === 0) return;

      const pickEntry = mEntries[Math.floor(Math.random() * mEntries.length)];
      const evt = s.events.find((e) => e.id === pickMatch.eventId);
      const profile = s.scoringProfiles.find((p) => p.id === evt?.scoringProfileId);
      const period =
        pickMatch.currentPeriod ||
        profile?.calculationConfig.periods?.[0] ||
        'LIVE';
      const inc =
        EvtIncrement(pickMatch.eventId);

      s.enterScoreUpdate({
        eventId: pickMatch.eventId,
        eventEntryId: pickEntry.eventEntryId,
        matchId: pickMatch.id,
        periodLabel: period,
        numericValue: inc,
        isSimulator: true,
      });
    },

    resetDemoData: (keepUsers = false) => {
      const reseeded = localRepo.seedAndSave(keepUsers);
      set({
        ...reseeded.dataset,
        ...reseeded.session,
        lastSyncedSource: 'LOCAL',
      });
      get().pushToast({
        title: keepUsers ? 'STATE RESEEDED (USERS KEPT)' : 'DATA RESET TO FACTORY SEED',
        detail: 'Initial festival dataset restored',
        variant: 'warning',
      });
    },

    exportDemoJson: () => {
      const s = get();
      return localRepo.exportJson(s, {
        currentUserId: s.currentUserId,
        demoNowIso: s.demoNowIso,
        festivalT0: s.festivalT0,
        leaderboardGroupBy: s.leaderboardGroupBy,
        reducedMotion: s.reducedMotion,
        dataFlowInspector: s.dataFlowInspector,
        liveSimulatorActive: s.liveSimulatorActive,
      });
    },

    importDemoJson: (jsonStr) => {
      try {
        const imported = localRepo.importJson(jsonStr);
        set({
          ...imported.dataset,
          ...imported.session,
          lastSyncedSource: 'LOCAL',
        });
        get().pushToast({
          title: 'JSON SNAPSHOT IMPORTED',
          detail: `Loaded ${imported.dataset.events.length} events and ${imported.dataset.scoreUpdates.length} score updates`,
          variant: 'success',
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' };
      }
    },
  };
});

function EvtIncrement(eventId: string): number {
  if (eventId === 'evt_basketball') return Math.random() < 0.65 ? 2 : 1;
  return 1;
}

// Subscribe store to cross-tab BroadcastChannel / storage updates
if (typeof window !== 'undefined') {
  localRepo.subscribe(() => {
    useEuphoriaStore.getState().rehydrateFromStorage();
  });
}

