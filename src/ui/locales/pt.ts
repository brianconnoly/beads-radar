import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const PT: Messages = {
  overviewBtn: 'Épicos',
  mapPrefix: 'Mapa:',
  repoSelectAria: 'Repositório Beads',
  repoDbErrorOption: '(⚠ erro de BD — tentar novamente)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} ép. · ⚡${activeTasks})`,
  addProjectBtn: '+ Projeto',
  addProjectTitle: 'Adicionar pasta de projeto contendo .beads',
  addProjectPlaceholder: '/caminho/para/meu-projeto (pasta com .beads)',
  openBtn: 'Abrir',
  cancelBtn: 'Cancelar',
  autoBtn: 'Auto',
  autoActiveBtn: '⟳ Auto (30s)',
  autoTitle: 'Atualização automática a cada 30 segundos',
  refreshBtn: '↻ Atualizar',
  refreshingBtn: 'Carregando…',
  syncingBtn: '⟳ Sincronizando…',
  langToggleTitle: 'Idioma da interface',
  generatedAtTooltip: 'Horário da última carga ou sincronização de dados',
  cachedWarning: (msg: string) => `Exibindo cache (${msg})`,
  cancelledError: (reason: string) => `Execução cancelada: ${reason}`,
  emptyNoData: 'Sem dados do Beads.',
  emptyConnecting: 'Conectando ao host…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Vamos analisar a tarefa Beads ${id} ("${title}", status: ${status}).`,

  copyBtn: 'Copiar',
  copiedBtn: 'Copiado ✓',
  bdNotFoundStep: 'Passo 1 de 2 · Instalar Beads CLI',
  bdNotFoundTitle: 'Beads CLI (bd) não encontrado',
  bdNotFoundDesc:
    'O Beads Radar lê grafos de tarefas pela CLI bd. Instale o Beads com um dos comandos abaixo e clique em “Verificar novamente”.',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew (recomendado no macOS / Linux)',
  cmdScriptCaption: 'Script de instalação rápida (macOS / Linux)',
  cmdNpmCaption: 'Pacote CLI global do npm',
  cmdGoCaption: 'Toolchain Go (Linux / macOS / Windows)',
  cmdWindowsHint: 'Ou instale via Go / npm acima, ou use WSL / Git Bash.',
  checkAgainBtn: 'Verificar novamente',
  checkingEnvBtn: 'Verificando…',
  askAgentInstallBtn: 'Pedir ao agente para instalar Beads',
  askAgentInstallPrompt:
    'A CLI Beads (bd) não está instalada ou não está no PATH. Ajude a instalar `bd` e verificar `bd --version`.',
  tryDemoBtn: 'Ver demo interativa',
  beadsDocsBtn: 'Docs do Beads ↗',
  troubleshootTitle: 'Já instalou o bd mas o Radar não encontra?',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? 'Confira se bd.exe está no PATH (`where bd`) e reinicie o IDE se acabou de alterar o PATH.'
      : 'Confira se bd está no PATH (`which bd`) ou em `~/.local/bin`, `/opt/homebrew/bin`, `~/go/bin` ou `~/.cargo/bin`.',
  searchedPathsLabel: 'Caminhos verificados:',

  noReposStep: 'Passo 2 de 2 · Conectar um projeto Beads',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI pronto (${version})` : '✓ Beads CLI pronto',
  noReposTitle: 'Nenhum repositório Beads encontrado',
  noReposDesc:
    'A CLI bd está instalada, mas nenhuma pasta com `.beads` foi encontrada nos diretórios padrão.',
  initCardTitle: 'Inicializar Beads em um projeto',
  initCardDesc: 'Execute na raiz do repositório para criar `.beads` e seu primeiro épico:',
  askAgentInitBtn: 'Pedir ao agente rodar bd init',
  askAgentInitPrompt:
    'Beads (`bd`) está instalado. Inicialize o Beads (`bd init`) no projeto atual e crie um épico inicial se necessário.',
  openCardTitle: 'Abrir um projeto existente',
  openCardDesc: 'Cole o caminho para uma pasta que já contenha `.beads`:',
  rescanBtn: 'Reescanear',
  scanRootsDetailsTitle: 'Pastas escaneadas e variável BEADS_SCAN_ROOTS',
  scanRootsCustomLabel: 'BEADS_SCAN_ROOTS personalizada ativa:',
  scanRootsDefaultLabel: 'Raízes padrão (profundidade 3):',
  scanRootsEnvTip: 'Dica: defina `BEADS_SCAN_ROOTS` para personalizar a busca automática.',
  addProjectNowBtn: 'Adicionar caminho…',

  createFirstEpicLabel: 'Início rápido — crie seu primeiro épico:',
  askAgentCreateEpicsBtn: 'Pedir ao agente organizar tarefas em épicos',
  askAgentCreateEpicsPrompt:
    'Este repositório possui tarefas sem épico pai. Revise e organize em épicos.',

  dbErrorTitle: 'Falha ao ler banco do Beads',
  dbErrorDesc:
    'Não foi possível carregar o repositório selecionado (pode estar bloqueado, corrompido ou com esquema antigo).',
  dbErrorDetailsTitle: 'Detalhes do erro',
  dbErrorDoctorHint: 'Execute diagnósticos na pasta do repositório:',
  askAgentDiagnoseBtn: 'Diagnosticar com o agente',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar falhou ao abrir "${repo}" (${err}). Execute \`bd doctor\` e ajude a corrigir.`,
  switchRepoLabel: 'Alternar para outro repositório:',

  demoBannerText: 'Modo Demo Interativo — explorando dados de exemplo (sem bd CLI)',
  exitDemoBtn: 'Sair da demo',

  helpBtnTitle: 'Ajuda e diagnóstico de ambiente',
  helpModalTitle: 'Beads Radar — Ajuda & Diagnóstico',
  helpEnvSection: 'Ambiente',
  helpOsLabel: 'Plataforma',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'Não encontrado no PATH',
  helpScanRootsLabel: 'Raízes de busca',
  helpControlsSection: 'Controles do mapa DAG',
  helpCtrlZoom: 'Zoom centrado no cursor',
  helpCtrlZoomKeys: 'Roda / Pinça',
  helpCtrlPan: 'Mover por ondas e trilhas',
  helpCtrlPanKeys: 'Arrastar tela',
  helpCtrlPin: 'Focar cadeia anterior e posterior',
  helpCtrlPinKeys: 'Clicar no nó',
  helpCtrlDrawer: 'Abrir detalhes e dependências',
  helpCtrlDrawerKeys: 'Duplo clique / ℹ',
  helpCtrlSearch: 'Saltar entre correspondências',
  helpCtrlSearchKeys: 'Buscar + Enter',
  helpLinksSection: 'Recursos & Demo',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: 'Tentar novamente',

  statusClosed: 'Fechado',
  statusInProgress: 'Em andamento',
  statusReady: 'Pronto',
  statusEpicOpen: 'Aberto',
  statusBlocked: 'Bloqueado',
  statusDeferred: 'Adiado',
  statusStale: 'Parado',
  priorityTooltip: (p: number) => {
    if (p === 0) return 'Prioridade P0 — Crítica / bloqueio imediato';
    if (p === 1) return 'Prioridade P1 — Alta';
    if (p === 2) return 'Prioridade P2 — Média (padrão)';
    if (p === 3) return 'Prioridade P3 — Baixa';
    return `Prioridade P${p} — Backlog`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return 'Parado: em andamento há mais de 7 dias sem atualizações';
    }
    if (isEpic && status === 'ready') {
      return 'Épico aberto: ativo ou aguardando conclusão';
    }
    switch (status) {
      case 'closed':
        return 'Fechado: trabalho concluído';
      case 'in_progress':
        return 'Em andamento: trabalhado ativamente agora';
      case 'ready':
        return 'Pronto para iniciar: dependências bloqueadoras já concluídas';
      case 'blocked':
        return 'Bloqueado: aguardando dependências anteriores abertas';
      case 'deferred':
        return 'Adiado: postergado para depois';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `Atualizado há ${age}`,
  freshnessStaleFor: (age: string) => `Em andamento sem alterações há ${age}`,
  freshnessLastActivity: (age: string) => `Última atividade há ${age}`,
  progressTitle: (closed: number, total: number) =>
    `Progresso: ${closed} fechadas de ${total} (verde=fechado, azul=em andamento, amarelo=pronto, vermelho=bloqueado, roxo=adiado)`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `Conclusão: ${pct}% (${closed} de ${total} tarefas fechadas)`,
  legendInProgressTooltip: (n: number) => `◐ Em andamento: ${n} tarefas ativas`,
  legendReadyTooltip: (n: number) => `○ Prontas: ${n} tarefas desbloqueadas`,
  legendBlockedTooltip: (n: number) => `● Bloqueadas: ${n} tarefas aguardando dependências`,
  miniWaveTitle: 'Prévia de ondas (esq.→dir.): verde=fechado, azul=em andamento, amarelo=pronto, vermelho=bloqueado',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `Onda ${waveNum}: ✓ ${closed} fech. · ◐ ${inProgress} andam. · ○ ${ready} prontas · ● ${blocked} bloq.`,

  kpiOpenEpics: 'Épicos abertos',
  kpiWithActivity: (n: number) => `ativos: ${n}`,
  kpiOpenEpicsTooltip: 'Total de épicos não fechados e quantos possuem atividade atual',
  kpiLiveInProgress: 'Ativos (<7d)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} em 24h · ⏳ ${stale} parados`,
  kpiLiveInProgressTooltip:
    'Tarefas in_progress atualizadas nos últimos 7 dias (<24h abaixo) vs. paradas há 7+ dias',
  kpiVelocity7d: 'Ritmo 7d',
  kpiClosed24h: (n: number) => `+${n} fechadas em 24h`,
  kpiVelocity7dTooltip: 'Tarefas concluídas nos épicos abertos nos últimos 7 dias (e 24 horas)',
  kpiReadyToStart: 'Prontas p/ iniciar',
  kpiBlockedSub: (n: number) => `sem bloqueio · ● ${n} bloqueadas`,
  kpiReadyToStartTooltip: 'Tarefas abertas sem bloqueios prontas para início paralelo vs. bloqueadas',
  kpiOverallProgress: 'Progresso aberto',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} tarefas`,
  kpiOverallProgressTooltip: 'Percentual total de conclusão entre todas as tarefas de épicos abertos',
  liveParallelTitle: 'Em andamento agora (fluxos paralelos)',
  streamsLiveBtn: (n: number) => `Ativas (${n})`,
  streamsLiveTooltip: 'Mostrar apenas tarefas atualizadas nos últimos 7 dias',
  streamsAllBtn: (n: number) => `Todas (${n})`,
  streamsAllTooltip: 'Mostrar todas as tarefas em andamento (incluindo >7d paradas)',
  streamsHint: 'Clique em uma tarefa para abrir sua cadeia no épico',
  blockerTag: '⚠ bloqueador',
  blockerTagTooltip: 'Marcada em andamento embora ainda existam dependências abertas',
  searchEpicsPlaceholder: 'Buscar épicos por ID, título, label ou responsável…',
  filterLiveOnly: 'Ativos (<7d)',
  filterLiveOnlyTooltip: 'Épicos com atualizações ou entregas nos últimos 7 dias',
  filterAllOpen: 'Abertos',
  filterAllOpenTooltip: 'Todos os épicos não fechados',
  filterWithStale: 'Com parados',
  filterWithStaleTooltip: 'Épicos com tarefas in_progress (incluindo >7d)',
  filterWithClosed: 'Incluir fechados',
  filterWithClosedTooltip: 'Mostrar épicos abertos e fechados',
  prioFilterAria: 'Filtrar por prioridade',
  allPriorities: 'Todas prioridades',
  noEpicsInRepoTitle: 'Ainda não há épicos neste repositório',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `${totalIssues} tarefas sem épico pai. Crie um épico (bd create --type=epic) para ver progresso e ondas.`
      : 'Este repositório .beads ainda não contém épicos nem tarefas.',
  noEpicsMatched: 'Nenhum épico corresponde aos filtros.',
  resetFiltersBtn: 'Limpar filtros',
  subEpicTitle: (id: string) => `Sub-épico aninhado em ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7d`,
  closed24hTooltip: (n: number) => `+${n} em 24h`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `Ritmo: ${n7d} fechadas em 7 dias (+${n24h} em 24h)`,
  liveCountPill: (n: number) => `⚡ ${n} ativas`,
  liveCountTooltip: (n: number) => `${n} tarefas em andamento nos últimos 7 dias`,
  staleCountPill: (n: number) => `⏳ ${n} paradas`,
  staleCountTooltip: (n: number) => `${n} tarefas em andamento há mais de 7 dias sem alteração`,
  readyCountPill: (n: number) => `○ ${n} prontas`,
  readyCountTooltip: (n: number) => `${n} tarefas desbloqueadas prontas para paralelo`,
  maxWaveTitle: 'Largura paralela máx.: pico simultâneo de tarefas em uma onda',
  maxWavePill: (n: number) => `∥ até ${n} trilhas`,
  syncGatesTitle: 'Marcos de sincronização: pontos onde ramos paralelos convergem',
  syncGatesPill: (n: number) => `⑃ ${n} marcos`,
  unassigned: 'sem responsável',
  updatedPrefix: (date: string) => `atu. ${date}`,
  updatedDateTooltip: 'Data da atualização mais recente neste épico',

  backToPortfolio: '← Todos os épicos',
  dagMapTab: 'Mapa DAG',
  dagMapTabTooltip: 'Grafo interativo de dependências organizado por ondas paralelas',
  chainsMilestonesTab: (n: number) => `Cadeias ativas & Marcos (${n})`,
  chainsMilestonesTabTooltip: 'Lista de fluxos ativos, fila pronta, marcos e gargalos',
  expandHeaderTitle: 'Expandir resumo',
  collapseHeaderTitle: 'Recolher cabeçalho',
  expandHeaderBtn: '▼ Detalhes',
  collapseHeaderBtn: '▲ Compacto',
  liveHeaderPill: (n: number) => `⚡ ${n} ativas`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ em 7d`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `Progresso: ${pct}% (${closed} de ${total} concluídas)`,
  epicLivePill: '⚡ Ativas (<7d):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `${n7d} tarefas em andamento nos últimos 7 dias (${n24h} em 24h)`,
  in24hParen: (n: number) => ` (${n} em 24h)`,
  epicStalePill: '⏳ Paradas (>7d):',
  epicStalePillTooltip: (n: number) => `${n} tarefas em andamento sem atualizações há 7+ dias`,
  epicReadyPill: '○ Prontas:',
  epicReadyPillTooltip: (n: number) => `${n} tarefas abertas sem bloqueios prontas agora`,
  epicWaveWidthPill: '∥ Máx. trilhas:',
  epicWaveWidthTooltip: (n: number) => `Paralelismo máximo: até ${n} tarefas simultâneas na onda`,
  epicMilestonesPrefix: 'Marcos:',
  epicForkCountTooltip: (n: number) => `Bifurcações (⑂ Fork): ${n} nós que abrem 2+ ramos paralelos`,
  epicSyncGateCountTooltip: (n: number) => `Marcos (⑃ Sync Gate): ${n} nós onde convergem 2+ ramos`,
  epicCritPathPill: '★ Caminho crít.:',
  epicCritPathTooltip: (n: number) => `Caminho crítico restante: ${n} passos abertos na cadeia mais longa`,
  epicTreePill: 'Árvore:',
  epicTreeTooltip: (n: number) => `Total de descendentes (sub-épicos e subtarefas): ${n}`,

  staleInProgressTitle: 'Parado: sem atualizações há 7+ dias',
  openIssueDetailTitle: 'Abrir detalhes',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Subtarefas: ${c} ✓ fech. · ${ip} ◐ andam. · ${r} ○ prontas · ${b} ● bloq.`,
  nodeForkTooltip: 'Nó Fork: concluir libera 2+ ramos paralelos',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `Marco de sincronização: ${ready} de ${total} ramos de entrada fechados`,
  critBadge: '★ crít.',
  nodeCritPathTooltip: 'No caminho crítico: atrasar esta tarefa atrasa todo o épico',
  externalBlockersTitle: (ids: string) => `Bloqueadores externos fora desta vista: ${ids}`,
  drillIntoTitle: 'Abrir sub-épico / grafo aninhado',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `Abrir sub-épico (${closed} de ${total} subtarefas fechadas)`,
  dagFilterAll: (n: number) => `Tudo (${n})`,
  dagFilterAllTooltip: 'Mostrar todos os nós no nível selecionado',
  dagFilterLive: (n: number) => `Ativas (${n})`,
  dagFilterLiveTooltip: 'Cadeias ativas (<7d) e nós vizinhos',
  dagFilterChains: 'Cadeias',
  dagFilterChainsTooltip: 'Apenas nós conectados às cadeias in_progress atuais',
  dagFilterOpen: 'Abertas',
  dagFilterOpenTooltip: 'Ocultar fechadas e focar no restante',
  dagFilterCrit: (n: number) => `Crít. (${n})`,
  dagFilterCritTooltip: 'Apenas nós do caminho crítico restante',
  dagFilterStale: (n: number) => `Paradas (${n})`,
  dagFilterStaleTooltip: 'Apenas cadeias in_progress sem atualizações >7d',
  depthSegTitle: 'Nível de detalhe hierárquico',
  depthMilestones: 'Marcos (L1)',
  depthMilestonesTooltip: 'Mostrar sub-épicos e marcos diretos L1 com progresso agregado',
  depthAll: (n: number) => `Tudo (${n})`,
  depthAllTooltip: 'Expandir e exibir todas as subtarefas aninhadas',
  compactCardsBtn: 'Compacto',
  compactCardsTitle: 'Cartões compactos em linha única',
  foldClosedBtn: 'Dobrar ✓',
  foldClosedTitle: 'Agrupar nós fechados dentro de cada onda',
  standaloneBtn: (n: number) => `Soltas (${n})`,
  standaloneTitle: 'Alternar exibição de tarefas sem dependências',
  softEdgesBtn: (n: number) => `Links fracos (${n})`,
  softEdgesTitle: 'Mostrar links suaves (related / discovered-from)',
  searchNodesPlaceholder: 'Buscar nó…',
  nextMatchTitle: 'Próxima correspondência',
  jumpActiveBtn: '🎯 Ativas',
  jumpActiveTitle: 'Ir para tarefas em andamento',
  minimapTitle: 'Alternar minimapa',
  zoomOutTitle: 'Diminuir zoom',
  zoomLevelTitle: 'Zoom atual',
  zoomInTitle: 'Aumentar zoom',
  fitBtn: 'Ajustar',
  fitBtnTitle: 'Ajustar todo o grafo à tela',
  noNodesMatched: 'Nenhum nó corresponde ao filtro.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} ant. · ↓ ${down} dep.`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `Cadeia transitiva: ${up} pré-requisitos antes e ${down} dependentes depois`,
  showFullGraphBtn: 'Grafo completo',
  isolateChainBtn: 'Isolar cadeia',
  detailsBtn: 'Detalhes',
  clearSelectionAria: 'Limpar seleção',
  waveTitle: (n: number, hasSync: boolean) => `Onda ${n}${hasSync ? ' · ⑃ Marco' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `Onda topológica ${waveNum} (profundidade ${waveNum}) — contém marco de convergência`
      : `Onda topológica ${waveNum} — etapa paralela na profundidade ${waveNum}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} nós · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `Nesta onda: ${total} total · ◐ ${ip} em andamento · ○ ${r} prontas · ✓ ${c} fechadas`,
  waveClosedStack: (count: number) => `✓ +${count} fechadas na onda`,
  standaloneClosedStack: (count: number) => `✓ +${count} tarefas fechadas`,
  showMoreBtn: 'Mostrar ▾',
  standaloneDivider: (count: number) => `Tarefas independentes sem dependências (${count})`,

  liveChainsTitle: 'Cadeias ativas (<7d)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ Paradas (>7d): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: 'Nenhuma tarefa in_progress neste épico.',
  noFreshChainsShowingStale: 'Sem atualizações recentes (<7d) — exibindo cadeias paradas.',
  unlocksCountLabel: 'Desbloqueia:',
  unlocksCountTooltip: (n: number) => `Concluir esta tarefa desbloqueia ${n} tarefas seguintes`,
  remainingDepthLabel: 'Profundidade:',
  remainingDepthTooltip: (n: number) => `A cadeia restante mais longa a partir daqui tem ${n} passos`,
  startedWithOpenBlockers: '⚠ Iniciada com predecessores abertos',
  startedWithOpenBlockersTooltip: 'Aviso: marcada em andamento enquanto bloqueadores continuam abertos',
  readyQueueTitle: '○ Prontas para início paralelo',
  noReadyIssues: 'Nenhuma tarefa aberta desbloqueada.',
  milestonesTitle: '⑃ Bifurcações & Marcos paralelos',
  noMilestones: 'Nenhum nó de bifurcação ou convergência.',
  milestoneBoth: '⑂⑃ Fork + Marco',
  milestoneBothTooltip: 'Converge ramos de entrada e abre múltiplas trilhas paralelas',
  milestoneSync: (done: number, total: number) => `⑃ Marco (${done}/${total} trilhas)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `Sync Gate: aguarda ${total} ramos (${done} fechados)`,
  milestoneFork: (total: number) => `⑂ Inicia ${total} trilhas`,
  milestoneForkTooltip: (total: number) => `Ponto de bifurcação: abre ${total} trilhas paralelas`,
  bottlenecksTitle: 'Gargalos principais (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `desbloqueia ${n}`,
  bottleneckUnlocksTooltip: (n: number) => `Gargalo crítico: fechar libera ${n} tarefas depois`,

  drawerAria: 'Detalhes da tarefa',
  loadingIssueTitle: 'Carregando…',
  closeAria: 'Fechar',
  loadingFromBd: 'Carregando dados do bd…',
  assigneeLabel: 'Responsável:',
  createdLabel: 'Criada:',
  startedLabel: 'Iniciada:',
  closedLabel: 'Fechada:',
  openAsSubEpicBtn: '↳ Abrir como sub-épico (grafo filho)',
  sectionDescription: 'Descrição',
  sectionAcceptance: 'Critérios de aceitação',
  sectionDesign: 'Design / Arquitetura',
  sectionNotes: 'Notas',
  sectionCloseReason: 'Motivo de fechamento',
  sectionDependsOn: (n: number) => `Depende de (${n})`,
  sectionDependents: (n: number) => `Desbloqueia / Filhos (${n})`,
  sendToContextBtn: 'Adicionar ao contexto',
  discussInChatBtn: 'Discutir no chat',

  loadingPortfolioAria: 'Carregando portfólio de épicos',
  loadingEpicAria: 'Carregando mapa do épico',
  loadingConnectingSubtitle: 'Conectando ao host MCP…',
  loadingPortfolioSubtitle: 'Escaneando repositórios, épicos e fluxos ativos…',
  loadingEpicSubtitle: 'Calculando ondas de dependências, marcos e caminho crítico…',

  epicsSectionTitle: 'Épicos',
  featuresSectionTitle: 'Funcionalidades',
  sectionTabAll: (n: number) => `Tudo (${n})`,
  sectionTabEpics: (n: number) => `Épicos (${n})`,
  sectionTabFeatures: (n: number) => `Funcionalidades (${n})`,
  featureBadge: 'Feature',
  kpiOpenFeaturesSub: (n: number) => `· ${n} features`,
  standaloneFeatureHint: 'Funcionalidade independente — clique para detalhes',
};
