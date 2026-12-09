import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { Activity, Sliders, X } from 'lucide-react';
import { glitchScheduler } from '../../animation/glitch';
import { gsap, ScrollTrigger, useGsapContext } from '../../animation/gsap';
import { useEuphoriaStore } from '../../store/useEuphoriaStore';

// 1. GLITCH TEXT WITH SLOW CONTINUOUS GLITCH
export const GlitchText: React.FC<{
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'div' | 'span';
  className?: string;
  enableBurst?: boolean;
}> = ({ text, as: Tag = 'span', className, enableBurst = true }) => {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!enableBurst || !ref.current) return;
    return glitchScheduler.register(ref.current);
  }, [enableBurst]);

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      data-text={text}
      className={clsx('rgb-split', className)}
    >
      {text}
    </Tag>
  );
};

// 2. GPU-ACCELERATED MARQUEE STRIP (design.md §16 G-10)
export const Marquee: React.FC<{
  items: string[];
  direction?: 'left' | 'right';
  variant?: 'yellow' | 'pink' | 'cyan' | 'dark' | 'green';
  durationSec?: number;
  className?: string;
}> = ({
  items,
  direction = 'left',
  variant = 'yellow',
  durationSec = 30,
  className,
}) => {
  const variantStyles: Record<string, string> = {
    yellow: 'bg-signal-yellow text-ink border-y-4 border-ink',
    pink: 'bg-hot-pink text-ink border-y-4 border-ink',
    cyan: 'bg-electric-cyan text-ink border-y-4 border-ink',
    green: 'bg-acid-green text-ink border-y-4 border-ink',
    dark: 'bg-ink-2 text-paper border-y-2 border-line',
  };

  // Repeat items enough times to ensure seamless -50% loop on wide screens
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      className={clsx(
        'marquee-container relative w-full overflow-hidden py-2.5 select-none',
        variantStyles[variant],
        className
      )}
      style={{ '--marquee-duration': `${durationSec}s` } as React.CSSProperties}
    >
      <div
        className={clsx(
          direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right',
          'flex items-center whitespace-nowrap'
        )}
      >
        <div className="flex items-center">
          {repeated.map((item, idx) => (
            <span
              key={`a_${idx}`}
              className="inline-flex items-center font-display text-xl md:text-2xl uppercase tracking-wider px-4"
            >
              <span>{item}</span>
              <span className="ml-8 text-sm font-mono font-bold" aria-hidden="true">
                ✕
              </span>
            </span>
          ))}
        </div>
        <div className="flex items-center" aria-hidden="true">
          {repeated.map((item, idx) => (
            <span
              key={`b_${idx}`}
              className="inline-flex items-center font-display text-xl md:text-2xl uppercase tracking-wider px-4"
            >
              <span>{item}</span>
              <span className="ml-8 text-sm font-mono font-bold">✕</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

// 3. DIRECTIONAL SLIDE REVEAL (design.md §16 G-06, G-12)
export const SlideReveal: React.FC<{
  direction?: 'left' | 'right' | 'up';
  delay?: number;
  className?: string;
  children: React.ReactNode;
}> = ({ direction = 'left', delay = 0, className, children }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useGsapContext(
    ref,
    () => {
      if (!ref.current) return;
      const fromX = direction === 'left' ? -72 : direction === 'right' ? 72 : 0;
      const fromY = direction === 'up' ? 36 : 0;
      const fromSkew = direction === 'left' ? -4 : direction === 'right' ? 4 : 0;

      gsap.fromTo(
        ref.current,
        {
          x: fromX,
          y: fromY,
          skewX: fromSkew,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          skewX: 0,
          opacity: 1,
          duration: 0.55,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    },
    [direction, delay]
  );

  return (
    <div ref={ref} className={clsx('will-change-transform', className)}>
      {children}
    </div>
  );
};

// 4. SCORE DIGITS WITH VERTICAL TICK & TOP-EDGE FLASH (design.md §10 & §16 G-17)
export const ScoreDigits: React.FC<{
  value: string | number;
  isLeader?: boolean;
  className?: string;
  onFlash?: () => void;
}> = ({ value, isLeader, className, onFlash }) => {
  const prevRef = useRef<string | number>(value);
  const numRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      onFlash?.();
      const isReduced =
        document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!isReduced && numRef.current) {
        gsap.fromTo(
          numRef.current,
          { yPercent: 35, opacity: 0.3 },
          { yPercent: 0, opacity: 1, duration: 0.24, ease: 'power2.out' }
        );
      }
    }
  }, [value, onFlash]);

  return (
    <span
      className={clsx(
        'inline-block overflow-hidden align-bottom text-score-xl select-none',
        isLeader ? 'text-signal-yellow' : 'text-paper',
        className
      )}
    >
      <span ref={numRef} className="inline-block">
        {value}
      </span>
    </span>
  );
};

// 5. GLOBAL OVERLAYS: SCANLINES, NOISE, SCROLL PROGRESS, DEMO DATA BADGE, TOASTS & SIMULATOR
export const GlobalOverlays: React.FC = () => {
  const progressRef = useRef<HTMLDivElement | null>(null);
  const toasts = useEuphoriaStore((s) => s.toasts);
  const dismissToast = useEuphoriaStore((s) => s.dismissToast);
  const liveSimulatorActive = useEuphoriaStore((s) => s.liveSimulatorActive);
  const runSimulatorTick = useEuphoriaStore((s) => s.runSimulatorTick);
  const demoNowIso = useEuphoriaStore((s) => s.demoNowIso);
  const festivalT0 = useEuphoriaStore((s) => s.festivalT0);
  const [scrollScale, setScrollScale] = useState(0);

  // Page scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      setScrollScale(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Live Simulator interval (every 4 seconds when active)
  useEffect(() => {
    if (!liveSimulatorActive) return;
    const id = window.setInterval(() => {
      runSimulatorTick();
    }, 4000);
    return () => window.clearInterval(id);
  }, [liveSimulatorActive, runSimulatorTick]);

  // Compute current Demo Day number
  const diffMs = new Date(demoNowIso).getTime() - festivalT0;
  const demoDay = Math.max(1, Math.min(4, Math.floor(diffMs / (24 * 3600 * 1000)) + 1));

  return (
    <>
      {/* Top 4px Tri-color Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 z-toast pointer-events-none bg-ink/40"
      >
        <div
          ref={progressRef}
          style={{ transform: `scaleX(${scrollScale})` }}
          className="h-full w-full origin-left bg-gradient-to-r from-electric-cyan via-hot-pink to-signal-yellow transition-transform duration-75"
        />
      </div>

      {/* Fixed Scanline & Noise overlays (pointer-events-none, zero layout cost) */}
      <div
        aria-hidden="true"
        className="scanline-overlay fixed inset-0 z-overlays pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="noise-overlay fixed inset-0 z-overlays pointer-events-none"
      />

      {/* Toast & Data-Flow Inspector Host */}
      <div
        aria-live="polite"
        className="fixed bottom-16 md:bottom-4 right-3 z-toast flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map((t) => {
          const borderColors: Record<typeof t.variant, string> = {
            info: 'border-electric-cyan bg-ink-2 text-paper shadow-hard-cyan',
            success: 'border-acid-green bg-ink-2 text-paper shadow-hard-green',
            warning: 'border-signal-yellow bg-ink-2 text-paper shadow-hard-yellow',
            danger: 'border-danger-red bg-ink-2 text-paper shadow-hard-pink',
            inspector: 'border-hot-pink bg-ink text-signal-yellow shadow-hard-pink',
          };

          return (
            <div
              key={t.id}
              className={clsx(
                'pointer-events-auto border-2 p-3 flex items-start justify-between gap-3 transition-all',
                borderColors[t.variant]
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider">
                  {t.variant === 'inspector' && (
                    <Activity className="w-3.5 h-3.5 text-hot-pink shrink-0" />
                  )}
                  <span className="truncate">{t.title}</span>
                </div>
                {t.detail && (
                  <p className="mt-1 font-mono text-[11px] text-paper/85 leading-snug break-words">
                    {t.detail}
                  </p>
                )}
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-muted-grey hover:text-paper p-0.5 shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
};

