import React, { createContext, useCallback, useContext, useMemo } from 'react';
import type { EffectiveStatus, Locale } from './types.js';

export function detectLocale(hostLocale?: string): Locale {
  const lang = (
    hostLocale ||
    (typeof navigator !== 'undefined' ? navigator.language : '') ||
    'en'
  ).toLowerCase();
  return lang.startsWith('ru') ? 'ru' : 'en';
}

const EN = {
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
  langToggleTitle: 'Switch interface language (EN / RU)',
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

  // Status badges & formatting
  statusClosed: 'Closed',
  statusInProgress: 'In Progress',
  statusReady: 'Ready',
  statusEpicOpen: 'Open',
  statusBlocked: 'Blocked',
  statusDeferred: 'Deferred',
  statusStale: 'Stale',
  freshnessUpdatedAgo: (age: string) => `Updated ${age} ago`,
  freshnessStaleFor: (age: string) => `In progress without updates for ${age}`,
  freshnessLastActivity: (age: string) => `Last activity ${age} ago`,
  progressTitle: (closed: number, total: number) => `Done ${closed} of ${total}`,
  miniWaveTitle:
    'Execution waves (left to right): green = done, blue = in progress, yellow = ready, red = blocked',

  // Portfolio view
  kpiOpenEpics: 'Open Epics',
  kpiWithActivity: (n: number) => `active: ${n}`,
  kpiLiveInProgress: 'Active (<7d)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} in 24h · ⏳ ${stale} stale`,
  kpiVelocity7d: '7d Velocity',
  kpiClosed24h: (n: number) => `+${n} closed in 24h`,
  kpiReadyToStart: 'Ready to Start',
  kpiBlockedSub: (n: number) => `unblocked · ● ${n} blocked`,
  kpiOverallProgress: 'Open Scope Progress',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} issues`,
  liveParallelTitle: 'In Progress Now (parallel workstreams)',
  streamsLiveBtn: (n: number) => `Active (${n})`,
  streamsAllBtn: (n: number) => `All (${n})`,
  streamsHint: 'Click an issue to jump to its chain inside the epic',
  blockerTag: '⚠ blocker',
  searchEpicsPlaceholder: 'Search epics by ID, title, label, or assignee…',
  filterLiveOnly: 'Active (<7d)',
  filterAllOpen: 'Open',
  filterWithStale: 'With active/stale',
  filterWithClosed: 'Include closed',
  prioFilterAria: 'Filter by priority',
  allPriorities: 'All priorities',
  noEpicsInRepoTitle: 'No epics in this repository yet',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `Found ${totalIssues} issues without an epic parent. Create an epic in Beads (bd create --type=epic) to see portfolio progress and dependency waves.`
      : 'This .beads repository does not contain any epics or issues yet.',
  noEpicsMatched: 'No epics match the current filters.',
  resetFiltersBtn: 'Reset filters',
  subEpicTitle: (id: string) => `Sub-epic ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7d`,
  closed24hTooltip: (n: number) => `+${n} in 24h`,
  liveCountPill: (n: number) => `⚡ ${n} active`,
  staleCountPill: (n: number) => `⏳ ${n} stale`,
  readyCountPill: (n: number) => `○ ${n} ready`,
  maxWaveTitle: 'Max parallel issues in a single wave',
  maxWavePill: (n: number) => `∥ up to ${n} lanes`,
  syncGatesTitle: 'Convergence points / milestones',
  syncGatesPill: (n: number) => `⑃ ${n} milestones`,
  unassigned: 'unassigned',
  updatedPrefix: (date: string) => `upd. ${date}`,

  // Epic header
  backToPortfolio: '← All Epics',
  dagMapTab: 'DAG Map',
  chainsMilestonesTab: (n: number) => `Active Chains & Milestones (${n})`,
  expandHeaderTitle: 'Expand epic summary',
  collapseHeaderTitle: 'Collapse header to a single line',
  expandHeaderBtn: '▼ Details',
  collapseHeaderBtn: '▲ Compact',
  liveHeaderPill: (n: number) => `⚡ ${n} active`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ in 7d`,
  epicLivePill: '⚡ Active (<7d):',
  in24hParen: (n: number) => ` (${n} in 24h)`,
  epicStalePill: '⏳ Stale (>7d):',
  epicReadyPill: '○ Ready:',
  epicWaveWidthPill: '∥ Max lanes:',
  epicMilestonesPrefix: 'Milestones:',
  epicCritPathPill: '★ Crit. path:',
  epicTreePill: 'Tree:',

  // DAG Canvas
  staleInProgressTitle: 'Stale in progress',
  openIssueDetailTitle: 'Open issue details',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Subtasks: ${c} ✓ · ${ip} ◐ · ${r} ○ · ${b} ●`,
  critBadge: '★ crit.',
  externalBlockersTitle: (ids: string) => `External blockers: ${ids}`,
  drillIntoTitle: 'Open sub-epic / nested graph',
  dagFilterAll: (n: number) => `All (${n})`,
  dagFilterLive: (n: number) => `Active (${n})`,
  dagFilterChains: 'Chains',
  dagFilterOpen: 'Open',
  dagFilterCrit: (n: number) => `Crit. (${n})`,
  dagFilterStale: (n: number) => `Stale (${n})`,
  depthSegTitle: 'Hierarchy detail level',
  depthMilestones: 'Milestones (L1)',
  depthAll: (n: number) => `All (${n})`,
  compactCardsBtn: 'Compact',
  compactCardsTitle: 'Compact single-line node cards',
  foldClosedBtn: 'Fold ✓',
  foldClosedTitle: 'Collapse closed nodes within waves',
  standaloneBtn: (n: number) => `Standalone (${n})`,
  standaloneTitle: 'Show standalone issues with no dependency edges',
  softEdgesBtn: (n: number) => `Soft links (${n})`,
  softEdgesTitle: 'Show soft edges (related / discovered-from)',
  searchNodesPlaceholder: 'Find node…',
  nextMatchTitle: 'Next match',
  jumpActiveBtn: '🎯 Active',
  jumpActiveTitle: 'Jump to active tasks',
  minimapTitle: 'Minimap',
  fitBtn: 'Fit',
  noNodesMatched: 'No nodes match the selected filter.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} upstream · ↓ ${down} downstream`,
  showFullGraphBtn: 'Show full graph',
  isolateChainBtn: 'Isolate chain',
  detailsBtn: 'Details',
  clearSelectionAria: 'Clear selection',
  waveTitle: (n: number, hasSync: boolean) => `Wave ${n}${hasSync ? ' · ⑃ Milestone' : ''}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} nodes · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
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
  remainingDepthLabel: 'Tail depth:',
  startedWithOpenBlockers: '⚠ Started while predecessors are still open',
  readyQueueTitle: '○ Ready to Start in Parallel',
  noReadyIssues: 'No unblocked open issues.',
  milestonesTitle: '⑃ Parallel Forks & Sync Gates',
  noMilestones: 'No fork or sync gate nodes in this graph.',
  milestoneBoth: '⑂⑃ Fork + Milestone',
  milestoneSync: (done: number, total: number) => `⑃ Milestone (${done}/${total} lanes)`,
  milestoneFork: (total: number) => `⑂ Starts ${total} lanes`,
  bottlenecksTitle: 'Key Bottlenecks',
  bottleneckUnlocks: (n: number) => `unblocks ${n}`,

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
};

const RU: typeof EN = {
  // Top bar & shell
  overviewBtn: 'Обзор эпиков',
  mapPrefix: 'Карта:',
  repoSelectAria: 'Репозиторий Beads',
  repoDbErrorOption: '(⚠ ошибка БД — повторить)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} эп. · ⚡${activeTasks})`,
  addProjectBtn: '+ Проект',
  addProjectTitle: 'Добавить путь к проекту с .beads',
  addProjectPlaceholder: '/path/to/my-project (директория с .beads)',
  openBtn: 'Открыть',
  cancelBtn: 'Отмена',
  autoBtn: 'Авто',
  autoActiveBtn: '⟳ Авто (30с)',
  autoTitle: 'Автообновление каждые 30 секунд',
  refreshBtn: '↻ Обновить',
  refreshingBtn: 'Обновляем…',
  syncingBtn: '⟳ Синхронизация…',
  langToggleTitle: 'Переключить язык интерфейса (EN / RU)',
  cachedWarning: (msg: string) => `Показан кэш (${msg})`,
  cancelledError: (reason: string) => `Выполнение отменено: ${reason}`,
  emptyNoData: 'Нет данных Beads.',
  emptyConnecting: 'Подключение к хосту…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Давай разберём задачу Beads ${id} («${title}», статус: ${status}).`,

  // Onboarding / errors
  copyBtn: 'Копировать',
  copiedBtn: 'Скопировано ✓',
  bdNotFoundStep: 'Шаг 1 из 2 · Установка Beads CLI',
  bdNotFoundTitle: 'CLI Beads (bd) не найден',
  bdNotFoundDesc:
    'Beads Radar читает граф задач через утилиту bd. Установите Beads одной из команд ниже и нажмите «Проверить снова».',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew (рекомендуется для macOS / Linux)',
  cmdScriptCaption: 'Быстрый установочный скрипт (macOS / Linux)',
  cmdNpmCaption: 'Глобальный CLI-пакет npm',
  cmdGoCaption: 'Установка через Go (Linux / macOS / Windows)',
  cmdWindowsHint: 'Или установите через Go / npm (соседние вкладки), либо через WSL / Git Bash.',
  checkAgainBtn: 'Проверить снова',
  checkingEnvBtn: 'Проверяем…',
  askAgentInstallBtn: 'Попросить агента установить Beads',
  askAgentInstallPrompt:
    'Утилита Beads CLI (bd) не установлена или не найдена в PATH. Помоги установить Beads (`bd`) и проверить `bd --version`.',
  tryDemoBtn: 'Посмотреть интерактивное демо',
  beadsDocsBtn: 'Документация Beads ↗',
  troubleshootTitle: 'Уже установили bd, но Радар его не видит?',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? 'Убедитесь, что bd.exe есть в PATH (`where bd` в PowerShell/cmd) и перезапустите IDE, если только что меняли PATH.'
      : 'Убедитесь, что bd есть в PATH (`which bd`) или установлен в `~/.local/bin`, `/opt/homebrew/bin`, `~/go/bin` или `~/.cargo/bin`.',
  searchedPathsLabel: 'Пути, в которых искали:',

  noReposStep: 'Шаг 2 из 2 · Подключение проекта Beads',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI готов (${version})` : '✓ Beads CLI готов',
  noReposTitle: 'Проекты с Beads не найдены',
  noReposDesc:
    'Утилита bd установлена, но в стандартных каталогах не найдено проектов с папкой `.beads`.',
  initCardTitle: 'Инициализировать Beads в проекте',
  initCardDesc: 'Выполните в корне вашего проекта, чтобы создать `.beads` и первый эпик:',
  askAgentInitBtn: 'Попросить агента сделать bd init',
  askAgentInitPrompt:
    'Beads (`bd`) установлен — инициализируй Beads (`bd init`) в текущем проекте и при необходимости создай первый эпик.',
  openCardTitle: 'Подключить существующий проект',
  openCardDesc: 'Укажите путь к папке, в которой уже есть директория `.beads`:',
  rescanBtn: 'Пересканировать',
  scanRootsDetailsTitle: 'Где искали проекты и настройка BEADS_SCAN_ROOTS',
  scanRootsCustomLabel: 'Активна переменная BEADS_SCAN_ROOTS:',
  scanRootsDefaultLabel: 'Корневые папки по умолчанию (глубина 3):',
  scanRootsEnvTip: 'Совет: задайте `BEADS_SCAN_ROOTS`, чтобы добавить свои директории автопоиска.',
  addProjectNowBtn: 'Указать путь к проекту…',

  createFirstEpicLabel: 'Быстрый старт — создайте первый эпик:',
  askAgentCreateEpicsBtn: 'Попросить агента разложить задачи по эпикам',
  askAgentCreateEpicsPrompt:
    'В этом репозитории есть задачи Beads без родительских эпиков. Разбери их и сгруппируй по эпикам.',

  dbErrorTitle: 'Не удалось прочитать базу Beads',
  dbErrorDesc:
    'Beads Radar не смог загрузить задачи выбранного репозитория. Обычно это происходит из-за блокировки БД, повреждения `.beads` или старой схемы.',
  dbErrorDetailsTitle: 'Текст ошибки',
  dbErrorDoctorHint: 'Запустите диагностику базы в папке проекта:',
  askAgentDiagnoseBtn: 'Разобрать ошибку с агентом',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar не смог открыть репозиторий "${repo}" с ошибкой: "${err}". Проведи диагностику (\`bd doctor\`) и помоги починить.`,
  switchRepoLabel: 'Переключиться на другой проект:',

  demoBannerText: 'Интерактивный демо-режим — пример графа Beads (работает без установки bd)',
  exitDemoBtn: 'Выйти из демо',

  helpBtnTitle: 'Справка и диагностика среды',
  helpModalTitle: 'Beads Radar — Справка и диагностика',
  helpEnvSection: 'Среда выполнения',
  helpOsLabel: 'Система',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'Не найден в PATH',
  helpScanRootsLabel: 'Автопоиск проектов',
  helpControlsSection: 'Управление DAG-картой',
  helpCtrlZoom: 'Зум к курсору',
  helpCtrlZoomKeys: 'Колесо / Пинч',
  helpCtrlPan: 'Перемещение по волнам',
  helpCtrlPanKeys: 'Тянуть холст',
  helpCtrlPin: 'Фокус на цепочке задачи',
  helpCtrlPinKeys: 'Клик по узлу',
  helpCtrlDrawer: 'Полное описание и связи',
  helpCtrlDrawerKeys: 'Двойной клик / ℹ',
  helpCtrlSearch: 'Переход по найденным узлам',
  helpCtrlSearchKeys: 'Поиск + Enter',
  helpLinksSection: 'Песочница и ссылки',
  helpRadarRepoBtn: 'Beads Radar на GitHub ↗',
  retryBtn: 'Повторить',

  // Status badges & formatting
  statusClosed: 'Закрыто',
  statusInProgress: 'В работе',
  statusReady: 'К старту',
  statusEpicOpen: 'Открыт',
  statusBlocked: 'Заблокировано',
  statusDeferred: 'Отложено',
  statusStale: 'Зависло',
  freshnessUpdatedAgo: (age: string) => `Обновлялось ${age} назад`,
  freshnessStaleFor: (age: string) => `В работе без движения ${age}`,
  freshnessLastActivity: (age: string) => `Последняя активность ${age} назад`,
  progressTitle: (closed: number, total: number) => `Готово ${closed} из ${total}`,
  miniWaveTitle:
    'Волны выполнения (слева направо): зелёный = готово, синий = в работе, жёлтый = можно брать, красный = блок',

  // Portfolio view
  kpiOpenEpics: 'Открытые эпики',
  kpiWithActivity: (n: number) => `с активностью: ${n}`,
  kpiLiveInProgress: 'Живые в работе (<7д)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} за 24ч · ⏳ ${stale} зависших`,
  kpiVelocity7d: 'Пульс за 7 дней',
  kpiClosed24h: (n: number) => `+${n} закрыто за 24ч`,
  kpiReadyToStart: 'Готовы к старту',
  kpiBlockedSub: (n: number) => `без блокеров · ● ${n} в блоке`,
  kpiOverallProgress: 'Объём по открытым',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} задач`,
  liveParallelTitle: 'Сейчас в работе (параллельные потоки)',
  streamsLiveBtn: (n: number) => `Живые (${n})`,
  streamsAllBtn: (n: number) => `Все (${n})`,
  streamsHint: 'Нажмите на задачу, чтобы открыть её цепочку в эпике',
  blockerTag: '⚠ блокер',
  searchEpicsPlaceholder: 'Поиск эпика по ID, названию, метке или исполнителю…',
  filterLiveOnly: 'Живые (<7д)',
  filterAllOpen: 'Открытые',
  filterWithStale: 'С зависшими',
  filterWithClosed: 'Включая закрытые',
  prioFilterAria: 'Фильтр по приоритету',
  allPriorities: 'Все приоритеты',
  noEpicsInRepoTitle: 'В этом репозитории пока нет эпиков',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `Найдено задач без родительского эпика: ${totalIssues}. Создайте эпик в Beads (bd create --type=epic), чтобы видеть сводку и волны зависимостей.`
      : 'В этом репозитории .beads пока нет ни эпиков, ни задач.',
  noEpicsMatched: 'По текущим фильтрам эпики не найдены.',
  resetFiltersBtn: 'Сбросить фильтры',
  subEpicTitle: (id: string) => `Под-эпик ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7д`,
  closed24hTooltip: (n: number) => `+${n} за 24ч`,
  liveCountPill: (n: number) => `⚡ ${n} живых`,
  staleCountPill: (n: number) => `⏳ ${n} зависших`,
  readyCountPill: (n: number) => `○ ${n} готовы`,
  maxWaveTitle: 'Максимум задач в одной параллельной волне',
  maxWavePill: (n: number) => `∥ до ${n} веток`,
  syncGatesTitle: 'Точки схождения / вехи',
  syncGatesPill: (n: number) => `⑃ ${n} вех`,
  unassigned: 'без исполнителя',
  updatedPrefix: (date: string) => `обн. ${date}`,

  // Epic header
  backToPortfolio: '← Все эпики',
  dagMapTab: 'DAG Карта',
  chainsMilestonesTab: (n: number) => `Активные цепочки и вехи (${n})`,
  expandHeaderTitle: 'Развернуть шапку эпика',
  collapseHeaderTitle: 'Свернуть шапку в одну строку',
  expandHeaderBtn: '▼ Подробнее',
  collapseHeaderBtn: '▲ Свернуть',
  liveHeaderPill: (n: number) => `⚡ ${n} живых`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ / 7д`,
  epicLivePill: '⚡ Живых (<7д):',
  in24hParen: (n: number) => ` (${n} за 24ч)`,
  epicStalePill: '⏳ Зависших (>7д):',
  epicReadyPill: '○ Готовы:',
  epicWaveWidthPill: '∥ Ширина волны:',
  epicMilestonesPrefix: 'Вех:',
  epicCritPathPill: '★ Крит. путь:',
  epicTreePill: 'Дерево:',

  // DAG Canvas
  staleInProgressTitle: 'Зависло в работе',
  openIssueDetailTitle: 'Открыть детали задачи',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Подзадачи: ${c} ✓ · ${ip} ◐ · ${r} ○ · ${b} ●`,
  critBadge: '★ крит.',
  externalBlockersTitle: (ids: string) => `Внешние блокеры: ${ids}`,
  drillIntoTitle: 'Провалиться внутрь под-эпика / ветки',
  dagFilterAll: (n: number) => `Все (${n})`,
  dagFilterLive: (n: number) => `Живые (${n})`,
  dagFilterChains: 'Цепочки',
  dagFilterOpen: 'Открытые',
  dagFilterCrit: (n: number) => `Крит. (${n})`,
  dagFilterStale: (n: number) => `Зависшие (${n})`,
  depthSegTitle: 'Уровень детализации иерархии',
  depthMilestones: 'Вехи (L1)',
  depthAll: (n: number) => `Все (${n})`,
  compactCardsBtn: 'Плотно',
  compactCardsTitle: 'Компактные однострочные карточки',
  foldClosedBtn: 'Свернуть ✓',
  foldClosedTitle: 'Сворачивать закрытые узлы в волнах',
  standaloneBtn: (n: number) => `Без связей (${n})`,
  standaloneTitle: 'Показывать независимые задачи без связей',
  softEdgesBtn: (n: number) => `Связи (${n})`,
  softEdgesTitle: 'Показать мягкие связи (related / discovered-from)',
  searchNodesPlaceholder: 'Найти узел…',
  nextMatchTitle: 'Следующее совпадение',
  jumpActiveBtn: '🎯 К активным',
  jumpActiveTitle: 'Перелететь к активным задачам',
  minimapTitle: 'Миникарта',
  fitBtn: 'Вписать',
  noNodesMatched: 'Нет узлов, подходящих под выбранный фильтр.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} пред. · ↓ ${down} след.`,
  showFullGraphBtn: 'Показать весь граф',
  isolateChainBtn: 'Изолировать цепочку',
  detailsBtn: 'Детали',
  clearSelectionAria: 'Снять выделение',
  waveTitle: (n: number, hasSync: boolean) => `Волна ${n}${hasSync ? ' · ⑃ Веха' : ''}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} узл. · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveClosedStack: (count: number) => `✓ +${count} закрытых в волне`,
  standaloneClosedStack: (count: number) => `✓ +${count} закрытых задач`,
  showMoreBtn: 'Показать ▾',
  standaloneDivider: (count: number) => `Независимые задачи без связей (${count})`,

  // Chains View
  liveChainsTitle: 'Живые активные цепочки (<7д)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ Зависшие (>7д): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: 'Сейчас в этом эпике нет задач со статусом in_progress.',
  noFreshChainsShowingStale: 'Нет свежих задач (<7д) в in_progress — показаны зависшие цепочки.',
  unlocksCountLabel: 'Разблокирует задач:',
  remainingDepthLabel: 'Глубина хвоста:',
  startedWithOpenBlockers: '⚠ Взято в работу до закрытия предшественников',
  readyQueueTitle: '○ Готово к параллельному старту',
  noReadyIssues: 'Нет разблокированных открытых задач.',
  milestonesTitle: '⑃ Узлы и вехи параллелизма',
  noMilestones: 'В этом графе нет узлов ветвления или схождения.',
  milestoneBoth: '⑂⑃ Ветвление + Веха',
  milestoneSync: (done: number, total: number) => `⑃ Веха (${done}/${total} веток)`,
  milestoneFork: (total: number) => `⑂ Старт ${total} веток`,
  bottlenecksTitle: 'Ключевые узлы разблокировки (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `разблокирует ${n}`,

  // Issue Drawer
  drawerAria: 'Детали задачи',
  loadingIssueTitle: 'Загрузка задачи…',
  closeAria: 'Закрыть',
  loadingFromBd: 'Загружаем данные из bd…',
  assigneeLabel: 'Исполнитель:',
  createdLabel: 'Создано:',
  startedLabel: 'Старт:',
  closedLabel: 'Закрыто:',
  openAsSubEpicBtn: '↳ Открыть как под-эпик (граф дочерних задач)',
  sectionDescription: 'Описание',
  sectionAcceptance: 'Критерии приёмки',
  sectionDesign: 'Архитектура / Design',
  sectionNotes: 'Заметки',
  sectionCloseReason: 'Причина закрытия',
  sectionDependsOn: (n: number) => `Зависит от (${n})`,
  sectionDependents: (n: number) => `Разблокирует / дочерние (${n})`,
  sendToContextBtn: 'В контекст чата',
  discussInChatBtn: 'Обсудить задачу в чате',

  // Skeletons
  loadingPortfolioAria: 'Загрузка обзора эпиков',
  loadingEpicAria: 'Загрузка карты эпика',
};

export type Messages = typeof EN;

export interface I18nValue {
  locale: Locale;
  t: Messages;
  setLocale: (next: Locale) => void;
  formatAge: (ageHours: number) => string;
  formatShortTime: (iso: string | null | undefined) => string;
  formatClockTime: (iso: string | null | undefined) => string;
  statusLabel: (status: EffectiveStatus, isEpic?: boolean) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export const I18nProvider: React.FC<{
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  children: React.ReactNode;
}> = ({ locale, onChangeLocale, children }) => {
  const t = locale === 'ru' ? RU : EN;

  const formatAge = useCallback(
    (ageHours: number) => {
      if (!Number.isFinite(ageHours) || ageHours >= 9000) return '—';
      if (locale === 'ru') {
        if (ageHours < 1) return '<1ч';
        if (ageHours < 24) return `${Math.round(ageHours)}ч`;
        return `${Math.round(ageHours / 24)}д`;
      }
      if (ageHours < 1) return '<1h';
      if (ageHours < 24) return `${Math.round(ageHours)}h`;
      return `${Math.round(ageHours / 24)}d`;
    },
    [locale],
  );

  const formatShortTime = useCallback(
    (iso: string | null | undefined) => {
      if (!iso) return '—';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '—';
      return d.toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', {
        day: '2-digit',
        month: 'short',
      });
    },
    [locale],
  );

  const formatClockTime = useCallback(
    (iso: string | null | undefined) => {
      if (!iso) return '';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleTimeString(locale === 'ru' ? 'ru-RU' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    },
    [locale],
  );

  const statusLabel = useCallback(
    (status: EffectiveStatus, isEpic = false) => {
      if (isEpic && status === 'ready') return t.statusEpicOpen;
      switch (status) {
        case 'closed':
          return t.statusClosed;
        case 'in_progress':
          return t.statusInProgress;
        case 'ready':
          return t.statusReady;
        case 'blocked':
          return t.statusBlocked;
        case 'deferred':
          return t.statusDeferred;
        default:
          return status;
      }
    },
    [t],
  );

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t,
      setLocale: onChangeLocale,
      formatAge,
      formatShortTime,
      formatClockTime,
      statusLabel,
    }),
    [locale, t, onChangeLocale, formatAge, formatShortTime, formatClockTime, statusLabel],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
