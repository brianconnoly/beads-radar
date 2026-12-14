import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const FR: Messages = {
  overviewBtn: 'Épics',
  mapPrefix: 'Carte :',
  repoSelectAria: 'Dépôt Beads',
  repoDbErrorOption: '(⚠ erreur BD — réessayer)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} ép. · ⚡${activeTasks})`,
  addProjectBtn: '+ Projet',
  addProjectTitle: 'Ajouter un dossier de projet contenant .beads',
  addProjectPlaceholder: '/chemin/vers/mon-projet (dossier contenant .beads)',
  openBtn: 'Ouvrir',
  cancelBtn: 'Annuler',
  autoBtn: 'Auto',
  autoActiveBtn: '⟳ Auto (30s)',
  autoTitle: 'Actualisation automatique toutes les 30 secondes',
  refreshBtn: '↻ Actualiser',
  refreshingBtn: 'Chargement…',
  syncingBtn: '⟳ Synchro…',
  langToggleTitle: "Langue de l'interface",
  generatedAtTooltip: 'Heure de la dernière synchronisation ou capture des données',
  cachedWarning: (msg: string) => `Instantanné en cache affiché (${msg})`,
  cancelledError: (reason: string) => `Exécution annulée : ${reason}`,
  emptyNoData: 'Aucune donnée Beads.',
  emptyConnecting: 'Connexion à l’hôte…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Discutons de la tâche Beads ${id} (« ${title} », statut : ${status}).`,

  copyBtn: 'Copier',
  copiedBtn: 'Copié ✓',
  bdNotFoundStep: 'Étape 1 sur 2 · Installer Beads CLI',
  bdNotFoundTitle: 'CLI Beads (bd) introuvable',
  bdNotFoundDesc:
    'Beads Radar lit le graphe des tâches via la CLI bd. Installez Beads avec une des commandes ci-dessous puis cliquez sur « Revérifier ».',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew (recommandé sur macOS / Linux)',
  cmdScriptCaption: "Script d'installation rapide (macOS / Linux)",
  cmdNpmCaption: 'Paquet CLI global npm',
  cmdGoCaption: 'Chaîne Go (Linux / macOS / Windows)',
  cmdWindowsHint: 'Ou installez via Go / npm ci-dessus, ou utilisez WSL / Git Bash.',
  checkAgainBtn: 'Revérifier',
  checkingEnvBtn: 'Vérification…',
  askAgentInstallBtn: "Demander à l'agent d'installer Beads",
  askAgentInstallPrompt:
    "La CLI Beads (bd) n'est pas installée ou absente du PATH. Aide-moi à installer `bd` et vérifier `bd --version`.",
  tryDemoBtn: 'Essayer la démo interactive',
  beadsDocsBtn: 'Docs Beads ↗',
  troubleshootTitle: 'bd déjà installé mais introuvable par Radar ?',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? "Vérifiez que bd.exe est dans le PATH (`where bd`) et redémarrez l'IDE si vous venez de le modifier."
      : 'Vérifiez que bd est dans le PATH (`which bd`) ou installé dans `~/.local/bin`, `/opt/homebrew/bin`, `~/go/bin` ou `~/.cargo/bin`.',
  searchedPathsLabel: 'Dossiers explorés :',

  noReposStep: 'Étape 2 sur 2 · Connecter un projet Beads',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI prêt (${version})` : '✓ Beads CLI prêt',
  noReposTitle: 'Aucun dépôt Beads trouvé',
  noReposDesc:
    'La CLI bd est installée, mais aucun dossier contenant `.beads` n’a été trouvé dans les chemins par défaut.',
  initCardTitle: 'Initialiser Beads dans un projet',
  initCardDesc: 'Exécutez ceci à la racine du dépôt pour créer `.beads` et votre premier épic :',
  askAgentInitBtn: "Demander à l'agent d'exécuter bd init",
  askAgentInitPrompt:
    'Beads (`bd`) est installé. Initialise Beads (`bd init`) dans mon projet actuel et crée un premier épic si besoin.',
  openCardTitle: 'Ouvrir un projet existant',
  openCardDesc: 'Collez le chemin vers un dossier contenant déjà `.beads` :',
  rescanBtn: 'Rescanner',
  scanRootsDetailsTitle: 'Dossiers scannés et configuration BEADS_SCAN_ROOTS',
  scanRootsCustomLabel: 'Variable BEADS_SCAN_ROOTS active :',
  scanRootsDefaultLabel: 'Racines par défaut (profondeur 3) :',
  scanRootsEnvTip: 'Astuce : définissez `BEADS_SCAN_ROOTS` pour personnaliser les dossiers scannés.',
  addProjectNowBtn: 'Ajouter un chemin…',

  createFirstEpicLabel: 'Démarrage rapide — créer votre premier épic :',
  askAgentCreateEpicsBtn: "Demander à l'agent d'organiser en épics",
  askAgentCreateEpicsPrompt:
    'Ce dépôt contient des tâches Beads sans épic parent. Passe-les en revue et regroupe-les en épics.',

  dbErrorTitle: 'Impossible de lire la base Beads',
  dbErrorDesc:
    'Beads Radar n’a pas pu charger ce dépôt (souvent dû à un verrou, une corruption de `.beads` ou un ancien schéma).',
  dbErrorDetailsTitle: "Détails de l'erreur",
  dbErrorDoctorHint: 'Exécutez un diagnostic dans le dossier du dépôt :',
  askAgentDiagnoseBtn: "Diagnostiquer avec l'agent",
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar n'a pas pu charger « ${repo} » (${err}). Lance \`bd doctor\` et aide à corriger.`,
  switchRepoLabel: 'Changer de dépôt :',

  demoBannerText: 'Mode Démo Interactive — exploration de données exemple (sans bd CLI)',
  exitDemoBtn: 'Quitter la démo',

  helpBtnTitle: "Aide et diagnostic d'environnement",
  helpModalTitle: 'Beads Radar — Aide & Diagnostic',
  helpEnvSection: 'Environnement',
  helpOsLabel: 'Plateforme',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'Absent du PATH',
  helpScanRootsLabel: 'Racines scannées',
  helpControlsSection: 'Contrôles de la carte DAG',
  helpCtrlZoom: 'Zoomer / dézoomer au curseur',
  helpCtrlZoomKeys: 'Molette / Pincement',
  helpCtrlPan: 'Naviguer dans les vagues et voies',
  helpCtrlPanKeys: 'Glisser la carte',
  helpCtrlPin: 'Isoler la chaîne amont et aval',
  helpCtrlPinKeys: 'Cliquer un nœud',
  helpCtrlDrawer: 'Ouvrir détails et dépendances',
  helpCtrlDrawerKeys: 'Double-clic / ℹ',
  helpCtrlSearch: 'Sauter entre les résultats',
  helpCtrlSearchKeys: 'Recherche + Entrée',
  helpLinksSection: 'Ressources & Démo',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: 'Réessayer',

  statusClosed: 'Fermé',
  statusInProgress: 'En cours',
  statusReady: 'Prêt',
  statusEpicOpen: 'Ouvert',
  statusBlocked: 'Bloqué',
  statusDeferred: 'Différé',
  statusStale: 'Inactif',
  priorityTooltip: (p: number) => {
    if (p === 0) return 'Priorité P0 — Critique / bloqueur immédiat';
    if (p === 1) return 'Priorité P1 — Haute';
    if (p === 2) return 'Priorité P2 — Moyenne (par défaut)';
    if (p === 3) return 'Priorité P3 — Basse';
    return `Priorité P${p} — Backlog`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return 'Inactif (Stale) : marqué en cours mais sans mise à jour depuis 7+ jours';
    }
    if (isEpic && status === 'ready') {
      return 'Épic ouvert : actif ou en attente de finalisation';
    }
    switch (status) {
      case 'closed':
        return 'Fermé : travail terminé';
      case 'in_progress':
        return 'En cours : traité activement actuellement';
      case 'ready':
        return 'Prêt : toutes les dépendances bloquantes sont terminées';
      case 'blocked':
        return 'Bloqué : en attente de dépendances préalables ouvertes';
      case 'deferred':
        return 'Différé : reporté à plus tard';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `Mis à jour il y a ${age}`,
  freshnessStaleFor: (age: string) => `En cours sans activité depuis ${age}`,
  freshnessLastActivity: (age: string) => `Dernière activité il y a ${age}`,
  progressTitle: (closed: number, total: number) =>
    `Avancement : ${closed} terminées sur ${total} tâches (vert=fermé, bleu=en cours, jaune=prêt, rouge=bloqué, violet=différé)`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `Progression : ${pct}% (${closed} sur ${total} tâches fermées)`,
  legendInProgressTooltip: (n: number) => `◐ En cours : ${n} tâches actives`,
  legendReadyTooltip: (n: number) => `○ Prêtes : ${n} tâches débloquées`,
  legendBlockedTooltip: (n: number) => `● Bloquées : ${n} tâches en attente de dépendances`,
  miniWaveTitle: 'Aperçu des vagues (gauche→droite) : vert=fermé, bleu=en cours, jaune=prêt, rouge=bloqué',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `Vague ${waveNum} : ✓ ${closed} fermé · ◐ ${inProgress} en cours · ○ ${ready} prêt · ● ${blocked} bloqué`,

  kpiOpenEpics: 'Épics ouverts',
  kpiWithActivity: (n: number) => `actifs : ${n}`,
  kpiOpenEpicsTooltip: "Nombre total d'épics ouverts et nombre ayant une activité en cours",
  kpiLiveInProgress: 'Actifs (<7j)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} en 24h · ⏳ ${stale} inactifs`,
  kpiLiveInProgressTooltip:
    'Tâches in_progress mises à jour sous 7 jours (<24h ci-dessous) vs tâches inactives depuis 7+ jours',
  kpiVelocity7d: 'Vélocité 7j',
  kpiClosed24h: (n: number) => `+${n} fermées en 24h`,
  kpiVelocity7dTooltip: 'Tâches terminées dans les épics ouverts sur 7 jours (et sur 24h)',
  kpiReadyToStart: 'Prêtes à démarrer',
  kpiBlockedSub: (n: number) => `débloquées · ● ${n} bloquées`,
  kpiReadyToStartTooltip:
    'Tâches ouvertes sans blocage prêtes pour un travail parallèle vs tâches bloquées',
  kpiOverallProgress: 'Avancement global',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} tâches`,
  kpiOverallProgressTooltip: 'Pourcentage global de tâches fermées parmi les épics ouverts',
  liveParallelTitle: 'En cours actuellement (flux parallèles)',
  streamsLiveBtn: (n: number) => `Actifs (${n})`,
  streamsLiveTooltip: 'Afficher uniquement les tâches touchées ces 7 derniers jours',
  streamsAllBtn: (n: number) => `Tous (${n})`,
  streamsAllTooltip: 'Afficher toutes les tâches en cours (y compris inactives >7j)',
  streamsHint: 'Cliquez une tâche pour ouvrir sa chaîne dans l’épic',
  blockerTag: '⚠ bloqueur',
  blockerTagTooltip: 'Tâche marquée en cours alors que des bloqueurs amont restent ouverts',
  searchEpicsPlaceholder: 'Rechercher par ID, titre, label ou assigné…',
  filterLiveOnly: 'Actifs (<7j)',
  filterLiveOnlyTooltip: 'Épics ayant eu des mises à jour ou fermetures sous 7 jours',
  filterAllOpen: 'Ouverts',
  filterAllOpenTooltip: 'Tous les épics non fermés du dépôt',
  filterWithStale: 'Avec actifs/inactifs',
  filterWithStaleTooltip: 'Épics ayant au moins une tâche in_progress (même >7j)',
  filterWithClosed: 'Inclure fermés',
  filterWithClosedTooltip: 'Afficher aussi les épics déjà terminés',
  prioFilterAria: 'Filtrer par priorité',
  allPriorities: 'Toutes priorités',
  noEpicsInRepoTitle: 'Aucun épic dans ce dépôt',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `${totalIssues} tâches trouvées sans épic parent. Créez un épic (bd create --type=epic) pour voir le portefeuille et les vagues.`
      : 'Ce dépôt .beads ne contient encore aucun épic ni tâche.',
  noEpicsMatched: 'Aucun épic ne correspond aux filtres.',
  resetFiltersBtn: 'Réinitialiser',
  subEpicTitle: (id: string) => `Sous-épic rattaché à ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7j`,
  closed24hTooltip: (n: number) => `+${n} en 24h`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `Vélocité : ${n7d} tâches fermées sur 7 jours (+${n24h} en 24h)`,
  liveCountPill: (n: number) => `⚡ ${n} actifs`,
  liveCountTooltip: (n: number) => `${n} tâches en cours actives ces 7 derniers jours`,
  staleCountPill: (n: number) => `⏳ ${n} inactifs`,
  staleCountTooltip: (n: number) => `${n} tâches en cours sans mise à jour depuis 7+ jours`,
  readyCountPill: (n: number) => `○ ${n} prêtes`,
  readyCountTooltip: (n: number) => `${n} tâches débloquées prêtes à être lancées en parallèle`,
  maxWaveTitle: 'Largeur parallèle max : pic de tâches simultanées dans une même vague',
  maxWavePill: (n: number) => `∥ jusqu’à ${n} voies`,
  syncGatesTitle: 'Jalons de synchronisation : points où convergent des branches parallèles',
  syncGatesPill: (n: number) => `⑃ ${n} jalons`,
  unassigned: 'non assigné',
  updatedPrefix: (date: string) => `màj ${date}`,
  updatedDateTooltip: 'Date de dernière modification dans cet épic',

  backToPortfolio: '← Tous les épics',
  dagMapTab: 'Carte DAG',
  dagMapTabTooltip: 'Graphe interactif des dépendances organisé par vagues parallèles',
  chainsMilestonesTab: (n: number) => `Chaînes & Jalons (${n})`,
  chainsMilestonesTabTooltip: 'Vue liste des chaînes actives, file prête, jalons et goulots',
  expandHeaderTitle: 'Déplier le résumé',
  collapseHeaderTitle: 'Réduire en une ligne',
  expandHeaderBtn: '▼ Détails',
  collapseHeaderBtn: '▲ Réduire',
  liveHeaderPill: (n: number) => `⚡ ${n} actifs`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ / 7j`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `Avancement : ${pct}% (${closed} sur ${total} terminées)`,
  epicLivePill: '⚡ Actifs (<7j) :',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `${n7d} tâches actives sous 7 jours (${n24h} sous 24h)`,
  in24hParen: (n: number) => ` (${n} en 24h)`,
  epicStalePill: '⏳ Inactifs (>7j) :',
  epicStalePillTooltip: (n: number) => `${n} tâches en cours sans mouvement depuis 7+ jours`,
  epicReadyPill: '○ Prêtes :',
  epicReadyPillTooltip: (n: number) => `${n} tâches ouvertes sans blocage prêtes à démarrer`,
  epicWaveWidthPill: '∥ Max voies :',
  epicWaveWidthTooltip: (n: number) => `Parallélisme max : jusqu’à ${n} tâches simultanées par vague`,
  epicMilestonesPrefix: 'Jalons :',
  epicForkCountTooltip: (n: number) => `Bifurcations (⑂ Fork) : ${n} nœuds ouvrant 2+ voies parallèles`,
  epicSyncGateCountTooltip: (n: number) => `Jalons (⑃ Sync Gate) : ${n} points de convergence de 2+ voies`,
  epicCritPathPill: '★ Chemin crit. :',
  epicCritPathTooltip: (n: number) => `Chemin critique restant : ${n} étapes non fermées sur la plus longue chaîne`,
  epicTreePill: 'Arbre :',
  epicTreeTooltip: (n: number) => `Total des descendants (sous-épics et sous-tâches inclus) : ${n}`,

  staleInProgressTitle: 'Inactif : aucune mise à jour depuis 7+ jours',
  openIssueDetailTitle: 'Ouvrir les détails',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Sous-tâches : ${c} ✓ fermé · ${ip} ◐ en cours · ${r} ○ prêt · ${b} ● bloqué`,
  nodeForkTooltip: 'Nœud de bifurcation (Fork) : débloque 2+ branches parallèles',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `Jalon de synchro : ${ready} sur ${total} branches entrantes terminées`,
  critBadge: '★ crit.',
  nodeCritPathTooltip: 'Sur le chemin critique : tout retard décale la fin de l’épic',
  externalBlockersTitle: (ids: string) => `Bloqueurs externes hors de cette vue : ${ids}`,
  drillIntoTitle: 'Ouvrir le sous-épic / graphe imbriqué',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `Ouvrir le sous-épic (${closed} sur ${total} sous-tâches fermées)`,
  dagFilterAll: (n: number) => `Tout (${n})`,
  dagFilterAllTooltip: 'Afficher tous les nœuds au niveau sélectionné',
  dagFilterLive: (n: number) => `Actifs (${n})`,
  dagFilterLiveTooltip: 'Chaînes actives (<7j) et voisins directs',
  dagFilterChains: 'Chaînes',
  dagFilterChainsTooltip: 'Uniquement les nœuds reliés aux tâches in_progress',
  dagFilterOpen: 'Ouverts',
  dagFilterOpenTooltip: 'Masquer les nœuds fermés pour voir le reste à faire',
  dagFilterCrit: (n: number) => `Crit. (${n})`,
  dagFilterCritTooltip: 'Uniquement les nœuds du chemin critique restant',
  dagFilterStale: (n: number) => `Inactifs (${n})`,
  dagFilterStaleTooltip: 'Uniquement les chaînes bloquées sans mise à jour >7j',
  depthSegTitle: 'Niveau de détail hiérarchique',
  depthMilestones: 'Jalons (L1)',
  depthMilestonesTooltip: 'Afficher uniquement les sous-épics et jalons de niveau 1',
  depthAll: (n: number) => `Tout (${n})`,
  depthAllTooltip: 'Aplatir et afficher toutes les sous-tâches imbriquées',
  compactCardsBtn: 'Compact',
  compactCardsTitle: 'Cartes compactes sur une ligne',
  foldClosedBtn: 'Plier ✓',
  foldClosedTitle: 'Regrouper les nœuds fermés dans chaque vague',
  standaloneBtn: (n: number) => `Isolés (${n})`,
  standaloneTitle: 'Afficher ou masquer les tâches sans liens de dépendance',
  softEdgesBtn: (n: number) => `Liens souples (${n})`,
  softEdgesTitle: 'Afficher les liens faibles (related / discovered-from)',
  searchNodesPlaceholder: 'Chercher…',
  nextMatchTitle: 'Résultat suivant',
  jumpActiveBtn: '🎯 Actifs',
  jumpActiveTitle: 'Centrer sur les tâches en cours',
  minimapTitle: 'Afficher / masquer la minicarte',
  zoomOutTitle: 'Dézoomer',
  zoomLevelTitle: 'Niveau de zoom actuel',
  zoomInTitle: 'Zoomer',
  fitBtn: 'Ajuster',
  fitBtnTitle: 'Ajuster tout le graphe à la fenêtre',
  noNodesMatched: 'Aucun nœud ne correspond au filtre.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} amont · ↓ ${down} aval`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `Chaîne transitive : ${up} prérequis en amont, ${down} tâches dépendantes en aval`,
  showFullGraphBtn: 'Tout le graphe',
  isolateChainBtn: 'Isoler chaîne',
  detailsBtn: 'Détails',
  clearSelectionAria: 'Effacer la sélection',
  waveTitle: (n: number, hasSync: boolean) => `Vague ${n}${hasSync ? ' · ⑃ Jalon' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `Vague topologique ${waveNum} (profondeur ${waveNum}) — contient un jalon de convergence`
      : `Vague topologique ${waveNum} — étape parallèle à la profondeur ${waveNum}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} nœuds · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `Dans cette vague : ${total} au total · ◐ ${ip} en cours · ○ ${r} prêts · ✓ ${c} fermés`,
  waveClosedStack: (count: number) => `✓ +${count} fermés dans la vague`,
  standaloneClosedStack: (count: number) => `✓ +${count} tâches fermées`,
  showMoreBtn: 'Afficher ▾',
  standaloneDivider: (count: number) => `Tâches indépendantes sans liens (${count})`,

  liveChainsTitle: 'Chaînes actives (<7j)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ Inactives (>7j) : ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: 'Aucune tâche in_progress dans cet épic pour le moment.',
  noFreshChainsShowingStale: 'Aucune mise à jour récente (<7j) — affichage des chaînes inactives.',
  unlocksCountLabel: 'Débloque :',
  unlocksCountTooltip: (n: number) => `Terminer cette tâche débloque ${n} tâches en aval`,
  remainingDepthLabel: 'Profondeur :',
  remainingDepthTooltip: (n: number) => `La plus longue chaîne restante après cette tâche fait ${n} étapes`,
  startedWithOpenBlockers: '⚠ Démarré alors que des prérequis restent ouverts',
  startedWithOpenBlockersTooltip: 'Attention : cette tâche est en cours bien que ses bloqueurs ne soient pas fermés',
  readyQueueTitle: '○ Prêt pour lancement parallèle',
  noReadyIssues: 'Aucune tâche ouverte débloquée.',
  milestonesTitle: '⑃ Bifurcations & Jalons de synchro',
  noMilestones: 'Aucun nœud de bifurcation ou de convergence.',
  milestoneBoth: '⑂⑃ Bifurcation + Jalon',
  milestoneBothTooltip: 'Fait converger des branches entrantes et relance plusieurs voies parallèles',
  milestoneSync: (done: number, total: number) => `⑃ Jalon (${done}/${total} voies)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `Porte de synchro : attend ${total} branches entrantes (${done} fermées)`,
  milestoneFork: (total: number) => `⑂ Lance ${total} voies`,
  milestoneForkTooltip: (total: number) => `Point de divergence : ouvre ${total} voies parallèles`,
  bottlenecksTitle: 'Goulots clés (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `débloque ${n}`,
  bottleneckUnlocksTooltip: (n: number) => `Goulot critique : fermer cette tâche libère ${n} tâches en aval`,

  drawerAria: 'Détails de la tâche',
  loadingIssueTitle: 'Chargement…',
  closeAria: 'Fermer',
  loadingFromBd: 'Chargement depuis bd…',
  assigneeLabel: 'Assigné :',
  createdLabel: 'Créé :',
  startedLabel: 'Démarré :',
  closedLabel: 'Fermé :',
  openAsSubEpicBtn: '↳ Ouvrir en sous-épic (graphe enfant)',
  sectionDescription: 'Description',
  sectionAcceptance: "Critères d'acceptation",
  sectionDesign: 'Architecture / Design',
  sectionNotes: 'Notes',
  sectionCloseReason: 'Raison de fermeture',
  sectionDependsOn: (n: number) => `Dépend de (${n})`,
  sectionDependents: (n: number) => `Débloque / Enfants (${n})`,
  sendToContextBtn: 'Ajouter au contexte',
  discussInChatBtn: 'Discuter dans le chat',

  loadingPortfolioAria: 'Chargement du portefeuille',
  loadingEpicAria: "Chargement de la carte d'épic",
  loadingConnectingSubtitle: 'Connexion à l’hôte MCP…',
  loadingPortfolioSubtitle: 'Analyse des dépôts, épics et flux actifs…',
  loadingEpicSubtitle: 'Calcul des vagues de dépendances, jalons et chemin critique…',

  epicsSectionTitle: 'Épics',
  featuresSectionTitle: 'Fonctionnalités',
  sectionTabAll: (n: number) => `Tout (${n})`,
  sectionTabEpics: (n: number) => `Épics (${n})`,
  sectionTabFeatures: (n: number) => `Fonctionnalités (${n})`,
  featureBadge: 'Fonctionnalité',
  kpiOpenFeaturesSub: (n: number) => `· ${n} fonct.`,
  standaloneFeatureHint: 'Fonctionnalité autonome — cliquer pour les détails',
};
