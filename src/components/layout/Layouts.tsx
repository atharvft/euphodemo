import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Award,
  Calendar,
  ChevronDown,
  Clock,
  Eye,
  FileText,
  Flame,
  Gavel,
  LayoutDashboard,
  Layers,
  MapPin,
  Megaphone,
  Menu,
  Search,
  Settings,
  Shield,
  Sliders,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ScrollTrigger } from '../../animation/gsap';
import { FESTIVAL_CONFIG } from '../../config/festival.config';
import { getPrimaryRole } from '../../domain/permissions';
import {
  selectPublicAnnouncements,
  selectPublicEvents,
  selectPublicMatches,
  selectPublicVenues,
} from '../../selectors/public';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';
import { GlobalOverlays, Marquee } from '../motion';
import { Stamp } from '../primitives';

// ============================================================================
// 1. PUBLIC LAYOUT (TopNav, UrgentBanner, SearchPalette, Mobile Nav, Footer)
// ============================================================================
export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [urgentDismissed, setUrgentDismissed] = useState(false);

  const state = useEuphoriaStore();
  const liveMatches = selectPublicMatches(state).filter(
    (m) => m.matchStatus === 'live' || m.matchStatus === 'paused'
  );
  const urgentAnn = selectPublicAnnouncements(state).find(
    (a) => a.priority === 'urgent'
  );
  const currentPersona = state.profiles.find((p) => p.id === state.currentUserId);
  const publicEvents = selectPublicEvents(state);
  const publicVenues = selectPublicVenues(state);

  // Close menus & refresh ScrollTrigger on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMoreOpen(false);
    setSearchOpen(false);
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(id);
  }, [location.pathname]);

  // Keyboard shortcut Cmd/Ctrl+K for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navLinks = [
    { to: '/events', label: 'EVENTS' },
    { to: '/live', label: 'LIVE' },
    { to: '/schedule', label: 'SCHEDULE' },
    { to: '/venues', label: 'VENUES' },
    { to: '/leaderboard', label: 'LEADERBOARD' },
    { to: '/results', label: 'RESULTS' },
  ];

  const moreLinks = [
    { to: '/announcements', label: 'ANNOUNCEMENTS' },
    { to: '/gallery', label: 'GALLERY & MEDIA' },
    { to: '/about', label: 'ABOUT & SPONSORS' },
    { to: '/my-euphoria', label: 'MY EUPHORIA (PORTAL)' },
    { to: '/admin', label: 'ADMIN CONSOLE' },
  ];

  const matchingEvents = searchQuery.trim()
    ? publicEvents.filter(
        (e) =>
          e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : publicEvents.slice(0, 5);

  const matchingVenues = searchQuery.trim()
    ? publicVenues.filter((v) =>
        v.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-ink text-paper pb-14 lg:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-toast focus:px-4 focus:py-2 focus:bg-signal-yellow focus:text-ink focus:font-mono focus:font-bold"
      >
        SKIP TO MAIN CONTENT
      </a>

      <GlobalOverlays />

      {/* FIXED DESKTOP & MOBILE TOP BAR (design.md §7) */}
      <header className="sticky top-0 z-nav h-14 lg:h-16 bg-ink border-b-2 border-line px-4 lg:px-8 flex items-center justify-between gap-4">
        {/* Left Wordmark */}
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="group inline-flex items-baseline gap-1.5 font-display text-2xl lg:text-3xl tracking-tight text-signal-yellow"
          >
            <span
              data-text={FESTIVAL_CONFIG.name}
              className="rgb-split"
            >
              {FESTIVAL_CONFIG.name}
            </span>
            <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-hot-pink text-ink">
              {FESTIVAL_CONFIG.edition}
            </span>
          </Link>
        </div>

        {/* Centre Nav Links (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2 font-mono text-xs font-bold uppercase tracking-wider"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                clsx(
                  'px-3 py-2 transition-colors relative',
                  isActive
                    ? 'text-signal-yellow after:absolute after:bottom-0 after:left-2 after:right-2 after:h-1 after:bg-signal-yellow'
                    : 'text-paper hover:text-signal-yellow'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}

          {/* MORE Dropdown */}
          <div className="relative">
            <button
              onClick={() => setMoreOpen((o) => !o)}
              aria-expanded={moreOpen}
              className="px-3 py-2 text-paper hover:text-signal-yellow inline-flex items-center gap-1"
            >
              <span>MORE</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-ink-2 border-2 border-signal-yellow shadow-hard-pink py-1 z-nav">
                {moreLinks.map((m) => (
                  <Link
                    key={m.to}
                    to={m.to}
                    className="block px-4 py-2.5 font-mono text-xs text-paper hover:bg-signal-yellow hover:text-ink font-bold"
                  >
                    {m.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls: LIVE NOW chip, Search, Role/Login chip, Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/live"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-acid-green text-ink border-2 border-ink font-mono text-xs font-bold uppercase tracking-wider shadow-hard-ink hover:-translate-y-0.5 transition-transform focus-ink"
          >
            <span className="w-2 h-2 bg-ink animate-ping" aria-hidden="true" />
            <span>LIVE ({liveMatches.length})</span>
          </Link>

          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search events and venues"
            className="p-2 bg-ink-2 text-paper border-2 border-line hover:border-signal-yellow"
            title="Search (Cmd/Ctrl + K)"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            to="/login"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink-2 text-signal-yellow border-2 border-signal-yellow font-mono text-xs font-bold uppercase hover:bg-signal-yellow hover:text-ink transition-colors"
            title="Switch Role Persona"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span className="max-w-[130px] truncate">
              {currentPersona
                ? currentPersona.fullName
                : 'PUBLIC'}
            </span>
          </Link>

          <Link
            to="/admin"
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 bg-hot-pink text-ink border-2 border-ink font-mono text-xs font-bold uppercase hover:bg-signal-yellow transition-colors"
          >
            <span>ADMIN</span>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 bg-signal-yellow text-ink border-2 border-ink font-bold"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* URGENT BANNER (design.md §7) */}
      {urgentAnn && !urgentDismissed && (
        <div
          role="status"
          className="bg-warning-orange text-ink border-b-2 border-ink px-4 lg:px-8 py-2 flex items-center justify-between gap-4 z-banner"
        >
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
            <span>{urgentAnn.title}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/announcements"
              className="font-mono text-xs font-bold underline uppercase"
            >
              DETAILS →
            </Link>
            <button
              onClick={() => setUrgentDismissed(true)}
              aria-label="Dismiss urgent banner"
              className="p-0.5 hover:bg-ink hover:text-warning-orange"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ROUTE TRANSITION HOST + MAIN CONTENT */}
      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FOOTER WITH OVERSIZED WORDMARK & SLOW TICKER (design.md §8 Scene 11) */}
      <footer className="bg-ink border-t-4 border-line mt-20">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b-2 border-line">
            <div className="md:col-span-5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-signal-yellow text-ink font-mono text-xs font-bold uppercase mb-3">
                <span>{FESTIVAL_CONFIG.shortInstitution}</span>
                <span>//</span>
                <span>EDITION {FESTIVAL_CONFIG.edition}</span>
              </div>
              <p className="text-paper/85 text-sm max-w-md leading-relaxed">
                {FESTIVAL_CONFIG.descriptor} at {FESTIVAL_CONFIG.institution}.
                Live schedules, venues, brackets, and official results hub.
              </p>
              <div className="mt-4 flex items-center gap-2 font-mono text-xs text-muted-grey">
                <span>IG: {FESTIVAL_CONFIG.contact.instagram}</span>
                <span>·</span>
                <span>{FESTIVAL_CONFIG.contact.email}</span>
              </div>
            </div>

            <div className="md:col-span-3">
              <div className="font-mono text-xs font-bold text-signal-yellow uppercase tracking-widest mb-3">
                FESTIVAL HUB
              </div>
              <ul className="space-y-2 font-mono text-xs">
                <li><Link to="/events" className="hover:text-signal-yellow">EVENTS DIRECTORY</Link></li>
                <li><Link to="/live" className="hover:text-signal-yellow">LIVE ARENA ({liveMatches.length} LIVE)</Link></li>
                <li><Link to="/schedule" className="hover:text-signal-yellow">TIMETABLE & SCHEDULE</Link></li>
                <li><Link to="/venues" className="hover:text-signal-yellow">CAMPUS VENUES & MAP</Link></li>
                <li><Link to="/leaderboard" className="hover:text-signal-yellow">COHORT LEADERBOARD</Link></li>
                <li><Link to="/results" className="hover:text-signal-yellow">OFFICIAL RESULTS ARCHIVE</Link></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <div className="font-mono text-xs font-bold text-hot-pink uppercase tracking-widest mb-3">
                PORTALS & OPERATIONS
              </div>
              <ul className="space-y-2 font-mono text-xs">
                <li><Link to="/my-euphoria" className="hover:text-signal-yellow">PARTICIPANT PORTAL (/MY-EUPHORIA)</Link></li>
                <li><Link to="/login" className="hover:text-signal-yellow">ROLE SWITCHER / LOGIN</Link></li>
                <li><Link to="/admin" className="hover:text-signal-yellow">ADMIN OPERATIONS DASHBOARD</Link></li>
                <li><Link to="/admin/scoring" className="hover:text-signal-yellow">SCOREKEEPER LIVE CONSOLE</Link></li>
                <li><Link to="/admin/judging" className="hover:text-signal-yellow">JUDGE RUBRIC SHEETS</Link></li>
                <li><Link to="/admin/demo" className="hover:text-signal-yellow">FESTIVAL CLOCK & LIVE SIMULATOR</Link></li>
              </ul>
            </div>
          </div>

          {/* Giant Oversized Wordmark */}
          <div className="pt-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4 select-none">
            <div
              data-text={`EUPHORIA ✕ ${FESTIVAL_CONFIG.edition}`}
              className="rgb-split text-display-xl text-signal-yellow leading-none"
            >
              EUPHORIA ✕ {FESTIVAL_CONFIG.edition}
            </div>
            <div className="font-mono text-xs text-muted-grey uppercase tracking-widest">
              NEON BLACK × UGLY BY DESIGN · DBCL KURLA
            </div>
          </div>
        </div>

        <Marquee
          items={[
            `EUPHORIA ${FESTIVAL_CONFIG.edition}`,
            'DON BOSCO CENTRE FOR LEARNING · KURLA',
            'LIVE ARENA & SCORES',
            'WHAT IS LIVE · WHERE · WHO WON',
          ]}
          variant="dark"
          durationSec={38}
        />
      </footer>

      {/* MOBILE SLIDE-IN NAVIGATION PANEL (design.md §7 & §16 G-16) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-toast lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-ink/80"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[88%] max-w-sm bg-ink-2 border-l-4 border-signal-yellow h-full p-6 flex flex-col justify-between overflow-y-auto z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b-2 border-line">
                <span className="font-display text-3xl text-signal-yellow">
                  EUPHORIA {FESTIVAL_CONFIG.edition}
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 bg-danger-red text-ink border-2 border-ink font-bold"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-2">
                {[...navLinks, ...moreLinks].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="min-h-[52px] px-4 flex items-center justify-between bg-ink border-2 border-line hover:border-signal-yellow font-display text-2xl uppercase tracking-wide text-paper"
                  >
                    <span>{item.label}</span>
                    <span className="text-signal-yellow">→</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-8 pt-4 border-t-2 border-line">
              <Link
                to="/login"
                className="w-full min-h-[48px] px-4 py-2 bg-signal-yellow text-ink border-2 border-ink font-mono text-xs font-bold uppercase flex items-center justify-between"
              >
                <span>ROLE: {currentPersona?.fullName || 'PUBLIC'}</span>
                <span>SWITCH →</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE FIXED BOTTOM QUICK BAR (design.md §7) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 h-14 bg-ink border-t-2 border-signal-yellow z-nav grid grid-cols-4 font-mono text-[11px] font-bold uppercase"
      >
        <NavLink
          to="/live"
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'bg-signal-yellow text-ink' : 'text-paper'
            )
          }
        >
          <Activity className="w-4 h-4" />
          <span>LIVE ({liveMatches.length})</span>
        </NavLink>
        <NavLink
          to="/schedule"
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'bg-signal-yellow text-ink' : 'text-paper'
            )
          }
        >
          <Calendar className="w-4 h-4" />
          <span>SCHEDULE</span>
        </NavLink>
        <NavLink
          to="/events"
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'bg-signal-yellow text-ink' : 'text-paper'
            )
          }
        >
          <Flame className="w-4 h-4" />
          <span>EVENTS</span>
        </NavLink>
        <NavLink
          to="/venues"
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'bg-signal-yellow text-ink' : 'text-paper'
            )
          }
        >
          <MapPin className="w-4 h-4" />
          <span>VENUES</span>
        </NavLink>
      </nav>

      {/* QUICK SEARCH PALETTE MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 z-toast bg-ink/85 flex items-start justify-center pt-20 px-4">
          <div className="w-full max-w-xl bg-ink-2 border-4 border-signal-yellow shadow-hard-pink p-5">
            <div className="flex items-center justify-between pb-3 border-b-2 border-line">
              <span className="font-mono text-xs font-bold text-signal-yellow uppercase">
                QUICK SIGNAL SEARCH // EVENTS & VENUES
              </span>
              <button
                onClick={() => setSearchOpen(false)}
                className="p-1 text-muted-grey hover:text-paper"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Football, Valorant, Group Dance, Auditorium..."
              className="mt-3 w-full px-4 py-3 bg-ink-3 border-2 border-line text-paper font-mono text-sm focus:border-signal-yellow"
            />
            <div className="mt-4 max-h-72 overflow-y-auto space-y-2">
              {matchingEvents.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/events/${ev.slug}`);
                  }}
                  className="w-full text-left p-3 bg-ink border border-line hover:border-signal-yellow flex items-center justify-between"
                >
                  <div>
                    <div className="font-sans font-bold text-sm text-paper">
                      {ev.title}
                    </div>
                    <div className="font-mono text-[11px] text-muted-grey uppercase">
                      {ev.competitionFormat} · {ev.participationMode}
                    </div>
                  </div>
                  <span className="font-mono text-xs text-signal-yellow">
                    EVENT →
                  </span>
                </button>
              ))}
              {matchingVenues.map((v) => (
                <button
                  key={v.id}
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/venues/${v.slug}`);
                  }}
                  className="w-full text-left p-3 bg-ink border border-line hover:border-electric-cyan flex items-center justify-between"
                >
                  <div>
                    <div className="font-sans font-bold text-sm text-paper">
                      {v.name}
                    </div>
                    <div className="font-mono text-[11px] text-muted-grey uppercase">
                      {v.building} · {v.floor}
                    </div>
                  </div>
                  <span className="font-mono text-xs text-electric-cyan">
                    VENUE →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. ADMIN LAYOUT (Sidebar, Role Switcher, Demo Clock, Hazard Banner)
// ============================================================================
export const AdminLayout: React.FC = () => {
  const state = useEuphoriaStore();
  const currentPersona = state.profiles.find((p) => p.id === state.currentUserId);
  const currentRoles = state.userRoles.filter((r) => r.userId === state.currentUserId);
  const primaryRole = getPrimaryRole(currentRoles);

  const pendingRegCount = state.entries.filter(
    (e) => e.registrationStatus === 'pending'
  ).length;
  const pendingResultsCount = state.results.filter(
    (r) => r.resultStatus === 'draft' || r.resultStatus === 'approved'
  ).length;
  const liveMatchCount = state.matches.filter(
    (m) => m.matchStatus === 'live' || m.matchStatus === 'paused'
  ).length;

  // Staff personas for the instant role switcher dropdown
  const personaOptions = state.profiles.filter((p) => p.personaLabel);

  const navGroups = [
    {
      group: 'OPERATIONS',
      items: [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
        {
          to: '/admin/scoring',
          label: 'Scorekeeper Console',
          icon: Activity,
          badge: liveMatchCount,
        },
        { to: '/admin/judging', label: 'Judge Sheets', icon: Gavel },
        {
          to: '/admin/results',
          label: 'Results Approval',
          icon: Award,
          badge: pendingResultsCount,
        },
        { to: '/admin/leaderboard', label: 'Leaderboard Rules', icon: Trophy },
      ],
    },
    {
      group: 'SETUP',
      items: [
        { to: '/admin/events', label: 'Events', icon: Flame },
        { to: '/admin/categories', label: 'Categories', icon: Layers },
        { to: '/admin/venues', label: 'Venues', icon: MapPin },
        { to: '/admin/schedule', label: 'Schedule & Sessions', icon: Calendar },
        { to: '/admin/fixtures', label: 'Fixtures & Brackets', icon: Settings },
      ],
    },
    {
      group: 'PEOPLE',
      items: [
        {
          to: '/admin/registrations',
          label: 'Registrations Queue',
          icon: FileText,
          badge: pendingRegCount,
        },
        { to: '/admin/participants', label: 'Participants & Teams', icon: Users },
        { to: '/admin/users', label: 'Users & Role Scopes', icon: Shield },
      ],
    },
    {
      group: 'CONTENT & SYSTEM',
      items: [
        { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
        { to: '/admin/cms', label: 'CMS (Sponsors/Gallery/FAQ)', icon: Eye },
        { to: '/admin/audit', label: 'Audit Trail', icon: Clock },
        { to: '/admin/demo', label: 'System Controls', icon: Sliders },
      ],
    },
  ];

  const diffMs = new Date(state.demoNowIso).getTime() - state.festivalT0;
  const demoDay = Math.max(1, Math.min(4, Math.floor(diffMs / (24 * 3600 * 1000)) + 1));
  const demoTimeStr = new Date(state.demoNowIso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="min-h-screen flex flex-col bg-ink text-paper">
      <GlobalOverlays />

      {/* Top Hazard Banner */}
      <div className="bg-hazard-yellow px-4 py-1 border-b-2 border-ink flex items-center justify-center">
        <span className="px-3 py-0.5 bg-ink text-signal-yellow font-mono text-[11px] font-bold uppercase tracking-widest">
          OPERATIONS CONSOLE · REAL-TIME LOCALSTORAGE + BROADCASTCHANNEL SYNC
        </span>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* LEFT SIDEBAR (240px on Desktop, horizontal scrollable bar on mobile) */}
        <aside className="w-full lg:w-64 bg-ink border-b-2 lg:border-b-0 lg:border-r-2 border-line shrink-0 flex flex-col justify-between">
          <div>
            <div className="p-4 border-b-2 border-line flex items-center justify-between">
              <Link to="/admin" className="flex items-baseline gap-2">
                <span className="font-display text-2xl text-signal-yellow tracking-tight">
                  EUPHORIA
                </span>
                <span className="px-1.5 py-0.5 bg-ink-3 text-electric-cyan border border-electric-cyan font-mono text-[10px] font-bold">
                  OPS {FESTIVAL_CONFIG.edition}
                </span>
              </Link>
              <Stamp kind="DEMO" />
            </div>

            <nav
              aria-label="Admin Sidebar"
              className="p-3 space-y-5 overflow-x-auto lg:overflow-x-visible"
            >
              {navGroups.map((grp) => (
                <div key={grp.group}>
                  <div className="px-2 mb-1.5 font-mono text-[10px] font-bold text-muted-grey uppercase tracking-widest">
                    {grp.group}
                  </div>
                  <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          end={item.end}
                          className={({ isActive }) =>
                            clsx(
                              'min-h-[40px] px-3 py-2 flex items-center justify-between gap-2 font-mono text-xs transition-colors whitespace-nowrap border-l-4',
                              isActive
                                ? 'bg-ink-3 text-signal-yellow border-l-signal-yellow font-bold'
                                : 'text-paper/85 border-l-transparent hover:bg-ink-2 hover:text-paper'
                            )
                          }
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{item.label}</span>
                          </div>
                          {typeof item.badge === 'number' && item.badge > 0 && (
                            <span className="px-1.5 py-0.2 bg-hot-pink text-ink font-mono text-[10px] font-bold">
                              {item.badge}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          <div className="hidden lg:block p-4 border-t-2 border-line bg-ink-2 font-mono text-[11px] text-muted-grey">
            <div>ACTIVE ROLE: <strong className="text-signal-yellow uppercase">{primaryRole}</strong></div>
            <div className="mt-1">SYNC: <strong className="text-acid-green">{state.lastSyncedSource}</strong></div>
          </div>
        </aside>

        {/* RIGHT MAIN WORKSPACE */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* ADMIN TOP BAR */}
          <header className="bg-ink-2 border-b-2 border-line px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Role Switcher Dropdown */}
            <div className="flex items-center gap-2 flex-wrap">
              <label
                htmlFor="admin-role-switcher"
                className="font-mono text-xs font-bold text-muted-grey uppercase"
              >
                VIEWING AS:
              </label>
              <select
                id="admin-role-switcher"
                value={state.currentUserId || ''}
                onChange={(e) =>
                  state.switchPersona(e.target.value || null)
                }
                className="px-3 py-1.5 bg-ink-3 text-signal-yellow border-2 border-signal-yellow font-mono text-xs font-bold uppercase"
              >
                <option value="">PUBLIC VISITOR (NO LOGIN)</option>
                {personaOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} — {p.personaLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Right Chips: Demo Clock, Inspector Toggle, View Public Site */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <Link
                to="/admin/demo"
                className="px-2.5 py-1.5 bg-ink-3 text-electric-cyan border-2 border-electric-cyan font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
                title="Adjust Demo Clock"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>DAY 0{demoDay} · {demoTimeStr}</span>
              </Link>

              <button
                onClick={() =>
                  state.setDataFlowInspector(!state.dataFlowInspector)
                }
                className={clsx(
                  'px-2.5 py-1.5 border-2 font-mono text-xs font-bold uppercase',
                  state.dataFlowInspector
                    ? 'bg-hot-pink text-ink border-ink'
                    : 'bg-ink-3 text-muted-grey border-line hover:text-paper'
                )}
                title="Toggle live toast trail showing Store Action → Selector → Public UI data flow"
              >
                INSPECTOR: {state.dataFlowInspector ? 'ON' : 'OFF'}
              </button>

              <Link
                to="/"
                className="px-3 py-1.5 bg-signal-yellow text-ink border-2 border-ink font-mono text-xs font-bold uppercase hover:bg-paper transition-colors"
              >
                VIEW PUBLIC SITE ↗
              </Link>
            </div>
          </header>

          {/* Role denial warning if current persona is not an admin role */}
          {!state.checkPermission('admin.access').allowed && (
            <div className="m-4 lg:m-8 p-6 bg-ink-2 border-4 border-danger-red shadow-hard-pink">
              <div className="flex items-center gap-3 text-danger-red font-display text-3xl uppercase">
                <AlertTriangle className="w-8 h-8" />
                <span>ACCESS RESTRICTED FOR CURRENT PERSONA</span>
              </div>
              <p className="mt-2 text-sm text-paper/90">
                You are currently viewing as{' '}
                <strong className="text-signal-yellow">
                  {currentPersona?.fullName || 'Public Visitor'}
                </strong>{' '}
                ({primaryRole.toUpperCase()}). Switch to an operational persona
                (e.g., Super Admin, Event Coordinator, Scorekeeper, Judge) using
                the top bar Role Switcher to perform admin actions.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => state.switchPersona('usr_super_admin')}
                  className="px-4 py-2 bg-signal-yellow text-ink border-2 border-ink font-mono text-xs font-bold uppercase"
                >
                  SWITCH TO SUPER ADMIN
                </button>
                <button
                  onClick={() => state.switchPersona('usr_sports_coord')}
                  className="px-4 py-2 bg-electric-cyan text-ink border-2 border-ink font-mono text-xs font-bold uppercase"
                >
                  SWITCH TO SPORTS COORDINATOR
                </button>
                <button
                  onClick={() => state.switchPersona('usr_scorekeeper_a')}
                  className="px-4 py-2 bg-acid-green text-ink border-2 border-ink font-mono text-xs font-bold uppercase"
                >
                  SWITCH TO SCOREKEEPER A
                </button>
              </div>
            </div>
          )}

          {/* ADMIN OUTLET */}
          <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

