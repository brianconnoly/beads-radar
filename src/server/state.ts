import fs from 'node:fs/promises';
import path from 'node:path';
import type { Locale, RadarPrefs, RepoSummary } from './types.js';
import { SUPPORTED_LOCALES } from './types.js';

function isSupportedLocale(val: unknown): val is Locale {
  return typeof val === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(val);
}

export interface PersistedState {
  lastRepo: string | null;
  lastEpicByRepo: Record<string, string>;
  customRepos: string[];
  repoSummaries: Record<string, RepoSummary>;
  prefs: RadarPrefs;
}

const DEFAULT_STATE: PersistedState = {
  lastRepo: null,
  lastEpicByRepo: {},
  customRepos: [],
  repoSummaries: {},
  prefs: {
    includeClosed: false,
    depthMode: 'auto',
    autoRefresh: false,
    showSoftEdges: false,
  },
};

function sanitizeRepoSummaries(raw: unknown): Record<string, RepoSummary> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, RepoSummary> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const item = val as Record<string, unknown>;
    if (typeof item.path !== 'string' || typeof item.name !== 'string') continue;
    out[key] = {
      path: item.path,
      name: item.name,
      totalIssues: typeof item.totalIssues === 'number' ? item.totalIssues : 0,
      openEpics: typeof item.openEpics === 'number' ? item.openEpics : 0,
      activeTasks: typeof item.activeTasks === 'number' ? item.activeTasks : 0,
      healthy: Boolean(item.healthy),
      countsPending: typeof item.countsPending === 'boolean' ? item.countsPending : undefined,
      error: typeof item.error === 'string' ? item.error : undefined,
    };
  }
  return out;
}

export class StateStore {
  private readonly filePath: string;
  private state: PersistedState | null = null;

  constructor(dataDir: string) {
    this.filePath = path.join(dataDir, 'state.json');
  }

  async load(): Promise<PersistedState> {
    if (this.state) {
      return this.state;
    }
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      this.state = {
        lastRepo: typeof parsed.lastRepo === 'string' ? parsed.lastRepo : null,
        lastEpicByRepo:
          parsed.lastEpicByRepo && typeof parsed.lastEpicByRepo === 'object'
            ? { ...parsed.lastEpicByRepo }
            : {},
        customRepos: Array.isArray(parsed.customRepos)
          ? parsed.customRepos.filter((item): item is string => typeof item === 'string')
          : [],
        repoSummaries: sanitizeRepoSummaries(parsed.repoSummaries),
        prefs: {
          ...DEFAULT_STATE.prefs,
          ...(parsed.prefs && typeof parsed.prefs === 'object' ? parsed.prefs : {}),
          locale: isSupportedLocale(parsed.prefs?.locale) ? parsed.prefs.locale : undefined,
        },
      };
    } catch {
      this.state = {
        ...DEFAULT_STATE,
        lastEpicByRepo: {},
        customRepos: [],
        repoSummaries: {},
        prefs: { ...DEFAULT_STATE.prefs },
      };
    }
    return this.state;
  }

  async update(mutator: (current: PersistedState) => PersistedState): Promise<PersistedState> {
    const current = await this.load();
    const next = mutator(current);
    this.state = next;
    await this.save(next);
    return next;
  }

  private async save(state: PersistedState): Promise<void> {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
    const tmp = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(state, null, 2), 'utf8');
    await fs.rename(tmp, this.filePath);
  }
}
