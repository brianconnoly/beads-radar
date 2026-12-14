import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const ZH: Messages = {
  overviewBtn: '史诗总览',
  mapPrefix: '图谱:',
  repoSelectAria: 'Beads 仓库',
  repoDbErrorOption: '(⚠ 数据库错误 — 重试)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} 史诗 · ⚡${activeTasks})`,
  addProjectBtn: '+ 项目',
  addProjectTitle: '添加包含 .beads 的项目目录',
  addProjectPlaceholder: '/path/to/my-project（包含 .beads 的目录）',
  openBtn: '打开',
  cancelBtn: '取消',
  autoBtn: '自动',
  autoActiveBtn: '⟳ 自动 (30秒)',
  autoTitle: '每 30 秒自动刷新',
  refreshBtn: '↻ 刷新',
  refreshingBtn: '加载中…',
  syncingBtn: '⟳ 同步中…',
  langToggleTitle: '界面语言',
  generatedAtTooltip: '最近一次加载或同步快照的时间',
  cachedWarning: (msg: string) => `显示缓存快照 (${msg})`,
  cancelledError: (reason: string) => `执行已取消: ${reason}`,
  emptyNoData: '暂无 Beads 数据。',
  emptyConnecting: '正在连接宿主…',
  discussPrompt: (id: string, title: string, status: string) =>
    `让我们讨论 Beads 任务 ${id}（"${title}"，状态：${status}）。`,

  copyBtn: '复制',
  copiedBtn: '已复制 ✓',
  bdNotFoundStep: '第 1 步（共 2 步）· 安装 Beads CLI',
  bdNotFoundTitle: '未找到 Beads CLI (bd)',
  bdNotFoundDesc:
    'Beads Radar 通过 bd CLI 读取任务依赖图。请使用下方任一命令安装 Beads，然后点击“重新检测”。',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew（推荐用于 macOS / Linux）',
  cmdScriptCaption: '一键安装脚本（macOS / Linux）',
  cmdNpmCaption: 'npm 全局 CLI 包',
  cmdGoCaption: 'Go 工具链（Linux / macOS / Windows）',
  cmdWindowsHint: '也可使用上方 Go / npm 安装，或通过 WSL / Git Bash 安装。',
  checkAgainBtn: '重新检测',
  checkingEnvBtn: '检测中…',
  askAgentInstallBtn: '让助手安装 Beads',
  askAgentInstallPrompt:
    '我的系统中未安装 Beads CLI (bd) 或未加入 PATH。请帮我安装 `bd` 并验证 `bd --version`。',
  tryDemoBtn: '查看交互式演示',
  beadsDocsBtn: 'Beads 文档 ↗',
  troubleshootTitle: '已安装 bd 但雷达找不到？',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? '请确认 bd.exe 已在 PATH 中（在 PowerShell/cmd 运行 `where bd`），修改 PATH 后请重启 IDE。'
      : '请确认 bd 在 PATH 中（运行 `which bd`），或位于 `~/.local/bin`、`/opt/homebrew/bin`、`~/go/bin`、`~/.cargo/bin`。',
  searchedPathsLabel: '已搜索路径：',

  noReposStep: '第 2 步（共 2 步）· 连接 Beads 项目',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI 已就绪 (${version})` : '✓ Beads CLI 已就绪',
  noReposTitle: '未发现 Beads 仓库',
  noReposDesc: 'bd CLI 已安装，但在默认扫描目录中未找到包含 `.beads` 的项目。',
  initCardTitle: '在项目中初始化 Beads',
  initCardDesc: '在项目根目录运行以下命令以创建 `.beads` 与第一个史诗：',
  askAgentInitBtn: '让助手运行 bd init',
  askAgentInitPrompt:
    'Beads (`bd`) 已安装，请在当前项目目录运行 `bd init` 并在需要时创建第一个史诗。',
  openCardTitle: '打开现有项目',
  openCardDesc: '粘贴已包含 `.beads` 目录的项目路径：',
  rescanBtn: '重新扫描',
  scanRootsDetailsTitle: '已扫描目录与 BEADS_SCAN_ROOTS 配置',
  scanRootsCustomLabel: '当前生效的 BEADS_SCAN_ROOTS：',
  scanRootsDefaultLabel: '默认扫描根目录（深度 3）：',
  scanRootsEnvTip: '提示：设置环境变量 `BEADS_SCAN_ROOTS` 可自定义自动扫描路径。',
  addProjectNowBtn: '添加项目路径…',

  createFirstEpicLabel: '快速开始 — 创建第一个史诗：',
  askAgentCreateEpicsBtn: '让助手将任务整理进史诗',
  askAgentCreateEpicsPrompt:
    '当前仓库存在尚未归入史诗的任务，请整理并将它们归类到史诗中。',

  dbErrorTitle: '读取 Beads 数据库失败',
  dbErrorDesc:
    'Beads Radar 无法加载所选仓库的数据。常见原因包括 `.beads` 被锁定、损坏或版本结构过旧。',
  dbErrorDetailsTitle: '错误详情',
  dbErrorDoctorHint: '请在仓库目录运行数据库诊断：',
  askAgentDiagnoseBtn: '让助手诊断错误',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar 加载 "${repo}" 时报错："${err}"。请运行 \`bd doctor\` 并帮助修复。`,
  switchRepoLabel: '切换到其他仓库：',

  demoBannerText: '交互式演示模式 — 正在浏览示例 Beads 数据（无需安装 bd CLI）',
  exitDemoBtn: '退出演示',

  helpBtnTitle: '帮助与环境诊断',
  helpModalTitle: 'Beads Radar — 帮助与诊断',
  helpEnvSection: '运行环境',
  helpOsLabel: '系统平台',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'PATH 中未找到',
  helpScanRootsLabel: '扫描路径',
  helpControlsSection: 'DAG 图谱操作',
  helpCtrlZoom: '以鼠标为中心缩放',
  helpCtrlZoomKeys: '滚轮 / 双指捏合',
  helpCtrlPan: '平移浏览波次与并行泳道',
  helpCtrlPanKeys: '拖动画布',
  helpCtrlPin: '高亮上下游依赖链路',
  helpCtrlPinKeys: '单击节点',
  helpCtrlDrawer: '打开任务详情与依赖列表',
  helpCtrlDrawerKeys: '双击 / ℹ',
  helpCtrlSearch: '在匹配节点间跳转',
  helpCtrlSearchKeys: '搜索 + Enter',
  helpLinksSection: '文档与演示',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: '重试',

  statusClosed: '已完成',
  statusInProgress: '进行中',
  statusReady: '可开始',
  statusEpicOpen: '进行中',
  statusBlocked: '受阻塞',
  statusDeferred: '已推迟',
  statusStale: '停滞',
  priorityTooltip: (p: number) => {
    if (p === 0) return '优先级 P0 — 严重 / 立即阻塞问题';
    if (p === 1) return '优先级 P1 — 高优先级';
    if (p === 2) return '优先级 P2 — 中等 / 默认优先级';
    if (p === 3) return '优先级 P3 — 低优先级';
    return `优先级 P${p} — 待办`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return '停滞中：状态为 in_progress，但已超过 7 天未更新';
    }
    if (isEpic && status === 'ready') {
      return '开放史诗：正在推进或等待完成';
    }
    switch (status) {
      case 'closed':
        return '已完成：工作已关闭';
      case 'in_progress':
        return '进行中：当前正在积极处理';
      case 'ready':
        return '可开始：所有前置阻塞依赖均已完成';
      case 'blocked':
        return '受阻塞：正在等待前置依赖任务关闭';
      case 'deferred':
        return '已推迟：延后处理';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `${age}前更新`,
  freshnessStaleFor: (age: string) => `已停滞未更新 ${age}`,
  freshnessLastActivity: (age: string) => `最近活动：${age}前`,
  progressTitle: (closed: number, total: number) =>
    `分段进度：已完成 ${closed} / 共 ${total} 项（绿=已完成，蓝=进行中，黄=可开始，红=阻塞，紫=推迟）`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `完成度：${pct}%（${closed}/${total} 已完成）`,
  legendInProgressTooltip: (n: number) => `◐ 进行中：${n} 项活跃任务`,
  legendReadyTooltip: (n: number) => `○ 可开始：${n} 项无阻塞任务`,
  legendBlockedTooltip: (n: number) => `● 受阻塞：${n} 项等待前置依赖`,
  miniWaveTitle: '执行波次概览（从左到右）：绿=完成，蓝=进行中，黄=可开始，红=阻塞',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `第 ${waveNum} 波：✓ ${closed} 完成 · ◐ ${inProgress} 进行中 · ○ ${ready} 就绪 · ● ${blocked} 阻塞`,

  kpiOpenEpics: '开放史诗',
  kpiWithActivity: (n: number) => `活跃：${n}`,
  kpiOpenEpicsTooltip: '当前仓库中未关闭的史诗总数，以及其中有活跃任务的史诗数量',
  kpiLiveInProgress: '活跃进行中 (<7天)',
  kpiLiveSub: (last24h: number, stale: number) => `24小时内 ${last24h} · ⏳ ${stale} 停滞`,
  kpiLiveInProgressTooltip:
    '最近 7 天内有更新的 in_progress 任务数量（下方显示 24 小时内），以及超过 7 天未更新的停滞任务数',
  kpiVelocity7d: '7天完成速率',
  kpiClosed24h: (n: number) => `24小时内关闭 +${n}`,
  kpiVelocity7dTooltip: '开放史诗中过去 7 天（及 24 小时）内关闭的任务总数',
  kpiReadyToStart: '可并行启动',
  kpiBlockedSub: (n: number) => `无阻塞 · ● ${n} 受阻塞`,
  kpiReadyToStartTooltip: '没有任何未关闭阻塞项、可直接并行领取的任务数与受阻塞任务数',
  kpiOverallProgress: '开放范围总进度',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} 任务`,
  kpiOverallProgressTooltip: '所有开放史诗下属任务的整体完成百分比',
  liveParallelTitle: '当前进行中（并行工作流）',
  streamsLiveBtn: (n: number) => `活跃 (${n})`,
  streamsLiveTooltip: '仅显示近 7 天内更新的任务',
  streamsAllBtn: (n: number) => `全部 (${n})`,
  streamsAllTooltip: '显示所有进行中任务（包含超过 7 天停滞任务）',
  streamsHint: '点击任务可跳转到对应史诗中的链路',
  blockerTag: '⚠ 阻塞未清',
  blockerTagTooltip: '该任务处于进行中，但其前置依赖尚未全部关闭',
  searchEpicsPlaceholder: '按 ID、标题、标签或负责人搜索史诗…',
  filterLiveOnly: '活跃 (<7天)',
  filterLiveOnlyTooltip: '近 7 天内有更新或任务关闭的史诗',
  filterAllOpen: '全部开放',
  filterAllOpenTooltip: '所有未关闭的史诗',
  filterWithStale: '含进行/停滞',
  filterWithStaleTooltip: '包含任何 in_progress 任务（含 >7 天停滞）的史诗',
  filterWithClosed: '包含已关闭',
  filterWithClosedTooltip: '同时显示开放和已关闭的史诗',
  prioFilterAria: '按优先级筛选',
  allPriorities: '所有优先级',
  noEpicsInRepoTitle: '此仓库暂无史诗',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `发现 ${totalIssues} 个没有所属史诗的任务。运行 bd create --type=epic 创建史诗以查看总览与依赖波次。`
      : '此 .beads 仓库中尚无史诗或任务。',
  noEpicsMatched: '没有符合当前筛选条件的史诗。',
  resetFiltersBtn: '重置筛选',
  subEpicTitle: (id: string) => `嵌套于 ${id} 下的子史诗`,
  closed7dPill: (n: number) => `+${n} ✓ / 7天`,
  closed24hTooltip: (n: number) => `24小时内 +${n}`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `速率：近 7 天关闭 ${n7d} 个任务（24小时内 +${n24h}）`,
  liveCountPill: (n: number) => `⚡ ${n} 活跃`,
  liveCountTooltip: (n: number) => `近 7 天更新的进行中任务：${n} 个`,
  staleCountPill: (n: number) => `⏳ ${n} 停滞`,
  staleCountTooltip: (n: number) => `超过 7 天未更新的进行中任务：${n} 个`,
  readyCountPill: (n: number) => `○ ${n} 就绪`,
  readyCountTooltip: (n: number) => `无阻塞、可立即并行处理的任务：${n} 个`,
  maxWaveTitle: '最大并行波宽：单个波次内可同时推进的峰值任务数',
  maxWavePill: (n: number) => `∥ 最多 ${n} 并行`,
  syncGatesTitle: '汇合点 / 里程碑（Sync Gates）：多条并行分支汇合的节点',
  syncGatesPill: (n: number) => `⑃ ${n} 里程碑`,
  unassigned: '未指派',
  updatedPrefix: (date: string) => `更新于 ${date}`,
  updatedDateTooltip: '该史诗或其任务最近一次活动日期',

  backToPortfolio: '← 所有史诗',
  dagMapTab: 'DAG 图谱',
  dagMapTabTooltip: '按并行执行波次排布的交互式依赖关系图',
  chainsMilestonesTab: (n: number) => `活跃链路与里程碑 (${n})`,
  chainsMilestonesTabTooltip: '活跃执行链、就绪队列、里程碑和瓶颈列表视图',
  expandHeaderTitle: '展开史诗摘要',
  collapseHeaderTitle: '折叠顶部栏为单行',
  expandHeaderBtn: '▼ 展开',
  collapseHeaderBtn: '▲ 收起',
  liveHeaderPill: (n: number) => `⚡ ${n} 活跃`,
  closed7dHeaderPill: (n: number) => `7天 +${n} ✓`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `史诗进度：${pct}%（已完成 ${closed}/${total}）`,
  epicLivePill: '⚡ 活跃 (<7天):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `近 7 天有更新的进行中任务：${n7d} 个（24小时内 ${n24h} 个）`,
  in24hParen: (n: number) => `（24小时 ${n}）`,
  epicStalePill: '⏳ 停滞 (>7天):',
  epicStalePillTooltip: (n: number) => `超过 7 天未更新的进行中任务：${n} 个`,
  epicReadyPill: '○ 就绪:',
  epicReadyPillTooltip: (n: number) => `无未决阻塞、可立即开始的任务：${n} 个`,
  epicWaveWidthPill: '∥ 最大并行:',
  epicWaveWidthTooltip: (n: number) => `最宽波次中可同时推进的最大任务数为 ${n}`,
  epicMilestonesPrefix: '里程碑:',
  epicForkCountTooltip: (n: number) => `分支点 (⑂ Fork)：有 ${n} 个节点会拆分为 2+ 条并行路径`,
  epicSyncGateCountTooltip: (n: number) => `汇合里程碑 (⑃ Sync Gate)：有 ${n} 个多分支汇合节点`,
  epicCritPathPill: '★ 关键路径:',
  epicCritPathTooltip: (n: number) => `剩余关键路径长度：最长未完成依赖链尚余 ${n} 步`,
  epicTreePill: '任务树:',
  epicTreeTooltip: (n: number) => `包含所有嵌套子史诗与子任务的后代总数：${n}`,

  staleInProgressTitle: '停滞中：超过 7 天无更新',
  openIssueDetailTitle: '打开任务详情',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `子任务：${c} ✓ 完成 · ${ip} ◐ 进行中 · ${r} ○ 就绪 · ${b} ● 阻塞`,
  nodeForkTooltip: '分支节点 (Fork)：完成此节点将解锁 2 条以上并行分支',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `汇合里程碑：${total} 条前置并行分支中已关闭 ${ready} 条`,
  critBadge: '★ 关键',
  nodeCritPathTooltip: '位于关键路径：此任务延期将直接推迟整个史诗的完成时间',
  externalBlockersTitle: (ids: string) => `来自当前视图外部的阻塞项：${ids}`,
  drillIntoTitle: '下钻查看子史诗依赖图',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `打开子史诗图谱（已完成 ${closed} / ${total} 个子任务）`,
  dagFilterAll: (n: number) => `全部 (${n})`,
  dagFilterAllTooltip: '显示当前层级深度下的全部节点',
  dagFilterLive: (n: number) => `活跃 (${n})`,
  dagFilterLiveTooltip: '显示近 7 天活跃的链路及其相邻节点',
  dagFilterChains: '进行链路',
  dagFilterChainsTooltip: '仅显示与进行中任务相连的上下游链路',
  dagFilterOpen: '未完成',
  dagFilterOpenTooltip: '隐藏已关闭节点，专注剩余工作',
  dagFilterCrit: (n: number) => `关键 (${n})`,
  dagFilterCritTooltip: '仅显示剩余关键路径上的节点',
  dagFilterStale: (n: number) => `停滞 (${n})`,
  dagFilterStaleTooltip: '仅显示超过 7 天未更新的停滞链路',
  depthSegTitle: '层级展示粒度',
  depthMilestones: '里程碑 (L1)',
  depthMilestonesTooltip: '仅显示一级子史诗和直接里程碑（含汇总进度条）',
  depthAll: (n: number) => `全部 (${n})`,
  depthAllTooltip: '展开并平铺所有嵌套层级的全部子任务',
  compactCardsBtn: '紧凑',
  compactCardsTitle: '切换紧凑单行节点卡片',
  foldClosedBtn: '折叠 ✓',
  foldClosedTitle: '将各波次内已关闭节点折叠为摘要条',
  standaloneBtn: (n: number) => `独立 (${n})`,
  standaloneTitle: '显示或隐藏没有依赖连线的独立任务',
  softEdgesBtn: (n: number) => `弱关联 (${n})`,
  softEdgesTitle: '显示软依赖连线（related / discovered-from）',
  searchNodesPlaceholder: '查找节点…',
  nextMatchTitle: '下一个匹配项',
  jumpActiveBtn: '🎯 跳转活跃',
  jumpActiveTitle: '自动定位到进行中的任务',
  minimapTitle: '切换小地图',
  zoomOutTitle: '缩小画布',
  zoomLevelTitle: '当前画布缩放比例',
  zoomInTitle: '放大画布',
  fitBtn: '适应',
  fitBtnTitle: '将整个图谱缩放至完整可见',
  noNodesMatched: '没有符合当前筛选条件的节点。',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} 上游 · ↓ ${down} 下游`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `传递依赖链：上游有 ${up} 个前置任务，下游有 ${down} 个受影响任务`,
  showFullGraphBtn: '显示全图',
  isolateChainBtn: '隔离此链路',
  detailsBtn: '详情',
  clearSelectionAria: '取消选中',
  waveTitle: (n: number, hasSync: boolean) => `第 ${n} 波${hasSync ? ' · ⑃ 里程碑' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `拓扑第 ${waveNum} 波（依赖深度 ${waveNum}）— 包含并行分支汇合里程碑`
      : `拓扑第 ${waveNum} 波 — 依赖深度为 ${waveNum} 的并行执行阶段`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} 节点 · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `本波次共 ${total} 节点：◐ ${ip} 进行中 · ○ ${r} 可开始 · ✓ ${c} 已完成`,
  waveClosedStack: (count: number) => `✓ 波次内已折叠 +${count} 个已完成`,
  standaloneClosedStack: (count: number) => `✓ +${count} 个已完成独立任务`,
  showMoreBtn: '展开 ▾',
  standaloneDivider: (count: number) => `无依赖连线的独立任务 (${count})`,

  liveChainsTitle: '活跃执行链路 (<7天)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ 停滞 (>7天): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: '当前史诗中没有处于 in_progress 的任务。',
  noFreshChainsShowingStale: '近 7 天没有更新的进行中任务 — 下方显示停滞链路。',
  unlocksCountLabel: '可解锁:',
  unlocksCountTooltip: (n: number) => `完成此任务将直接或间接解锁 ${n} 个下游任务`,
  remainingDepthLabel: '后续深度:',
  remainingDepthTooltip: (n: number) => `该任务下游最长剩余依赖链为 ${n} 步`,
  startedWithOpenBlockers: '⚠ 前置未闭已提前开工',
  startedWithOpenBlockersTooltip: '提示：该任务已标记为进行中，但部分前置阻塞任务尚未关闭',
  readyQueueTitle: '○ 可并行启动队列',
  noReadyIssues: '暂无无阻塞的开放任务。',
  milestonesTitle: '⑃ 并行分支点与汇合里程碑',
  noMilestones: '当前图谱中没有分支或汇合节点。',
  milestoneBoth: '⑂⑃ 分支 + 里程碑',
  milestoneBothTooltip: '同时汇总多条前置分支并分叉出多条后续并行路径',
  milestoneSync: (done: number, total: number) => `⑃ 里程碑 (${done}/${total} 分支)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `汇合门槛：等待 ${total} 条前置分支（已完成 ${done} 条）`,
  milestoneFork: (total: number) => `⑂ 启动 ${total} 条并行`,
  milestoneForkTooltip: (total: number) => `分支起点：完成后将解锁 ${total} 条并行分支`,
  bottlenecksTitle: '关键解锁瓶颈 (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `解锁 ${n}`,
  bottleneckUnlocksTooltip: (n: number) => `高影响瓶颈节点：关闭它可解锁下游 ${n} 个任务`,

  drawerAria: '任务详情',
  loadingIssueTitle: '正在加载任务…',
  closeAria: '关闭',
  loadingFromBd: '正在从 bd 加载详情…',
  assigneeLabel: '负责人:',
  createdLabel: '创建:',
  startedLabel: '开始:',
  closedLabel: '关闭:',
  openAsSubEpicBtn: '↳ 作为子史诗打开（查看子任务图谱）',
  sectionDescription: '描述',
  sectionAcceptance: '验收标准',
  sectionDesign: '架构设计 / Design',
  sectionNotes: '备注',
  sectionCloseReason: '关闭原因',
  sectionDependsOn: (n: number) => `前置依赖 (${n})`,
  sectionDependents: (n: number) => `解锁 / 子任务 (${n})`,
  sendToContextBtn: '加入对话上下文',
  discussInChatBtn: '在对话中讨论',

  loadingPortfolioAria: '正在加载史诗总览',
  loadingEpicAria: '正在加载史诗图谱',
  loadingConnectingSubtitle: '正在连接 MCP 宿主…',
  loadingPortfolioSubtitle: '正在扫描仓库、史诗与并行工作流…',
  loadingEpicSubtitle: '正在计算依赖波次、里程碑与关键路径…',

  epicsSectionTitle: '史诗',
  featuresSectionTitle: '功能特性',
  sectionTabAll: (n: number) => `全部 (${n})`,
  sectionTabEpics: (n: number) => `史诗 (${n})`,
  sectionTabFeatures: (n: number) => `功能 (${n})`,
  featureBadge: '功能',
  kpiOpenFeaturesSub: (n: number) => `· ${n} 项功能`,
  standaloneFeatureHint: '独立功能项 — 点击查看详情',
};
