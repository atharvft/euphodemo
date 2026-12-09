import { FestEvent, Match, Role, UserRole, Venue } from './types';

export type PermissionAction =
  | 'admin.access'
  | 'event.manage'
  | 'category.manage'
  | 'venue.manage'
  | 'schedule.manage'
  | 'registration.review'
  | 'registration.submit'
  | 'fixture.manage'
  | 'score.enter'
  | 'judge.score'
  | 'result.approve'
  | 'result.publish'
  | 'result.retract'
  | 'leaderboard.rules'
  | 'user.manage'
  | 'announcement.manage'
  | 'cms.manage'
  | 'audit.view'
  | 'demo.controls';

export interface PermissionContext {
  userId?: string | null;
  roles: UserRole[];
}

export interface ResourceScope {
  eventId?: string;
  categoryId?: string;
  venueId?: string;
  match?: Match;
  event?: FestEvent;
  venue?: Venue;
  assignedScorekeeperId?: string;
  assignedJudgeIds?: string[];
}

const ADMIN_ROLES: Role[] = [
  'super_admin',
  'festival_coordinator',
  'event_coordinator',
  'scorekeeper',
  'judge',
  'venue_manager',
  'media_editor',
];

export function getPrimaryRole(roles: UserRole[]): Role | 'public' {
  if (!roles || roles.length === 0) return 'public';
  const priority: Role[] = [
    'super_admin',
    'festival_coordinator',
    'event_coordinator',
    'scorekeeper',
    'judge',
    'venue_manager',
    'media_editor',
    'participant',
  ];
  for (const r of priority) {
    if (roles.some((ur) => ur.role === r)) return r;
  }
  return roles[0].role;
}

export function can(
  ctx: PermissionContext,
  action: PermissionAction,
  resource?: ResourceScope
): { allowed: boolean; reason?: string } {
  const userRoles = ctx.roles || [];
  if (userRoles.some((r) => r.role === 'super_admin')) {
    return { allowed: true };
  }

  const hasRole = (r: Role) => userRoles.some((ur) => ur.role === r);
  const eventId = resource?.eventId || resource?.event?.id || resource?.match?.eventId;
  const categoryId = resource?.categoryId || resource?.event?.categoryId;
  const venueId = resource?.venueId || resource?.venue?.id || resource?.match?.venueId;

  const hasFestivalScope = () =>
    userRoles.some(
      (ur) =>
        ur.role === 'festival_coordinator' &&
        (!ur.categoryId || !categoryId || ur.categoryId === categoryId)
    );

  const hasEventScope = () =>
    userRoles.some(
      (ur) =>
        ur.role === 'event_coordinator' &&
        (!ur.eventId || !eventId || ur.eventId === eventId)
    );

  const hasVenueScope = () =>
    userRoles.some(
      (ur) =>
        ur.role === 'venue_manager' &&
        (!ur.venueId || !venueId || ur.venueId === venueId)
    );

  switch (action) {
    case 'admin.access': {
      const ok = userRoles.some((ur) => ADMIN_ROLES.includes(ur.role));
      return ok
        ? { allowed: true }
        : { allowed: false, reason: 'Requires an Administrative or Operations role' };
    }

    case 'event.manage': {
      if (hasFestivalScope() || hasEventScope()) return { allowed: true };
      return {
        allowed: false,
        reason: 'Requires Super Admin, Festival Coordinator, or scoped Event Coordinator',
      };
    }

    case 'category.manage': {
      if (hasRole('festival_coordinator')) return { allowed: true };
      return { allowed: false, reason: 'Requires Super Admin or Festival Coordinator' };
    }

    case 'venue.manage': {
      if (hasRole('festival_coordinator') || hasVenueScope()) return { allowed: true };
      return { allowed: false, reason: 'Requires Venue Manager (scoped) or Festival Coordinator' };
    }

    case 'schedule.manage': {
      if (hasFestivalScope() || hasEventScope() || hasVenueScope()) return { allowed: true };
      return { allowed: false, reason: 'Requires Festival/Event Coordinator or Venue Manager' };
    }

    case 'registration.review': {
      if (hasFestivalScope() || hasEventScope()) return { allowed: true };
      return { allowed: false, reason: 'Requires Festival or Event Coordinator for this event' };
    }

    case 'registration.submit': {
      if (ctx.userId) return { allowed: true };
      return { allowed: false, reason: 'Please select a Participant persona to register' };
    }

    case 'fixture.manage': {
      if (hasFestivalScope() || hasEventScope()) return { allowed: true };
      return { allowed: false, reason: 'Requires Event Coordinator scoped to this event' };
    }

    case 'score.enter': {
      if (hasEventScope() || hasFestivalScope()) return { allowed: true };
      if (hasRole('scorekeeper')) {
        const assignedUser =
          resource?.assignedScorekeeperId || resource?.match?.assignedScorekeeperId;
        const matchScoped = userRoles.some(
          (ur) =>
            ur.role === 'scorekeeper' &&
            ((ur.eventId && ur.eventId === eventId) ||
              (ur.matchId && ur.matchId === resource?.match?.id) ||
              (assignedUser && assignedUser === ctx.userId))
        );
        if (matchScoped || !eventId) return { allowed: true };
        return {
          allowed: false,
          reason: 'Scorekeeper is not assigned to this event/match',
        };
      }
      return { allowed: false, reason: 'Requires assigned Scorekeeper or Event Coordinator' };
    }

    case 'judge.score': {
      if (hasRole('judge')) {
        const scoped = userRoles.some(
          (ur) => ur.role === 'judge' && (!ur.eventId || !eventId || ur.eventId === eventId)
        );
        if (scoped) return { allowed: true };
        return { allowed: false, reason: 'Judge is not assigned to this event' };
      }
      return { allowed: false, reason: 'Requires assigned Judge persona' };
    }

    case 'result.approve':
    case 'result.publish': {
      if (hasFestivalScope() || hasEventScope()) return { allowed: true };
      return {
        allowed: false,
        reason: 'Scorekeepers/Judges cannot approve or publish results; requires Event Coordinator',
      };
    }

    case 'result.retract': {
      if (hasFestivalScope() || hasEventScope()) return { allowed: true };
      return { allowed: false, reason: 'Requires Super Admin or Event Coordinator with reason' };
    }

    case 'leaderboard.rules': {
      if (hasRole('festival_coordinator')) return { allowed: true };
      return { allowed: false, reason: 'Requires Super Admin or Festival Coordinator' };
    }

    case 'user.manage':
    case 'audit.view':
    case 'demo.controls': {
      // For demo controls we allow viewing in prototype, or super_admin/festival_coordinator
      if (action === 'demo.controls') return { allowed: true };
      if (action === 'audit.view' && hasRole('festival_coordinator')) return { allowed: true };
      return { allowed: false, reason: 'Requires Super Admin role' };
    }

    case 'announcement.manage': {
      if (hasFestivalScope() || hasEventScope() || hasVenueScope()) return { allowed: true };
      return { allowed: false, reason: 'Requires Coordinator or Venue Manager role' };
    }

    case 'cms.manage': {
      if (hasRole('media_editor') || hasRole('festival_coordinator')) return { allowed: true };
      return { allowed: false, reason: 'Requires Media Editor or Super Admin' };
    }

    default:
      return { allowed: false, reason: 'Action not permitted for current role' };
  }
}

