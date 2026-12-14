import type { EffectiveStatus } from '../types.js';

export const EN = {
  // Top bar & shell
  overviewBtn: 'Epics',
  mapPrefix: 'Map:',
  repoSelectAria: 'Beads repository',
  repoDbErrorOption: '(⚠ DB error — retry)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} ep. · ⚡${activeTasks})`,
  addProjectBtn: '+ Project',
  addProjectTitle: 'Add a project directory containing .beads',
  addProjectPlaceholder: '/path/to/my-project (directory containing .beads)',
  openBtn: 'Open',
  cancelBtn: 'Cancel',
  autoBtn: 'Auto',
  autoActiveBtn: '⟳ Auto (30s)',
  autoTitle: 'Auto-refresh every 30 seconds',
  refreshBtn: '↻ Refresh',
  refreshingBtn: 'Loading…',
  syncingBtn: '⟳ Syncing…',
  langToggleTitle: 'Interface language',
  generatedAtTooltip: 'Time when this snapshot was last loaded or synced',
  cachedWarning: (msg: string) => `Showing cached snapshot (${msg})`,
  cancelledError: (reason: string) => `Execution cancelled: ${reason}`,
  emptyNoData: 'No Beads data.',
  emptyConnecting: 'Connecting to host…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Let's discuss Beads issue ${id} ("${title}", status: ${status}).`,

  // Onboarding / errors
  copyBtn: 'Copy',
  copiedBtn: 'Copied ✓',
  bdNotFoundStep: 'Step 1 of 2 · Install Beads CLI',
  bdNotFoundTitle: 'Beads CLI (bd) not found',
  bdNotFoundDesc:
    'Beads Radar reads issue graphs via the bd CLI. Install Beads using one of the commands below, then click “Check again”.',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew (recommended on macOS / Linux)',
  cmdScriptCaption: 'Quick install script (macOS / Linux)',
  cmdNpmCaption: 'npm global CLI package',
  cmdGoCaption: 'Go toolchain (Linux / macOS / Windows)',
  cmdWindowsHint: 'Or install via Go / npm above, or use WSL / Git Bash with Homebrew or install.sh.',
  checkAgainBtn: 'Check again',
  checkingEnvBtn: 'Checking…',
  askAgentInstallBtn: 'Ask agent to install Beads',
  askAgentInstallPrompt:
    'Beads CLI (bd) is not installed or not in PATH on my system. Please help install Beads (`bd`) and verify `bd --version`.',
  tryDemoBtn: 'Try interactive demo',
  beadsDocsBtn: 'Beads docs ↗',
  troubleshootTitle: 'Already installed bd, but Radar cannot find it?',
  troubleshootPathHint: (isWin: boolean): string =>
    isWin
      ? 'Make sure bd.exe is in PATH (`where bd` in cmd/PowerShell) and restart the host IDE if you just updated PATH.'
      : 'Make sure bd is in PATH (`which bd`) or installed to `~/.local/bin`, `/opt/homebrew/bin`, `~/go/bin`, or `~/.cargo/bin`.',
  searchedPathsLabel: 'Directories searched:',

  noReposStep: 'Step 2 of 2 · Connect a Beads project',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI ready (${version})` : '✓ Beads CLI ready',
  noReposTitle: 'No Beads repositories found',
  noReposDesc:
    'Beads CLI is installed, but no directory containing `.beads` was found in the default scan roots.',
  initCardTitle: 'Initialize Beads in a project',
  initCardDesc: 'Run this inside your repository root to create `.beads`, then create your first epic:',
  askAgentInitBtn: 'Ask agent to run bd init',
  askAgentInitPrompt:
    'Beads (`bd`) is installed, please initialize Beads (`bd init`) in my current project directory and create an initial epic if needed.',
  openCardTitle: 'Open an existing project',
  openCardDesc: 'Paste the path to a folder that already contains a `.beads` directory:',
  rescanBtn: 'Re-scan',
  scanRootsDetailsTitle: 'Scanned folders & BEADS_SCAN_ROOTS configuration',
  scanRootsCustomLabel: 'Custom BEADS_SCAN_ROOTS active:',
  scanRootsDefaultLabel: 'Default scan roots (depth 3):',
  scanRootsEnvTip: 'Tip: set `BEADS_SCAN_ROOTS` in your environment to customize auto-discovery roots.',
  addProjectNowBtn: 'Add project path…',

  createFirstEpicLabel: 'Quick start — create your first epic:',
  askAgentCreateEpicsBtn: 'Ask agent to organize issues into epics',
  askAgentCreateEpicsPrompt:
    'This repository has Beads issues without parent epics. Please review them and organize them into epics.',

  dbErrorTitle: 'Failed to read Beads database',
  dbErrorDesc:
    'Beads Radar could not load issues for the selected repository. This usually happens if `.beads` is corrupted, locked, or uses an outdated schema.',
  dbErrorDetailsTitle: 'Error details',
  dbErrorDoctorHint: 'Run database diagnostics inside the repository:',
  askAgentDiagnoseBtn: 'Ask agent to diagnose error',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar failed to load "${repo}" with error: "${err}". Please run diagnostics (e.g., \`bd doctor\`) and help fix it.`,
  switchRepoLabel: 'Switch to another repository:',

  demoBannerText: 'Interactive Demo Mode — exploring sample Beads data (no bd CLI required)',
  exitDemoBtn: 'Exit demo',

  helpBtnTitle: 'Help & environment diagnostics',
  helpModalTitle: 'Beads Radar — Help & Diagnostics',
  helpEnvSection: 'Environment',
  helpOsLabel: 'Platform',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'Not found in PATH',
  helpScanRootsLabel: 'Scan roots',
  helpControlsSection: 'DAG Map Controls',
  helpCtrlZoom: 'Zoom in / out centered on cursor',
  helpCtrlZoomKeys: 'Wheel / Pinch',
  helpCtrlPan: 'Pan across waves & lanes',
  helpCtrlPanKeys: 'Drag canvas',
  helpCtrlPin: 'Focus upstream & downstream chain',
  helpCtrlPinKeys: 'Click node',
  helpCtrlDrawer: 'Open full issue description & deps',
  helpCtrlDrawerKeys: 'Double-click / ℹ',
  helpCtrlSearch: 'Jump between matching nodes',
  helpCtrlSearchKeys: 'Search + Enter',
  helpLinksSection: 'Resources & Sandbox',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: 'Retry',

  // Status badges, priorities & formatting
  statusClosed: 'Closed',
  statusInProgress: 'In Progress',
  statusReady: 'Ready',
  statusEpicOpen: 'Open',
  statusBlocked: 'Blocked',
  statusDeferred: 'Deferred',
  statusStale: 'Stale',
  priorityTooltip: (p: number): string => {
    if (p === 0) return 'Priority P0 — Critical / immediate blocker';
    if (p === 1) return 'Priority P1 — High priority';
    if (p === 2) return 'Priority P2 — Medium / default priority';
    if (p === 3) return 'Priority P3 — Low priority';
    return `Priority P${p} — Backlog`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean): string => {
    if (status === 'in_progress' && stale) {
      return 'Stale in progress: status is in_progress, but no updates for 7+ days';
    }
    if (isEpic && status === 'ready') {
      return 'Open epic: active or pending completion';
    }
    switch (status) {
      case 'closed':
        return 'Closed: work completed';
      case 'in_progress':
        return 'In progress: actively worked on right now';
      case 'ready':
        return 'Ready to start: all blocking dependencies are closed';
      case 'blocked':
        return 'Blocked: waiting for open prerequisite dependencies';
      case 'deferred':
        return 'Deferred: postponed for later';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `Updated ${age} ago`,
  freshnessStaleFor: (age: string) => `In progress without updates for ${age}`,
  freshnessLastActivity: (age: string) => `Last activity ${age} ago`,
  progressTitle: (closed: number, total: number) =>
    `Segmented progress: ${closed} closed out of ${total} total issues (green = closed, blue = in progress, yellow = ready, red = blocked, purple = deferred)`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `Completion: ${pct}% (${closed} of ${total} issues closed)`,
  legendInProgressTooltip: (n: number) => `◐ In progress: ${n} issues currently active`,
  legendReadyTooltip: (n: number) => `○ Ready to start: ${n} unblocked issues`,
  legendBlockedTooltip: (n: number) => `● Blocked: ${n} issues waiting on dependencies`,
  miniWaveTitle:
    'Execution waves preview (left to right): green = closed, blue = in progress, yellow = ready, red = blocked',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `Wave ${waveNum}: ✓ ${closed} closed · ◐ ${inProgress} in progress · ○ ${ready} ready · ● ${blocked} blocked`,

  // Portfolio view
  kpiOpenEpics: 'Open Epics',
  kpiWithActivity: (n: number) => `active: ${n}`,
  kpiOpenEpicsTooltip:
    'Total non-closed epics in this repository and how many currently have active tasks',
  kpiLiveInProgress: 'Active (<7d)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} in 24h · ⏳ ${stale} stale`,
  kpiLiveInProgressTooltip:
    'Tasks in in_progress updated within the last 7 days (<24h shown below) vs stale tasks untouched for 7+ days',
  kpiVelocity7d: '7d Velocity',
  kpiClosed24h: (n: number) => `+${n} closed in 24h`,
  kpiVelocity7dTooltip:
    'Throughput across open epics: issues closed in the last 7 days (and in the last 24 hours)',
  kpiReadyToStart: 'Ready to Start',
  kpiBlockedSub: (n: number) => `unblocked · ● ${n} blocked`,
  kpiReadyToStartTooltip:
    'Open tasks with zero unresolved blockers ready to start in parallel vs tasks currently blocked',
  kpiOverallProgress: 'Open Scope Progress',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} issues`,
  kpiOverallProgressTooltip:
    'Overall completion percentage across all tasks belonging to open epics',
  liveParallelTitle: 'In Progress Now (parallel workstreams)',
  streamsLiveBtn: (n: number) => `Active (${n})`,
  streamsLiveTooltip: 'Show only tasks updated within the last 7 days',
  streamsAllBtn: (n: number) => `All (${n})`,
  streamsAllTooltip: 'Show both fresh and stale (>7d) in-progress tasks',
  streamsHint: 'Click an issue to jump to its chain inside the epic',
  blockerTag: '⚠ blocker',
  blockerTagTooltip: 'This task is marked in_progress while some prerequisite blockers are still open',
  searchEpicsPlaceholder: 'Search epics by ID, title, label, or assignee…',
  filterLiveOnly: 'Active (<7d)',
  filterLiveOnlyTooltip: 'Epics with activity (updated or closed tasks) in the last 7 days',
  filterAllOpen: 'Open',
  filterAllOpenTooltip: 'All non-closed epics in the repository',
  filterWithStale: 'With active/stale',
  filterWithStaleTooltip: 'Epics that currently have any in_progress tasks (including stale >7d)',
  filterWithClosed: 'Include closed',
  filterWithClosedTooltip: 'Show both open and closed epics',
  prioFilterAria: 'Filter by priority',
  allPriorities: 'All priorities',
  noEpicsInRepoTitle: 'No epics in this repository yet',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `Found ${totalIssues} issues without an epic parent. Create an epic in Beads (bd create --type=epic) to see portfolio progress and dependency waves.`
      : 'This .beads repository does not contain any epics or issues yet.',
  noEpicsMatched: 'No epics match the current filters.',
  resetFiltersBtn: 'Reset filters',
  subEpicTitle: (id: string) => `Sub-epic nested under ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7d`,
  closed24hTooltip: (n: number) => `+${n} in 24h`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `Velocity: ${n7d} issues closed in the last 7 days (+${n24h} in 24h)`,
  liveCountPill: (n: number) => `⚡ ${n} active`,
  liveCountTooltip: (n: number) => `${n} tasks in_progress updated within the last 7 days`,
  staleCountPill: (n: number) => `⏳ ${n} stale`,
  staleCountTooltip: (n: number) => `${n} tasks in_progress with no updates for 7+ days`,
  readyCountPill: (n: number) => `○ ${n} ready`,
  readyCountTooltip: (n: number) => `${n} unblocked tasks ready to pick up in parallel`,
  maxWaveTitle: 'Max parallel width: peak number of concurrent tasks in a single wave',
  maxWavePill: (n: number) => `∥ up to ${n} lanes`,
  syncGatesTitle: 'Sync gates / milestones: points where parallel branches converge',
  syncGatesPill: (n: number) => `⑃ ${n} milestones`,
  unassigned: 'unassigned',
  updatedPrefix: (date: string) => `upd. ${date}`,
  updatedDateTooltip: 'Most recent task update date in this epic',

  // Epic header
  backToPortfolio: '← All Epics',
  dagMapTab: 'DAG Map',
  dagMapTabTooltip: 'Interactive dependency graph organized into parallel execution waves',
  chainsMilestonesTab: (n: number) => `Active Chains & Milestones (${n})`,
  chainsMilestonesTabTooltip: 'List view of active workstreams, ready queue, milestones, and bottlenecks',
  expandHeaderTitle: 'Expand epic summary',
  collapseHeaderTitle: 'Collapse header to a single line',
  expandHeaderBtn: '▼ Details',
  collapseHeaderBtn: '▲ Compact',
  liveHeaderPill: (n: number) => `⚡ ${n} active`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ in 7d`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `Epic completion: ${pct}% (${closed} of ${total} tasks closed)`,
  epicLivePill: '⚡ Active (<7d):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `${n7d} tasks in_progress touched within 7 days (${n24h} within 24h)`,
  in24hParen: (n: number) => ` (${n} in 24h)`,
  epicStalePill: '⏳ Stale (>7d):',
  epicStalePillTooltip: (n: number) =>
    `${n} tasks in_progress with no updates for over 7 days`,
  epicReadyPill: '○ Ready:',
  epicReadyPillTooltip: (n: number) =>
    `${n} open tasks with no unresolved blockers, ready to start now`,
  epicWaveWidthPill: '∥ Max lanes:',
  epicWaveWidthTooltip: (n: number) =>
    `Maximum parallelism: up to ${n} tasks can run concurrently in the widest wave`,
  epicMilestonesPrefix: 'Milestones:',
  epicForkCountTooltip: (n: number) =>
    `Forks (⑂): ${n} nodes that split execution into 2+ parallel branches`,
  epicSyncGateCountTooltip: (n: number) =>
    `Sync gates / milestones (⑃): ${n} nodes where 2+ branches converge`,
  epicCritPathPill: '★ Crit. path:',
  epicCritPathTooltip: (n: number) =>
    `Remaining critical path length: ${n} unclosed steps on the longest dependency chain`,
  epicTreePill: 'Tree:',
  epicTreeTooltip: (n: number) =>
    `Total descendant issues (including nested sub-epics and subtasks): ${n}`,

  // DAG Canvas
  staleInProgressTitle: 'Stale in progress: untouched for 7+ days',
  openIssueDetailTitle: 'Open issue details',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Subtasks: ${c} ✓ closed · ${ip} ◐ in progress · ${r} ○ ready · ${b} ● blocked`,
  nodeForkTooltip: 'Fork node: finishing this task unlocks 2+ parallel branches',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `Milestone (Sync Gate): ${ready} of ${total} incoming parallel branches are closed`,
  critBadge: '★ crit.',
  nodeCritPathTooltip: 'On the critical path: delaying this task delays completion of the epic',
  externalBlockersTitle: (ids: string) =>
    `External blockers outside this epic view: ${ids}`,
  drillIntoTitle: 'Open sub-epic / nested dependency graph',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `Open nested sub-epic graph (${closed} of ${total} child tasks closed)`,
  dagFilterAll: (n: number) => `All (${n})`,
  dagFilterAllTooltip: 'Show all nodes at the selected hierarchy depth',
  dagFilterLive: (n: number) => `Active (${n})`,
  dagFilterLiveTooltip: 'Show active chains updated within 7 days and their neighbors',
  dagFilterChains: 'Chains',
  dagFilterChainsTooltip: 'Show only nodes connected to currently active (in_progress) chains',
  dagFilterOpen: 'Open',
  dagFilterOpenTooltip: 'Hide closed nodes and focus on remaining open work',
  dagFilterCrit: (n: number) => `Crit. (${n})`,
  dagFilterCritTooltip: 'Show only nodes along the remaining critical path',
  dagFilterStale: (n: number) => `Stale (${n})`,
  dagFilterStaleTooltip: 'Show only stale in_progress chains untouched for 7+ days',
  depthSegTitle: 'Hierarchy detail level',
  depthMilestones: 'Milestones (L1)',
  depthMilestonesTooltip: 'Show top-level sub-epics and direct milestones (rolled up progress)',
  depthAll: (n: number) => `All (${n})`,
  depthAllTooltip: 'Flatten and render all descendant subtasks across nested levels',
  compactCardsBtn: 'Compact',
  compactCardsTitle: 'Compact single-line node cards',
  foldClosedBtn: 'Fold ✓',
  foldClosedTitle: 'Collapse closed nodes into compact summaries inside each wave',
  standaloneBtn: (n: number) => `Standalone (${n})`,
  standaloneTitle: 'Show or hide standalone tasks with no dependency edges',
  softEdgesBtn: (n: number) => `Soft links (${n})`,
  softEdgesTitle: 'Show soft edges (related / discovered-from)',
  searchNodesPlaceholder: 'Find node…',
  nextMatchTitle: 'Next search match',
  jumpActiveBtn: '🎯 Active',
  jumpActiveTitle: 'Pan and zoom to active in_progress tasks',
  minimapTitle: 'Toggle overview minimap',
  zoomOutTitle: 'Zoom out',
  zoomLevelTitle: 'Current canvas zoom level',
  zoomInTitle: 'Zoom in',
  fitBtn: 'Fit',
  fitBtnTitle: 'Fit entire graph to viewport',
  noNodesMatched: 'No nodes match the selected filter.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} upstream · ↓ ${down} downstream`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `Direct & transitive chain: ${up} prerequisite tasks upstream, ${down} dependent tasks downstream`,
  showFullGraphBtn: 'Show full graph',
  isolateChainBtn: 'Isolate chain',
  detailsBtn: 'Details',
  clearSelectionAria: 'Clear selection',
  waveTitle: (n: number, hasSync: boolean) => `Wave ${n}${hasSync ? ' · ⑃ Milestone' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean): string =>
    hasSync
      ? `Topological Wave ${waveNum} — tasks at dependency depth ${waveNum}; contains a convergence milestone (sync gate)`
      : `Topological Wave ${waveNum} — parallel execution stage at dependency depth ${waveNum}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} nodes · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `In this wave: ${total} total · ◐ ${ip} in progress · ○ ${r} ready · ✓ ${c} closed`,
  waveClosedStack: (count: number) => `✓ +${count} closed in wave`,
  standaloneClosedStack: (count: number) => `✓ +${count} closed tasks`,
  showMoreBtn: 'Show ▾',
  standaloneDivider: (count: number) => `Standalone issues without dependencies (${count})`,

  // Chains View
  liveChainsTitle: 'Live Active Chains (<7d)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ Stale (>7d): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: 'There are currently no in_progress issues in this epic.',
  noFreshChainsShowingStale: 'No recent (<7d) in_progress issues — showing stale chains.',
  unlocksCountLabel: 'Unblocks:',
  unlocksCountTooltip: (n: number) =>
    `Completing this task directly or transitively unblocks ${n} downstream issues`,
  remainingDepthLabel: 'Tail depth:',
  remainingDepthTooltip: (n: number) =>
    `Longest remaining dependency chain downstream from this task is ${n} steps`,
  startedWithOpenBlockers: '⚠ Started while predecessors are still open',
  startedWithOpenBlockersTooltip:
    'Warning: this issue is marked in_progress, even though upstream blocking tasks are not closed yet',
  readyQueueTitle: '○ Ready to Start in Parallel',
  noReadyIssues: 'No unblocked open issues.',
  milestonesTitle: '⑃ Parallel Forks & Sync Gates',
  noMilestones: 'No fork or sync gate nodes in this graph.',
  milestoneBoth: '⑂⑃ Fork + Milestone',
  milestoneBothTooltip: 'Both converges incoming branches and forks into multiple downstream lanes',
  milestoneSync: (done: number, total: number) => `⑃ Milestone (${done}/${total} lanes)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `Sync gate: waits for ${total} incoming branches (${done} already closed)`,
  milestoneFork: (total: number) => `⑂ Starts ${total} lanes`,
  milestoneForkTooltip: (total: number) =>
    `Fork point: completing this node unlocks ${total} parallel downstream lanes`,
  bottlenecksTitle: 'Key Bottlenecks',
  bottleneckUnlocks: (n: number) => `unblocks ${n}`,
  bottleneckUnlocksTooltip: (n: number) =>
    `High-impact bottleneck: closing this issue unblocks ${n} downstream tasks`,

  // Issue Drawer
  drawerAria: 'Issue details',
  loadingIssueTitle: 'Loading issue…',
  closeAria: 'Close',
  loadingFromBd: 'Loading details from bd…',
  assigneeLabel: 'Assignee:',
  createdLabel: 'Created:',
  startedLabel: 'Started:',
  closedLabel: 'Closed:',
  openAsSubEpicBtn: '↳ Open as sub-epic (child dependency graph)',
  sectionDescription: 'Description',
  sectionAcceptance: 'Acceptance Criteria',
  sectionDesign: 'Design',
  sectionNotes: 'Notes',
  sectionCloseReason: 'Close Reason',
  sectionDependsOn: (n: number) => `Depends On (${n})`,
  sectionDependents: (n: number) => `Unblocks / Children (${n})`,
  sendToContextBtn: 'Add to Chat Context',
  discussInChatBtn: 'Discuss in Chat',

  // Skeletons
  loadingPortfolioAria: 'Loading epic portfolio',
  loadingEpicAria: 'Loading epic map',
  loadingConnectingSubtitle: 'Connecting to MCP host…',
  loadingPortfolioSubtitle: 'Scanning repositories, epics & active workstreams…',
  loadingEpicSubtitle: 'Computing dependency waves, milestones & critical path…',

  // Epics & Features sections
  epicsSectionTitle: 'Epics',
  featuresSectionTitle: 'Features',
  sectionTabAll: (n: number) => `All (${n})`,
  sectionTabEpics: (n: number) => `Epics (${n})`,
  sectionTabFeatures: (n: number) => `Features (${n})`,
  featureBadge: 'Feature',
  kpiOpenFeaturesSub: (n: number) => `· ${n} features`,
  standaloneFeatureHint: 'Standalone feature — click for details',

  // Portfolio visualization modes & tree streams
  viewCardsBtn: 'Cards',
  viewTreemapBtn: 'Volume Map',
  viewTableBtn: 'Table',
  hierarchyTreeBtn: 'Tree',
  hierarchyFlatBtn: 'Flat',
  streamsTreeBtn: 'Tree',
  streamsStripBtn: 'Strip',
  focusSectionTitle: 'In Focus Now',
  queueSectionTitle: 'Queue & Other Open',
  toggleQueueCollapseTitle: 'Collapse or expand queue section',
  smartAlmostDoneBtn: (n: number) => `🏁 ≥65% (${n})`,
  smartAlmostDoneTooltip: 'Almost done epics/features (at least 65% closed, ≥3 tasks)',
  smartBlockedBtn: (n: number) => `● Blocked (${n})`,
  smartBlockedTooltip: 'Show only epics/features that have blocked tasks',
  subEpicsCount: (n: number) => `${n} sub-epics`,
  sizeTierTooltip: (tier: string, total: number) => `Scope tier ${tier} (${total} tasks in tree)`,
  velocitySparkTooltip: (daysAgo: number, closed: number) =>
    daysAgo === 0 ? `Today: +${closed} closed` : `${daysAgo}d ago: +${closed} closed`,
  treemapLegend: 'Area = task scope · Fill = completion % · Highlight = active in last 7d',
  tableColEpic: 'Epic / Feature',
  tableColStatus: 'Status',
  tableColProgress: 'Progress',
  tableColActive: 'Active',
  tableColReady: 'Ready',
  tableColBlocked: 'Blocked',
  tableColVelocity: '7d',
  tableColUpdated: 'Updated',
};
