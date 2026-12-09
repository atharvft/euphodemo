import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Accessibility,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Download,
  MapPin,
  Navigation,
} from 'lucide-react';
import {
  selectPublicCategories,
  selectPublicSchedule,
  selectPublicVenues,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import {
  Button,
  CategoryChip,
  Stamp,
  StatusBadge,
} from '../../components/primitives';

// ============================================================================
// 1. SCHEDULE PAGE (/schedule) WITH .ICS DOWNLOAD & CHANGE STAMPS
// ============================================================================
export const SchedulePage: React.FC = () => {
  const state = useEuphoriaStore();
  const schedule = selectPublicSchedule(state);
  const categories = selectPublicCategories(state);

  const [dayTab, setDayTab] = useState<number | 'ALL'>('ALL');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [venueFilter, setVenueFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filtered = useMemo(() => {
    return schedule.filter((s) => {
      if (dayTab !== 'ALL' && s.dayNumber !== dayTab) return false;
      if (catFilter !== 'ALL' && s.categoryId !== catFilter) return false;
      if (venueFilter !== 'ALL' && s.venueId !== venueFilter) return false;
      if (statusFilter !== 'ALL' && s.sessionStatus !== statusFilter) return false;
      return true;
    });
  }, [schedule, dayTab, catFilter, venueFilter, statusFilter]);

  const handleDownloadIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EUPHORIA 27//DBCL KURLA//EN',
    ];
    for (const s of filtered) {
      const dtStart = new Date(s.startsAt)
        .toISOString()
        .replace(/[-:]/g, '')
        .split('.')[0] + 'Z';
      const dtEnd = new Date(s.endsAt)
        .toISOString()
        .replace(/[-:]/g, '')
        .split('.')[0] + 'Z';
      lines.push(
        'BEGIN:VEVENT',
        `UID:${s.id}@euphoria27.dbcl.org`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${s.sessionTitle}`,
        `LOCATION:${s.venueName}`,
        `DESCRIPTION:${s.publicNotes || 'EUPHORIA 27 Session'}`,
        'END:VEVENT'
      );
    }
    lines.push('END:VCALENDAR');

    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'euphoria-27-schedule.ics';
    a.click();
    URL.revokeObjectURL(url);
    state.pushToast({
      title: 'CALENDAR .ICS EXPORTED',
      detail: `Exported ${filtered.length} sessions to euphoria-27-schedule.ics`,
      variant: 'success',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="pb-8 border-b-4 border-line flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
            // 4-DAY TIMETABLE
          </div>
          <h1
            data-text="FESTIVAL SCHEDULE"
            className="rgb-split text-display-xl text-signal-yellow"
          >
            FESTIVAL SCHEDULE
          </h1>
        </div>

        <Button variant="secondary" onClick={handleDownloadIcs}>
          <Download className="w-4 h-4" />
          <span>EXPORT .ICS CALENDAR ({filtered.length})</span>
        </Button>
      </div>

      {/* Day Tabs & Filters */}
      <div className="sticky top-14 lg:top-16 z-30 bg-ink/95 border-b-2 border-line py-4 my-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {(['ALL', 1, 2, 3, 4] as const).map((d) => (
            <button
              key={String(d)}
              onClick={() => setDayTab(d)}
              className={clsx(
                'px-4 py-2 border-2 font-mono text-xs font-bold uppercase',
                dayTab === d
                  ? 'bg-signal-yellow text-ink border-ink shadow-hard-pink'
                  : 'bg-ink-2 text-paper border-line hover:border-signal-yellow'
              )}
            >
              {d === 'ALL' ? 'ALL 4 DAYS' : `DAY 0${d}`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter by category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 bg-ink-3 border-2 border-line font-mono text-xs text-paper uppercase"
          >
            <option value="ALL">ALL CATEGORIES</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by venue"
            value={venueFilter}
            onChange={(e) => setVenueFilter(e.target.value)}
            className="px-3 py-2 bg-ink-3 border-2 border-line font-mono text-xs text-paper uppercase"
          >
            <option value="ALL">ALL VENUES</option>
            {state.venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by session status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-ink-3 border-2 border-line font-mono text-xs text-paper uppercase"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="live">LIVE NOW</option>
            <option value="paused">PAUSED</option>
            <option value="scheduled">UPCOMING</option>
            <option value="postponed">POSTPONED</option>
            <option value="completed">COMPLETED</option>
            <option value="cancelled">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Editorial Schedule Rows (design.md §12) */}
      <div className="divide-y-4 divide-line border-y-4 border-line bg-ink-2">
        {filtered.map((ses) => (
          <article
            key={ses.id}
            className="p-5 hover:bg-ink-3 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6">
              {/* Time Column */}
              <div className="font-mono text-xs w-44 shrink-0">
                <div className="text-signal-yellow font-bold uppercase">
                  DAY 0{ses.dayNumber} // {ses.sessionType || 'SESSION'}
                </div>
                {ses.previousStartsAt && (
                  <div className="line-through text-muted-grey">
                    WAS{' '}
                    {new Date(ses.previousStartsAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                )}
                <div className="text-base font-bold text-paper mt-0.5">
                  <time dateTime={ses.startsAt}>
                    {new Date(ses.startsAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>{' '}
                  –{' '}
                  <time dateTime={ses.endsAt}>
                    {new Date(ses.endsAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
              </div>

              {/* Title & Notes */}
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <CategoryChip
                    name={ses.categoryName}
                    accent={ses.categoryAccent}
                  />
                  {ses.lastScheduleChangeAt && (
                    <Stamp
                      kind="UPDATED"
                      text={`UPDATED ${new Date(ses.lastScheduleChangeAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                    />
                  )}
                  <Stamp kind="DEMO" />
                </div>

                <h2 className="text-display-m text-paper">
                  <Link
                    to={`/events/${ses.eventSlug}`}
                    className="hover:text-signal-yellow"
                  >
                    {ses.sessionTitle}
                  </Link>
                </h2>

                {ses.publicNotes && (
                  <p className="mt-1 font-mono text-xs text-warning-orange">
                    // {ses.publicNotes}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Venue (with old -> new if relocated) + Status Badge */}
            <div className="flex items-center gap-3 flex-wrap">
              <Link
                to={`/venues/${state.venues.find((v) => v.id === ses.venueId)?.slug || ''}`}
                className="px-3 py-2 bg-ink border-2 border-line hover:border-electric-cyan font-mono text-xs inline-flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-electric-cyan" />
                {ses.previousVenueName && (
                  <span className="line-through text-muted-grey mr-1">
                    {ses.previousVenueName} →
                  </span>
                )}
                <span className="text-paper font-bold">{ses.venueName}</span>
              </Link>

              <StatusBadge status={ses.sessionStatus} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 2. VENUES DIRECTORY & STYLIZED SVG CAMPUS MAP (/venues)
// ============================================================================
export const VenuesPage: React.FC = () => {
  const state = useEuphoriaStore();
  const navigate = useNavigate();
  const venues = selectPublicVenues(state);
  const [selectedVenueId, setSelectedVenueId] = useState<string>(
    venues[0]?.id || 'ven_auditorium'
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <div className="pb-8 border-b-4 border-line">
        <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
          // CAMPUS ARENAS & DIRECTIONS
        </div>
        <h1
          data-text="CAMPUS VENUES"
          className="rgb-split text-display-xl text-signal-yellow"
        >
          CAMPUS VENUES
        </h1>
      </div>

      {/* Stylized SVG Campus Map */}
      <div className="mt-8 p-6 bg-ink-2 border-4 border-electric-cyan shadow-hard-yellow">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="font-mono text-xs font-bold text-electric-cyan uppercase tracking-widest">
            INTERACTIVE CAMPUS SCHEMATIC // CLICK ANY PIN TO INSPECT VENUE
          </div>
          <span className="px-2.5 py-0.5 bg-warning-orange text-ink font-mono text-[11px] font-bold uppercase">
            CAMPUS SCHEMATIC
          </span>
        </div>

        <div className="relative w-full h-[360px] md:h-[420px] bg-ink border-2 border-line overflow-hidden select-none">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="w-full h-full opacity-35"
            aria-hidden="true"
          >
            {/* Grid & Building Outlines */}
            <rect x="18" y="20" width="24" height="40" fill="none" stroke="#00D9FF" strokeWidth="0.6" />
            <rect x="44" y="18" width="20" height="30" fill="none" stroke="#F5F000" strokeWidth="0.6" />
            <rect x="72" y="16" width="20" height="24" fill="none" stroke="#FF00A8" strokeWidth="0.6" />
            <rect x="60" y="54" width="32" height="34" fill="none" stroke="#21ED62" strokeWidth="0.6" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#2A2A2A" strokeWidth="0.4" strokeDasharray="2,2" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="#2A2A2A" strokeWidth="0.4" strokeDasharray="2,2" />
          </svg>

          {venues.map((v) => {
            const isSelected = selectedVenueId === v.id;
            const pinColor =
              v.readiness === 'issue'
                ? 'bg-warning-orange text-ink border-ink'
                : v.readiness === 'preparing'
                  ? 'bg-signal-yellow text-ink border-ink'
                  : 'bg-acid-green text-ink border-ink';

            return (
              <button
                key={v.id}
                onClick={() => setSelectedVenueId(v.id)}
                onDoubleClick={() => navigate(`/venues/${v.slug}`)}
                style={{ left: `${v.mapX ?? 50}%`, top: `${v.mapY ?? 50}%` }}
                className={clsx(
                  'absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 border-2 font-mono text-[10px] font-bold uppercase transition-transform',
                  pinColor,
                  isSelected && 'scale-110 ring-4 ring-signal-yellow z-20'
                )}
              >
                <span>● {v.name.replace(' (demo)', '')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Venues Cards Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {venues.map((v) => (
          <article
            key={v.id}
            className={clsx(
              'p-6 bg-ink-2 border-4 flex flex-col justify-between',
              v.readiness === 'issue'
                ? 'border-warning-orange shadow-hard-orange'
                : v.id === selectedVenueId
                  ? 'border-signal-yellow shadow-hard-pink'
                  : 'border-paper shadow-hard-cyan'
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2 py-0.5 bg-ink border border-line font-mono text-[10px] uppercase text-electric-cyan">
                  {v.venueType} · CAP {v.capacity || 100}
                </span>
                <StatusBadge status={v.readiness} />
              </div>

              <h2 className="text-display-m text-paper">
                <Link to={`/venues/${v.slug}`} className="hover:text-signal-yellow">
                  {v.name}
                </Link>
              </h2>
              <div className="font-mono text-xs text-muted-grey mt-1">
                {v.building} · {v.floor} · {v.roomOrArea}
              </div>

              {v.readinessNote && (
                <div className="mt-3 p-2.5 bg-warning-orange text-ink font-mono text-xs font-bold">
                  ⚠ {v.readinessNote}
                </div>
              )}

              <div className="mt-4 space-y-2 font-mono text-xs">
                <div className="p-2.5 bg-ink border border-line">
                  <span className="text-acid-green font-bold">NOW: </span>
                  {v.liveSession ? (
                    <Link
                      to={`/events/${v.liveSession.eventSlug}`}
                      className="text-paper hover:underline"
                    >
                      {v.liveSession.sessionTitle}
                    </Link>
                  ) : (
                    <span className="text-muted-grey">Clear / Standby</span>
                  )}
                </div>

                <div className="p-2.5 bg-ink border border-line">
                  <span className="text-signal-yellow font-bold">NEXT: </span>
                  {v.nextSession ? (
                    <Link
                      to={`/events/${v.nextSession.eventSlug}`}
                      className="text-paper hover:underline"
                    >
                      {v.nextSession.sessionTitle}
                    </Link>
                  ) : (
                    <span className="text-muted-grey">No pending sessions</span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-line flex items-center justify-between">
              <Link
                to={`/venues/${v.slug}`}
                className="font-mono text-xs font-bold text-signal-yellow hover:underline uppercase"
              >
                TIMETABLE & DIRECTIONS →
              </Link>
              <Stamp kind="DEMO" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 3. VENUE DETAIL PAGE (/venues/:slug)
// ============================================================================
export const VenueDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const state = useEuphoriaStore();
  const venue = selectPublicVenues(state).find((v) => v.slug === slug);

  if (!venue) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="font-display text-5xl text-danger-red">
          VENUE NOT FOUND
        </div>
        <Link
          to="/venues"
          className="mt-4 inline-block px-6 py-3 bg-signal-yellow text-ink font-mono text-xs font-bold uppercase"
        >
          ← BACK TO VENUES
        </Link>
      </div>
    );
  }

  const venueSessions = selectPublicSchedule(state).filter(
    (s) => s.venueId === venue.id || s.previousVenueId === venue.id
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10">
      <Link
        to="/venues"
        className="inline-flex items-center gap-2 font-mono text-xs text-signal-yellow hover:underline uppercase mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>BACK TO ALL VENUES</span>
      </Link>

      <div className="p-6 md:p-10 bg-ink-2 border-4 border-signal-yellow shadow-hard-cyan">
        <div className="flex items-center gap-3 flex-wrap mb-3">
          <StatusBadge status={venue.readiness} />
          <span className="px-2.5 py-1 bg-ink border border-line font-mono text-xs uppercase">
            {venue.venueType} · CAPACITY {venue.capacity}
          </span>
          <Stamp kind="DEMO" />
        </div>

        <h1 className="text-display-xl text-signal-yellow">{venue.name}</h1>
        <p className="mt-2 font-mono text-sm text-electric-cyan">
          {venue.building} · {venue.floor} · {venue.roomOrArea}
        </p>

        {venue.readinessNote && (
          <div className="mt-4 p-3 bg-warning-orange text-ink font-mono text-xs font-bold">
            ⚠ READINESS NOTE: {venue.readinessNote}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          <div className="p-4 bg-ink border-2 border-line">
            <div className="text-signal-yellow font-bold uppercase mb-1 flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" />
              <span>CAMPUS DIRECTIONS</span>
            </div>
            <p className="text-paper/85">{venue.directions}</p>
          </div>
          <div className="p-4 bg-ink border-2 border-line">
            <div className="text-electric-cyan font-bold uppercase mb-1 flex items-center gap-1.5">
              <Accessibility className="w-3.5 h-3.5" />
              <span>ACCESSIBILITY NOTES</span>
            </div>
            <p className="text-paper/85">
              {venue.accessibilityNotes || 'Standard ground/lift access available.'}
            </p>
          </div>
        </div>
      </div>

      <h2 className="mt-10 mb-4 text-display-m text-paper">
        VENUE TIMETABLE ({venueSessions.length} SESSIONS)
      </h2>
      <div className="space-y-3">
        {venueSessions.map((ses) => (
          <div
            key={ses.id}
            className="p-4 bg-ink-2 border-2 border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="font-mono text-xs text-signal-yellow">
                DAY 0{ses.dayNumber} ·{' '}
                {new Date(ses.startsAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
              <Link
                to={`/events/${ses.eventSlug}`}
                className="font-display text-2xl text-paper hover:text-signal-yellow"
              >
                {ses.sessionTitle}
              </Link>
              {ses.previousVenueId === venue.id && ses.venueId !== venue.id && (
                <div className="font-mono text-xs text-warning-orange">
                  ⚠ RELOCATED FROM THIS VENUE TO {ses.venueName.toUpperCase()}
                </div>
              )}
            </div>
            <StatusBadge status={ses.sessionStatus} />
          </div>
        ))}
      </div>
    </div>
  );
};

