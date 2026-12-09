import {
  EventEntry,
  EventSession,
  FestEvent,
  Profile,
  Team,
  TeamMember,
} from './types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validates registration entry against all festival business rules (§11.6):
 * - Event status must be registration_open (unless admin walk-in override)
 * - Participation mode (individual vs team vs both)
 * - Verified participant requirement
 * - Team size limits (minTeamSize..maxTeamSize)
 * - Duplicate registration check
 */
export function validateRegistration(params: {
  event: FestEvent;
  entryType: 'individual' | 'team';
  participant?: Profile;
  team?: Team;
  teamMembers?: TeamMember[];
  memberProfiles?: Profile[];
  existingEntries: EventEntry[];
  isAdminOverride?: boolean;
}): ValidationResult {
  const {
    event,
    entryType,
    participant,
    team,
    teamMembers = [],
    memberProfiles = [],
    existingEntries,
    isAdminOverride = false,
  } = params;

  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isAdminOverride && event.eventStatus !== 'registration_open') {
    errors.push(`Registration for "${event.title}" is currently closed (${event.eventStatus.toUpperCase()}).`);
  }

  if (event.participationMode === 'individual' && entryType !== 'individual') {
    errors.push(`"${event.title}" accepts individual registrations only.`);
  }
  if (event.participationMode === 'team' && entryType !== 'team') {
    errors.push(`"${event.title}" requires a team registration.`);
  }

  if (entryType === 'individual') {
    if (!participant) {
      errors.push('Participant profile is required for individual registration.');
    } else {
      if (participant.verificationStatus !== 'verified') {
        errors.push(
          `Participant "${participant.fullName}" is ${participant.verificationStatus.toUpperCase()} — only verified DBCL students may register.`
        );
      }
      const dup = existingEntries.find(
        (e) =>
          e.eventId === event.id &&
          e.participantId === participant.id &&
          e.registrationStatus !== 'rejected' &&
          e.registrationStatus !== 'withdrawn'
      );
      if (dup) {
        errors.push(`"${participant.fullName}" is already registered for "${event.title}".`);
      }
    }
  } else {
    if (!team) {
      errors.push('Team selection is required for team registration.');
    } else {
      if (team.teamStatus === 'disbanded') {
        errors.push(`Team "${team.name}" is disbanded and cannot register.`);
      }
      const activeMembers = teamMembers.filter(
        (tm) => tm.teamId === team.id && tm.membershipStatus === 'active'
      );
      const count = activeMembers.length;
      if (event.minTeamSize && count < event.minTeamSize) {
        errors.push(
          `Team "${team.name}" has ${count} active members; minimum for "${event.title}" is ${event.minTeamSize}.`
        );
      }
      if (event.maxTeamSize && count > event.maxTeamSize) {
        errors.push(
          `Team "${team.name}" has ${count} active members; maximum for "${event.title}" is ${event.maxTeamSize}.`
        );
      }

      const unverified = memberProfiles.filter((p) => p.verificationStatus !== 'verified');
      if (unverified.length > 0) {
        errors.push(
          `Team includes unverified member(s): ${unverified.map((p) => p.fullName).join(', ')}.`
        );
      }

      const dupTeam = existingEntries.find(
        (e) =>
          e.eventId === event.id &&
          e.teamId === team.id &&
          e.registrationStatus !== 'rejected' &&
          e.registrationStatus !== 'withdrawn'
      );
      if (dupTeam) {
        errors.push(`Team "${team.name}" is already registered for "${event.title}".`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Checks whether a session time range overlaps with another session at the same venue (§11.6, FR-SCH-05).
 */
export function detectVenueOverlap(
  candidate: {
    id?: string;
    venueId?: string;
    startsAt: string;
    endsAt: string;
  },
  existingSessions: EventSession[]
): EventSession[] {
  if (!candidate.venueId) return [];
  const startA = new Date(candidate.startsAt).getTime();
  const endA = new Date(candidate.endsAt).getTime();
  if (Number.isNaN(startA) || Number.isNaN(endA) || endA <= startA) return [];

  return existingSessions.filter((s) => {
    if (s.id === candidate.id) return false;
    if (s.venueId !== candidate.venueId) return false;
    if (s.sessionStatus === 'cancelled') return false;

    const startB = new Date(s.startsAt).getTime();
    const endB = new Date(s.endsAt).getTime();
    return startA < endB && endA > startB;
  });
}

/**
 * Checks if team roster is locked based on event `rosterLockAt` vs current demo clock.
 */
export function isRosterLocked(event: FestEvent, demoNowIso: string): boolean {
  if (!event.rosterLockAt) return false;
  return new Date(demoNowIso).getTime() >= new Date(event.rosterLockAt).getTime();
}

