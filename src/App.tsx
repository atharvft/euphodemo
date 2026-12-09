import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout, PublicLayout } from './components/layout/Layouts';
import { HomePage } from './pages/public/HomePage';
import { GlitchText, Marquee, ScoreDigits } from './components/motion';
import {
  Button,
  CategoryChip,
  CollageWindow,
  PatternArt,
  Stamp,
  StatusBadge,
  WarningLabel,
} from './components/primitives';
import { useEuphoriaStore } from './store/useEuphoriaStore';

// Lazy-loaded public & participant chunks to keep GSAP-heavy HomePage snappy (§5 & §18)
const EventsPage = lazy(() =>
  import('./pages/public/EventsAndDetailPages').then((m) => ({
    default: m.EventsPage,
  }))
);
const EventDetailPage = lazy(() =>
  import('./pages/public/EventsAndDetailPages').then((m) => ({
    default: m.EventDetailPage,
  }))
);
const LiveArenaPage = lazy(() =>
  import('./pages/public/LiveAndMatchPages').then((m) => ({
    default: m.LiveArenaPage,
  }))
);
const MatchDetailPage = lazy(() =>
  import('./pages/public/LiveAndMatchPages').then((m) => ({
    default: m.MatchDetailPage,
  }))
);
const SchedulePage = lazy(() =>
  import('./pages/public/ScheduleAndVenuesPages').then((m) => ({
    default: m.SchedulePage,
  }))
);
const VenuesPage = lazy(() =>
  import('./pages/public/ScheduleAndVenuesPages').then((m) => ({
    default: m.VenuesPage,
  }))
);
const VenueDetailPage = lazy(() =>
  import('./pages/public/ScheduleAndVenuesPages').then((m) => ({
    default: m.VenueDetailPage,
  }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/public/LeaderboardAndResultsPages').then((m) => ({
    default: m.LeaderboardPage,
  }))
);
const ResultsPage = lazy(() =>
  import('./pages/public/LeaderboardAndResultsPages').then((m) => ({
    default: m.ResultsPage,
  }))
);
const AnnouncementsPage = lazy(() =>
  import('./pages/public/CommunityAndPortalPages').then((m) => ({
    default: m.AnnouncementsPage,
  }))
);
const GalleryPage = lazy(() =>
  import('./pages/public/CommunityAndPortalPages').then((m) => ({
    default: m.GalleryPage,
  }))
);
const AboutPage = lazy(() =>
  import('./pages/public/CommunityAndPortalPages').then((m) => ({
    default: m.AboutPage,
  }))
);
const RegistrationPage = lazy(() =>
  import('./pages/public/CommunityAndPortalPages').then((m) => ({
    default: m.RegistrationPage,
  }))
);
const LoginPage = lazy(() =>
  import('./pages/public/CommunityAndPortalPages').then((m) => ({
    default: m.LoginPage,
  }))
);
const MyEuphoriaPage = lazy(() =>
  import('./pages/public/CommunityAndPortalPages').then((m) => ({
    default: m.MyEuphoriaPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('./pages/public/CommunityAndPortalPages').then((m) => ({
    default: m.NotFoundPage,
  }))
);

// Lazy-loaded Admin chunks
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminOpsPages').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminScoringPage = lazy(() =>
  import('./pages/admin/AdminOpsPages').then((m) => ({
    default: m.AdminScoringPage,
  }))
);
const AdminJudgingPage = lazy(() =>
  import('./pages/admin/AdminOpsPages').then((m) => ({
    default: m.AdminJudgingPage,
  }))
);
const AdminResultsAndLeaderboardPage = lazy(() =>
  import('./pages/admin/AdminOpsPages').then((m) => ({
    default: m.AdminResultsAndLeaderboardPage,
  }))
);
const AdminEventsPage = lazy(() =>
  import('./pages/admin/AdminSetupAndSystemPages').then((m) => ({
    default: m.AdminEventsPage,
  }))
);
const AdminCategoriesAndVenuesPage = lazy(() =>
  import('./pages/admin/AdminSetupAndSystemPages').then((m) => ({
    default: m.AdminCategoriesAndVenuesPage,
  }))
);
const AdminSchedulePage = lazy(() =>
  import('./pages/admin/AdminSetupAndSystemPages').then((m) => ({
    default: m.AdminSchedulePage,
  }))
);
const AdminFixturesPage = lazy(() =>
  import('./pages/admin/AdminSetupAndSystemPages').then((m) => ({
    default: m.AdminFixturesPage,
  }))
);
const AdminRegistrationsAndPeoplePage = lazy(() =>
  import('./pages/admin/AdminSetupAndSystemPages').then((m) => ({
    default: m.AdminRegistrationsAndPeoplePage,
  }))
);
const AdminContentAndSystemPage = lazy(() =>
  import('./pages/admin/AdminSetupAndSystemPages').then((m) => ({
    default: m.AdminContentAndSystemPage,
  }))
);

// Style-guide & Motion Kit inspection page (/ __kit) per FRONTEND_IMPLEMENTATION_PLAN §15
const DesignKitPage: React.FC = () => {
  const state = useEuphoriaStore();
  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b-4 border-line">
        <div>
          <WarningLabel text="DESIGN & MOTION SYSTEM KIT // /__KIT" />
          <h1 className="mt-3 text-display-xl text-signal-yellow">
            <GlitchText text="NEON BLACK ✕ UGLY BY DESIGN" />
          </h1>
        </div>
        <Button
          variant="primary"
          onClick={() => state.setReducedMotion(!state.reducedMotion)}
        >
          REDUCED MOTION: {state.reducedMotion ? 'ENABLED' : 'OFF'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CollageWindow title="PRIMITIVES.EXE" accent="yellow">
          <div className="flex flex-wrap gap-2">
            <Button variant="primary">PRIMARY</Button>
            <Button variant="secondary">SECONDARY</Button>
            <Button variant="destructive">DESTRUCTIVE</Button>
            <Button variant="primary" disabled disabledReason="Requires Super Admin">
              DISABLED HATCH
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <StatusBadge status="live" />
            <StatusBadge status="paused" />
            <StatusBadge status="completed" />
            <StatusBadge status="postponed" />
            <StatusBadge status="cancelled" />
          </div>
        </CollageWindow>

        <CollageWindow title="STAMPS_AND_CHIPS.EXE" accent="pink">
          <div className="flex flex-wrap gap-2">
            <Stamp kind="PROVISIONAL" />
            <Stamp kind="OFFICIAL" />
            <Stamp kind="HIDDEN" />
            <Stamp kind="UPDATED" />
            <Stamp kind="DEMO" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <CategoryChip name="Dance & Cultural" accent="pink" />
            <CategoryChip name="Indoor Sports" accent="blue" />
            <CategoryChip name="Outdoor Sports" accent="green" />
            <CategoryChip name="Gaming & Esports" accent="cyan" />
          </div>
        </CollageWindow>

        <CollageWindow title="SCORE_DIGITS.EXE" accent="cyan">
          <div className="flex items-center justify-between">
            <ScoreDigits value="24" isLeader />
            <span className="font-mono text-muted-grey">VS</span>
            <ScoreDigits value="18" />
          </div>
        </CollageWindow>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          'skyline-orange',
          'halftone-pink',
          'scan-cyan',
          'acid-grid',
          'stencil-yellow',
          'cobalt-collage',
        ].map((p) => (
          <PatternArt key={p} patternId={p} className="h-36 border-2 border-ink" />
        ))}
      </div>

      <Marquee
        items={['DESIGN SYSTEM VERIFIED', '60FPS GPU COMPOSITED', 'ZERO LAG']}
        variant="yellow"
      />
    </div>
  );
};

const PageLoader: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center font-mono text-xs text-signal-yellow uppercase tracking-widest">
    LOADING EUPHORIA SIGNAL...
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* PUBLIC & PARTICIPANT ROUTES */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/__kit" element={<DesignKitPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:slug" element={<EventDetailPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/live" element={<LiveArenaPage />} />
            <Route path="/matches/:id" element={<MatchDetailPage />} />
            <Route path="/venues" element={<VenuesPage />} />
            <Route path="/venues/:slug" element={<VenueDetailPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/register/:slug" element={<RegistrationPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/my-euphoria" element={<MyEuphoriaPage />} />
            <Route path="/my-euphoria/*" element={<MyEuphoriaPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* ADMIN & OPERATIONS ROUTES */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route
              path="categories"
              element={<AdminCategoriesAndVenuesPage mode="categories" />}
            />
            <Route
              path="venues"
              element={<AdminCategoriesAndVenuesPage mode="venues" />}
            />
            <Route path="schedule" element={<AdminSchedulePage />} />
            <Route path="fixtures" element={<AdminFixturesPage />} />
            <Route
              path="registrations"
              element={<AdminRegistrationsAndPeoplePage mode="registrations" />}
            />
            <Route
              path="participants"
              element={<AdminRegistrationsAndPeoplePage mode="participants" />}
            />
            <Route
              path="teams"
              element={<AdminRegistrationsAndPeoplePage mode="participants" />}
            />
            <Route
              path="users"
              element={<AdminRegistrationsAndPeoplePage mode="users" />}
            />
            <Route path="scoring" element={<AdminScoringPage />} />
            <Route path="scoring/match/:id" element={<AdminScoringPage />} />
            <Route path="judging" element={<AdminJudgingPage />} />
            <Route path="judging/:sessionId" element={<AdminJudgingPage />} />
            <Route
              path="results"
              element={<AdminResultsAndLeaderboardPage mode="results" />}
            />
            <Route
              path="leaderboard"
              element={<AdminResultsAndLeaderboardPage mode="leaderboard" />}
            />
            <Route
              path="announcements"
              element={<AdminContentAndSystemPage mode="announcements" />}
            />
            <Route
              path="cms"
              element={<AdminContentAndSystemPage mode="cms" />}
            />
            <Route
              path="audit"
              element={<AdminContentAndSystemPage mode="audit" />}
            />
            <Route
              path="demo"
              element={<AdminContentAndSystemPage mode="demo" />}
            />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
