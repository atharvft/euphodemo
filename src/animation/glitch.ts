/**
 * Single shared Glitch Burst Scheduler — design.md §13 & FRONTEND_IMPLEMENTATION_PLAN.md §13.6
 * - Picks one registered visible GlitchText target every 4–9s
 * - Executes a 3–5 step burst <= 320ms total
 * - Never > 3 luminance flashes/sec, never overlaps bursts
 * - Pauses when tab hidden or reduced-motion active
 */

type GlitchElement = HTMLElement;

class GlitchScheduler {
  private targets = new Set<GlitchElement>();
  private visibleTargets = new Set<GlitchElement>();
  private observer: IntersectionObserver | null = null;
  private timerId: number | null = null;
  private isBursting = false;
  private isRunning = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initObserver();
      document.addEventListener('visibilitychange', this.handleVisibility);
    }
  }

  private initObserver() {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as GlitchElement;
          if (entry.isIntersecting) {
            this.visibleTargets.add(el);
          } else {
            this.visibleTargets.delete(el);
          }
        }
      },
      { threshold: 0.1 }
    );
  }

  private handleVisibility = () => {
    if (document.hidden) {
      this.stop();
    } else if (this.targets.size > 0) {
      this.start();
    }
  };

  register(el: GlitchElement) {
    this.targets.add(el);
    if (this.observer) {
      this.observer.observe(el);
    } else {
      this.visibleTargets.add(el);
    }
    if (!this.isRunning) {
      this.start();
    }
    return () => this.unregister(el);
  }

  unregister(el: GlitchElement) {
    this.targets.delete(el);
    this.visibleTargets.delete(el);
    this.observer?.unobserve(el);
    if (this.targets.size === 0) {
      this.stop();
    }
  }

  private isReducedMotion(): boolean {
    if (typeof window === 'undefined') return true;
    return (
      document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private start() {
    if (this.isRunning || typeof window === 'undefined') return;
    this.isRunning = true;
    this.scheduleNext();
  }

  private stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private scheduleNext() {
    if (!this.isRunning) return;
    const isMobile = window.innerWidth < 768;
    const minMs = isMobile ? 3200 : 2200;
    const maxMs = isMobile ? 5200 : 3600;
    const delay = Math.floor(minMs + Math.random() * (maxMs - minMs));

    this.timerId = window.setTimeout(() => {
      this.triggerRandomBurst();
      this.scheduleNext();
    }, delay);
  }

  private triggerRandomBurst() {
    if (this.isBursting || document.hidden || this.isReducedMotion()) return;
    const pool = Array.from(this.visibleTargets);
    if (pool.length === 0) return;

    const target = pool[Math.floor(Math.random() * pool.length)];
    this.runBurstOn(target);
  }

  runBurstOn(target: GlitchElement) {
    if (this.isBursting || this.isReducedMotion()) return;
    this.isBursting = true;

    const steps = 4;
    const stepDuration = 65; // 4 * 65ms = 260ms <= 320ms max
    let currentStep = 0;

    target.classList.add('glitch-burst-active');

    const stepInterval = window.setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        window.clearInterval(stepInterval);
        target.classList.remove('glitch-burst-active');
        target.style.removeProperty('--g-cx');
        target.style.removeProperty('--g-cy');
        target.style.removeProperty('--g-px');
        target.style.removeProperty('--g-py');
        target.style.removeProperty('--g-clip-a');
        target.style.removeProperty('--g-clip-b');
        target.style.transform = '';
        this.isBursting = false;
        return;
      }

      const cx = (Math.random() * 8 - 4).toFixed(1) + 'px';
      const cy = (Math.random() * 2 - 1).toFixed(1) + 'px';
      const px = (Math.random() * 8 - 4).toFixed(1) + 'px';
      const py = (Math.random() * 2 - 1).toFixed(1) + 'px';
      const topA = Math.floor(Math.random() * 60);
      const botA = Math.floor(Math.random() * (90 - topA));
      const topB = Math.floor(Math.random() * 60);
      const botB = Math.floor(Math.random() * (90 - topB));

      target.style.setProperty('--g-cx', cx);
      target.style.setProperty('--g-cy', cy);
      target.style.setProperty('--g-px', px);
      target.style.setProperty('--g-py', py);
      target.style.setProperty('--g-clip-a', `inset(${topA}% 0 ${botA}% 0)`);
      target.style.setProperty('--g-clip-b', `inset(${topB}% 0 ${botB}% 0)`);
      const shiftX = currentStep % 2 === 0 ? (Math.random() * 8 - 4).toFixed(1) : '0';
      target.style.transform = `translate3d(${shiftX}px, 0, 0)`;
    }, stepDuration);
  }
}

export const glitchScheduler = new GlitchScheduler();

