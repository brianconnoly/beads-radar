import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  BdDependency,
  BdIssueBrief,
  BdIssueDetail,
  BdIssueDetailLink,
  EffectiveStatus,
  EnvironmentInfo,
  HostPlatform,
  PortfolioSummary,
  RepoSummary,
} from './types.js';

const execFileAsync = promisify(execFile);

const CACHE_TTL_MS = 60_000;
const DISCOVERY_CACHE_TTL_MS = 300_000;
const BD_MAX_BUFFER = 64 * 1024 * 1024;
const BD_TIMEOUT_MS = 45_000;
const RETRY_DELAY_MS = 400;

interface CachedRepoIssues {
  fetchedAt: number;
  issues: BdIssueBrief[];
}

export interface RepoIssuesResult {
  issues: BdIssueBrief[];
  fetchedAt: number;
  isStale: boolean;
  warning?: string;
}

export interface PortfolioDiskSnapshot {
  fetchedAt: number;
  includeClosed: boolean;
  portfolio: PortfolioSummary;
  repoSummary: RepoSummary;
}

const repoIssueCache = new Map<string, CachedRepoIssues>();
const inFlightFetches = new Map<string, Promise<BdIssueBrief[]>>();
const inFlightDiskReads = new Map<string, Promise<CachedRepoIssues | null>>();

let cacheDirPath: string | null = null;
let cachedScanResult: { scannedAt: number; rootsKey: string; paths: string[] } | null = null;

export function setCacheDir(dir: string): void {
  cacheDirPath = path.resolve(dir);
}

function getCacheFilePath(resolvedRepo: string): string | null {
  if (!cacheDirPath) return null;
  const hash = crypto.createHash('sha1').update(resolvedRepo).digest('hex');
  return path.join(cacheDirPath, `${hash}.json`);
}

function getPortfolioSnapshotPath(resolvedRepo: string, includeClosed: boolean): string | null {
  if (!cacheDirPath) return null;
  const hash = crypto.createHash('sha1').update(resolvedRepo).digest('hex');
  return path.join(cacheDirPath, `${hash}.portfolio.${includeClosed ? '1' : '0'}.json`);
}

export function compactIssueBrief(raw: BdIssueBrief): BdIssueBrief {
  const compact: BdIssueBrief = {
    id: raw.id,
    title: raw.title,
    status: raw.status,
    priority: raw.priority,
    issue_type: raw.issue_type,
  };
  if (raw.assignee) compact.assignee = raw.assignee;
  if (raw.parent) compact.parent = raw.parent;
  if (raw.labels && raw.labels.length > 0) compact.labels = raw.labels;
  if (raw.created_at) compact.created_at = raw.created_at;
  if (raw.started_at) compact.started_at = raw.started_at;
  if (raw.updated_at) compact.updated_at = raw.updated_at;
  if (raw.closed_at) compact.closed_at = raw.closed_at;
  if (raw.is_blocked) compact.is_blocked = true;
  if (Array.isArray(raw.dependencies) && raw.dependencies.length > 0) {
    compact.dependencies = raw.dependencies.map(
      (d): BdDependency => ({
        issue_id: d.issue_id,
        depends_on_id: d.depends_on_id,
        type: d.type,
      }),
    );
  }
  return compact;
}

export async function readDiskPortfolioSnapshot(
  repoPath: string,
  includeClosed: boolean,
): Promise<PortfolioDiskSnapshot | null> {
  const filePath = getPortfolioSnapshotPath(path.resolve(repoPath), includeClosed);
  if (!filePath) return null;
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioDiskSnapshot>;
    if (
      typeof parsed.fetchedAt === 'number' &&
      parsed.portfolio &&
      parsed.repoSummary &&
      typeof parsed.portfolio === 'object' &&
      Array.isArray(parsed.portfolio.features) &&
      Array.isArray(parsed.portfolio.kpis?.velocityDaily14d)
    ) {
      return parsed as PortfolioDiskSnapshot;
    }
  } catch {
    // ignore missing or corrupt snapshot
  }
  return null;
}

export async function writeDiskPortfolioSnapshot(
  repoPath: string,
  includeClosed: boolean,
  portfolio: PortfolioSummary,
  repoSummary: RepoSummary,
  fetchedAt: number,
): Promise<void> {
  const filePath = getPortfolioSnapshotPath(path.resolve(repoPath), includeClosed);
  if (!filePath) return;
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    const payload: PortfolioDiskSnapshot = {
      fetchedAt,
      includeClosed,
      portfolio,
      repoSummary,
    };
    await fs.writeFile(tmp, JSON.stringify(payload), 'utf8');
    await fs.rename(tmp, filePath);
  } catch {
    // non-fatal
  }
}

export function peekRamIssues(
  repoPath: string,
): { issues: BdIssueBrief[]; fetchedAt: number; isFresh: boolean } | null {
  const resolved = path.resolve(repoPath);
  const ramCached = repoIssueCache.get(resolved);
  if (!ramCached) return null;
  return {
    issues: ramCached.issues,
    fetchedAt: ramCached.fetchedAt,
    isFresh: Date.now() - ramCached.fetchedAt < CACHE_TTL_MS,
  };
}

export async function peekCachedIssues(
  repoPath: string,
): Promise<{ issues: BdIssueBrief[]; fetchedAt: number; isFresh: boolean } | null> {
  const resolved = path.resolve(repoPath);
  const ram = peekRamIssues(resolved);
  if (ram) return ram;
  const disk = await readDiskCache(resolved);
  if (!disk) return null;
  repoIssueCache.set(resolved, disk);
  return {
    issues: disk.issues,
    fetchedAt: disk.fetchedAt,
    isFresh: Date.now() - disk.fetchedAt < CACHE_TTL_MS,
  };
}

async function readDiskCache(resolvedRepo: string): Promise<CachedRepoIssues | null> {
  const filePath = getCacheFilePath(resolvedRepo);
  if (!filePath) return null;
  const inflight = inFlightDiskReads.get(resolvedRepo);
  if (inflight) return inflight;

  const promise = (async () => {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CachedRepoIssues>;
      if (typeof parsed.fetchedAt === 'number' && Array.isArray(parsed.issues)) {
        return { fetchedAt: parsed.fetchedAt, issues: parsed.issues };
      }
    } catch {
      // ignore missing or corrupt cache
    }
    return null;
  })();

  inFlightDiskReads.set(resolvedRepo, promise);
  try {
    return await promise;
  } finally {
    inFlightDiskReads.delete(resolvedRepo);
  }
}

async function writeDiskCache(resolvedRepo: string, entry: CachedRepoIssues): Promise<void> {
  const filePath = getCacheFilePath(resolvedRepo);
  if (!filePath) return;
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(entry), 'utf8');
    await fs.rename(tmp, filePath);
  } catch {
    // non-fatal
  }
}

function isTransientBdError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { killed?: boolean; signal?: string | null; code?: string | number; message?: string; stderr?: string };
  if (e.killed || e.signal === 'SIGTERM') return true;
  const text = `${e.message ?? ''} ${e.stderr ?? ''}`;
  return /timeout|timed out|etimedout|econnreset|eof|broken pipe|lock|busy|try again|connection reset/i.test(text);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getBdSearchPaths(): string[] {
  const home = os.homedir();
  const extra =
    process.platform === 'win32'
      ? [
          path.join(home, '.local', 'bin'),
          path.join(home, 'scoop', 'shims'),
          path.join(home, 'go', 'bin'),
          path.join(home, '.cargo', 'bin'),
          process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Programs', 'beads') : '',
          process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'beads', 'bin') : '',
        ]
      : [
          path.join(home, '.local', 'bin'),
          path.join(home, 'go', 'bin'),
          path.join(home, '.cargo', 'bin'),
          '/opt/homebrew/bin',
          '/usr/local/bin',
          '/usr/bin',
          '/bin',
        ];
  const existing = process.env.PATH ? process.env.PATH.split(path.delimiter) : [];
  return Array.from(new Set([...extra, ...existing].filter(Boolean)));
}

function buildBdEnv(): NodeJS.ProcessEnv {
  return {
    ...process.env,
    PATH: getBdSearchPaths().join(path.delimiter),
    NO_COLOR: '1',
    CLICOLOR: '0',
  };
}

export function isBdNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: unknown; message?: unknown };
  if (e.code === 'ENOENT') return true;
  const msg = typeof e.message === 'string' ? e.message : '';
  return /spawn\s+bd(\.exe)?\s+ENOENT/i.test(msg);
}

export function getActiveScanRoots(): { scanRoots: string[]; envScanRootsSet: boolean } {
  const home = os.homedir();
  const envRoots = (process.env.BEADS_SCAN_ROOTS ?? '')
    .split(path.delimiter)
    .map((s) => s.trim())
    .filter(Boolean);

  if (envRoots.length > 0) {
    return { scanRoots: Array.from(new Set(envRoots)), envScanRootsSet: true };
  }

  const cwd = process.cwd();
  const cwdRoot = path.parse(cwd).root;
  const defaultRoots = Array.from(
    new Set(
      [
        cwd && cwd !== home && cwd !== cwdRoot ? cwd : '',
        path.join(home, 'Projects'),
        path.join(home, 'projects'),
        path.join(home, 'code'),
        path.join(home, 'src'),
        path.join(home, 'dev'),
        path.join(home, 'workspace'),
      ].filter(Boolean),
    ),
  );

  return { scanRoots: defaultRoots, envScanRootsSet: false };
}

function detectHostPlatform(): HostPlatform {
  if (process.platform === 'darwin') return 'darwin';
  if (process.platform === 'linux') return 'linux';
  if (process.platform === 'win32') return 'win32';
  return 'other';
}

export async function checkBdEnvironment(): Promise<EnvironmentInfo> {
  const platform = detectHostPlatform();
  const searchedPaths = getBdSearchPaths();
  const { scanRoots, envScanRootsSet } = getActiveScanRoots();

  try {
    const { stdout, stderr } = await execFileAsync('bd', ['--version'], {
      env: buildBdEnv(),
      maxBuffer: 1024 * 1024,
      timeout: 5_000,
    });
    const combined = `${stdout ?? ''}\n${stderr ?? ''}`
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find(Boolean);
    return {
      platform,
      bdInstalled: true,
      bdVersion: combined || 'installed',
      searchedPaths,
      scanRoots,
      envScanRootsSet,
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const firstLine = rawMsg.split(/\r?\n/)[0]?.trim() || 'bd check failed';
    return {
      platform,
      bdInstalled: !isBdNotFoundError(err),
      bdVersion: null,
      bdError: firstLine,
      searchedPaths,
      scanRoots,
      envScanRootsSet,
    };
  }
}

export async function execBdJson<T>(repoPath: string, args: string[]): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { stdout } = await execFileAsync('bd', ['-C', repoPath, ...args], {
        env: buildBdEnv(),
        maxBuffer: BD_MAX_BUFFER,
        timeout: BD_TIMEOUT_MS,
      });
      const trimmed = stdout.trim();
      if (!trimmed) {
        throw new Error(`bd returned empty output for: bd -C ${repoPath} ${args.join(' ')}`);
      }
      return JSON.parse(trimmed) as T;
    } catch (err) {
      lastErr = err;
      if (attempt === 0 && isTransientBdError(err)) {
        await delay(RETRY_DELAY_MS);
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function fetchLiveIssues(resolvedRepo: string): Promise<BdIssueBrief[]> {
  const existing = inFlightFetches.get(resolvedRepo);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    const raw = await execBdJson<BdIssueBrief[]>(resolvedRepo, [
      'list',
      '--all',
      '--brief',
      '--json',
      '-n',
      '0',
    ]);
    const issues = Array.isArray(raw) ? raw.map(compactIssueBrief) : [];
    const entry: CachedRepoIssues = { fetchedAt: Date.now(), issues };
    repoIssueCache.set(resolvedRepo, entry);
    await writeDiskCache(resolvedRepo, entry);
    return issues;
  })();

  inFlightFetches.set(resolvedRepo, promise);
  try {
    return await promise;
  } finally {
    inFlightFetches.delete(resolvedRepo);
  }
}

export function refreshRepoInBackground(repoPath: string): void {
  const resolved = path.resolve(repoPath);
  void fetchLiveIssues(resolved).catch(() => {
    // non-fatal background refresh
  });
}

export async function listRepoIssuesWithMeta(
  repoPath: string,
  options: { forceRefresh?: boolean; allowStale?: boolean } = {},
): Promise<RepoIssuesResult> {
  const resolved = path.resolve(repoPath);
  const now = Date.now();
  const ramCached = repoIssueCache.get(resolved);

  if (!options.forceRefresh && ramCached && now - ramCached.fetchedAt < CACHE_TTL_MS) {
    return {
      issues: ramCached.issues,
      fetchedAt: ramCached.fetchedAt,
      isStale: false,
    };
  }

  if (!options.forceRefresh && options.allowStale) {
    const fallback = ramCached ?? (await readDiskCache(resolved));
    if (fallback) {
      if (!ramCached) {
        repoIssueCache.set(resolved, fallback);
      }
      refreshRepoInBackground(resolved);
      return {
        issues: fallback.issues,
        fetchedAt: fallback.fetchedAt,
        isStale: true,
      };
    }
  }

  try {
    const issues = await fetchLiveIssues(resolved);
    const updated = repoIssueCache.get(resolved);
    return {
      issues,
      fetchedAt: updated?.fetchedAt ?? Date.now(),
      isStale: false,
    };
  } catch (err) {
    const fallback = ramCached ?? (await readDiskCache(resolved));
    if (fallback) {
      if (!ramCached) {
        repoIssueCache.set(resolved, fallback);
      }
      const message = err instanceof Error ? err.message : String(err);
      return {
        issues: fallback.issues,
        fetchedAt: fallback.fetchedAt,
        isStale: true,
        warning: message.split('\n')[0] || 'Temporary database error — showing cached snapshot',
      };
    }
    throw err;
  }
}

export async function listRepoIssues(
  repoPath: string,
  options: { forceRefresh?: boolean } = {},
): Promise<BdIssueBrief[]> {
  const res = await listRepoIssuesWithMeta(repoPath, options);
  return res.issues;
}

export function buildRepoSummaryFromIssues(repoPath: string, issues: BdIssueBrief[]): RepoSummary {
  const resolved = path.resolve(repoPath);
  const name = path.basename(resolved) || resolved;
  const openEpics = issues.filter(
    (i) => i.issue_type === 'epic' && i.status !== 'closed',
  ).length;
  const activeTasks = issues.filter((i) => i.status === 'in_progress').length;
  return {
    path: resolved,
    name,
    totalIssues: issues.length,
    openEpics,
    activeTasks,
    healthy: true,
  };
}

export async function isBeadsRepo(dirPath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(path.join(dirPath, '.beads'));
    return stat.isDirectory();
  } catch {
    return false;
  }
}

async function scanDirForBeads(
  root: string,
  depth: number,
  maxDepth: number,
  found: Set<string>,
): Promise<void> {
  if (depth > maxDepth) {
    return;
  }
  let entries;
  try {
    entries = await fs.readdir(root, { withFileTypes: true });
  } catch {
    return;
  }

  const hasBeads = entries.some((entry) => entry.isDirectory() && entry.name === '.beads');
  if (hasBeads) {
    found.add(path.resolve(root));
  }

  if (depth === maxDepth) {
    return;
  }

  await Promise.all(
    entries
      .filter(
        (entry) =>
          entry.isDirectory() &&
          !entry.name.startsWith('.') &&
          entry.name !== 'node_modules' &&
          entry.name !== 'target' &&
          entry.name !== 'dist' &&
          entry.name !== 'build',
      )
      .map((entry) => scanDirForBeads(path.join(root, entry.name), depth + 1, maxDepth, found)),
  );
}

export async function discoverRepoPaths(
  customRepos: string[] = [],
  forceScan = false,
): Promise<string[]> {
  const { scanRoots } = getActiveScanRoots();
  const rootsKey = scanRoots.join('|');
  const now = Date.now();

  let scannedPaths: string[];
  if (!forceScan && cachedScanResult && cachedScanResult.rootsKey === rootsKey && now - cachedScanResult.scannedAt < DISCOVERY_CACHE_TTL_MS) {
    scannedPaths = cachedScanResult.paths;
  } else {
    const scannedSet = new Set<string>();
    await Promise.all(scanRoots.map((root) => scanDirForBeads(root, 0, 3, scannedSet)));
    scannedPaths = Array.from(scannedSet);
    cachedScanResult = { scannedAt: now, rootsKey, paths: scannedPaths };
  }

  const candidatePaths = new Set<string>(scannedPaths);
  await Promise.all(
    customRepos.map(async (repo) => {
      if (repo && (await isBeadsRepo(repo))) {
        candidatePaths.add(path.resolve(repo));
      }
    }),
  );

  return Array.from(candidatePaths);
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIdx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const idx = nextIdx;
      nextIdx += 1;
      if (idx >= items.length) break;
      results[idx] = await fn(items[idx]);
    }
  });
  await Promise.all(workers);
  return results;
}

export async function discoverRepos(
  customRepos: string[] = [],
  options: {
    activeRepo?: string | null;
    cachedSummaries?: Record<string, RepoSummary>;
    queryInactive?: boolean;
    forceScan?: boolean;
    skipDirScanIfCached?: boolean;
  } = {},
): Promise<RepoSummary[]> {
  const cachedPaths = Object.keys(options.cachedSummaries ?? {});
  let candidatePaths: string[];
  if (options.skipDirScanIfCached && !options.forceScan && cachedPaths.length > 0) {
    const set = new Set<string>(cachedPaths.map((p) => path.resolve(p)));
    if (options.activeRepo) set.add(path.resolve(options.activeRepo));
    for (const r of customRepos) {
      if (r) set.add(path.resolve(r));
    }
    candidatePaths = Array.from(set);
    // Warm up full directory scan in background for next open
    void discoverRepoPaths(customRepos, false).catch(() => {});
  } else {
    candidatePaths = await discoverRepoPaths(customRepos, Boolean(options.forceScan));
  }
  const resolvedActive = options.activeRepo ? path.resolve(options.activeRepo) : null;

  const summaries = await mapWithConcurrency(candidatePaths, 2, async (repoPath): Promise<RepoSummary> => {
    const name = path.basename(repoPath) || repoPath;
    const ramCached = repoIssueCache.get(repoPath);

    if (ramCached) {
      return buildRepoSummaryFromIssues(repoPath, ramCached.issues);
    }

    if (!options.queryInactive) {
      const persisted = options.cachedSummaries?.[repoPath];
      if (persisted) {
        return persisted;
      }
      return {
        path: repoPath,
        name,
        totalIssues: 0,
        openEpics: 0,
        activeTasks: 0,
        healthy: true,
        countsPending: true,
      };
    }

    try {
      const res = await listRepoIssuesWithMeta(repoPath, {
        forceRefresh: true,
        allowStale: false,
      });
      return buildRepoSummaryFromIssues(repoPath, res.issues);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        path: repoPath,
        name,
        totalIssues: 0,
        openEpics: 0,
        activeTasks: 0,
        healthy: false,
        error: message.split('\n')[0] || 'Failed to read .beads database',
      };
    }
  });

  return summaries.sort((a, b) => {
    if (resolvedActive) {
      if (a.path === resolvedActive && b.path !== resolvedActive) return -1;
      if (b.path === resolvedActive && a.path !== resolvedActive) return 1;
    }
    if (a.healthy !== b.healthy) return a.healthy ? -1 : 1;
    if (a.activeTasks !== b.activeTasks) return b.activeTasks - a.activeTasks;
    if (a.openEpics !== b.openEpics) return b.openEpics - a.openEpics;
    return b.totalIssues - a.totalIssues;
  });
}

function sanitizeLink(raw: unknown): BdIssueDetailLink {
  const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    id: String(item.id ?? ''),
    title: String(item.title ?? ''),
    status: String(item.status ?? 'open'),
    priority: typeof item.priority === 'number' ? item.priority : 2,
    issue_type: String(item.issue_type ?? 'task'),
    assignee: typeof item.assignee === 'string' ? item.assignee : null,
    dependency_type:
      typeof item.dependency_type === 'string' ? item.dependency_type : undefined,
  };
}

export async function getIssueDetail(
  repoPath: string,
  issueId: string,
  effectiveStatusResolver?: (id: string, rawStatus: string) => EffectiveStatus,
  hasChildrenResolver?: (id: string) => boolean,
): Promise<BdIssueDetail> {
  const resolved = path.resolve(repoPath);
  const raw = await execBdJson<Record<string, unknown>[]>(resolved, ['show', issueId, '--json']);
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (!first || typeof first !== 'object') {
    throw new Error(`Issue ${issueId} not found in ${resolved}`);
  }

  const id = String(first.id ?? issueId);
  const status = String(first.status ?? 'open');
  const dependencies = Array.isArray(first.dependencies)
    ? first.dependencies.map(sanitizeLink)
    : [];
  const dependents = Array.isArray(first.dependents)
    ? first.dependents.map(sanitizeLink)
    : [];

  const effectiveStatus: EffectiveStatus = effectiveStatusResolver
    ? effectiveStatusResolver(id, status)
    : status === 'closed'
      ? 'closed'
      : status === 'deferred'
        ? 'deferred'
        : status === 'in_progress'
          ? 'in_progress'
          : status === 'blocked'
            ? 'blocked'
            : 'ready';

  return {
    id,
    title: String(first.title ?? ''),
    description: typeof first.description === 'string' ? first.description : '',
    design: typeof first.design === 'string' ? first.design : '',
    acceptance_criteria:
      typeof first.acceptance_criteria === 'string' ? first.acceptance_criteria : '',
    notes: typeof first.notes === 'string' ? first.notes : '',
    close_reason: typeof first.close_reason === 'string' ? first.close_reason : '',
    status,
    effectiveStatus,
    priority: typeof first.priority === 'number' ? first.priority : 2,
    issue_type: String(first.issue_type ?? 'task'),
    assignee: typeof first.assignee === 'string' ? first.assignee : null,
    owner: typeof first.owner === 'string' ? first.owner : null,
    parent: typeof first.parent === 'string' ? first.parent : null,
    labels: Array.isArray(first.labels)
      ? first.labels.filter((l): l is string => typeof l === 'string')
      : [],
    created_at: typeof first.created_at === 'string' ? first.created_at : null,
    started_at: typeof first.started_at === 'string' ? first.started_at : null,
    updated_at: typeof first.updated_at === 'string' ? first.updated_at : null,
    closed_at: typeof first.closed_at === 'string' ? first.closed_at : null,
    dependencies,
    dependents,
    comments: Array.isArray(first.comments) ? (first.comments as BdIssueDetail['comments']) : [],
    hasChildren: hasChildrenResolver ? hasChildrenResolver(id) : false,
  };
}
