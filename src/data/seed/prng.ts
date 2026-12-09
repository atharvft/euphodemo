/**
 * Deterministic PRNG (mulberry32) seeded from string "euphoria-demo-v1"
 * Guarantees identical data on every reset for stable tests.
 */
export function hashString(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }();
}

export function createPrng(seedStr = 'euphoria-demo-v1') {
  let a = hashString(seedStr);
  const next = (): number => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    int(min: number, max: number): number {
      return Math.floor(next() * (max - min + 1)) + min;
    },
    pick<T>(arr: readonly T[]): T {
      return arr[Math.floor(next() * arr.length)];
    },
    shuffle<T>(arr: readonly T[]): T[] {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

/**
 * Computes FESTIVAL_T0 (Demo Day 1, 09:00 local) such that default Demo Clock
 * starts at Demo Day 2, 11:30 — ensuring 5 live matches, completed Day 1 results,
 * and upcoming Day 2-4 sessions right on first open.
 */
export function getDefaultFestivalT0(): number {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  // Make yesterday 09:00 = Day 1 09:00 so today 11:30 = Day 2 11:30
  return d.getTime() - 24 * 60 * 60 * 1000;
}

export function offsetFromT0(t0Ms: number, dayNumber: number, hour: number, minute = 0): string {
  const dayOffsetMs = (dayNumber - 1) * 24 * 60 * 60 * 1000;
  const timeOffsetMs = (hour - 9) * 60 * 60 * 1000 + minute * 60 * 1000;
  return new Date(t0Ms + dayOffsetMs + timeOffsetMs).toISOString();
}

