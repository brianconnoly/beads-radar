import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const RU: Messages = {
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
  langToggleTitle: 'Язык интерфейса',
  generatedAtTooltip: 'Время последней загрузки или синхронизации снимка',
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

  // Status badges, priorities & formatting
  statusClosed: 'Закрыто',
  statusInProgress: 'В работе',
  statusReady: 'К старту',
  statusEpicOpen: 'Открыт',
  statusBlocked: 'Заблокировано',
  statusDeferred: 'Отложено',
  statusStale: 'Зависло',
  priorityTooltip: (p: number) => {
    if (p === 0) return 'Приоритет P0 — Критичный / срочный блокер';
    if (p === 1) return 'Приоритет P1 — Высокий';
    if (p === 2) return 'Приоритет P2 — Средний (обычный)';
    if (p === 3) return 'Приоритет P3 — Низкий';
    return `Приоритет P${p} — Бэклог`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return 'Зависло в работе: статус in_progress, но обновлений не было более 7 дней';
    }
    if (isEpic && status === 'ready') {
      return 'Открытый эпик: в работе или ожидает завершения';
    }
    switch (status) {
      case 'closed':
        return 'Закрыто: задача выполнена';
      case 'in_progress':
        return 'В работе: сейчас активно выполняется';
      case 'ready':
        return 'К старту: все блокирующие предшественники уже закрыты';
      case 'blocked':
        return 'Заблокировано: ждёт завершения открытых зависимостей';
      case 'deferred':
        return 'Отложено: перенесено на потом';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `Обновлялось ${age} назад`,
  freshnessStaleFor: (age: string) => `В работе без движения ${age}`,
  freshnessLastActivity: (age: string) => `Последняя активность ${age} назад`,
  progressTitle: (closed: number, total: number) =>
    `Сегментированный прогресс: закрыто ${closed} из ${total} задач (зелёный = готово, синий = в работе, жёлтый = к старту, красный = блок, фиолетовый = отложено)`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `Выполнено ${pct}% (${closed} из ${total} задач закрыто)`,
  legendInProgressTooltip: (n: number) => `◐ В работе: ${n} активных задач`,
  legendReadyTooltip: (n: number) => `○ Готовы к старту: ${n} разблокированных задач`,
  legendBlockedTooltip: (n: number) => `● В блоке: ${n} задач ждут снятия блокеров`,
  miniWaveTitle:
    'Мини-схема волн (слева направо): зелёный = готово, синий = в работе, жёлтый = можно брать, красный = блок',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `Волна ${waveNum}: ✓ ${closed} закрыто · ◐ ${inProgress} в работе · ○ ${ready} к старту · ● ${blocked} в блоке`,

  // Portfolio view
  kpiOpenEpics: 'Открытые эпики',
  kpiWithActivity: (n: number) => `с активностью: ${n}`,
  kpiOpenEpicsTooltip:
    'Общее число незакрытых эпиков в репозитории и количество эпиков с текущей активностью',
  kpiLiveInProgress: 'Живые в работе (<7д)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} за 24ч · ⏳ ${stale} зависших`,
  kpiLiveInProgressTooltip:
    'Задачи в in_progress, обновлявшиеся за последние 7 дней (и за 24ч ниже), против зависших без движения >7 дней',
  kpiVelocity7d: 'Пульс за 7 дней',
  kpiClosed24h: (n: number) => `+${n} закрыто за 24ч`,
  kpiVelocity7dTooltip:
    'Темп закрытия задач в открытых эпиках за последние 7 дней (и за последние 24 часа)',
  kpiReadyToStart: 'Готовы к старту',
  kpiBlockedSub: (n: number) => `без блокеров · ● ${n} в блоке`,
  kpiReadyToStartTooltip:
    'Открытые задачи без незакрытых блокеров, которые можно брать параллельно, против заблокированных задач',
  kpiOverallProgress: 'Объём по открытым',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} задач`,
  kpiOverallProgressTooltip:
    'Суммарный процент выполнения по всем задачам, входящим в открытые эпики',
  liveParallelTitle: 'Сейчас в работе (параллельные потоки)',
  streamsLiveBtn: (n: number) => `Живые (${n})`,
  streamsLiveTooltip: 'Показать только задачи, обновлявшиеся за последние 7 дней',
  streamsAllBtn: (n: number) => `Все (${n})`,
  streamsAllTooltip: 'Показать все задачи in_progress, включая зависшие (>7 дней)',
  streamsHint: 'Нажмите на задачу, чтобы открыть её цепочку в эпике',
  blockerTag: '⚠ блокер',
  blockerTagTooltip: 'Задача переведена в in_progress, хотя у неё ещё остались открытые блокеры',
  searchEpicsPlaceholder: 'Поиск эпика по ID, названию, метке или исполнителю…',
  filterLiveOnly: 'Живые (<7д)',
  filterLiveOnlyTooltip: 'Эпики, где за последние 7 дней были обновления или закрытые задачи',
  filterAllOpen: 'Открытые',
  filterAllOpenTooltip: 'Все незакрытые эпики репозитория',
  filterWithStale: 'С зависшими',
  filterWithStaleTooltip: 'Эпики, где сейчас есть задачи в in_progress (включая зависшие >7д)',
  filterWithClosed: 'Включая закрытые',
  filterWithClosedTooltip: 'Показать одновременно открытые и закрытые эпики',
  prioFilterAria: 'Фильтр по приоритету',
  allPriorities: 'Все приоритеты',
  noEpicsInRepoTitle: 'В этом репозитории пока нет эпиков',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `Найдено задач без родительского эпика: ${totalIssues}. Создайте эпик в Beads (bd create --type=epic), чтобы видеть сводку и волны зависимостей.`
      : 'В этом репозитории .beads пока нет ни эпиков, ни задач.',
  noEpicsMatched: 'По текущим фильтрам эпики не найдены.',
  resetFiltersBtn: 'Сбросить фильтры',
  subEpicTitle: (id: string) => `Под-эпик, вложенный в ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7д`,
  closed24hTooltip: (n: number) => `+${n} за 24ч`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `Скорость: закрыто ${n7d} задач за 7 дней (+${n24h} за 24 часа)`,
  liveCountPill: (n: number) => `⚡ ${n} живых`,
  liveCountTooltip: (n: number) => `${n} задач в работе с обновлениями за последние 7 дней`,
  staleCountPill: (n: number) => `⏳ ${n} зависших`,
  staleCountTooltip: (n: number) => `${n} задач в in_progress без обновлений более 7 дней`,
  readyCountPill: (n: number) => `○ ${n} готовы`,
  readyCountTooltip: (n: number) => `${n} разблокированных задач, готовых к параллельному старту`,
  maxWaveTitle: 'Максимальная ширина волны: пиковое число параллельных задач на одном этапе',
  maxWavePill: (n: number) => `∥ до ${n} веток`,
  syncGatesTitle: 'Вехи / точки схождения (Sync Gates): где сходятся параллельные ветки',
  syncGatesPill: (n: number) => `⑃ ${n} вех`,
  unassigned: 'без исполнителя',
  updatedPrefix: (date: string) => `обн. ${date}`,
  updatedDateTooltip: 'Дата последнего изменения любой задачи в этом эпике',

  // Epic header
  backToPortfolio: '← Все эпики',
  dagMapTab: 'DAG Карта',
  dagMapTabTooltip: 'Интерактивный граф зависимостей по волнам выполнения',
  chainsMilestonesTab: (n: number) => `Активные цепочки и вехи (${n})`,
  chainsMilestonesTabTooltip: 'Список активных цепочек, готовой очереди, вех и узких мест',
  expandHeaderTitle: 'Развернуть шапку эпика',
  collapseHeaderTitle: 'Свернуть шапку в одну строку',
  expandHeaderBtn: '▼ Подробнее',
  collapseHeaderBtn: '▲ Свернуть',
  liveHeaderPill: (n: number) => `⚡ ${n} живых`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ за 7д`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `Прогресс эпика: ${pct}% (${closed} из ${total} задач закрыто)`,
  epicLivePill: '⚡ Живых (<7д):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `${n7d} задач в работе с движением за последние 7 дней (${n24h} за 24ч)`,
  in24hParen: (n: number) => ` (${n} за 24ч)`,
  epicStalePill: '⏳ Зависших (>7д):',
  epicStalePillTooltip: (n: number) =>
    `${n} задач со статусом in_progress без обновлений дольше 7 дней`,
  epicReadyPill: '○ Готовы:',
  epicReadyPillTooltip: (n: number) =>
    `${n} открытых задач без блокеров, которые можно брать в работу прямо сейчас`,
  epicWaveWidthPill: '∥ Ширина волны:',
  epicWaveWidthTooltip: (n: number) =>
    `Максимум параллелизма: до ${n} задач могут выполняться одновременно в самой широкой волне`,
  epicMilestonesPrefix: 'Вех:',
  epicForkCountTooltip: (n: number) =>
    `Ветвления (⑂ Fork): ${n} узлов, запускающих 2 и более параллельных веток`,
  epicSyncGateCountTooltip: (n: number) =>
    `Вехи схождения (⑃ Sync Gate): ${n} узлов, где сходятся 2+ параллельных веток`,
  epicCritPathPill: '★ Крит. путь:',
  epicCritPathTooltip: (n: number) =>
    `Оставшийся критический путь: ${n} незакрытых шагов в самой длинной цепочке зависимостей`,
  epicTreePill: 'Дерево:',
  epicTreeTooltip: (n: number) =>
    `Всего дочерних задач в иерархии (включая вложенные под-эпики и подзадачи): ${n}`,

  // DAG Canvas
  staleInProgressTitle: 'Зависло в работе: нет обновлений дольше 7 дней',
  openIssueDetailTitle: 'Открыть детали задачи',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Подзадачи: ${c} ✓ готово · ${ip} ◐ в работе · ${r} ○ к старту · ${b} ● в блоке`,
  nodeForkTooltip: 'Узел ветвления (Fork): завершение этой задачи открывает 2+ параллельных ветки',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `Веха схождения (Sync Gate): закрыто ${ready} из ${total} входящих веток`,
  critBadge: '★ крит.',
  nodeCritPathTooltip: 'На критическом пути: задержка этой задачи сдвинет завершение всего эпика',
  externalBlockersTitle: (ids: string) =>
    `Внешние блокеры за пределами текущего эпика: ${ids}`,
  drillIntoTitle: 'Провалиться внутрь под-эпика / вложенного графа',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `Открыть граф под-эпика (закрыто ${closed} из ${total} дочерних задач)`,
  dagFilterAll: (n: number) => `Все (${n})`,
  dagFilterAllTooltip: 'Показать все узлы выбранного уровня детализации',
  dagFilterLive: (n: number) => `Живые (${n})`,
  dagFilterLiveTooltip: 'Показать активные цепочки (<7д) и их соседей',
  dagFilterChains: 'Цепочки',
  dagFilterChainsTooltip: 'Показать только узлы, связанные с текущими задачами in_progress',
  dagFilterOpen: 'Открытые',
  dagFilterOpenTooltip: 'Скрыть закрытые узлы и сфокусироваться на оставшейся работе',
  dagFilterCrit: (n: number) => `Крит. (${n})`,
  dagFilterCritTooltip: 'Показать только узлы оставшегося критического пути',
  dagFilterStale: (n: number) => `Зависшие (${n})`,
  dagFilterStaleTooltip: 'Показать только зависшие цепочки без обновлений >7 дней',
  depthSegTitle: 'Уровень детализации иерархии',
  depthMilestones: 'Вехи (L1)',
  depthMilestonesTooltip: 'Показать верхнеуровневые под-эпики и прямые вехи со сводным прогрессом',
  depthAll: (n: number) => `Все (${n})`,
  depthAllTooltip: 'Развернуть и показать все дочерние подзадачи всех уровней',
  compactCardsBtn: 'Плотно',
  compactCardsTitle: 'Компактные однострочные карточки',
  foldClosedBtn: 'Свернуть ✓',
  foldClosedTitle: 'Сворачивать закрытые узлы в компактный блок внутри каждой волны',
  standaloneBtn: (n: number) => `Без связей (${n})`,
  standaloneTitle: 'Показывать или скрывать независимые задачи без связей',
  softEdgesBtn: (n: number) => `Связи (${n})`,
  softEdgesTitle: 'Показать мягкие связи (related / discovered-from)',
  searchNodesPlaceholder: 'Найти узел…',
  nextMatchTitle: 'Следующее совпадение',
  jumpActiveBtn: '🎯 К активным',
  jumpActiveTitle: 'Перелететь к текущим задачам в работе',
  minimapTitle: 'Показать или скрыть миникарту',
  zoomOutTitle: 'Уменьшить масштаб',
  zoomLevelTitle: 'Текущий масштаб холста',
  zoomInTitle: 'Увеличить масштаб',
  fitBtn: 'Вписать',
  fitBtnTitle: 'Вписать весь граф в экран',
  noNodesMatched: 'Нет узлов, подходящих под выбранный фильтр.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} пред. · ↓ ${down} след.`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `Связанная цепочка: ${up} предшествующих задач выше и ${down} зависимых задач ниже`,
  showFullGraphBtn: 'Показать весь граф',
  isolateChainBtn: 'Изолировать цепочку',
  detailsBtn: 'Детали',
  clearSelectionAria: 'Снять выделение',
  waveTitle: (n: number, hasSync: boolean) => `Волна ${n}${hasSync ? ' · ⑃ Веха' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `Топологическая волна ${waveNum} — глубина зависимостей ${waveNum}; содержит точку схождения (веху)`
      : `Топологическая волна ${waveNum} — параллельный этап на глубине зависимостей ${waveNum}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} узл. · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `В этой волне: ${total} всего · ◐ ${ip} в работе · ○ ${r} к старту · ✓ ${c} закрыто`,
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
  unlocksCountTooltip: (n: number) =>
    `Завершение этой задачи прямо или косвенно разблокирует ${n} последующих задач`,
  remainingDepthLabel: 'Глубина хвоста:',
  remainingDepthTooltip: (n: number) =>
    `Самая длинная оставшаяся цепочка зависимостей после этой задачи — ${n} шагов`,
  startedWithOpenBlockers: '⚠ Взято в работу до закрытия предшественников',
  startedWithOpenBlockersTooltip:
    'Внимание: задача в работе, но её блокирующие предшественники ещё не закрыты',
  readyQueueTitle: '○ Готово к параллельному старту',
  noReadyIssues: 'Нет разблокированных открытых задач.',
  milestonesTitle: '⑃ Узлы и вехи параллелизма',
  noMilestones: 'В этом графе нет узлов ветвления или схождения.',
  milestoneBoth: '⑂⑃ Ветвление + Веха',
  milestoneBothTooltip: 'Одновременно собирает несколько входящих веток и запускает новые параллельные ветки',
  milestoneSync: (done: number, total: number) => `⑃ Веха (${done}/${total} веток)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `Точка схождения: ждёт ${total} входящих веток (закрыто уже ${done})`,
  milestoneFork: (total: number) => `⑂ Старт ${total} веток`,
  milestoneForkTooltip: (total: number) =>
    `Точка ветвления: закрытие этого узла открывает ${total} параллельных веток`,
  bottlenecksTitle: 'Ключевые узлы разблокировки (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `разблокирует ${n}`,
  bottleneckUnlocksTooltip: (n: number) =>
    `Узкое место: закрытие этого узла разблокирует ${n} задач дальше по графу`,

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
  loadingConnectingSubtitle: 'Подключение к хосту MCP…',
  loadingPortfolioSubtitle: 'Сканируем репозитории, эпики и активные потоки…',
  loadingEpicSubtitle: 'Строим волны зависимостей, вехи и критический путь…',

  // Epics & Features sections
  epicsSectionTitle: 'Эпики',
  featuresSectionTitle: 'Фичи',
  sectionTabAll: (n: number) => `Все (${n})`,
  sectionTabEpics: (n: number) => `Эпики (${n})`,
  sectionTabFeatures: (n: number) => `Фичи (${n})`,
  featureBadge: 'Фича',
  kpiOpenFeaturesSub: (n: number) => `· ${n} фич`,
  standaloneFeatureHint: 'Отдельная фича — нажмите для подробностей',

  // Portfolio visualization modes & tree streams
  viewCardsBtn: 'Карточки',
  viewTreemapBtn: 'Карта объёма',
  viewTableBtn: 'Таблица',
  hierarchyTreeBtn: 'Дерево',
  hierarchyFlatBtn: 'Плоский',
  streamsTreeBtn: 'Дерево',
  streamsStripBtn: 'Лента',
  focusSectionTitle: 'В фокусе сейчас',
  queueSectionTitle: 'Очередь и остальные',
  toggleQueueCollapseTitle: 'Свернуть или развернуть очередь',
  smartAlmostDoneBtn: (n: number) => `🏁 ≥65% (${n})`,
  smartAlmostDoneTooltip: 'Почти готовые (закрыто ≥65%, минимум 3 задачи)',
  smartBlockedBtn: (n: number) => `● С блокерами (${n})`,
  smartBlockedTooltip: 'Показать только эпики/фичи, где есть заблокированные задачи',
  subEpicsCount: (n: number) => `Подэпиков: ${n}`,
  sizeTierTooltip: (tier: string, total: number) => `Масштаб ${tier} (${total} задач в дереве)`,
  velocitySparkTooltip: (daysAgo: number, closed: number) =>
    daysAgo === 0 ? `Сегодня: +${closed} ✓` : `${daysAgo} дн. назад: +${closed} ✓`,
  treemapLegend: 'Площадь = объём задач · Заливка = % готовности · Подсветка = движение за 7 дн.',
  tableColEpic: 'Эпик / Фича',
  tableColStatus: 'Статус',
  tableColProgress: 'Прогресс',
  tableColActive: 'В работе',
  tableColReady: 'Готовы',
  tableColBlocked: 'Блок.',
  tableColVelocity: '7 дн.',
  tableColUpdated: 'Обновлён',
};
