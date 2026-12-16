import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import {
  buildRepoSummaryFromIssues,
  checkBdEnvironment,
  discoverRepos,
  getIssueDetail,
  isBdNotFoundError,
  isBeadsRepo,
  listRepoIssuesWithMeta,
  peekCachedIssues,
  peekRamIssues,
  readDiskPortfolioSnapshot,
  refreshRepoInBackground,
  setCacheDir,
  writeDiskPortfolioSnapshot,
} from './beads.js';
import { buildEpicRadar, buildHierarchyGraph, buildPortfolio } from './graph.js';
import { StateStore } from './state.js';
import type { DepthMode, Locale, RadarErrorCode, RadarPayload, RadarPrefs, RepoSummary } from './types.js';
import { SUPPORTED_LOCALES } from './types.js';
import { openBrowserUrl, startWebServer, type ToolDispatchResult, type WebServerHandle } from './web.js';

function isSupportedLocale(val: unknown): val is Locale {
  return typeof val === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(val);
}

function classifyError(err: unknown): RadarErrorCode {
  if (isBdNotFoundError(err)) return 'bd_not_found';
  return 'db_error';
}

const APP_URI = 'ui://beads-radar/app.html';
const INLINE_URI = 'ui://beads-radar/inline.html';
const MIME_TYPE = 'text/html;profile=mcp-app';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

const APP_VERSION = '1.1.0';

function getDefaultDataDir(): string {
  if (process.platform === 'win32') {
    const base = process.env.LOCALAPPDATA?.trim() || path.join(os.homedir(), '.cache');
    return path.join(base, 'beads-radar');
  }
  const base = process.env.XDG_CACHE_HOME?.trim() || path.join(os.homedir(), '.cache');
  return path.join(base, 'beads-radar');
}

interface CliOptions {
  dataDir: string;
  webMode: boolean;
  webFallback: boolean;
  port: number;
  openBrowser: boolean;
  repoPath: string | null;
  showHelp: boolean;
  showVersion: boolean;
}

function parsePortValue(raw: string | undefined): number {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= 65535 ? n : 0;
}

function parseCliArgs(argv: string[]): CliOptions {
  let dataDir = getDefaultDataDir();
  let webMode = false;
  let webFallback = false;
  let port = 0;
  let openBrowser = true;
  let repoPath: string | null = null;
  let showHelp = false;
  let showVersion = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      showHelp = true;
    } else if (arg === '--version' || arg === '-v') {
      showVersion = true;
    } else if (arg === '--web' || arg === 'web' || arg === 'serve') {
      webMode = true;
    } else if (arg === '--web-fallback') {
      webFallback = true;
    } else if (arg === '--no-open') {
      openBrowser = false;
    } else if (arg === '--port' && argv[i + 1]) {
      port = parsePortValue(argv[++i]);
    } else if (arg.startsWith('--port=')) {
      port = parsePortValue(arg.slice('--port='.length));
    } else if ((arg === '--repo' || arg === '--workspace') && argv[i + 1]) {
      repoPath = path.resolve(argv[++i]);
    } else if (arg.startsWith('--repo=')) {
      repoPath = path.resolve(arg.slice('--repo='.length));
    } else if (arg.startsWith('--workspace=')) {
      repoPath = path.resolve(arg.slice('--workspace='.length));
    } else if ((arg === '--data-dir' || arg === '--data_dir') && argv[i + 1]) {
      dataDir = argv[++i];
    } else if (arg.startsWith('--data-dir=')) {
      dataDir = arg.slice('--data-dir='.length);
    } else if (arg.startsWith('--data_dir=')) {
      dataDir = arg.slice('--data_dir='.length);
    }
  }
  return { dataDir, webMode, webFallback, port, openBrowser, repoPath, showHelp, showVersion };
}

function printCliHelp(): void {
  process.stdout.write(
    [
      `beads-radar v${APP_VERSION} — Visual epic portfolio & parallel dependency DAG viewer for Beads (bd)`,
      '',
      'Usage:',
      '  beads-radar [options]          Start MCP stdio server (default for IDE/agent harnesses)',
      '  beads-radar --web [options]    Start standalone local Web UI in your browser',
      '',
      'Options:',
      '  --web                 Launch standalone HTTP Web UI on 127.0.0.1 and open browser',
      '  --web-fallback        Lazily open local Web UI when MCP tools run in CLI harnesses',
      '  --port <n>            Port for --web server (default: random ephemeral port)',
      '  --no-open             Do not automatically open a browser window',
      '  --repo <path>         Initial repository directory containing .beads',
      '  --data-dir <path>     Directory for state & cache (default: ~/.cache/beads-radar)',
      '  -h, --help            Show this help message',
      '  -v, --version         Print version',
      '',
    ].join('\n'),
  );
}

function getAppHtmlPath(): string {
  const override = process.env.BEADS_RADAR_HTML;
  if (override && override.trim()) {
    return path.resolve(override.trim());
  }
  return path.join(PLUGIN_ROOT, 'dist', 'app.html');
}

function pickActiveRepo(
  requested: string | undefined,
  lastRepo: string | null,
  repos: RepoSummary[],
): string | null {
  const healthy = repos.filter((r) => r.healthy);
  if (requested) {
    const resolved = path.resolve(requested);
    const match = repos.find((r) => r.path === resolved);
    if (match) return match.path;
    return resolved;
  }
  if (lastRepo) {
    const match = healthy.find((r) => r.path === lastRepo);
    if (match) return match.path;
  }
  if (healthy.length > 0) {
    return healthy[0].path;
  }
  return repos[0]?.path ?? null;
}

function formatPortfolioSummaryText(repoPath: string, payload: RadarPayload): string {
  const p = payload.portfolio;
  if (!p) {
    return `Beads Radar opened for ${repoPath}${payload.error ? ` (error: ${payload.error})` : ''}.`;
  }
  const { kpis } = p;
  const topEpics = p.epics
    .slice(0, 5)
    .map(
      (e) =>
        `- ${e.id}: ${e.title} (${e.counts.closed}/${e.counts.total} done, ${e.activeParallelCount} active, ${e.readyParallelCount} ready)`,
    )
    .join('\n');
  const featuresList = p.features ?? [];
  const topFeatures = featuresList
    .slice(0, 5)
    .map((f) =>
      f.counts.total > 0
        ? `- ${f.id}: ${f.title} (${f.counts.closed}/${f.counts.total} done, ${f.activeParallelCount} active, ${f.readyParallelCount} ready)`
        : `- ${f.id}: ${f.title} (${f.effectiveStatus})`,
    )
    .join('\n');
  const featuresCountPart =
    kpis.totalOpenFeatures > 0
      ? ` | Open features: ${kpis.totalOpenFeatures} (${kpis.activeFeatures} active)`
      : '';
  return [
    `Beads Radar — ${path.basename(repoPath)} (${repoPath})`,
    `Open epics: ${kpis.totalOpenEpics} (${kpis.activeEpics} active)${featuresCountPart} | In progress: ${kpis.totalInProgress} | Ready: ${kpis.totalReady} | Blocked: ${kpis.totalBlocked}`,
    topEpics ? `Top epics:\n${topEpics}` : 'No epics found.',
    ...(topFeatures ? [`Top features:\n${topFeatures}`] : []),
  ].join('\n');
}

function formatEpicSummaryText(repoPath: string, payload: RadarPayload): string {
  const ev = payload.epicView;
  if (!ev) {
    return `Beads Radar opened for ${repoPath}${payload.error ? ` (error: ${payload.error})` : ''}.`;
  }
  const { counts, parallelism } = ev;
  return [
    `Beads Radar — Epic ${ev.epic.id}: ${ev.epic.title} (${path.basename(repoPath)})`,
    `Progress: ${counts.closed}/${counts.total} (${counts.completionPct}%) | In progress: ${counts.inProgress} | Ready: ${counts.ready} | Blocked: ${counts.blocked}`,
    `Parallelism: max wave width ${parallelism.maxWaveWidth}, ${parallelism.forkCount} forks, ${parallelism.syncGateCount} sync gates, critical path remaining ${parallelism.criticalPathLength}`,
  ].join('\n');
}

const cli = parseCliArgs(process.argv.slice(2));
setCacheDir(path.join(cli.dataDir, 'cache'));
const stateStore = new StateStore(cli.dataDir);

let cachedHtmlEntry: { path: string; mtimeMs: number; html: string } | null = null;

async function loadAppHtml(): Promise<string> {
  const htmlPath = getAppHtmlPath();
  const stat = await fs.stat(htmlPath);
  if (
    cachedHtmlEntry &&
    cachedHtmlEntry.path === htmlPath &&
    cachedHtmlEntry.mtimeMs === stat.mtimeMs
  ) {
    return cachedHtmlEntry.html;
  }
  const html = await fs.readFile(htmlPath, 'utf8');
  cachedHtmlEntry = { path: htmlPath, mtimeMs: stat.mtimeMs, html };
  return html;
}

const server = new Server(
  {
    name: 'beads-radar',
    version: APP_VERSION,
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  },
);

const uiResources = [
  { uri: APP_URI, name: 'Beads Radar UI' },
  { uri: INLINE_URI, name: 'Beads Radar inline epic' },
];

server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: uiResources.map((resource) => ({
      ...resource,
      description: 'Interactive Beads epic portfolio and parallel dependency DAG radar',
      mimeType: MIME_TYPE,
      _meta: { ui: { prefersBorder: false } },
    })),
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  if (!uiResources.some((resource) => resource.uri === uri)) {
    throw new Error(`Unknown resource URI: ${uri}`);
  }
  const html = await loadAppHtml();
  return {
    contents: [
      {
        uri,
        mimeType: MIME_TYPE,
        text: html,
        _meta: {
          ui: { prefersBorder: false },
          'openai/ui': {
            availableDisplayModes: ['inline', 'fullscreen'],
            preferredDisplayMode: uri === INLINE_URI ? 'inline' : 'fullscreen',
          },
        },
      },
    ],
  };
});

// The standalone bundle also works without the optional assets directory.
const logo = await fs.readFile(path.join(PLUGIN_ROOT, 'assets', 'logo.svg'), 'base64')
  .catch(() => undefined);

const MODEL_TOOLS = [
  {
    name: 'open_beads_radar',
    title: 'Beads Radar',
    icons: logo ? [{ src: `data:image/svg+xml;base64,${logo}`, mimeType: 'image/svg+xml' }] : undefined,
    description:
      'Open the visual Beads Radar dashboard showing a bird’s-eye portfolio of epics, completion progress, parallel workstreams, active chains, and dependency milestones (DAG). All arguments are optional; passing {} opens the last or most active Beads repository.',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: {
          type: 'string',
          description: 'Optional absolute path to a project directory containing .beads',
        },
        epicId: {
          type: 'string',
          description: 'Optional epic or parent bead ID to open directly in DAG view',
        },
        includeClosed: {
          type: 'boolean',
          description: 'Whether to include closed epics in the portfolio view (default false)',
        },
        depthMode: {
          type: 'string',
          enum: ['auto', 'milestones', 'all'],
          description: 'DAG granularity when opening an epic directly',
        },
      },
      additionalProperties: false,
    },
    _meta: {
      ui: {
        resourceUri: APP_URI,
      },
      'openai/ui': {
        entrypoints: [{ type: 'global' }, { type: 'thread' }],
      },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'Beads Radar' },
          { type: 'global', title: 'Beads Radar' },
        ],
      },
    },
  },
  {
    name: 'show_epic_inline',
    title: 'Show Beads Epic Inline',
    description:
      'Render an interactive Beads epic dependency DAG and active-chains view inline in the conversation.',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: {
          type: 'string',
          description: 'Optional absolute path to a project directory containing .beads',
        },
        epicId: {
          type: 'string',
          description: 'Optional epic or parent bead ID to display',
        },
        depthMode: {
          type: 'string',
          enum: ['auto', 'milestones', 'all'],
          description: 'DAG granularity (auto, milestones, all)',
        },
      },
      additionalProperties: false,
    },
    _meta: {
      ui: {
        resourceUri: INLINE_URI,
      },
    },
  },
];

const APP_ONLY_TOOLS = [
  {
    name: 'app_list_repos',
    title: 'List Beads Repositories',
    description: 'Discover Beads repositories and optionally register a custom path.',
    inputSchema: {
      type: 'object',
      properties: {
        addPath: { type: 'string' },
        forceRefresh: { type: 'boolean' },
      },
      additionalProperties: false,
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  {
    name: 'app_get_portfolio',
    title: 'Get Portfolio Overview',
    description: 'Fetch bird’s-eye portfolio metrics and epic cards for a repository.',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: { type: 'string' },
        includeClosed: { type: 'boolean' },
        forceRefresh: { type: 'boolean' },
      },
      required: ['workspaceRoot'],
      additionalProperties: false,
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  {
    name: 'app_get_epic',
    title: 'Get Epic Radar DAG',
    description: 'Fetch DAG waves, parallel lanes, milestones, and active chains for an epic.',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: { type: 'string' },
        epicId: { type: 'string' },
        depthMode: { type: 'string', enum: ['auto', 'milestones', 'all'] },
        forceRefresh: { type: 'boolean' },
      },
      required: ['workspaceRoot', 'epicId'],
      additionalProperties: false,
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  {
    name: 'app_get_issue_detail',
    title: 'Get Bead Issue Detail',
    description: 'Fetch full description, criteria, notes, comments, and dependencies for a bead.',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: { type: 'string' },
        issueId: { type: 'string' },
      },
      required: ['workspaceRoot', 'issueId'],
      additionalProperties: false,
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  {
    name: 'app_check_environment',
    title: 'Check Beads Environment',
    description: 'Verify bd CLI installation, version, search paths, and discovered Beads repositories.',
    inputSchema: {
      type: 'object',
      properties: {
        forceScan: { type: 'boolean' },
      },
      additionalProperties: false,
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  {
    name: 'app_save_prefs',
    title: 'Save UI Preferences',
    description: 'Persist selected repository, epic, and UI view preferences.',
    inputSchema: {
      type: 'object',
      properties: {
        lastRepo: { type: ['string', 'null'] },
        lastEpicId: { type: ['string', 'null'] },
        prefs: {
          type: 'object',
          properties: {
            includeClosed: { type: 'boolean' },
            depthMode: { type: 'string', enum: ['auto', 'milestones', 'all'] },
            autoRefresh: { type: 'boolean' },
            showSoftEdges: { type: 'boolean' },
            locale: { type: 'string', enum: [...SUPPORTED_LOCALES] },
          },
          additionalProperties: false,
        },
      },
      additionalProperties: false,
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [...MODEL_TOOLS, ...APP_ONLY_TOOLS],
  };
});

async function handleOpenRadar(
  args: Record<string, unknown>,
  preferEpicIfAvailable: boolean,
): Promise<ToolDispatchResult> {
  const state = await stateStore.load();
  const requestedRoot =
    typeof args.workspaceRoot === 'string' && args.workspaceRoot.trim()
      ? path.resolve(args.workspaceRoot.trim())
      : undefined;

  let customRepos = [...state.customRepos];
  if (requestedRoot && (await isBeadsRepo(requestedRoot)) && !customRepos.includes(requestedRoot)) {
    customRepos.push(requestedRoot);
    await stateStore.update((cur) => ({
      ...cur,
      customRepos: Array.from(new Set([...cur.customRepos, requestedRoot])),
    }));
  }

  let candidateActive: string | null = null;
  if (requestedRoot && (await isBeadsRepo(requestedRoot))) {
    candidateActive = requestedRoot;
  } else if (state.lastRepo && (await isBeadsRepo(state.lastRepo))) {
    candidateActive = path.resolve(state.lastRepo);
  }

  const includeClosed =
    typeof args.includeClosed === 'boolean'
      ? args.includeClosed
      : Boolean(state.prefs.includeClosed);
  const depthMode =
    args.depthMode === 'auto' || args.depthMode === 'milestones' || args.depthMode === 'all'
      ? args.depthMode
      : (state.prefs.depthMode ?? 'auto');

  const prefs: RadarPrefs = {
    ...state.prefs,
    includeClosed,
    depthMode,
  };

  let repos: RepoSummary[];
  let activeRepo: string | null;

  if (candidateActive) {
    const repoKey = candidateActive;
    const explicitEpicId =
      typeof args.epicId === 'string' && args.epicId.trim() ? args.epicId.trim() : undefined;
    const wantsEpic = Boolean(explicitEpicId || preferEpicIfAvailable);

    const buildFromIssues = async (
      issues: Parameters<typeof buildPortfolio>[0],
      fetchedAt: number,
      isStale: boolean,
      warning?: string,
    ): Promise<ToolDispatchResult> => {
      const summary = buildRepoSummaryFromIssues(repoKey, issues);
      repos = repos.some((r) => r.path === repoKey)
        ? repos.map((r) => (r.path === repoKey ? summary : r))
        : [summary, ...repos];

      const portfolio = buildPortfolio(issues, { includeClosed });
      void writeDiskPortfolioSnapshot(repoKey, includeClosed, portfolio, summary, fetchedAt);

      const requestedEpicId =
        explicitEpicId ??
        (preferEpicIfAvailable
          ? (state.lastEpicByRepo[repoKey] ?? portfolio.epics[0]?.id)
          : undefined);

      let epicView = null;
      if (requestedEpicId) {
        try {
          epicView = buildEpicRadar(issues, requestedEpicId, { depthMode });
        } catch (err) {
          if (explicitEpicId) {
            throw err;
          }
        }
      }

      await stateStore.update((cur) => {
        const mergedSummaries = { ...cur.repoSummaries };
        for (const r of repos) {
          if (!mergedSummaries[r.path] || !r.countsPending) {
            mergedSummaries[r.path] = r;
          }
        }
        mergedSummaries[repoKey] = summary;
        return {
          ...cur,
          lastRepo: repoKey,
          lastEpicByRepo: epicView
            ? { ...cur.lastEpicByRepo, [repoKey]: epicView.epic.id }
            : cur.lastEpicByRepo,
          repoSummaries: mergedSummaries,
        };
      });

      const payload: RadarPayload = {
        mode: epicView ? 'epic' : 'portfolio',
        repos,
        activeRepo: repoKey,
        portfolio,
        epicView,
        prefs,
        generatedAt: new Date(fetchedAt).toISOString(),
        isStale,
        warning,
      };

      const text = epicView
        ? formatEpicSummaryText(repoKey, payload)
        : formatPortfolioSummaryText(repoKey, payload);

      return {
        content: [{ type: 'text', text }],
        structuredContent: payload,
      };
    };

    const discoverPromise = discoverRepos(customRepos, {
      activeRepo: repoKey,
      cachedSummaries: state.repoSummaries,
      queryInactive: false,
      skipDirScanIfCached: true,
    });

    // Fast path A: RAM already holds issues
    const ram = peekRamIssues(repoKey);
    if (ram) {
      repos = await discoverPromise;
      activeRepo = repoKey;
      if (!ram.isFresh) {
        refreshRepoInBackground(repoKey);
      }
      return buildFromIssues(ram.issues, ram.fetchedAt, !ram.isFresh);
    }

    // Fast path B: 24KB portfolio snapshot on disk for instant cold portfolio restart
    if (!wantsEpic) {
      const [discoveredRepos, portSnap] = await Promise.all([
        discoverPromise,
        readDiskPortfolioSnapshot(repoKey, includeClosed),
      ]);
      repos = discoveredRepos;
      activeRepo = repoKey;
      if (portSnap) {
        repos = repos.some((r) => r.path === repoKey)
          ? repos.map((r) => (r.path === repoKey ? portSnap.repoSummary : r))
          : [portSnap.repoSummary, ...repos];
        refreshRepoInBackground(repoKey);
        if (state.lastRepo !== repoKey) {
          void stateStore.update((cur) => ({
            ...cur,
            lastRepo: repoKey,
            repoSummaries: { ...cur.repoSummaries, [repoKey]: portSnap.repoSummary },
          }));
        }
        const payload: RadarPayload = {
          mode: 'portfolio',
          repos,
          activeRepo: repoKey,
          portfolio: portSnap.portfolio,
          epicView: null,
          prefs,
          generatedAt: new Date(portSnap.fetchedAt).toISOString(),
          isStale: true,
        };
        return {
          content: [{ type: 'text', text: formatPortfolioSummaryText(repoKey, payload) }],
          structuredContent: payload,
        };
      }
    } else {
      repos = await discoverPromise;
      activeRepo = repoKey;
    }

    // Fast path C: full compact issues cache on disk (needed for epic mode or missing portfolio snap)
    const diskCached = await peekCachedIssues(repoKey);
    if (diskCached) {
      if (!diskCached.isFresh) {
        refreshRepoInBackground(repoKey);
      }
      return buildFromIssues(diskCached.issues, diskCached.fetchedAt, !diskCached.isFresh);
    }

    // Fast path D: true cold start with empty cache -> return shell immediately with pendingLoad
    refreshRepoInBackground(repoKey);
    const pendingEpicId =
      explicitEpicId ?? (preferEpicIfAvailable ? state.lastEpicByRepo[repoKey] : undefined);
    if (state.lastRepo !== repoKey || repos.some((r) => !state.repoSummaries[r.path])) {
      void stateStore.update((cur) => {
        const merged = { ...cur.repoSummaries };
        for (const r of repos) {
          if (!merged[r.path] || !r.countsPending) {
            merged[r.path] = r;
          }
        }
        return { ...cur, lastRepo: repoKey, repoSummaries: merged };
      });
    }
    const pendingPayload: RadarPayload = {
      mode: pendingEpicId ? 'epic' : 'portfolio',
      repos,
      activeRepo: repoKey,
      portfolio: null,
      epicView: null,
      prefs,
      generatedAt: new Date().toISOString(),
      pendingLoad: true,
      requestedEpicId: pendingEpicId,
    };
    return {
      content: [{ type: 'text', text: `Beads Radar opening ${path.basename(repoKey)} (loading…)`.trim() }],
      structuredContent: pendingPayload,
    };
  }

  repos = await discoverRepos(customRepos, {
    cachedSummaries: state.repoSummaries,
    queryInactive: true,
  });
  activeRepo = pickActiveRepo(requestedRoot, state.lastRepo, repos);

  if (!activeRepo) {
    const environment = await checkBdEnvironment();
    const errorCode = environment.bdInstalled ? 'no_repos' : 'bd_not_found';
    const errorMsg = environment.bdInstalled
      ? 'No Beads (.beads) repositories were found.'
      : 'Beads CLI (bd) was not found in PATH.';
    const emptyPayload: RadarPayload = {
      mode: 'portfolio',
      repos,
      activeRepo: null,
      portfolio: null,
      epicView: null,
      prefs,
      generatedAt: new Date().toISOString(),
      error: errorMsg,
      errorCode,
      environment,
    };
    return {
      content: [{ type: 'text', text: emptyPayload.error! }],
      structuredContent: emptyPayload,
    };
  }

  try {
    const meta = await listRepoIssuesWithMeta(activeRepo, { allowStale: true });
    const summary = buildRepoSummaryFromIssues(activeRepo, meta.issues);
    const portfolio = buildPortfolio(meta.issues, { includeClosed });

    const requestedEpicId =
      typeof args.epicId === 'string' && args.epicId.trim()
        ? args.epicId.trim()
        : preferEpicIfAvailable
          ? (state.lastEpicByRepo[activeRepo] ?? portfolio.epics[0]?.id)
          : undefined;

    let epicView = null;
    if (requestedEpicId) {
      try {
        epicView = buildEpicRadar(meta.issues, requestedEpicId, { depthMode });
      } catch (err) {
        if (typeof args.epicId === 'string' && args.epicId.trim()) {
          throw err;
        }
      }
    }

    const nextSummaries = { ...state.repoSummaries };
    for (const r of repos) {
      if (!r.countsPending) nextSummaries[r.path] = r;
    }
    nextSummaries[activeRepo] = summary;

    await stateStore.update((cur) => ({
      ...cur,
      lastRepo: activeRepo,
      lastEpicByRepo: epicView
        ? { ...cur.lastEpicByRepo, [activeRepo]: epicView.epic.id }
        : cur.lastEpicByRepo,
      repoSummaries: { ...cur.repoSummaries, ...nextSummaries },
    }));

    const payload: RadarPayload = {
      mode: epicView ? 'epic' : 'portfolio',
      repos,
      activeRepo,
      portfolio,
      epicView,
      prefs,
      generatedAt: new Date(meta.fetchedAt).toISOString(),
      isStale: meta.isStale,
      warning: meta.warning,
    };

    const text = epicView
      ? formatEpicSummaryText(activeRepo, payload)
      : formatPortfolioSummaryText(activeRepo, payload);

    return {
      content: [{ type: 'text', text }],
      structuredContent: payload,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const environment = await checkBdEnvironment().catch(() => undefined);
    const errPayload: RadarPayload = {
      mode: 'portfolio',
      repos,
      activeRepo,
      portfolio: null,
      epicView: null,
      prefs,
      generatedAt: new Date().toISOString(),
      error: message,
      errorCode: classifyError(err),
      environment,
    };
    return {
      content: [{ type: 'text', text: `Failed to load Beads data for ${activeRepo}: ${message}` }],
      structuredContent: errPayload,
      isError: true,
    };
  }
}

const ALLOWED_TOOL_NAMES = new Set(
  [...MODEL_TOOLS, ...APP_ONLY_TOOLS].map((t) => t.name),
);

async function dispatchTool(name: string, args: Record<string, unknown>): Promise<ToolDispatchResult> {
  if (name === 'open_beads_radar') {
    return handleOpenRadar(args, false);
  }

  if (name === 'show_epic_inline') {
    return handleOpenRadar(args, true);
  }

  if (name === 'app_list_repos') {
    const state = await stateStore.load();
    let customRepos = [...state.customRepos];
    if (typeof args.addPath === 'string' && args.addPath.trim()) {
      const resolved = path.resolve(args.addPath.trim());
      if (!(await isBeadsRepo(resolved))) {
        return {
          content: [{ type: 'text', text: `No .beads directory found at ${resolved}` }],
          structuredContent: { error: `No .beads directory found at ${resolved}` },
          isError: true,
        };
      }
      if (!customRepos.includes(resolved)) {
        customRepos.push(resolved);
        await stateStore.update((cur) => ({
          ...cur,
          customRepos: Array.from(new Set([...cur.customRepos, resolved])),
        }));
      }
    }
    const forceRefresh = Boolean(args.forceRefresh);
    const repos = await discoverRepos(customRepos, {
      activeRepo: state.lastRepo,
      cachedSummaries: state.repoSummaries,
      queryInactive: forceRefresh,
      forceScan: forceRefresh,
    });
    if (forceRefresh) {
      const updates: Record<string, RepoSummary> = {};
      for (const r of repos) {
        if (!r.countsPending) updates[r.path] = r;
      }
      await stateStore.update((cur) => ({
        ...cur,
        repoSummaries: { ...cur.repoSummaries, ...updates },
      }));
    }
    return {
      content: [{ type: 'text', text: `Found ${repos.length} Beads repositories.` }],
      structuredContent: { repos, generatedAt: new Date().toISOString() },
    };
  }

  if (name === 'app_get_portfolio') {
    const workspaceRoot = path.resolve(String(args.workspaceRoot ?? ''));
    const includeClosed = Boolean(args.includeClosed);
    const forceRefresh = Boolean(args.forceRefresh);
    try {
      const meta = await listRepoIssuesWithMeta(workspaceRoot, {
        forceRefresh,
        allowStale: !forceRefresh,
      });
      const repoSummary = buildRepoSummaryFromIssues(workspaceRoot, meta.issues);
      const portfolio = buildPortfolio(meta.issues, { includeClosed });
      await Promise.all([
        writeDiskPortfolioSnapshot(workspaceRoot, includeClosed, portfolio, repoSummary, meta.fetchedAt),
        stateStore.update((cur) => ({
          ...cur,
          lastRepo: workspaceRoot,
          repoSummaries: { ...cur.repoSummaries, [workspaceRoot]: repoSummary },
          prefs: { ...cur.prefs, includeClosed },
        })),
      ]);
      return {
        content: [{ type: 'text', text: `Loaded ${portfolio.epics.length} epics.` }],
        structuredContent: {
          activeRepo: workspaceRoot,
          portfolio,
          repoSummary,
          isStale: meta.isStale,
          warning: meta.warning,
          generatedAt: new Date(meta.fetchedAt).toISOString(),
        },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const errorCode = classifyError(err);
      const environment = await checkBdEnvironment().catch(() => undefined);
      return {
        content: [{ type: 'text', text: message }],
        structuredContent: { error: message, errorCode, environment },
        isError: true,
      };
    }
  }

  if (name === 'app_get_epic') {
    const workspaceRoot = path.resolve(String(args.workspaceRoot ?? ''));
    const epicId = String(args.epicId ?? '').trim();
    const depthMode: DepthMode =
      args.depthMode === 'milestones' || args.depthMode === 'all' ? args.depthMode : 'auto';
    const forceRefresh = Boolean(args.forceRefresh);
    try {
      const meta = await listRepoIssuesWithMeta(workspaceRoot, {
        forceRefresh,
        allowStale: !forceRefresh,
      });
      const repoSummary = buildRepoSummaryFromIssues(workspaceRoot, meta.issues);
      const epicView = buildEpicRadar(meta.issues, epicId, { depthMode });
      await stateStore.update((cur) => ({
        ...cur,
        lastRepo: workspaceRoot,
        lastEpicByRepo: { ...cur.lastEpicByRepo, [workspaceRoot]: epicId },
        repoSummaries: { ...cur.repoSummaries, [workspaceRoot]: repoSummary },
      }));
      return {
        content: [{ type: 'text', text: `Loaded epic ${epicId}.` }],
        structuredContent: {
          activeRepo: workspaceRoot,
          epicView,
          repoSummary,
          isStale: meta.isStale,
          warning: meta.warning,
          generatedAt: new Date(meta.fetchedAt).toISOString(),
        },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const errorCode = classifyError(err);
      const environment = await checkBdEnvironment().catch(() => undefined);
      return {
        content: [{ type: 'text', text: message }],
        structuredContent: { error: message, errorCode, environment },
        isError: true,
      };
    }
  }

  if (name === 'app_check_environment') {
    const state = await stateStore.load();
    const forceScan = Boolean(args.forceScan);
    const [environment, repos] = await Promise.all([
      checkBdEnvironment(),
      discoverRepos(state.customRepos, {
        activeRepo: state.lastRepo,
        cachedSummaries: state.repoSummaries,
        queryInactive: false,
        forceScan,
      }),
    ]);
    return {
      content: [
        {
          type: 'text',
          text: environment.bdInstalled
            ? `bd ready (${environment.bdVersion ?? 'installed'}), ${repos.length} repos discovered.`
            : 'bd CLI not found in PATH.',
        },
      ],
      structuredContent: {
        environment,
        repos,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  if (name === 'app_get_issue_detail') {
    const workspaceRoot = path.resolve(String(args.workspaceRoot ?? ''));
    const issueId = String(args.issueId ?? '').trim();
    const meta = await listRepoIssuesWithMeta(workspaceRoot, { allowStale: true });
    const graph = buildHierarchyGraph(meta.issues);
    const detail = await getIssueDetail(
      workspaceRoot,
      issueId,
      (id, raw) =>
        graph.effectiveStatusOf.get(id) ??
        (raw === 'closed' ? 'closed' : raw === 'in_progress' ? 'in_progress' : 'ready'),
      (id) => (graph.childrenOf.get(id)?.length ?? 0) > 0,
    );
    return {
      content: [{ type: 'text', text: `${detail.id}: ${detail.title}` }],
      structuredContent: { detail },
    };
  }

  if (name === 'app_save_prefs') {
    const next = await stateStore.update((cur) => {
      const nextRepo =
        args.lastRepo === null
          ? null
          : typeof args.lastRepo === 'string'
            ? path.resolve(args.lastRepo)
            : cur.lastRepo;
      const nextEpicByRepo = { ...cur.lastEpicByRepo };
      if (nextRepo && typeof args.lastEpicId === 'string' && args.lastEpicId.trim()) {
        nextEpicByRepo[nextRepo] = args.lastEpicId.trim();
      } else if (nextRepo && args.lastEpicId === null) {
        delete nextEpicByRepo[nextRepo];
      }
      const patchPrefs =
        args.prefs && typeof args.prefs === 'object' ? (args.prefs as Partial<RadarPrefs>) : {};
      const nextPrefs: RadarPrefs = { ...cur.prefs, ...patchPrefs };
      if (patchPrefs.locale !== undefined && !isSupportedLocale(patchPrefs.locale)) {
        nextPrefs.locale = cur.prefs.locale;
      }
      return {
        ...cur,
        lastRepo: nextRepo,
        lastEpicByRepo: nextEpicByRepo,
        prefs: nextPrefs,
      };
    });
    return {
      content: [{ type: 'text', text: 'Preferences saved.' }],
      structuredContent: { prefs: next.prefs },
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

let webFallbackHandle: WebServerHandle | null = null;
let webFallbackPromise: Promise<WebServerHandle> | null = null;

async function ensureWebFallbackServer(initialRepo?: string | null): Promise<WebServerHandle> {
  if (webFallbackHandle) return webFallbackHandle;
  if (!webFallbackPromise) {
    webFallbackPromise = startWebServer({
      port: cli.port,
      initialRepo: initialRepo ?? cli.repoPath,
      getHtml: loadAppHtml,
      dispatchTool,
      allowedTools: ALLOWED_TOOL_NAMES,
    }).then((handle) => {
      webFallbackHandle = handle;
      return handle;
    });
  }
  return webFallbackPromise;
}

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: rawArgs } = request.params;
  const args = (rawArgs && typeof rawArgs === 'object' ? rawArgs : {}) as Record<string, unknown>;
  const result = await dispatchTool(name, args);

  if (cli.webFallback && (name === 'open_beads_radar' || name === 'show_epic_inline')) {
    try {
      const payload = result.structuredContent as RadarPayload | undefined;
      const alreadyRunning = Boolean(webFallbackHandle);
      const handle = await ensureWebFallbackServer(payload?.activeRepo ?? null);
      const epicId = payload?.epicView?.epic?.id ?? payload?.requestedEpicId;
      const url = epicId ? `${handle.url}/?epic=${encodeURIComponent(epicId)}` : handle.url;
      if (!alreadyRunning && cli.openBrowser) {
        openBrowserUrl(url);
      }
      if (result.content.length > 0 && result.content[0].type === 'text') {
        result.content = [
          {
            type: 'text',
            text: `${result.content[0].text}\nInteractive UI: ${url}`,
          },
          ...result.content.slice(1),
        ];
      }
    } catch {
      // non-fatal fallback error
    }
  }

  return result;
});

async function warmUpOnBoot(): Promise<void> {
  try {
    const state = await stateStore.load();
    if (state.lastRepo && (await isBeadsRepo(state.lastRepo))) {
      const cached = await peekCachedIssues(state.lastRepo);
      if (!cached || !cached.isFresh) {
        refreshRepoInBackground(state.lastRepo);
      }
    }
  } catch {
    // non-fatal warm-up
  }
}

async function main(): Promise<void> {
  if (cli.showHelp) {
    printCliHelp();
    process.exit(0);
  }
  if (cli.showVersion) {
    process.stdout.write(`${APP_VERSION}\n`);
    process.exit(0);
  }

  if (cli.webMode) {
    const handle = await startWebServer({
      port: cli.port,
      initialRepo: cli.repoPath,
      getHtml: loadAppHtml,
      dispatchTool,
      allowedTools: ALLOWED_TOOL_NAMES,
    });
    process.stderr.write(`Beads Radar web UI listening at ${handle.url}\n`);
    if (cli.openBrowser) {
      openBrowserUrl(handle.url);
    }
    void warmUpOnBoot();

    const shutdown = () => {
      void handle.close().finally(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    return;
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
  void warmUpOnBoot();
}

main().catch((err) => {
  process.stderr.write(`beads-radar server fatal error: ${err instanceof Error ? err.stack : String(err)}\n`);
  process.exit(1);
});
