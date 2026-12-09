import React, { useRef, useState } from 'react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Flame,
  MapPin,
  Megaphone,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { gsap, useGsapContext } from '../../animation/gsap';
import { FESTIVAL_CONFIG } from '../../config/festival.config';
import {
  selectPublicAnnouncements,
  selectPublicCategories,
  selectPublicEvents,
  selectPublicLeaderboard,
  selectPublicMatches,
  selectPublicSchedule,
  selectPublicVenues,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import { HorizontalGallery } from '../../components/domain/HorizontalGallery';
import { GlitchText, Marquee, SlideReveal } from '../../components/motion';
import {
  CategoryChip,
  CollageWindow,
  PatternArt,
  SkylineSvg,
  Stamp,
  StatusBadge,
  WarningLabel,
} from '../../components/primitives';

export const HomePage: React.FC = () => {
  const state = useEuphoriaStore();
  const heroRef = useRef<HTMLElement | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq_01');

  const publicEvents = selectPublicEvents(state);
  const featuredEvents = publicEvents.filter((e) => e.isFeatured);
  const categories = selectPublicCategories(state);
  const allMatches = selectPublicMatches(state);
  const liveMatches = allMatches.filter(
    (m) => m.matchStatus === 'live' || m.matchStatus === 'paused'
  );
  const schedule = selectPublicSchedule(state);
  const upcomingSessions = schedule
    .filter((s) => s.sessionStatus === 'live' || s.sessionStatus === 'scheduled')
    .slice(0, 6);
  const leaderboard = selectPublicLeaderboard(state).slice(0, 5);
  const venues = selectPublicVenues(state);
  const announcements = selectPublicAnnouncements(state).slice(0, 3);
  const sponsors = state.sponsors
    .filter((sp) => sp.isPublished)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const galleryPreview = state.mediaAssets
    .filter((m) => m.isPublished)
    .slice(0, 6);

  // Scene 1: Hero Entrance Choreography (design.md §16 G-01 & G-02)
  useGsapContext(
    heroRef,
    () => {
      const letters = heroRef.current?.querySelectorAll('[data-hero-letter]');
      const collage = heroRef.current?.querySelector('[data-hero-collage]');
      const meta = heroRef.current?.querySelector('[data-hero-meta]');

      if (letters && letters.length > 0) {
        gsap.fromTo(
          letters,
          {
            x: (i) => (i % 2 === 0 ? -90 : 90),
            skewX: (i) => (i % 2 === 0 ? -12 : 12),
            opacity: 0,
          },
          {
            x: 0,
            skewX: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.035,
            ease: 'power3.out',
          }
        );
      }

      if (collage) {
        gsap.fromTo(
          collage,
          { x: 70, rotate: 3, opacity: 0 },
          {
            x: 0,
            rotate: -1.5,
            opacity: 1,
            duration: 0.68,
            delay: 0.22,
            ease: 'power3.out',
          }
        );
      }

      if (meta) {
        gsap.fromTo(
          meta,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, delay: 0.35, ease: 'power3.out' }
        );
      }
    },
    []
  );

  const diffMs = new Date(state.demoNowIso).getTime() - state.festivalT0;
  const demoDay = Math.max(1, Math.min(4, Math.floor(diffMs / (24 * 3600 * 1000)) + 1));

  return (
    <div className="bg-ink text-paper">
      {/* =====================================================================
          SCENE 1: HERO (NEON BLACK × UGLY BY DESIGN, design.md §8 Scene 1)
      ===================================================================== */}
      <section
        ref={heroRef}
        className="relative flex flex-col justify-center overflow-hidden pt-6 pb-20 lg:pt-8 lg:pb-24 px-4 md:px-8 lg:px-12 border-b-4 border-line"
      >
        <div className="max-w-[1440px] w-full mx-auto z-content">
          {/* Top Meta Strip — tightly aligned directly above the Hero grid */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b-2 border-line">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 bg-signal-yellow text-ink font-mono text-xs font-bold uppercase tracking-widest border-2 border-ink">
                {FESTIVAL_CONFIG.institution.toUpperCase()}
              </span>
              <WarningLabel text="SIGNAL VS. NOISE // INTRA-COLLEGIATE FESTIVAL" />
            </div>

            <div className="font-mono text-xs text-muted-grey uppercase tracking-widest">
              WHAT&apos;S LIVE · WHERE · WHO WON
            </div>
          </div>

          {/* Main Composition: Giant Title + Fractured FESTIVAL.EXE Collage Frame */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start lg:items-center">
            <div className="lg:col-span-8 flex flex-col items-start">
              {/* EUPHORIA with aligned 27 badge/sub-mark */}
              <h1
                data-hero-letter
                className="inline-flex flex-col items-start select-none"
              >
                <GlitchText
                  text={FESTIVAL_CONFIG.name}
                  className="text-display-xxl text-signal-yellow leading-[0.82] tracking-tight"
                />
                <div className="mt-3 flex items-center gap-3 pl-1">
                  <GlitchText
                    text={`EDITION ${FESTIVAL_CONFIG.edition}`}
                    className="text-display-m text-signal-yellow leading-none tracking-tight"
                  />
                  <span className="px-2.5 py-1 bg-ink-2 text-electric-cyan border-2 border-electric-cyan font-mono text-xs font-bold uppercase tracking-widest">
                    DBCL · KURLA
                  </span>
                </div>
              </h1>

              {/* Hero CTA Row */}
              <div
                data-hero-meta
                className="mt-7 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/live"
                  className="min-h-[54px] px-7 py-3 bg-signal-yellow text-ink border-4 border-ink shadow-hard-pink font-mono text-sm font-bold uppercase tracking-wider inline-flex items-center gap-3 hover:-translate-y-1 transition-transform focus-ink"
                >
                  <span className="w-2.5 h-2.5 bg-ink animate-ping" aria-hidden="true" />
                  <span>SEE WHAT&apos;S LIVE ({liveMatches.length})</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>

                <Link
                  to="/schedule"
                  className="min-h-[54px] px-6 py-3 bg-ink-2 text-paper border-2 border-paper shadow-hard-cyan font-mono text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-ink-3 hover:-translate-y-1 transition-transform"
                >
                  <span>FULL SCHEDULE</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/events"
                  className="min-h-[54px] px-5 py-3 bg-hot-pink text-ink border-2 border-ink font-mono text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-signal-yellow transition-colors"
                >
                  <span>EXPLORE {publicEvents.length} EVENTS</span>
                </Link>
              </div>
            </div>

            {/* Right Fractured Collage Frame: FESTIVAL.EXE */}
            <div
              data-hero-collage
              className="lg:col-span-4 w-full will-change-transform"
            >
              <CollageWindow
                title="FESTIVAL.EXE // LIVE TELEMETRY"
                accent="pink"
              >
              <div className="space-y-3 font-mono text-xs">
                <div className="p-2.5 bg-ink border-2 border-acid-green flex items-center justify-between">
                  <span className="text-acid-green font-bold flex items-center gap-2">
                    <span className="w-2 h-2 bg-acid-green animate-ping" />
                    ACTIVE ARENAS
                  </span>
                  <span className="text-paper font-bold">
                    {liveMatches.length} LIVE NOW
                  </span>
                </div>

                {liveMatches.slice(0, 3).map((m) => (
                  <Link
                    key={m.id}
                    to={`/matches/${m.id}`}
                    className="block p-3 bg-ink border-2 border-line hover:border-signal-yellow transition-colors"
                  >
                    <div className="flex items-center justify-between text-[10px] text-muted-grey uppercase">
                      <span>{m.eventTitle} · {m.roundLabel}</span>
                      <span className="text-signal-yellow">{m.currentPeriod || 'LIVE'}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between font-bold text-sm text-paper">
                      <span className="truncate max-w-[120px]">
                        {m.sideA?.displayName || 'TBD'}
                      </span>
                      <span className="px-2 py-0.5 bg-ink-3 text-signal-yellow border border-line">
                        {m.sideA?.formattedScore ?? 0} – {m.sideB?.formattedScore ?? 0}
                      </span>
                      <span className="truncate max-w-[120px] text-right">
                        {m.sideB?.displayName || 'TBD'}
                      </span>
                    </div>
                  </Link>
                ))}

                <div className="pt-2 flex items-center justify-between text-[11px] text-warning-orange">
                  <span>⚠ CLICK AT YOUR OWN RISK</span>
                  <Link to="/admin/demo" className="underline hover:text-signal-yellow">
                    OPEN SIMULATOR →
                  </Link>
                </div>
              </div>
            </CollageWindow>
          </div>
          </div>
        </div>

        {/* Bottom Urban Skyline Silhouette Strip */}
        <SkylineSvg className="absolute bottom-0 left-0 right-0 text-warning-orange/25 h-16 md:h-20" />
      </section>

      {/* =====================================================================
          SCENE 2: LIVE STATUS STRIP (design.md §8 Scene 2)
      ===================================================================== */}
      <section
        aria-label="Currently Live Fixtures Strip"
        className="bg-ink-2 border-b-4 border-ink py-3 px-4 md:px-8"
      >
        <div className="max-w-[1440px] mx-auto flex items-center gap-4 overflow-x-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-acid-green text-ink border-2 border-ink font-mono text-xs font-bold uppercase shrink-0">
            <Activity className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>LIVE FEED</span>
          </span>

          {liveMatches.length === 0 ? (
            <span className="font-mono text-xs text-muted-grey uppercase">
              NO SIGNAL — NEXT UP: {upcomingSessions[0]?.sessionTitle || 'CHECK SCHEDULE'}
            </span>
          ) : (
            <div className="flex items-center gap-4 overflow-x-auto pb-1">
              {liveMatches.map((m) => (
                <Link
                  key={m.id}
                  to={`/matches/${m.id}`}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-ink border-2 border-line hover:border-signal-yellow font-mono text-xs whitespace-nowrap shrink-0"
                >
                  <span className="w-2 h-2 bg-acid-green" aria-hidden="true" />
                  <strong className="text-signal-yellow uppercase">{m.eventTitle}:</strong>
                  <span className="text-paper">
                    {m.sideA?.displayName} {m.sideA?.formattedScore}–{m.sideB?.formattedScore} {m.sideB?.displayName}
                  </span>
                  <span className="text-muted-grey">· {m.venueName}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SCENE 3: SIGNAL TICKER #1 (design.md §8 Scene 3)
      ===================================================================== */}
      <Marquee
        items={[
          'NO SIGNAL',
          'BREAK THE GRID',
          'EUPHORIA 27',
          'WELCOME TO THE CHAOS',
          'DBCL KURLA INTRA-COLLEGIATE FESTIVAL',
        ]}
        direction="left"
        variant="yellow"
        durationSec={28}
      />

      {/* =====================================================================
          SCENE 4: MANIFESTO (design.md §8 Scene 4)
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-2">
            <SlideReveal direction="left">
              <div className="text-display-xl text-paper">ONE CAMPUS.</div>
            </SlideReveal>
            <SlideReveal direction="right" delay={0.05}>
              <div className="text-display-xl text-signal-yellow">EVERY ECHO.</div>
            </SlideReveal>
            <SlideReveal direction="left" delay={0.1}>
              <div className="text-display-xl text-hot-pink">ONE LOUD</div>
            </SlideReveal>
            <SlideReveal direction="right" delay={0.15}>
              <div className="text-display-xl text-electric-cyan">FESTIVAL.</div>
            </SlideReveal>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 bg-ink-2 border-4 border-paper shadow-hard-pink">
              <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
                // MANIFESTO · {FESTIVAL_CONFIG.shortInstitution}
              </div>
              <p className="text-base text-paper/90 leading-relaxed">
                Four days of street dance ciphers, floodlit turf knockouts, rapid
                indoor rallies, and LAN brackets. Zero fluff — every live score,
                venue change, bracket advancement, and department point is tracked
                in real time.
              </p>
              <div className="mt-6 pt-4 border-t-2 border-line grid grid-cols-2 gap-3 font-mono text-xs">
                <div>
                  <div className="text-muted-grey">EVENTS</div>
                  <div className="text-2xl font-display text-signal-yellow">
                    {publicEvents.length} ARENAS
                  </div>
                </div>
                <div>
                  <div className="text-muted-grey">DEPARTMENTS</div>
                  <div className="text-2xl font-display text-electric-cyan">
                    07 DEPTS
                  </div>
                </div>
              </div>
            </div>

            <div className="inline-block px-4 py-2 bg-acid-green text-ink border-2 border-ink font-mono text-xs font-bold uppercase rotate-2 shadow-hard-ink">
              ★ VERIFIED DBCL STUDENT PARTICIPATION
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 5: PINNED HORIZONTAL EVENTS GALLERY (design.md §8 Scene 5)
      ===================================================================== */}
      <HorizontalGallery
        events={featuredEvents.length >= 6 ? featuredEvents : publicEvents}
        categories={categories}
        sessions={state.sessions}
        venues={state.venues}
        matches={state.matches}
      />

      {/* =====================================================================
          SCENE 6: SIGNAL TICKER #2 REVERSE
      ===================================================================== */}
      <Marquee
        items={[
          'MADE TO DISRUPT',
          'WHO IS WINNING?',
          'PROVISIONAL TO OFFICIAL',
          '7 SCORING MODES',
          'EUPHORIA 27',
        ]}
        direction="right"
        variant="pink"
        durationSec={26}
      />

      {/* =====================================================================
          SCENE 7: FRACTURED INTERFACE FEATURE (design.md §8 Scene 7)
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <WarningLabel text="INTERFACE CORRUPTED // LIVE SYSTEM WIDGETS" className="mb-3" />
            <h2
              data-text="COMMAND MATRIX"
              className="rgb-split text-display-l text-signal-yellow"
            >
              COMMAND MATRIX
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-grey max-w-md uppercase">
            REAL WORKING MINI-WIDGETS PULLED DIRECTLY FROM THE FESTIVAL DOMAIN ENGINE. CLICK ANY WINDOW TO EXPAND.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Window 1: LEADERBOARD.EXE */}
          <SlideReveal direction="left" className="lg:col-span-5 lg:-rotate-1">
            <CollageWindow
              title="LEADERBOARD.EXE // TOP-5 COHORTS"
              accent="yellow"
            >
              <div className="space-y-2.5">
                {leaderboard.map((row) => (
                  <div
                    key={row.cohortId}
                    className="p-2.5 bg-ink border-2 border-line flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl text-signal-yellow w-8">
                        #{row.rank}
                      </span>
                      <div>
                        <div className="font-sans font-bold text-sm text-paper">
                          {row.cohortName}
                        </div>
                        <div className="font-mono text-[10px] text-muted-grey">
                          {row.goldCount}G · {row.silverCount}S · {row.bronzeCount}B
                          {row.isTied ? ' · TIED' : ''}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono font-bold text-lg text-signal-yellow">
                      {row.totalPoints} PTS
                    </div>
                  </div>
                ))}

                <Link
                  to="/leaderboard"
                  className="mt-3 w-full py-2.5 bg-signal-yellow text-ink border-2 border-ink font-mono text-xs font-bold uppercase flex items-center justify-center gap-2 hover:bg-paper"
                >
                  <Trophy className="w-4 h-4" />
                  <span>OPEN FULL LEADERBOARD & BREAKDOWN →</span>
                </Link>
              </div>
            </CollageWindow>
          </SlideReveal>

          {/* Window 2: NEXT_UP.TXT */}
          <SlideReveal direction="up" delay={0.08} className="lg:col-span-4 lg:rotate-1">
            <CollageWindow title="NEXT_UP.TXT // ACTIVE TIMETABLE" accent="cyan">
              <div className="space-y-2.5 font-mono text-xs">
                {upcomingSessions.slice(0, 4).map((ses) => (
                  <div
                    key={ses.id}
                    className="p-2.5 bg-ink border-2 border-line flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-electric-cyan font-bold">
                        DAY 0{ses.dayNumber} ·{' '}
                        {new Date(ses.startsAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <StatusBadge status={ses.sessionStatus} />
                    </div>
                    <Link
                      to={`/events/${ses.eventSlug}`}
                      className="font-sans font-bold text-sm text-paper hover:text-signal-yellow"
                    >
                      {ses.sessionTitle}
                    </Link>
                    <div className="text-[11px] text-muted-grey flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-signal-yellow" />
                      <span>{ses.venueName}</span>
                    </div>
                  </div>
                ))}

                <Link
                  to="/schedule"
                  className="mt-2 w-full py-2.5 bg-electric-cyan text-ink border-2 border-ink font-mono text-xs font-bold uppercase flex items-center justify-center gap-2"
                >
                  <span>FULL 4-DAY TIMETABLE →</span>
                </Link>
              </div>
            </CollageWindow>
          </SlideReveal>

          {/* Window 3: VENUE_FINDER.APP */}
          <SlideReveal direction="right" delay={0.14} className="lg:col-span-3 lg:-rotate-1">
            <CollageWindow title="VENUE_FINDER.APP" accent="green">
              <div className="space-y-2 font-mono text-xs">
                {venues.slice(0, 5).map((v) => (
                  <Link
                    key={v.id}
                    to={`/venues/${v.slug}`}
                    className="block p-2.5 bg-ink border-2 border-line hover:border-acid-green"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-paper truncate">{v.name}</span>
                      <StatusBadge status={v.readiness} />
                    </div>
                    <div className="mt-1 text-[10px] text-muted-grey truncate">
                      {v.liveSession
                        ? `NOW: ${v.liveSession.sessionTitle}`
                        : v.nextSession
                          ? `NEXT: ${v.nextSession.sessionTitle}`
                          : `${v.building} · ${v.floor}`}
                    </div>
                  </Link>
                ))}

                <Link
                  to="/venues"
                  className="mt-2 w-full py-2.5 bg-acid-green text-ink border-2 border-ink font-mono text-xs font-bold uppercase flex items-center justify-center gap-2"
                >
                  <span>CAMPUS MAP & VENUES →</span>
                </Link>
              </div>
            </CollageWindow>
          </SlideReveal>
        </div>
      </section>

      {/* =====================================================================
          SCENE 8: SCHEDULE TEASER (design.md §8 Scene 8)
      ===================================================================== */}
      <section className="bg-ink-2 border-y-4 border-line py-20">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-mono text-xs font-bold text-electric-cyan uppercase tracking-widest mb-2">
                // SCENE 08 · LIVE & UPCOMING SESSIONS
              </div>
              <h2 className="text-display-l text-paper">PULSE TIMETABLE</h2>
            </div>
            <Link
              to="/schedule"
              className="inline-flex items-center gap-2 px-5 py-3 bg-signal-yellow text-ink border-2 border-ink shadow-hard-pink font-mono text-xs font-bold uppercase"
            >
              <span>FULL SCHEDULE & .ICS EXPORT</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y-4 divide-line border-y-4 border-line">
            {upcomingSessions.map((ses, idx) => (
              <SlideReveal
                key={ses.id}
                direction={idx % 2 === 0 ? 'left' : 'right'}
                className="py-5 px-3 hover:bg-ink-3 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="font-mono text-sm font-bold text-signal-yellow w-36 shrink-0">
                    <div>DAY 0{ses.dayNumber}</div>
                    <div className="text-paper">
                      {new Date(ses.startsAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      –{' '}
                      {new Date(ses.endsAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <CategoryChip
                        name={ses.categoryName}
                        accent={ses.categoryAccent}
                      />
                      {ses.lastScheduleChangeAt && <Stamp kind="UPDATED" />}
                    </div>
                    <Link
                      to={`/events/${ses.eventSlug}`}
                      className="text-display-m text-paper hover:text-signal-yellow"
                    >
                      {ses.sessionTitle}
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <div className="px-3 py-1.5 bg-ink border-2 border-line font-mono text-xs">
                    {ses.previousVenueName && (
                      <span className="line-through text-muted-grey mr-2">
                        {ses.previousVenueName}
                      </span>
                    )}
                    <span className="text-electric-cyan">{ses.venueName}</span>
                  </div>
                  <StatusBadge status={ses.sessionStatus} />
                </div>
              </SlideReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 9: ANNOUNCEMENTS + GALLERY STRIP + SPONSORS (design.md §8 Scene 9)
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-20 space-y-20">
        {/* Announcements */}
        <div>
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2 className="text-display-l text-paper flex items-center gap-3">
              <Megaphone className="w-8 h-8 text-warning-orange" />
              <span>SIGNAL DISPATCHES</span>
            </h2>
            <Link
              to="/announcements"
              className="font-mono text-xs font-bold text-signal-yellow uppercase hover:underline"
            >
              ALL ANNOUNCEMENTS →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {announcements.map((ann) => (
              <article
                key={ann.id}
                className={clsx(
                  'p-5 bg-ink-2 border-4 flex flex-col justify-between',
                  ann.priority === 'urgent'
                    ? 'border-warning-orange shadow-hard-orange'
                    : ann.priority === 'important'
                      ? 'border-hot-pink shadow-hard-pink'
                      : 'border-paper shadow-hard-cyan'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={clsx(
                        'px-2 py-0.5 font-mono text-[10px] font-bold uppercase',
                        ann.priority === 'urgent'
                          ? 'bg-warning-orange text-ink'
                          : ann.priority === 'important'
                            ? 'bg-hot-pink text-ink'
                            : 'bg-signal-yellow text-ink'
                      )}
                    >
                      {ann.priority} // {ann.scopeType}
                    </span>
                    <Stamp kind="DEMO" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-paper leading-snug">
                    {ann.title}
                  </h3>
                  <p className="mt-2 text-sm text-paper/80 leading-relaxed">
                    {ann.body}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-line font-mono text-[11px] text-muted-grey flex items-center justify-between">
                  <span>
                    <Clock className="w-3 h-3 inline mr-1" />
                    {ann.publishAt
                      ? new Date(ann.publishAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'PUBLISHED'}
                  </span>
                  <span className="text-signal-yellow">DISPATCH</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Gallery Pattern Art Strip */}
        <div>
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-display-m text-paper">
              EUPHORIA 27 // VISUAL REEL
            </h2>
            <Link
              to="/gallery"
              className="font-mono text-xs font-bold text-electric-cyan uppercase hover:underline"
            >
              FULL GALLERY ({state.mediaAssets.filter((m) => m.isPublished).length}) →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryPreview.map((item) => (
              <div
                key={item.id}
                className="border-4 border-ink shadow-hard-yellow bg-ink-2"
              >
                <PatternArt
                  patternId={item.srcOrPatternId}
                  label={item.caption?.split('—')[1]?.trim() || 'EUPHORIA 27'}
                  className="h-48"
                />
                <div className="p-3 bg-ink font-mono text-xs text-paper flex items-center justify-between">
                  <span className="truncate">{item.caption}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Undistorted Solid Paper Sponsor Strip */}
        <div className="p-6 md:p-8 bg-paper text-ink border-4 border-ink shadow-hard-yellow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b-2 border-ink">
            <span className="font-mono text-xs font-bold uppercase tracking-widest">
              OFFICIAL PARTNERS & SPONSORS
            </span>
            <span className="px-2 py-0.5 bg-ink text-signal-yellow font-mono text-[10px] font-bold uppercase">
              UNDISTORTED STRIP
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sponsors.map((sp) => (
              <div
                key={sp.id}
                className="p-4 bg-white border-2 border-ink flex flex-col justify-between"
              >
                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-ink text-paper self-start">
                  {sp.tier} PARTNER
                </span>
                <div className="mt-3 font-display text-2xl uppercase tracking-wide text-ink">
                  {sp.name}
                </div>
                <div className="mt-1 font-mono text-[10px] text-ink/70">
                  {sp.logoText}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 10: REGISTRATION CTA
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-12">
        <SlideReveal direction="up">
          <div className="p-8 md:p-14 bg-hot-pink text-ink border-4 border-ink shadow-hard-yellow relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-ink text-signal-yellow font-mono text-xs font-bold uppercase mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>STUDENT PORTAL & REGISTRATION</span>
                </div>
                <h2 className="text-display-xl text-ink leading-none">
                  GET YOUR PASS // ENTER THE SYSTEM
                </h2>
                <p className="mt-4 font-sans font-bold text-lg text-ink max-w-2xl">
                  Register for open individual or team events, manage your team
                  roster before lock, or inspect your personal match schedule in
                  My Euphoria.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-4 shrink-0">
                <Link
                  to="/events"
                  className="min-h-[56px] px-8 py-4 bg-signal-yellow text-ink border-4 border-ink shadow-hard-ink-lg font-mono text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-3 hover:-translate-y-1 transition-transform"
                >
                  <span>REGISTER FOR EVENTS</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </Link>
                <Link
                  to="/my-euphoria"
                  className="min-h-[52px] px-6 py-3 bg-ink text-paper border-2 border-ink font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:text-signal-yellow"
                >
                  <span>OPEN MY EUPHORIA PORTAL →</span>
                </Link>
              </div>
            </div>
          </div>
        </SlideReveal>
      </section>

      {/* =====================================================================
          SCENE 11: FAQ ACCORDION (design.md §8 Scene 11 & §16 G-14)
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-16">
        <div className="mb-8">
          <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-2">
            // KNOWLEDGE BASE
          </div>
          <h2 className="text-display-l text-paper">FREQUENTLY ASKED QUESTIONS</h2>
        </div>

        <div className="divide-y-2 divide-line border-2 border-line bg-ink-2">
          {state.faqs
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-ink-3 transition-colors"
                  >
                    <span className="font-sans font-bold text-base md:text-lg text-paper">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={clsx(
                        'w-5 h-5 text-signal-yellow shrink-0 transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-sm text-paper/85 leading-relaxed border-t border-line bg-ink">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
};

