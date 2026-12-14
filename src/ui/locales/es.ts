import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const ES: Messages = {
  overviewBtn: 'Épicas',
  mapPrefix: 'Mapa:',
  repoSelectAria: 'Repositorio Beads',
  repoDbErrorOption: '(⚠ error de BD — reintentar)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} ép. · ⚡${activeTasks})`,
  addProjectBtn: '+ Proyecto',
  addProjectTitle: 'Añadir un directorio de proyecto con .beads',
  addProjectPlaceholder: '/ruta/a/mi-proyecto (carpeta con .beads)',
  openBtn: 'Abrir',
  cancelBtn: 'Cancelar',
  autoBtn: 'Auto',
  autoActiveBtn: '⟳ Auto (30s)',
  autoTitle: 'Actualización automática cada 30 segundos',
  refreshBtn: '↻ Actualizar',
  refreshingBtn: 'Cargando…',
  syncingBtn: '⟳ Sincronizando…',
  langToggleTitle: 'Idioma de la interfaz',
  generatedAtTooltip: 'Hora de la última carga o sincronización de datos',
  cachedWarning: (msg: string) => `Mostrando caché (${msg})`,
  cancelledError: (reason: string) => `Ejecución cancelada: ${reason}`,
  emptyNoData: 'Sin datos de Beads.',
  emptyConnecting: 'Conectando al host…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Analicemos la tarea de Beads ${id} ("${title}", estado: ${status}).`,

  copyBtn: 'Copiar',
  copiedBtn: 'Copiado ✓',
  bdNotFoundStep: 'Paso 1 de 2 · Instalar Beads CLI',
  bdNotFoundTitle: 'No se encontró Beads CLI (bd)',
  bdNotFoundDesc:
    'Beads Radar lee el grafo de tareas usando la CLI bd. Instala Beads con uno de estos comandos y pulsa «Comprobar de nuevo».',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew (recomendado en macOS / Linux)',
  cmdScriptCaption: 'Script de instalación rápida (macOS / Linux)',
  cmdNpmCaption: 'Paquete CLI global en npm',
  cmdGoCaption: 'Toolchain de Go (Linux / macOS / Windows)',
  cmdWindowsHint: 'O instala con Go / npm arriba, o usa WSL / Git Bash.',
  checkAgainBtn: 'Comprobar de nuevo',
  checkingEnvBtn: 'Comprobando…',
  askAgentInstallBtn: 'Pedir al agente que instale Beads',
  askAgentInstallPrompt:
    'Beads CLI (bd) no está instalado o no figura en PATH. Ayúdame a instalar `bd` y verificar `bd --version`.',
  tryDemoBtn: 'Probar demo interactiva',
  beadsDocsBtn: 'Docs de Beads ↗',
  troubleshootTitle: '¿Ya instalaste bd pero Radar no lo detecta?',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? 'Asegúrate de que bd.exe esté en PATH (`where bd`) y reinicia el IDE si acabas de editarlo.'
      : 'Asegúrate de que bd esté en PATH (`which bd`) o en `~/.local/bin`, `/opt/homebrew/bin`, `~/go/bin` o `~/.cargo/bin`.',
  searchedPathsLabel: 'Rutas inspeccionadas:',

  noReposStep: 'Paso 2 de 2 · Conectar un proyecto Beads',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI listo (${version})` : '✓ Beads CLI listo',
  noReposTitle: 'No se encontraron repositorios Beads',
  noReposDesc: 'bd CLI está instalado, pero no hay carpetas con `.beads` en las rutas predeterminadas.',
  initCardTitle: 'Inicializar Beads en un proyecto',
  initCardDesc: 'Ejecuta esto en la raíz del repo para crear `.beads` y tu primera épica:',
  askAgentInitBtn: 'Pedir al agente ejecutar bd init',
  askAgentInitPrompt:
    'Beads (`bd`) está instalado. Inicializa Beads (`bd init`) en mi proyecto actual y crea una épica inicial si hace falta.',
  openCardTitle: 'Abrir un proyecto existente',
  openCardDesc: 'Pega la ruta a una carpeta que ya contenga `.beads`:',
  rescanBtn: 'Reescanear',
  scanRootsDetailsTitle: 'Carpetas escaneadas y variable BEADS_SCAN_ROOTS',
  scanRootsCustomLabel: 'BEADS_SCAN_ROOTS personalizada activa:',
  scanRootsDefaultLabel: 'Rutas predeterminadas (profundidad 3):',
  scanRootsEnvTip: 'Consejo: define `BEADS_SCAN_ROOTS` para personalizar el autodescubrimiento.',
  addProjectNowBtn: 'Añadir ruta…',

  createFirstEpicLabel: 'Inicio rápido — crea tu primera épica:',
  askAgentCreateEpicsBtn: 'Pedir al agente organizar tareas en épicas',
  askAgentCreateEpicsPrompt:
    'Este repositorio tiene tareas sin épica padre. Revísalas y agrúpalas en épicas.',

  dbErrorTitle: 'No se pudo leer la base de Beads',
  dbErrorDesc:
    'Beads Radar no pudo cargar el repositorio (puede deberse a bloqueo, daño en `.beads` o esquema antiguo).',
  dbErrorDetailsTitle: 'Detalles del error',
  dbErrorDoctorHint: 'Ejecuta el diagnóstico en la carpeta del repo:',
  askAgentDiagnoseBtn: 'Diagnosticar con el agente',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar falló al abrir "${repo}" (${err}). Ejecuta \`bd doctor\` y ayuda a repararlo.`,
  switchRepoLabel: 'Cambiar a otro repositorio:',

  demoBannerText: 'Modo Demo Interactivo — explorando datos de ejemplo (sin bd CLI)',
  exitDemoBtn: 'Salir de la demo',

  helpBtnTitle: 'Ayuda y diagnóstico del entorno',
  helpModalTitle: 'Beads Radar — Ayuda y Diagnóstico',
  helpEnvSection: 'Entorno',
  helpOsLabel: 'Plataforma',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'No encontrado en PATH',
  helpScanRootsLabel: 'Rutas de escaneo',
  helpControlsSection: 'Controles del mapa DAG',
  helpCtrlZoom: 'Zoom centrado en el cursor',
  helpCtrlZoomKeys: 'Rueda / Pellizco',
  helpCtrlPan: 'Moverse por olas y carriles',
  helpCtrlPanKeys: 'Arrastrar lienzo',
  helpCtrlPin: 'Resaltar cadena anterior y posterior',
  helpCtrlPinKeys: 'Clic en nodo',
  helpCtrlDrawer: 'Abrir descripción y dependencias',
  helpCtrlDrawerKeys: 'Doble clic / ℹ',
  helpCtrlSearch: 'Saltar entre coincidencias',
  helpCtrlSearchKeys: 'Buscar + Enter',
  helpLinksSection: 'Recursos y Demo',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: 'Reintentar',

  statusClosed: 'Cerrado',
  statusInProgress: 'En curso',
  statusReady: 'Listo',
  statusEpicOpen: 'Abierto',
  statusBlocked: 'Bloqueado',
  statusDeferred: 'Aplazado',
  statusStale: 'Estancado',
  priorityTooltip: (p: number) => {
    if (p === 0) return 'Prioridad P0 — Crítica / bloqueo inmediato';
    if (p === 1) return 'Prioridad P1 — Alta';
    if (p === 2) return 'Prioridad P2 — Media (por defecto)';
    if (p === 3) return 'Prioridad P3 — Baja';
    return `Prioridad P${p} — Backlog`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return 'Estancado: está en curso pero sin actualizaciones hace más de 7 días';
    }
    if (isEpic && status === 'ready') {
      return 'Épica abierta: activa o pendiente de cierre';
    }
    switch (status) {
      case 'closed':
        return 'Cerrado: trabajo completado';
      case 'in_progress':
        return 'En curso: trabajo activo actualmente';
      case 'ready':
        return 'Listo para empezar: todas sus dependencias previas están cerradas';
      case 'blocked':
        return 'Bloqueado: esperando dependencias abiertas';
      case 'deferred':
        return 'Aplazado: pospuesto para después';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `Actualizado hace ${age}`,
  freshnessStaleFor: (age: string) => `En curso sin cambios desde hace ${age}`,
  freshnessLastActivity: (age: string) => `Última actividad hace ${age}`,
  progressTitle: (closed: number, total: number) =>
    `Progreso: ${closed} cerradas de ${total} (verde=cerrado, azul=en curso, amarillo=listo, rojo=bloqueado, morado=aplazado)`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `Completado: ${pct}% (${closed} de ${total} tareas cerradas)`,
  legendInProgressTooltip: (n: number) => `◐ En curso: ${n} tareas activas`,
  legendReadyTooltip: (n: number) => `○ Listas: ${n} tareas desbloqueadas`,
  legendBlockedTooltip: (n: number) => `● Bloqueadas: ${n} tareas esperando dependencias`,
  miniWaveTitle: 'Vista previa de olas (izq.→der.): verde=cerrado, azul=en curso, amarillo=listo, rojo=bloqueado',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `Ola ${waveNum}: ✓ ${closed} cerr. · ◐ ${inProgress} en curso · ○ ${ready} listas · ● ${blocked} bloq.`,

  kpiOpenEpics: 'Épicas abiertas',
  kpiWithActivity: (n: number) => `activas: ${n}`,
  kpiOpenEpicsTooltip: 'Total de épicas no cerradas y cuántas tienen trabajo activo',
  kpiLiveInProgress: 'Activas (<7d)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} en 24h · ⏳ ${stale} estancadas`,
  kpiLiveInProgressTooltip:
    'Tareas in_progress actualizadas en 7 días (<24h abajo) frente a estancadas (>7 días sin cambios)',
  kpiVelocity7d: 'Ritmo 7 días',
  kpiClosed24h: (n: number) => `+${n} cerradas en 24h`,
  kpiVelocity7dTooltip: 'Tareas cerradas en épicas abiertas en los últimos 7 días (y 24 horas)',
  kpiReadyToStart: 'Listas para empezar',
  kpiBlockedSub: (n: number) => `sin bloqueos · ● ${n} bloqueadas`,
  kpiReadyToStartTooltip:
    'Tareas abiertas sin bloqueadores listas para iniciar en paralelo frente a bloqueadas',
  kpiOverallProgress: 'Progreso total abierto',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} tareas`,
  kpiOverallProgressTooltip: 'Porcentaje total completado entre todas las tareas de épicas abiertas',
  liveParallelTitle: 'En curso ahora (flujos paralelos)',
  streamsLiveBtn: (n: number) => `Activas (${n})`,
  streamsLiveTooltip: 'Mostrar solo tareas actualizadas en los últimos 7 días',
  streamsAllBtn: (n: number) => `Todas (${n})`,
  streamsAllTooltip: 'Mostrar todas las tareas en curso (incluyendo estancadas >7d)',
  streamsHint: 'Haz clic en una tarea para ir a su cadena dentro de la épica',
  blockerTag: '⚠ bloqueador',
  blockerTagTooltip: 'La tarea figura en curso pero aún tiene bloqueadores previos abiertos',
  searchEpicsPlaceholder: 'Buscar épicas por ID, título, etiqueta o responsable…',
  filterLiveOnly: 'Activas (<7d)',
  filterLiveOnlyTooltip: 'Épicas con actividad o cierres en los últimos 7 días',
  filterAllOpen: 'Abiertas',
  filterAllOpenTooltip: 'Todas las épicas no cerradas',
  filterWithStale: 'Con estancadas',
  filterWithStaleTooltip: 'Épicas con alguna tarea in_progress (incluidas >7d)',
  filterWithClosed: 'Incluir cerradas',
  filterWithClosedTooltip: 'Mostrar épicas abiertas y cerradas',
  prioFilterAria: 'Filtrar por prioridad',
  allPriorities: 'Todas prioridades',
  noEpicsInRepoTitle: 'Aún no hay épicas en este repositorio',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `Hay ${totalIssues} tareas sin épica padre. Crea una épica (bd create --type=epic) para ver el portafolio y las olas.`
      : 'Este repositorio .beads aún no tiene épicas ni tareas.',
  noEpicsMatched: 'Ninguna épica coincide con los filtros.',
  resetFiltersBtn: 'Restablecer filtros',
  subEpicTitle: (id: string) => `Sub-épica anidada en ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7d`,
  closed24hTooltip: (n: number) => `+${n} en 24h`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `Velocidad: ${n7d} cerradas en 7 días (+${n24h} en 24h)`,
  liveCountPill: (n: number) => `⚡ ${n} activas`,
  liveCountTooltip: (n: number) => `${n} tareas en curso actualizadas en los últimos 7 días`,
  staleCountPill: (n: number) => `⏳ ${n} estancadas`,
  staleCountTooltip: (n: number) => `${n} tareas en curso sin cambios hace más de 7 días`,
  readyCountPill: (n: number) => `○ ${n} listas`,
  readyCountTooltip: (n: number) => `${n} tareas desbloqueadas listas en paralelo`,
  maxWaveTitle: 'Ancho paralelo máx.: pico de tareas simultáneas en una sola ola',
  maxWavePill: (n: number) => `∥ hasta ${n} carriles`,
  syncGatesTitle: 'Hitos de sincronización: puntos donde convergen ramas paralelas',
  syncGatesPill: (n: number) => `⑃ ${n} hitos`,
  unassigned: 'sin asignar',
  updatedPrefix: (date: string) => `act. ${date}`,
  updatedDateTooltip: 'Fecha de la última actualización en esta épica',

  backToPortfolio: '← Todas las épicas',
  dagMapTab: 'Mapa DAG',
  dagMapTabTooltip: 'Grafo interactivo de dependencias organizado en olas paralelas',
  chainsMilestonesTab: (n: number) => `Cadenas activas e hitos (${n})`,
  chainsMilestonesTabTooltip: 'Lista de flujos activos, cola lista, hitos y cuellos de botella',
  expandHeaderTitle: 'Expandir resumen',
  collapseHeaderTitle: 'Contraer a una línea',
  expandHeaderBtn: '▼ Detalles',
  collapseHeaderBtn: '▲ Contraer',
  liveHeaderPill: (n: number) => `⚡ ${n} activas`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ en 7d`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `Progreso: ${pct}% (${closed} de ${total} tareas cerradas)`,
  epicLivePill: '⚡ Activas (<7d):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `${n7d} tareas en curso en los últimos 7 días (${n24h} en 24h)`,
  in24hParen: (n: number) => ` (${n} en 24h)`,
  epicStalePill: '⏳ Estancadas (>7d):',
  epicStalePillTooltip: (n: number) => `${n} tareas en curso sin cambios por más de 7 días`,
  epicReadyPill: '○ Listas:',
  epicReadyPillTooltip: (n: number) => `${n} tareas abiertas sin bloqueos listas para iniciar`,
  epicWaveWidthPill: '∥ Máx. carriles:',
  epicWaveWidthTooltip: (n: number) => `Paralelismo máx.: hasta ${n} tareas simultáneas en una ola`,
  epicMilestonesPrefix: 'Hitos:',
  epicForkCountTooltip: (n: number) => `Bifurcaciones (⑂ Fork): ${n} nodos que abren 2+ ramas paralelas`,
  epicSyncGateCountTooltip: (n: number) => `Hitos (⑃ Sync Gate): ${n} puntos donde convergen 2+ ramas`,
  epicCritPathPill: '★ Ruta crít.:',
  epicCritPathTooltip: (n: number) => `Ruta crítica restante: ${n} pasos pendientes en la cadena más larga`,
  epicTreePill: 'Árbol:',
  epicTreeTooltip: (n: number) => `Total de descendientes (sub-épicas y subtareas incluidas): ${n}`,

  staleInProgressTitle: 'Estancada: sin cambios por más de 7 días',
  openIssueDetailTitle: 'Abrir detalles',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Subtareas: ${c} ✓ cerr. · ${ip} ◐ en curso · ${r} ○ listas · ${b} ● bloq.`,
  nodeForkTooltip: 'Nodo bifurcación (Fork): al completarlo libera 2+ ramas paralelas',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `Hito de sincronización: ${ready} de ${total} ramas entrantes cerradas`,
  critBadge: '★ crít.',
  nodeCritPathTooltip: 'En la ruta crítica: retrasar esta tarea retrasa toda la épica',
  externalBlockersTitle: (ids: string) => `Bloqueadores externos a esta vista: ${ids}`,
  drillIntoTitle: 'Abrir sub-épica / grafo anidado',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `Abrir sub-épica (${closed} de ${total} subtareas cerradas)`,
  dagFilterAll: (n: number) => `Todo (${n})`,
  dagFilterAllTooltip: 'Mostrar todos los nodos en la profundidad seleccionada',
  dagFilterLive: (n: number) => `Activas (${n})`,
  dagFilterLiveTooltip: 'Cadenas activas (<7d) y vecinos cercanos',
  dagFilterChains: 'Cadenas',
  dagFilterChainsTooltip: 'Solo nodos conectados a cadenas in_progress actuales',
  dagFilterOpen: 'Abiertas',
  dagFilterOpenTooltip: 'Ocultar cerradas y centrarse en lo pendiente',
  dagFilterCrit: (n: number) => `Crít. (${n})`,
  dagFilterCritTooltip: 'Solo nodos de la ruta crítica restante',
  dagFilterStale: (n: number) => `Estanc. (${n})`,
  dagFilterStaleTooltip: 'Solo cadenas in_progress sin cambios >7d',
  depthSegTitle: 'Nivel de detalle jerárquico',
  depthMilestones: 'Hitos (L1)',
  depthMilestonesTooltip: 'Mostrar sub-épicas e hitos de nivel 1 con progreso agregado',
  depthAll: (n: number) => `Todo (${n})`,
  depthAllTooltip: 'Desplegar todas las subtareas anidadas',
  compactCardsBtn: 'Compacto',
  compactCardsTitle: 'Tarjetas compactas en una línea',
  foldClosedBtn: 'Plegar ✓',
  foldClosedTitle: 'Agrupar nodos cerrados dentro de cada ola',
  standaloneBtn: (n: number) => `Sueltas (${n})`,
  standaloneTitle: 'Mostrar u ocultar tareas independientes sin enlaces',
  softEdgesBtn: (n: number) => `Enlaces débiles (${n})`,
  softEdgesTitle: 'Mostrar enlaces débiles (related / discovered-from)',
  searchNodesPlaceholder: 'Buscar nodo…',
  nextMatchTitle: 'Siguiente coincidencia',
  jumpActiveBtn: '🎯 Activas',
  jumpActiveTitle: 'Ir a las tareas en curso',
  minimapTitle: 'Mostrar / ocultar minimapa',
  zoomOutTitle: 'Alejar',
  zoomLevelTitle: 'Nivel de zoom actual',
  zoomInTitle: 'Acercar',
  fitBtn: 'Ajustar',
  fitBtnTitle: 'Ajustar todo el grafo a la pantalla',
  noNodesMatched: 'Ningún nodo coincide con el filtro.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} prev. · ↓ ${down} post.`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `Cadena transitiva: ${up} requisitos previos arriba y ${down} tareas dependientes abajo`,
  showFullGraphBtn: 'Ver grafo completo',
  isolateChainBtn: 'Aislar cadena',
  detailsBtn: 'Detalles',
  clearSelectionAria: 'Limpiar selección',
  waveTitle: (n: number, hasSync: boolean) => `Ola ${n}${hasSync ? ' · ⑃ Hito' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `Ola topológica ${waveNum} (profundidad ${waveNum}) — incluye un hito de convergencia`
      : `Ola topológica ${waveNum} — etapa paralela de profundidad ${waveNum}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} nodos · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `En esta ola: ${total} total · ◐ ${ip} en curso · ○ ${r} listas · ✓ ${c} cerradas`,
  waveClosedStack: (count: number) => `✓ +${count} cerradas en la ola`,
  standaloneClosedStack: (count: number) => `✓ +${count} tareas cerradas`,
  showMoreBtn: 'Mostrar ▾',
  standaloneDivider: (count: number) => `Tareas independientes sin dependencias (${count})`,

  liveChainsTitle: 'Cadenas activas (<7d)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ Estancadas (>7d): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: 'No hay tareas in_progress en esta épica.',
  noFreshChainsShowingStale: 'Sin actividad reciente (<7d) — mostrando cadenas estancadas.',
  unlocksCountLabel: 'Desbloquea:',
  unlocksCountTooltip: (n: number) => `Completar esta tarea desbloquea ${n} tareas posteriores`,
  remainingDepthLabel: 'Profundidad:',
  remainingDepthTooltip: (n: number) => `La cadena restante más larga desde aquí tiene ${n} pasos`,
  startedWithOpenBlockers: '⚠ Iniciada con predecesoras abiertas',
  startedWithOpenBlockersTooltip: 'Aviso: marcada en curso mientras sus bloqueadores siguen abiertos',
  readyQueueTitle: '○ Listas para iniciar en paralelo',
  noReadyIssues: 'No hay tareas abiertas desbloqueadas.',
  milestonesTitle: '⑃ Bifurcaciones e Hitos paralelos',
  noMilestones: 'No hay nodos de bifurcación ni convergencia.',
  milestoneBoth: '⑂⑃ Bifurcación + Hito',
  milestoneBothTooltip: 'Reúne ramas entrantes y abre múltiples carriles paralelos',
  milestoneSync: (done: number, total: number) => `⑃ Hito (${done}/${total} carriles)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `Puerta de sincronización: espera ${total} ramas (${done} cerradas)`,
  milestoneFork: (total: number) => `⑂ Inicia ${total} carriles`,
  milestoneForkTooltip: (total: number) => `Punto de bifurcación: abre ${total} carriles paralelos`,
  bottlenecksTitle: 'Cuellos de botella clave (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `desbloquea ${n}`,
  bottleneckUnlocksTooltip: (n: number) => `Cuello crítico: al cerrarla se liberan ${n} tareas posteriores`,

  drawerAria: 'Detalles de tarea',
  loadingIssueTitle: 'Cargando tarea…',
  closeAria: 'Cerrar',
  loadingFromBd: 'Cargando datos desde bd…',
  assigneeLabel: 'Responsable:',
  createdLabel: 'Creada:',
  startedLabel: 'Iniciada:',
  closedLabel: 'Cerrada:',
  openAsSubEpicBtn: '↳ Abrir como sub-épica (grafo hijo)',
  sectionDescription: 'Descripción',
  sectionAcceptance: 'Criterios de aceptación',
  sectionDesign: 'Diseño / Design',
  sectionNotes: 'Notas',
  sectionCloseReason: 'Motivo de cierre',
  sectionDependsOn: (n: number) => `Depende de (${n})`,
  sectionDependents: (n: number) => `Desbloquea / Hijos (${n})`,
  sendToContextBtn: 'Añadir al contexto',
  discussInChatBtn: 'Debatir en el chat',

  loadingPortfolioAria: 'Cargando portafolio de épicas',
  loadingEpicAria: 'Cargando mapa de épica',
  loadingConnectingSubtitle: 'Conectando al host MCP…',
  loadingPortfolioSubtitle: 'Escaneando repositorios, épicas y flujos activos…',
  loadingEpicSubtitle: 'Calculando olas de dependencias, hitos y ruta crítica…',

  epicsSectionTitle: 'Épicas',
  featuresSectionTitle: 'Funcionalidades',
  sectionTabAll: (n: number) => `Todo (${n})`,
  sectionTabEpics: (n: number) => `Épicas (${n})`,
  sectionTabFeatures: (n: number) => `Funcionalidades (${n})`,
  featureBadge: 'Feature',
  kpiOpenFeaturesSub: (n: number) => `· ${n} features`,
  standaloneFeatureHint: 'Funcionalidad independiente — clic para ver detalles',
};
