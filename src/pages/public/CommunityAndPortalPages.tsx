import React, { useState } from 'react';
import clsx from 'clsx';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Megaphone,
  QrCode,
  Shield,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { FESTIVAL_CONFIG } from '../../config/festival.config';
import { isRosterLocked } from '../../domain/validation';
import {
  selectPublicAnnouncements,
  selectPublicEvents,
  selectPublicMatches,
  selectPublicSchedule,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import {
  Button,
  PatternArt,
  Stamp,
  StatusBadge,
} from '../../components/primitives';

// ============================================================================
// 1. ANNOUNCEMENTS PAGE (/announcements)
// ============================================================================
export const AnnouncementsPage: React.FC = () => {
  const state = useEuphoriaStore();
  const announcements = selectPublicAnnouncements(state);
  const [filter, setFilter] = useState<'ALL' | 'urgent' | 'important' | 'normal'>('ALL');

  const list = announcements.filter(
    (a) => filter === 'ALL' || a.priority === filter
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="pb-8 border-b-4 border-line">
        <div className="font-mono text-xs font-bold text-warning-orange uppercase tracking-widest mb-2">
          // OFFICIAL FESTIVAL DISPATCHES
        </div>
        <h1
          data-text="ANNOUNCEMENTS"
          className="rgb-split text-display-xl text-signal-yellow"
        >
          ANNOUNCEMENTS
        </h1>
      </div>

      <div className="my-6 flex items-center gap-2 flex-wrap">
        {(['ALL', 'urgent', 'important', 'normal'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={clsx(
              'px-4 py-2 border-2 font-mono text-xs font-bold uppercase',
              filter === p
                ? 'bg-signal-yellow text-ink border-ink'
                : 'bg-ink-2 text-paper border-line'
            )}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {list.map((ann) => (
          <article
            key={ann.id}
            className={clsx(
              'p-6 bg-ink-2 border-4',
              ann.priority === 'urgent'
                ? 'border-warning-orange shadow-hard-orange'
                : ann.priority === 'important'
                  ? 'border-hot-pink shadow-hard-pink'
                  : 'border-paper shadow-hard-cyan'
            )}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
              <span className="px-2.5 py-0.5 bg-ink text-signal-yellow font-mono text-xs font-bold uppercase">
                {ann.priority} // SCOPE: {ann.scopeType}
              </span>
              <Stamp kind="DEMO" />
            </div>
            <h2 className="font-display text-3xl text-paper">{ann.title}</h2>
            <p className="mt-2 text-base text-paper/85">{ann.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 2. GALLERY PAGE (/gallery) — GENERATED PATTERN ART MOSAIC
// ============================================================================
export const GalleryPage: React.FC = () => {
  const state = useEuphoriaStore();
  const assets = state.mediaAssets.filter((m) => m.isPublished);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="pb-8 border-b-4 border-line">
        <div className="font-mono text-xs font-bold text-electric-cyan uppercase tracking-widest mb-2">
          // EUPHORIA 27 VISUAL ARCHIVE
        </div>
        <h1
          data-text="GALLERY MOSAIC"
          className="rgb-split text-display-xl text-signal-yellow"
        >
          GALLERY MOSAIC
        </h1>
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets.map((item) => (
          <article
            key={item.id}
            className="bg-ink-2 border-4 border-ink shadow-hard-yellow flex flex-col justify-between"
          >
            <PatternArt
              patternId={item.srcOrPatternId}
              label={item.caption?.split('—')[1]?.trim() || 'EUPHORIA 27'}
              className="h-56"
            />
            <div className="p-4 bg-ink border-t-2 border-line flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-paper">
                {item.caption}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 3. ABOUT, SPONSORS & HERITAGE PAGE (/about)
// ============================================================================
export const AboutPage: React.FC = () => {
  const state = useEuphoriaStore();
  const coreTeam = state.coreTeam.filter((c) => c.isPublished);
  const sponsors = state.sponsors.filter((s) => s.isPublished);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10 space-y-16">
      <div className="p-8 md:p-12 bg-ink-2 border-4 border-signal-yellow shadow-hard-pink">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
          // {FESTIVAL_CONFIG.institution.toUpperCase()}
        </div>
        <h1
          data-text="ABOUT EUPHORIA 27"
          className="rgb-split text-display-xl text-signal-yellow"
        >
          ABOUT EUPHORIA 27
        </h1>
        <p className="mt-4 text-lg text-paper/90 max-w-3xl leading-relaxed">
          <strong>EUPHORIA</strong> (formerly known as{' '}
          <em>{FESTIVAL_CONFIG.formerName}</em>) is the annual intra-collegiate
          cultural, sports, and esports festival of{' '}
          <strong>{FESTIVAL_CONFIG.institution}</strong>. Edition{' '}
          <strong>{FESTIVAL_CONFIG.edition}</strong> celebrates the
          collision of street culture, athletic competition, and real-time
          digital telemetry.
        </p>
      </div>

      {/* Core Team */}
      <div>
        <h2 className="text-display-l text-paper mb-6">
          CORE COMMITTEE
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {coreTeam.map((member, idx) => (
            <div
              key={member.id}
              className="p-5 bg-ink-2 border-4 border-paper shadow-hard-cyan flex flex-col justify-between"
            >
              <div className="h-32 bg-ink border-2 border-line flex items-center justify-center font-display text-4xl text-signal-yellow">
                0{idx + 1} // DBCL
              </div>
              <div className="mt-4">
                <div className="font-sans font-bold text-lg text-paper">
                  {member.name}
                </div>
                <div className="font-mono text-xs text-electric-cyan uppercase">
                  {member.roleTitle}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Undistorted Sponsors */}
      <div className="p-8 bg-paper text-ink border-4 border-ink shadow-hard-yellow">
        <h2 className="font-display text-4xl uppercase mb-4">
          SPONSORS & PARTNERS
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sponsors.map((sp) => (
            <div key={sp.id} className="p-4 bg-white border-2 border-ink">
              <span className="px-2 py-0.5 bg-ink text-signal-yellow font-mono text-[10px] font-bold uppercase">
                {sp.tier}
              </span>
              <div className="mt-2 font-display text-2xl">{sp.name}</div>
              <div className="font-mono text-xs text-ink/70">{sp.logoText}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. ROLE PICKER / LOGIN PAGE (/login)
// ============================================================================
export const LoginPage: React.FC = () => {
  const state = useEuphoriaStore();
  const navigate = useNavigate();
  const personas = state.profiles.filter((p) => p.personaLabel);

  const handleSelectPersona = (userId: string | null, goTo: string) => {
    state.switchPersona(userId);
    navigate(goTo);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="pb-8 border-b-4 border-line">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
          // ROLE SWITCHER
        </div>
        <h1
          data-text="SELECT PERSONA"
          className="rgb-split text-display-xl text-signal-yellow"
        >
          SELECT PERSONA
        </h1>
        <p className="mt-2 text-sm text-paper/85 max-w-2xl">
          Test role-based permissions across the public site, the participant
          portal (<code>/my-euphoria</code>), the Scorekeeper Console, Judge
          Sheets, and Event Coordinator approval queues.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Public Visitor Card */}
        <div
          className={clsx(
            'p-6 bg-ink-2 border-4 flex flex-col justify-between',
            state.currentUserId === null
              ? 'border-signal-yellow shadow-hard-pink'
              : 'border-line'
          )}
        >
          <div>
            <span className="px-2 py-0.5 bg-ink-3 text-paper font-mono text-[10px] font-bold uppercase">
              UNAUTHENTICATED
            </span>
            <h2 className="mt-2 font-display text-3xl text-paper">
              PUBLIC VISITOR
            </h2>
            <p className="mt-2 font-mono text-xs text-muted-grey">
              Can browse all public pages, Live Arena, brackets, schedules, and
              published results. Cannot register or enter Admin.
            </p>
          </div>
          <Button
            variant="secondary"
            className="mt-6 w-full"
            onClick={() => handleSelectPersona(null, '/')}
          >
            BROWSE AS PUBLIC VISITOR →
          </Button>
        </div>

        {personas.map((p) => {
          const isCurrent = state.currentUserId === p.id;
          const isStudent = p.id.startsWith('usr_student');
          const targetRoute = isStudent
            ? '/my-euphoria'
            : p.id.includes('scorekeeper')
              ? '/admin/scoring'
              : p.id.includes('judge')
                ? '/admin/judging'
                : '/admin';

          return (
            <div
              key={p.id}
              className={clsx(
                'p-6 bg-ink-2 border-4 flex flex-col justify-between',
                isCurrent
                  ? 'border-signal-yellow shadow-hard-pink'
                  : 'border-paper shadow-hard-cyan'
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-signal-yellow text-ink font-mono text-[10px] font-bold uppercase">
                    {isStudent ? 'PARTICIPANT PERSONA' : 'OPERATIONS PERSONA'}
                  </span>
                  {isCurrent && (
                    <span className="px-2 py-0.5 bg-acid-green text-ink font-mono text-[10px] font-bold">
                      ACTIVE
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-2xl text-paper">
                  {p.fullName}
                </h2>
                <p className="mt-1 font-mono text-xs text-electric-cyan">
                  {p.personaLabel}
                </p>
              </div>

              <Button
                variant={isCurrent ? 'green' : 'primary'}
                className="mt-6 w-full"
                onClick={() => handleSelectPersona(p.id, targetRoute)}
              >
                <UserCheck className="w-4 h-4" />
                <span>
                  SWITCH & OPEN {isStudent ? 'MY EUPHORIA' : 'CONSOLE'} →
                </span>
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 5. EVENT REGISTRATION PAGE (/register/:slug)
// ============================================================================
export const RegistrationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const state = useEuphoriaStore();
  const navigate = useNavigate();

  const event = selectPublicEvents(state).find((e) => e.slug === slug);
  const currentProfile = state.profiles.find((p) => p.id === state.currentUserId);

  const [entryType, setEntryType] = useState<'individual' | 'team'>(
    event?.participationMode === 'team' ? 'team' : 'individual'
  );
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [newTeamName, setNewTeamName] = useState<string>('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="font-display text-5xl text-danger-red">EVENT NOT FOUND</div>
      </div>
    );
  }

  const verifiedStudents = state.profiles
    .filter((p) => p.verificationStatus === 'verified')
    .slice(0, 30);

  const myTeams = state.teams.filter((t) => t.teamStatus === 'active');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    const res = state.submitRegistration({
      eventId: event.id,
      entryType,
      participantId: currentProfile?.id,
      teamId: selectedTeamId || undefined,
      newTeamName: !selectedTeamId ? newTeamName : undefined,
      newTeamCohortId: currentProfile?.cohortId || 'cohort_comps',
      newTeamMemberIds: selectedMemberIds,
    });

    if (!res.ok) {
      setErrors(res.errors || ['Registration failed validation']);
    } else {
      setSubmittedId(res.entryId || 'OK');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-10">
      <div className="p-6 md:p-8 bg-ink-2 border-4 border-signal-yellow shadow-hard-pink">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-xs font-bold text-signal-yellow uppercase">
            // OFFICIAL ENTRY FORM · {event.title.toUpperCase()}
          </span>
          <StatusBadge status={event.eventStatus} />
        </div>

        <h1 className="text-display-l text-paper">
          REGISTER: {event.title}
        </h1>

        {/* Active Persona Bar */}
        <div className="mt-4 p-4 bg-ink border-2 border-line flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div>
            ACTIVE PERSONA:{' '}
            <strong className="text-signal-yellow">
              {currentProfile ? currentProfile.fullName : 'NOT LOGGED IN'}
            </strong>{' '}
            {currentProfile && (
              <span className="ml-2">
                ({currentProfile.verificationStatus.toUpperCase()})
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => state.switchPersona('usr_student_captain')}
              className="px-2.5 py-1 bg-electric-cyan text-ink font-bold uppercase"
            >
              USE VERIFIED STUDENT
            </button>
            <button
              type="button"
              onClick={() => state.switchPersona('usr_student_unverified')}
              className="px-2.5 py-1 bg-warning-orange text-ink font-bold uppercase"
            >
              TEST UNVERIFIED STUDENT
            </button>
          </div>
        </div>

        {submittedId ? (
          <div className="mt-6 p-6 bg-acid-green text-ink border-4 border-ink">
            <div className="font-display text-3xl uppercase">
              ✓ REGISTRATION SUBMITTED ({submittedId})
            </div>
            <p className="mt-2 font-mono text-xs font-bold">
              Your entry is now in the Event Coordinator&apos;s Pending Review Queue.
            </p>
            <div className="mt-4 flex gap-3">
              <Button
                variant="primary"
                onClick={() => navigate('/my-euphoria')}
              >
                VIEW IN MY EUPHORIA →
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate('/admin/registrations')}
              >
                OPEN ADMIN REVIEW QUEUE ↗
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-6 font-mono text-xs">
            {errors.length > 0 && (
              <div
                role="alert"
                className="p-4 bg-ink border-2 border-danger-red text-danger-red space-y-1"
              >
                <div className="font-bold uppercase flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>VALIDATION BLOCKED SUBMISSION:</span>
                </div>
                {errors.map((err, idx) => (
                  <div key={idx}>• {err}</div>
                ))}
              </div>
            )}

            {event.participationMode === 'both' && (
              <div>
                <label className="block text-muted-grey uppercase mb-2">
                  ENTRY TYPE
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setEntryType('individual')}
                    className={clsx(
                      'px-4 py-2 border-2 font-bold uppercase',
                      entryType === 'individual'
                        ? 'bg-signal-yellow text-ink border-ink'
                        : 'bg-ink text-paper border-line'
                    )}
                  >
                    INDIVIDUAL
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryType('team')}
                    className={clsx(
                      'px-4 py-2 border-2 font-bold uppercase',
                      entryType === 'team'
                        ? 'bg-signal-yellow text-ink border-ink'
                        : 'bg-ink text-paper border-line'
                    )}
                  >
                    TEAM
                  </button>
                </div>
              </div>
            )}

            {entryType === 'team' && (
              <div className="space-y-4 p-4 bg-ink border-2 border-line">
                <div className="text-signal-yellow font-bold uppercase">
                  TEAM REQUIREMENTS: MIN {event.minTeamSize || 2} · MAX{' '}
                  {event.maxTeamSize || 10} VERIFIED MEMBERS
                </div>

                <div>
                  <label className="block text-muted-grey uppercase mb-1">
                    SELECT EXISTING TEAM (OR LEAVE BLANK TO CREATE NEW)
                  </label>
                  <select
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="w-full p-2.5 bg-ink-3 border-2 border-line text-paper"
                  >
                    <option value="">-- CREATE A NEW TEAM --</option>
                    {myTeams.map((t) => {
                      const count = state.teamMembers.filter(
                        (tm) => tm.teamId === t.id && tm.membershipStatus === 'active'
                      ).length;
                      return (
                        <option key={t.id} value={t.id}>
                          {t.name} ({count} active members)
                        </option>
                      );
                    })}
                  </select>
                </div>

                {!selectedTeamId && (
                  <>
                    <div>
                      <label className="block text-muted-grey uppercase mb-1">
                        NEW TEAM NAME
                      </label>
                      <input
                        type="text"
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        placeholder="e.g., Kurla Overdrive"
                        className="w-full p-2.5 bg-ink-3 border-2 border-line text-paper"
                      />
                    </div>

                    <div>
                      <label className="block text-muted-grey uppercase mb-1">
                        SELECT TEAMMATES (CAPTAIN + {selectedMemberIds.length} SELECTED)
                      </label>
                      <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 bg-ink-3 border border-line">
                        {verifiedStudents.map((stu) => {
                          const checked = selectedMemberIds.includes(stu.id);
                          return (
                            <label
                              key={stu.id}
                              className="flex items-center gap-2 p-1.5 bg-ink cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedMemberIds([...selectedMemberIds, stu.id]);
                                  } else {
                                    setSelectedMemberIds(
                                      selectedMemberIds.filter((x) => x !== stu.id)
                                    );
                                  }
                                }}
                              />
                              <span className="truncate">{stu.fullName}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              <Sparkles className="w-4 h-4" />
              <span>SUBMIT {entryType.toUpperCase()} REGISTRATION →</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 6. PARTICIPANT PORTAL (/my-euphoria) — MY REGISTRATIONS, TEAM CAPTAIN TOOLS, PASS
// ============================================================================
export const MyEuphoriaPage: React.FC = () => {
  const state = useEuphoriaStore();
  const [selectedAddStudentId, setSelectedAddStudentId] = useState<string>('stu_0015');

  const profile =
    state.profiles.find((p) => p.id === state.currentUserId) ||
    state.profiles.find((p) => p.id === 'usr_student_captain')!;

  const myMemberships = state.teamMembers.filter(
    (tm) => tm.participantId === profile.id && tm.membershipStatus === 'active'
  );
  const myTeamIds = new Set(myMemberships.map((m) => m.teamId));
  const myTeams = state.teams.filter((t) => myTeamIds.has(t.id));

  const myEntries = state.entries.filter(
    (e) =>
      e.participantId === profile.id ||
      (e.teamId && myTeamIds.has(e.teamId))
  );

  const myMatches = selectPublicMatches(state).filter((m) =>
    myEntries.some(
      (e) => m.sideA?.entryId === e.id || m.sideB?.entryId === e.id
    )
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10 space-y-10">
      {/* Header & Student Switcher */}
      <div className="p-6 md:p-8 bg-ink-2 border-4 border-signal-yellow shadow-hard-pink flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 bg-signal-yellow text-ink font-mono text-xs font-bold uppercase">
              PARTICIPANT PORTAL // /MY-EUPHORIA
            </span>
            <StatusBadge
              status={
                profile.verificationStatus === 'verified'
                  ? 'approved'
                  : profile.verificationStatus === 'pending'
                    ? 'pending'
                    : 'rejected'
              }
            />
          </div>
          <h1 className="text-display-l text-paper">{profile.fullName}</h1>
          <div className="font-mono text-xs text-electric-cyan mt-1">
            DEPARTMENT: {state.cohorts.find((c) => c.id === profile.cohortId)?.name || 'COMPS'} ·{' '}
            VISIBILITY: {profile.profileVisibility.toUpperCase()}
          </div>
        </div>

        {/* Simulated Digital Pass QR Token Card (FRONTEND_IMPLEMENTATION_PLAN A9) */}
        <div className="p-4 bg-ink border-2 border-electric-cyan flex items-center gap-4">
          <QrCode className="w-12 h-12 text-signal-yellow shrink-0" />
          <div className="font-mono text-xs">
            <div className="text-signal-yellow font-bold">EUPHORIA 27 PASS TOKEN</div>
            <div className="text-muted-grey">TOKEN: EUPH27-{profile.id.toUpperCase()}</div>
            <div className="mt-1 flex gap-2">
              <button
                onClick={() => state.switchPersona('usr_student_captain')}
                className="underline text-electric-cyan"
              >
                Captain Persona
              </button>
              <span>·</span>
              <button
                onClick={() => state.switchPersona('usr_student_member')}
                className="underline text-hot-pink"
              >
                Member Persona
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: My Registrations & Personal Fixtures */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 bg-ink-2 border-2 border-line">
            <h2 className="text-display-m text-paper mb-4">
              MY REGISTRATIONS ({myEntries.length})
            </h2>
            <div className="space-y-3">
              {myEntries.map((ent) => {
                const evt = state.events.find((e) => e.id === ent.eventId);
                return (
                  <div
                    key={ent.id}
                    className="p-4 bg-ink border-2 border-line flex items-center justify-between gap-4"
                  >
                    <div>
                      <Link
                        to={`/events/${evt?.slug || ''}`}
                        className="font-sans font-bold text-base text-paper hover:text-signal-yellow"
                      >
                        {evt?.title || ent.eventId}
                      </Link>
                      <div className="font-mono text-xs text-muted-grey">
                        ENTRY: {ent.displayName} ({ent.entryType.toUpperCase()})
                      </div>
                    </div>
                    <StatusBadge status={ent.registrationStatus} />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-6 bg-ink-2 border-2 border-line">
            <h2 className="text-display-m text-paper mb-4">
              MY PERSONAL FIXTURES ({myMatches.length})
            </h2>
            <div className="space-y-3">
              {myMatches.map((m) => (
                <Link
                  key={m.id}
                  to={`/matches/${m.id}`}
                  className="block p-4 bg-ink border-2 border-line hover:border-signal-yellow"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs text-signal-yellow font-bold">
                      {m.eventTitle} · {m.roundLabel}
                    </span>
                    <StatusBadge status={m.matchStatus} />
                  </div>
                  <div className="font-sans font-bold text-sm text-paper">
                    {m.sideA?.displayName} ({m.sideA?.formattedScore}) vs{' '}
                    {m.sideB?.displayName} ({m.sideB?.formattedScore})
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-electric-cyan">
                    VENUE: {m.venueName}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Team & Captain Roster Management (Demonstrates Roster Lock!) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 bg-ink-2 border-2 border-line">
            <h2 className="text-display-m text-paper mb-4">
              MY TEAMS & CAPTAIN ROSTER TOOLS ({myTeams.length})
            </h2>

            {myTeams.map((team) => {
              const members = state.teamMembers.filter(
                (tm) => tm.teamId === team.id && tm.membershipStatus === 'active'
              );
              const isCaptain = members.some(
                (tm) => tm.participantId === profile.id && tm.teamRole === 'captain'
              );
              const registeredEvents = state.entries
                .filter((e) => e.teamId === team.id)
                .map((e) => state.events.find((ev) => ev.id === e.eventId))
                .filter(Boolean);
              const lockedByEvent = registeredEvents.find(
                (ev) => ev && isRosterLocked(ev, state.demoNowIso)
              );

              return (
                <div
                  key={team.id}
                  className="p-5 bg-ink border-2 border-paper mb-4 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-2xl text-signal-yellow">
                        {team.name}
                      </h3>
                      <div className="font-mono text-xs text-muted-grey">
                        {members.length} ACTIVE MEMBERS · ROLE:{' '}
                        {isCaptain ? 'CAPTAIN' : 'MEMBER'}
                      </div>
                    </div>
                    {lockedByEvent ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-warning-orange text-ink font-mono text-xs font-bold">
                        <Lock className="w-3.5 h-3.5" />
                        <span>ROSTER LOCKED</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-acid-green text-ink font-mono text-xs font-bold">
                        ROSTER OPEN
                      </span>
                    )}
                  </div>

                  { lockedByEvent && (
                    <div className="p-2.5 bg-ink-2 border border-warning-orange font-mono text-[11px] text-warning-orange">
                      ⚠ Roster modifications are locked because &ldquo;{lockedByEvent.title}&rdquo; passed its rosterLockAt timestamp.
                    </div>
                  )}

                  <div className="space-y-1.5 font-mono text-xs">
                    {members.map((tm) => {
                      const mp = state.profiles.find((p) => p.id === tm.participantId);
                      return (
                        <div
                          key={tm.id}
                          className="px-3 py-2 bg-ink-2 border border-line flex items-center justify-between"
                        >
                          <span>
                            {mp?.fullName || tm.participantId}{' '}
                            {tm.teamRole === 'captain' && (
                              <strong className="text-signal-yellow">(CAPTAIN)</strong>
                            )}
                          </span>
                          {isCaptain && tm.teamRole !== 'captain' && (
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={Boolean(lockedByEvent)}
                              disabledReason="Roster lock timestamp has passed"
                              onClick={() => {
                                const res = state.manageTeamMember({
                                  teamId: team.id,
                                  participantId: tm.participantId,
                                  op: 'remove',
                                });
                                if (!res.ok) {
                                  state.pushToast({
                                    title: 'ROSTER LOCKED',
                                    detail: res.error,
                                    variant: 'danger',
                                  });
                                }
                              }}
                            >
                              REMOVE
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {isCaptain && (
                    <div className="pt-3 border-t border-line flex items-center gap-2">
                      <select
                        value={selectedAddStudentId}
                        onChange={(e) => setSelectedAddStudentId(e.target.value)}
                        className="flex-1 p-2 bg-ink-3 border border-line font-mono text-xs text-paper"
                      >
                        {state.profiles
                          .filter(
                            (p) =>
                              p.id.startsWith('stu_') &&
                              p.verificationStatus === 'verified'
                          )
                          .slice(0, 20)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.fullName}
                            </option>
                          ))}
                      </select>
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={Boolean(lockedByEvent)}
                        disabledReason="Roster lock timestamp has passed"
                        onClick={() => {
                          const res = state.manageTeamMember({
                            teamId: team.id,
                            participantId: selectedAddStudentId,
                            op: 'add',
                          });
                          if (!res.ok) {
                            state.pushToast({
                              title: 'CANNOT ADD MEMBER',
                              detail: res.error,
                              variant: 'danger',
                            });
                          }
                        }}
                      >
                        + ADD MEMBER
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 7. STYLED 404 NO SIGNAL PAGE (*)
// ============================================================================
export const NotFoundPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-24 text-center">
    <div className="inline-block px-3 py-1 bg-warning-orange text-ink font-mono text-xs font-bold uppercase mb-4">
      ERROR 404 // FREQUENCY LOST
    </div>
    <h1
      data-text="NO SIGNAL"
      className="rgb-split text-display-xxl text-signal-yellow"
    >
      NO SIGNAL
    </h1>
    <p className="mt-4 font-mono text-sm text-muted-grey max-w-md mx-auto">
      The requested route is outside the EUPHORIA 27 broadcast matrix.
    </p>
    <div className="mt-8 flex justify-center gap-4">
      <Link
        to="/"
        className="px-6 py-3 bg-signal-yellow text-ink border-2 border-ink shadow-hard-pink font-mono text-xs font-bold uppercase"
      >
        RETURN TO HOMEPAGE →
      </Link>
      <Link
        to="/live"
        className="px-6 py-3 bg-ink-2 text-paper border-2 border-paper font-mono text-xs font-bold uppercase"
      >
        OPEN LIVE ARENA
      </Link>
    </div>
  </div>
);

