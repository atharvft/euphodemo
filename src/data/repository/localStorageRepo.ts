import { SeedDataset, buildSeedDataset } from '../seed';

const NAMESPACE = 'euphoria:v1';
const SCHEMA_VERSION = 4;

export interface PersistedMeta {
  schemaVersion: number;
  seededAt: string;
  seedVersion: string;
}

export interface PersistedSession {
  currentUserId: string | null;
  demoNowIso: string;
  festivalT0: number;
  leaderboardGroupBy: 'class' | 'house';
  reducedMotion: boolean;
  dataFlowInspector: boolean;
  liveSimulatorActive: boolean;
}

const ENTITY_KEYS: (keyof SeedDataset)[] = [
  'cohorts',
  'categories',
  'venues',
  'scoringProfiles',
  'events',
  'profiles',
  'userRoles',
  'teams',
  'teamMembers',
  'entries',
  'sessions',
  'scheduleChanges',
  'stages',
  'matches',
  'matchEntries',
  'scoreUpdates',
  'criteria',
  'judgeScores',
  'judgeItems',
  'results',
  'leaderboardRules',
  'leaderboardPoints',
  'announcements',
  'sponsors',
  'mediaAssets',
  'faqs',
  'coreTeam',
  'auditLogs',
];

class LocalStorageRepository {
  private channel: BroadcastChannel | null = null;
  private listeners = new Set<(changedKey?: string) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        if ('BroadcastChannel' in window) {
          this.channel = new BroadcastChannel('euphoria');
          this.channel.onmessage = (ev) => {
            this.notifyListeners(ev.data?.key);
          };
        }
        window.addEventListener('storage', (ev) => {
          if (ev.key && ev.key.startsWith(NAMESPACE)) {
            this.notifyListeners(ev.key);
          }
        });
      } catch {
        // Fallback when BroadcastChannel or storage events are restricted
      }
    }
  }

  subscribe(fn: (changedKey?: string) => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notifyListeners(key?: string) {
    for (const fn of this.listeners) {
      fn(key);
    }
  }

  broadcastChange(key: string) {
    try {
      this.channel?.postMessage({ key, at: Date.now() });
    } catch {
      // ignore
    }
  }

  loadOrSeed(): { dataset: SeedDataset; session: PersistedSession } {
    if (typeof window === 'undefined' || !window.localStorage) {
      const fresh = buildSeedDataset();
      return {
        dataset: fresh,
        session: this.defaultSession(fresh),
      };
    }

    try {
      const rawMeta = window.localStorage.getItem(`${NAMESPACE}:meta`);
      if (!rawMeta) {
        return this.seedAndSave();
      }
      const meta = JSON.parse(rawMeta) as PersistedMeta;
      if (meta.schemaVersion !== SCHEMA_VERSION) {
        return this.seedAndSave();
      }

      const rawSession = window.localStorage.getItem(`${NAMESPACE}:session`);
      const freshFallback = buildSeedDataset();
      const session: PersistedSession = rawSession
        ? { ...this.defaultSession(freshFallback), ...JSON.parse(rawSession) }
        : this.defaultSession(freshFallback);

      const loaded: Partial<SeedDataset> = {
        festivalT0: session.festivalT0 || freshFallback.festivalT0,
        demoNowIso: session.demoNowIso || freshFallback.demoNowIso,
      };

      for (const k of ENTITY_KEYS) {
        const raw = window.localStorage.getItem(`${NAMESPACE}:${k}`);
        if (!raw) {
          return this.seedAndSave();
        }
        (loaded as Record<string, unknown>)[k] = JSON.parse(raw);
      }

      return {
        dataset: loaded as SeedDataset,
        session,
      };
    } catch {
      return this.seedAndSave();
    }
  }

  private defaultSession(seed: SeedDataset): PersistedSession {
    return {
      currentUserId: 'usr_super_admin',
      demoNowIso: seed.demoNowIso,
      festivalT0: seed.festivalT0,
      leaderboardGroupBy: 'class',
      reducedMotion: false,
      dataFlowInspector: false,
      liveSimulatorActive: false,
    };
  }

  seedAndSave(keepUsers = false): { dataset: SeedDataset; session: PersistedSession } {
    const fresh = buildSeedDataset();
    if (keepUsers && typeof window !== 'undefined') {
      try {
        const existingProfiles = window.localStorage.getItem(`${NAMESPACE}:profiles`);
        const existingRoles = window.localStorage.getItem(`${NAMESPACE}:userRoles`);
        if (existingProfiles && existingRoles) {
          fresh.profiles = JSON.parse(existingProfiles);
          fresh.userRoles = JSON.parse(existingRoles);
        }
      } catch {
        // ignore
      }
    }

    const session = this.defaultSession(fresh);
    this.saveAll(fresh, session);
    return { dataset: fresh, session };
  }

  saveEntity<K extends keyof SeedDataset>(key: K, value: SeedDataset[K]) {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(`${NAMESPACE}:${String(key)}`, JSON.stringify(value));
      this.broadcastChange(String(key));
    } catch {
      // Quota exceeded fallback: continue in memory
    }
  }

  saveSession(session: PersistedSession) {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(`${NAMESPACE}:session`, JSON.stringify(session));
      this.broadcastChange('session');
    } catch {
      // ignore
    }
  }

  saveAll(dataset: SeedDataset, session: PersistedSession) {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const meta: PersistedMeta = {
        schemaVersion: SCHEMA_VERSION,
        seededAt: new Date().toISOString(),
        seedVersion: 'euphoria-demo-v1',
      };
      window.localStorage.setItem(`${NAMESPACE}:meta`, JSON.stringify(meta));
      window.localStorage.setItem(`${NAMESPACE}:session`, JSON.stringify(session));
      for (const k of ENTITY_KEYS) {
        window.localStorage.setItem(`${NAMESPACE}:${String(k)}`, JSON.stringify(dataset[k]));
      }
      this.broadcastChange('all');
    } catch {
      // ignore quota error
    }
  }

  exportJson(dataset: SeedDataset, session: PersistedSession): string {
    return JSON.stringify(
      {
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        session,
        dataset,
      },
      null,
      2
    );
  }

  importJson(jsonStr: string): { dataset: SeedDataset; session: PersistedSession } {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || !parsed.dataset || !Array.isArray(parsed.dataset.events)) {
      throw new Error('Invalid EUPHORIA JSON snapshot format');
    }
    const dataset = parsed.dataset as SeedDataset;
    const session: PersistedSession = parsed.session || this.defaultSession(dataset);
    this.saveAll(dataset, session);
    return { dataset, session };
  }
}

export const localRepo = new LocalStorageRepository();

