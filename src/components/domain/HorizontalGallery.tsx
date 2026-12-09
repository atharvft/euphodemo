import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { gsap, ScrollTrigger, useGsapContext } from '../../animation/gsap';
import { EventCategory, EventSession, FestEvent, Match, Venue } from '../../domain/types';
import { EventPosterCard } from './EventPosterCard';

export interface HorizontalGalleryProps {
  events: FestEvent[];
  categories: EventCategory[];
  sessions: EventSession[];
  venues: Venue[];
  matches: Match[];
}

/**
 * Signature Pinned Horizontal Gallery (design.md §15 & §16 G-08, G-09):
 * - Desktop (>=1024px, fine pointer, no reduced motion): ScrollTrigger pinned horizontal track
 *   with `scrub: 0.8`, `anticipatePin: 1`, `invalidateOnRefresh: true`, and progress counter.
 * - Mobile / Tablet / Reduced Motion: Native `overflow-x: auto; scroll-snap-type: x mandatory`
 *   swipe carousel with 78vw peek cards.
 */
export const HorizontalGallery: React.FC<HorizontalGalleryProps> = ({
  events,
  categories,
  sessions,
  venues,
  matches,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(1);
  const [progressPct, setProgressPct] = useState(0);

  const featured = events.slice(0, 8);
  const totalCount = featured.length;

  useGsapContext(
    sectionRef,
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const pinWrap = pinWrapRef.current;
          const track = trackRef.current;
          if (!pinWrap || !track) return;

          const getScrollDistance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth + 96);

          const tween = gsap.to(track, {
            x: () => -getScrollDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pinWrap,
              pin: true,
              start: 'top top',
              end: () => `+=${getScrollDistance()}`,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                setProgressPct(Math.round(p * 100));
                const idx = Math.min(
                  totalCount,
                  Math.max(1, Math.ceil(p * totalCount))
                );
                setActiveIndex(idx);
              },
            },
          });

          return () => {
            tween.kill();
          };
        }
      );

      return () => mm.revert();
    },
    [featured.length]
  );

  // Keyboard accessibility: ensure focusing a card inside the gallery keeps it visible
  const handleCardFocus = (idx: number) => {
    setActiveIndex(idx + 1);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Featured Festival Events Gallery"
      className="relative bg-ink border-y-4 border-line"
    >
      <div
        ref={pinWrapRef}
        className="min-h-screen flex flex-col justify-between py-10 lg:py-12 overflow-hidden"
      >
        {/* Top Persistent Header Bar inside Pinned Scene */}
        <div className="max-w-[1440px] w-full mx-auto px-4 md:px-8 lg:px-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-signal-yellow text-ink font-mono text-xs font-bold uppercase tracking-widest mb-2">
              <span>SIGNATURE GALLERY</span>
              <span>//</span>
              <span>EVENTS /01–0{totalCount}</span>
            </div>
            <h2
              data-text="FEATURED ARENAS"
              className="rgb-split text-display-l text-paper"
            >
              FEATURED ARENAS
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden lg:inline-block font-mono text-xs text-signal-yellow uppercase tracking-widest">
              SCROLL TO EXPLORE →
            </span>
            <span className="lg:hidden font-mono text-xs text-signal-yellow uppercase tracking-widest">
              SWIPE CARDS →
            </span>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-4 py-2 bg-ink-2 text-paper border-2 border-paper shadow-hard-cyan font-mono text-xs font-bold uppercase hover:bg-signal-yellow hover:text-ink transition-colors"
            >
              <span>ALL {events.length} EVENTS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Horizontal Track: Pinned on Desktop, Scroll-Snap on Mobile/Tablet */}
        <div className="my-6 lg:my-8">
          <div
            ref={trackRef}
            className="flex items-stretch gap-6 lg:gap-10 px-4 md:px-8 lg:px-[6vw] overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none pb-4 lg:pb-0 will-change-transform"
          >
            {featured.map((evt, idx) => {
              const cat = categories.find((c) => c.id === evt.categoryId);
              const evtSessions = sessions.filter((s) => s.eventId === evt.id);
              const firstSession = evtSessions[0];
              const ven = venues.find((v) => v.id === firstSession?.venueId);
              const liveCount = matches.filter(
                (m) => m.eventId === evt.id && m.matchStatus === 'live'
              ).length;

              return (
                <div
                  key={evt.id}
                  className="snap-start shrink-0"
                >
                  <EventPosterCard
                    event={evt}
                    index={idx}
                    category={cat}
                    nextSessionText={
                      firstSession
                        ? `DAY 0${firstSession.dayNumber} · ${new Date(firstSession.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                        : 'DAY 02 · 11:00'
                    }
                    venueName={ven?.name}
                    liveCount={liveCount}
                    onFocusCard={() => handleCardFocus(idx)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Progress Indicator Bar */}
        <div className="max-w-[1440px] w-full mx-auto px-4 md:px-8 lg:px-12 flex items-center justify-between gap-6">
          <div className="font-mono text-sm font-bold text-signal-yellow tracking-widest">
            <span>{String(activeIndex).padStart(2, '0')}</span>
            <span className="text-muted-grey"> / </span>
            <span className="text-paper">{String(totalCount).padStart(2, '0')}</span>
          </div>

          <div className="flex-1 h-2 bg-ink-3 border border-line overflow-hidden">
            <div
              style={{ width: `${Math.max(12, progressPct)}%` }}
              className="h-full bg-gradient-to-r from-signal-yellow via-hot-pink to-electric-cyan transition-all duration-150"
            />
          </div>

          <div className="font-mono text-xs text-muted-grey uppercase tracking-widest hidden sm:block">
            6 POSTER VARIANTS · A–F
          </div>
        </div>
      </div>
    </section>
  );
};

