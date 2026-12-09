import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, RefObject } from 'react';

let registered = false;

export function ensureGsapRegistered() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({
      ignoreMobileResize: true,
    });
    registered = true;
  }
}

ensureGsapRegistered();

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * React 18 StrictMode-safe GSAP context hook with automatic revert on unmount.
 */
export function useGsapContext(
  scopeRef: RefObject<HTMLElement | null>,
  callback: (ctx: gsap.Context) => void,
  deps: unknown[] = []
) {
  useIsomorphicLayoutEffect(() => {
    ensureGsapRegistered();
    if (!scopeRef.current) return;
    const isReduced =
      document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    const ctx = gsap.context((self) => {
      callback(self);
    }, scopeRef.current);

    return () => {
      ctx.revert();
    };
  }, deps);
}

export { gsap, ScrollTrigger };

