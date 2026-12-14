export type RawStatus =
  | 'open'
  | 'in_progress'
  | 'blocked'
  | 'deferred'
  | 'closed'
  | 'pinned'
  | 'hooked'
  | string;

export type EffectiveStatus =
  | 'closed'
  | 'in_progress'
  | 'ready'
  | 'blocked'
  | 'deferred';

export type FreshnessLevel = 'hot' | 'recent' | 'aging' | 'stale';

export type DepthMode = 'auto' | 'milestones' | 'all';

export const SUPPORTED_LOCALES = ['en', 'ru', 'zh', 'ko', 'ja', 'fr', 'es', 'de', 'pt'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export type RadarErrorCode = 'bd_not_found' | 'no_repos' | 'db_error' | 'unknown';

export type HostPlatform = 'darwin' | 'linux' | 'win32' | 'other';

export interface EnvironmentInfo {
  platform: HostPlatform;
  bdInstalled: boolean;
  bdVersion: string | null;
  bdError?: string;
  searchedPaths: string[];
  scanRoots: string[];
  envScanRootsSet: boolean;
}

export interface BdDependency {
  issue_id: string;
  depends_on_id: string;
  type: string;
  created_at?: string;
  created_by?: string;
  metadata?: string;
}

export interface BdIssueBrief {
  id: string;
  title: string;
  status: RawStatus;
  priority: number;
  issue_type: string;
  assignee?: string | null;
  owner?: string | null;
  parent?: string | null;
  labels?: string[] | null;
  created_at?: string | null;
  started_at?: string | null;
  updated_at?: string | null;
  closed_at?: string | null;
  is_blocked?: boolean;
  dependencies?: BdDependency[] | null;
}

export interface BdIssueDetailLink {
  id: string;
  title: string;
  status: RawStatus;
  priority: number;
  issue_type: string;
  assignee?: string | null;
  dependency_type?: string;
}

export interface BdComment {
  id?: string | number;
  author?: string;
  text?: string;
  body?: string;
  created_at?: string;
}

export interface BdIssueDetail {
  id: string;
  title: string;
  description: string;
  design: string;
  acceptance_criteria: string;
  notes: string;
  close_reason: string;
  status: RawStatus;
  effectiveStatus: EffectiveStatus;
  priority: number;
  issue_type: string;
  assignee: string | null;
  owner: string | null;
  parent: string | null;
  labels: string[];
  created_at: string | null;
  started_at: string | null;
  updated_at: string | null;
  closed_at: string | null;
  dependencies: BdIssueDetailLink[];
  dependents: BdIssueDetailLink[];
  comments: BdComment[];
  hasChildren: boolean;
}

export interface RepoSummary {
  path: string;
  name: string;
  totalIssues: number;
  openEpics: number;
  activeTasks: number;
  healthy: boolean;
  countsPending?: boolean;
  error?: string;
}

export interface StatusCounts {
  total: number;
  closed: number;
  inProgress: number;
  ready: number;
  blocked: number;
  deferred: number;
  completionPct: number;
}

export interface MiniWaveSummary {
  wave: number;
  total: number;
  closed: number;
  inProgress: number;
  ready: number;
  blocked: number;
}

export interface EpicActiveItem {
  id: string;
  title: string;
  assignee: string | null;
  startedAt: string | null;
  updatedAt: string | null;
  hasOpenBlockers: boolean;
  ageHours: number;
  freshness: FreshnessLevel;
  isStale: boolean;
}

export interface PortfolioEpicCard {
  id: string;
  title: string;
  issueType?: 'epic' | 'feature';
  status: RawStatus;
  effectiveStatus: EffectiveStatus;
  priority: number;
  parentEpicId: string | null;
  labels: string[];
  counts: StatusCounts;
  activeParallelCount: number;
  readyParallelCount: number;
  liveInProgress7d: number;
  staleInProgress: number;
  closedLast24h: number;
  closedLast7d: number;
  freshness: FreshnessLevel;
  maxWaveWidth: number;
  forkCount: number;
  syncGateCount: number;
  activeItems: EpicActiveItem[];
  assignees: string[];
  miniWaves: MiniWaveSummary[];
  lastActivityAt: string | null;
}

export interface PortfolioActiveStream {
  id: string;
  title: string;
  assignee: string | null;
  epicId: string;
  epicTitle: string;
  parentId?: string | null;
  isStandaloneLeaf?: boolean;
  startedAt: string | null;
  updatedAt: string | null;
  hasOpenBlockers: boolean;
  ageHours: number;
  freshness: FreshnessLevel;
  isStale: boolean;
}

export interface PortfolioSummary {
  kpis: {
    activeEpics: number;
    totalOpenEpics: number;
    totalEpics: number;
    activeFeatures: number;
    totalOpenFeatures: number;
    totalFeatures: number;
    totalInProgress: number;
    liveInProgress24h: number;
    liveInProgress7d: number;
    staleInProgress: number;
    closedLast24h: number;
    closedLast7d: number;
    velocityDaily14d: number[];
    totalReady: number;
    totalBlocked: number;
    totalClosed: number;
    totalIssues: number;
    activeAssignees: string[];
  };
  activeStreams: PortfolioActiveStream[];
  epics: PortfolioEpicCard[];
  features: PortfolioEpicCard[];
}

export interface DagNode {
  id: string;
  title: string;
  status: RawStatus;
  effectiveStatus: EffectiveStatus;
  priority: number;
  issueType: string;
  assignee: string | null;
  labels: string[];
  wave: number;
  lane: number;
  isStandalone: boolean;
  componentId: number;
  isFork: boolean;
  isSyncGate: boolean;
  syncReadyInputs: number;
  syncTotalInputs: number;
  unlocksCount: number;
  isOnCriticalPath: boolean;
  hasOpenBlockers: boolean;
  childCount: number;
  subtreeCounts: StatusCounts | null;
  externalBlockers: Array<{ id: string; title: string; status: EffectiveStatus }>;
  externalDependents: Array<{ id: string; title: string; status: EffectiveStatus }>;
  startedAt: string | null;
  updatedAt: string | null;
  closedAt: string | null;
  lastTouchedAt: string | null;
  ageHours: number;
  freshness: FreshnessLevel;
  isStaleInProgress: boolean;
}

export interface DagEdge {
  from: string;
  to: string;
  type: string;
  isCyclic?: boolean;
  isCritical?: boolean;
  isActiveFlow?: boolean;
}

export interface WaveSummary {
  wave: number;
  total: number;
  closed: number;
  inProgress: number;
  ready: number;
  blocked: number;
  deferred: number;
  isParallelZone: boolean;
  hasSyncGate: boolean;
}

export interface ChainNodeRef {
  id: string;
  title: string;
  effectiveStatus: EffectiveStatus;
  assignee: string | null;
  priority: number;
  ageHours: number;
  freshness: FreshnessLevel;
  isStaleInProgress: boolean;
}

export interface ActiveChain {
  node: ChainNodeRef;
  upstream: ChainNodeRef[];
  downstream: ChainNodeRef[];
  remainingDepth: number;
  unlocksCount: number;
  hasOpenBlockers: boolean;
}

export interface BottleneckInfo {
  node: ChainNodeRef;
  unlocksCount: number;
  isSyncGate: boolean;
  isFork: boolean;
  isOnCriticalPath: boolean;
}

export interface MilestoneInfo {
  node: ChainNodeRef;
  kind: 'fork' | 'sync_gate' | 'both';
  inCount: number;
  inClosedCount: number;
  outCount: number;
  unlocksCount: number;
  wave: number;
}

export interface EpicBreadcrumb {
  id: string;
  title: string;
}

export interface EpicRadarView {
  epic: {
    id: string;
    title: string;
    status: RawStatus;
    effectiveStatus: EffectiveStatus;
    priority: number;
    issueType: string;
    assignee: string | null;
    labels: string[];
    updatedAt: string | null;
  };
  breadcrumbs: EpicBreadcrumb[];
  depthModeRequested: DepthMode;
  depthModeEffective: 'milestones' | 'all';
  totalDescendants: number;
  hasNestedHierarchy: boolean;
  counts: StatusCounts;
  parallelism: {
    activeParallelCount: number;
    readyParallelCount: number;
    maxWaveWidth: number;
    forkCount: number;
    syncGateCount: number;
    criticalPathLength: number;
  };
  pulse: {
    liveInProgress24h: number;
    liveInProgress7d: number;
    staleInProgress: number;
    closedLast24h: number;
    closedLast7d: number;
  };
  waves: WaveSummary[];
  nodes: DagNode[];
  edges: DagEdge[];
  softEdges: DagEdge[];
  activeChains: ActiveChain[];
  readyQueue: ChainNodeRef[];
  milestones: MilestoneInfo[];
  bottlenecks: BottleneckInfo[];
}

export interface RadarPrefs {
  includeClosed?: boolean;
  depthMode?: DepthMode;
  autoRefresh?: boolean;
  showSoftEdges?: boolean;
  locale?: Locale;
}

export interface RadarPayload {
  mode: 'portfolio' | 'epic';
  repos: RepoSummary[];
  activeRepo: string | null;
  portfolio: PortfolioSummary | null;
  epicView: EpicRadarView | null;
  prefs: RadarPrefs;
  generatedAt: string;
  isStale?: boolean;
  pendingLoad?: boolean;
  requestedEpicId?: string;
  warning?: string;
  error?: string;
  errorCode?: RadarErrorCode;
  environment?: EnvironmentInfo;
}
