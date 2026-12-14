import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const DE: Messages = {
  overviewBtn: 'Epics',
  mapPrefix: 'Karte:',
  repoSelectAria: 'Beads-Repository',
  repoDbErrorOption: '(⚠ DB-Fehler — wiederholen)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} Ep. · ⚡${activeTasks})`,
  addProjectBtn: '+ Projekt',
  addProjectTitle: 'Projektordner mit .beads hinzufügen',
  addProjectPlaceholder: '/pfad/zum/projekt (Ordner mit .beads)',
  openBtn: 'Öffnen',
  cancelBtn: 'Abbrechen',
  autoBtn: 'Auto',
  autoActiveBtn: '⟳ Auto (30s)',
  autoTitle: 'Alle 30 Sekunden automatisch aktualisieren',
  refreshBtn: '↻ Aktualisieren',
  refreshingBtn: 'Laden…',
  syncingBtn: '⟳ Sync…',
  langToggleTitle: 'Oberflächensprache',
  generatedAtTooltip: 'Zeitpunkt des letzten Abrufs oder Abgleichs',
  cachedWarning: (msg: string) => `Zwischengespeicherter Stand (${msg})`,
  cancelledError: (reason: string) => `Ausführung abgebrochen: ${reason}`,
  emptyNoData: 'Keine Beads-Daten.',
  emptyConnecting: 'Verbinde mit Host…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Lass uns die Beads-Aufgabe ${id} („${title}“, Status: ${status}) besprechen.`,

  copyBtn: 'Kopieren',
  copiedBtn: 'Kopiert ✓',
  bdNotFoundStep: 'Schritt 1 von 2 · Beads CLI installieren',
  bdNotFoundTitle: 'Beads CLI (bd) nicht gefunden',
  bdNotFoundDesc:
    'Beads Radar liest Aufgaben-Graphen über die bd CLI. Installiere Beads mit einem der Befehle unten und klicke auf „Erneut prüfen“.',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew (empfohlen für macOS / Linux)',
  cmdScriptCaption: 'Schnellinstallationsskript (macOS / Linux)',
  cmdNpmCaption: 'Globales npm-CLI-Paket',
  cmdGoCaption: 'Go-Toolchain (Linux / macOS / Windows)',
  cmdWindowsHint: 'Oder über Go / npm oben bzw. WSL / Git Bash installieren.',
  checkAgainBtn: 'Erneut prüfen',
  checkingEnvBtn: 'Prüfe…',
  askAgentInstallBtn: 'Agent bitten, Beads zu installieren',
  askAgentInstallPrompt:
    'Beads CLI (bd) ist nicht installiert oder nicht im PATH. Bitte hilf bei der Installation und prüfe `bd --version`.',
  tryDemoBtn: 'Interaktive Demo testen',
  beadsDocsBtn: 'Beads-Doku ↗',
  troubleshootTitle: 'bd bereits installiert, aber nicht erkannt?',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? 'Prüfe, ob bd.exe im PATH ist (`where bd`), und starte die IDE neu, falls PATH gerade geändert wurde.'
      : 'Prüfe, ob bd im PATH ist (`which bd`) oder in `~/.local/bin`, `/opt/homebrew/bin`, `~/go/bin` bzw. `~/.cargo/bin` liegt.',
  searchedPathsLabel: 'Durchsuchte Pfade:',

  noReposStep: 'Schritt 2 von 2 · Beads-Projekt verbinden',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI bereit (${version})` : '✓ Beads CLI bereit',
  noReposTitle: 'Keine Beads-Repositories gefunden',
  noReposDesc:
    'Die bd CLI ist bereit, aber in den Standard-Suchpfaden wurde kein Ordner mit `.beads` gefunden.',
  initCardTitle: 'Beads im Projekt initialisieren',
  initCardDesc: 'Im Projektstamm ausführen, um `.beads` und das erste Epic anzulegen:',
  askAgentInitBtn: 'Agent bitten, bd init auszuführen',
  askAgentInitPrompt:
    'Beads (`bd`) ist installiert. Initialisiere bitte `bd init` im aktuellen Projekt und lege bei Bedarf ein erstes Epic an.',
  openCardTitle: 'Bestehendes Projekt öffnen',
  openCardDesc: 'Pfad zu einem Ordner mit vorhandenem `.beads`-Verzeichnis einfügen:',
  rescanBtn: 'Neu scannen',
  scanRootsDetailsTitle: 'Gescannte Ordner & BEADS_SCAN_ROOTS',
  scanRootsCustomLabel: 'Benutzerdefiniertes BEADS_SCAN_ROOTS aktiv:',
  scanRootsDefaultLabel: 'Standard-Suchpfade (Tiefe 3):',
  scanRootsEnvTip: 'Tipp: Setze `BEADS_SCAN_ROOTS`, um benutzerdefinierte Suchpfade festzulegen.',
  addProjectNowBtn: 'Projektpfad hinzufügen…',

  createFirstEpicLabel: 'Schnellstart — erstes Epic anlegen:',
  askAgentCreateEpicsBtn: 'Agent bitten, Aufgaben in Epics zu ordnen',
  askAgentCreateEpicsPrompt:
    'Dieses Repository enthält Aufgaben ohne übergeordnetes Epic. Bitte ordne sie passenden Epics zu.',

  dbErrorTitle: 'Beads-Datenbank konnte nicht gelesen werden',
  dbErrorDesc:
    'Das ausgewählte Repository konnte nicht geladen werden (häufig wegen Sperre, beschädigtem `.beads` oder veraltetem Schema).',
  dbErrorDetailsTitle: 'Fehlerdetails',
  dbErrorDoctorHint: 'Diagnose im Repository-Ordner ausführen:',
  askAgentDiagnoseBtn: 'Mit Agent diagnostizieren',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar konnte "${repo}" nicht laden (${err}). Bitte führe \`bd doctor\` aus und hilf bei der Behebung.`,
  switchRepoLabel: 'Zu anderem Repository wechseln:',

  demoBannerText: 'Interaktiver Demo-Modus — Beispieldaten ohne bd CLI',
  exitDemoBtn: 'Demo beenden',

  helpBtnTitle: 'Hilfe & Umgebungsdiagnose',
  helpModalTitle: 'Beads Radar — Hilfe & Diagnose',
  helpEnvSection: 'Umgebung',
  helpOsLabel: 'Plattform',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'Nicht im PATH gefunden',
  helpScanRootsLabel: 'Suchpfade',
  helpControlsSection: 'Steuerung der DAG-Karte',
  helpCtrlZoom: 'Am Mauszeiger zoomen',
  helpCtrlZoomKeys: 'Mausrad / Pinch',
  helpCtrlPan: 'Durch Wellen & Spuren bewegen',
  helpCtrlPanKeys: 'Karte ziehen',
  helpCtrlPin: 'Vor-/Nachlaufkette hervorheben',
  helpCtrlPinKeys: 'Knoten klicken',
  helpCtrlDrawer: 'Details & Abhängigkeiten öffnen',
  helpCtrlDrawerKeys: 'Doppelklick / ℹ',
  helpCtrlSearch: 'Zwischen Treffern springen',
  helpCtrlSearchKeys: 'Suche + Enter',
  helpLinksSection: 'Ressourcen & Demo',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: 'Wiederholen',

  statusClosed: 'Erledigt',
  statusInProgress: 'In Arbeit',
  statusReady: 'Bereit',
  statusEpicOpen: 'Offen',
  statusBlocked: 'Blockiert',
  statusDeferred: 'Vertagt',
  statusStale: 'Stockt',
  priorityTooltip: (p: number) => {
    if (p === 0) return 'Priorität P0 — Kritisch / sofortiger Blocker';
    if (p === 1) return 'Priorität P1 — Hoch';
    if (p === 2) return 'Priorität P2 — Mittel (Standard)';
    if (p === 3) return 'Priorität P3 — Niedrig';
    return `Priorität P${p} — Backlog`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return 'Stockend: Status in_progress, aber seit über 7 Tagen nicht aktualisiert';
    }
    if (isEpic && status === 'ready') {
      return 'Offenes Epic: aktiv oder noch nicht abgeschlossen';
    }
    switch (status) {
      case 'closed':
        return 'Erledigt: Arbeit abgeschlossen';
      case 'in_progress':
        return 'In Arbeit: wird aktuell aktiv bearbeitet';
      case 'ready':
        return 'Startbereit: alle blockierenden Vorgänger sind geschlossen';
      case 'blocked':
        return 'Blockiert: wartet auf offene Abhängigkeiten';
      case 'deferred':
        return 'Vertagt: für später zurückgestellt';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `Vor ${age} aktualisiert`,
  freshnessStaleFor: (age: string) => `In Arbeit ohne Änderung seit ${age}`,
  freshnessLastActivity: (age: string) => `Letzte Aktivität vor ${age}`,
  progressTitle: (closed: number, total: number) =>
    `Fortschritt: ${closed} von ${total} erledigt (Grün=erledigt, Blau=in Arbeit, Gelb=bereit, Rot=blockiert, Lila=vertagt)`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `Fertigstellung: ${pct}% (${closed} von ${total} Aufgaben geschlossen)`,
  legendInProgressTooltip: (n: number) => `◐ In Arbeit: ${n} aktive Aufgaben`,
  legendReadyTooltip: (n: number) => `○ Bereit: ${n} unblockierte Aufgaben`,
  legendBlockedTooltip: (n: number) => `● Blockiert: ${n} Aufgaben warten auf Vorgänger`,
  miniWaveTitle: 'Wellen-Vorschau (links→rechts): Grün=erledigt, Blau=in Arbeit, Gelb=bereit, Rot=blockiert',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `Welle ${waveNum}: ✓ ${closed} erledigt · ◐ ${inProgress} in Arbeit · ○ ${ready} bereit · ● ${blocked} blockiert`,

  kpiOpenEpics: 'Offene Epics',
  kpiWithActivity: (n: number) => `aktiv: ${n}`,
  kpiOpenEpicsTooltip: 'Gesamtzahl nicht geschlossener Epics und wie viele aktuell aktiv sind',
  kpiLiveInProgress: 'Aktiv (<7T)',
  kpiLiveSub: (last24h: number, stale: number) => `${last24h} in 24h · ⏳ ${stale} stockend`,
  kpiLiveInProgressTooltip:
    'Aufgaben in in_progress mit Update in den letzten 7 Tagen (<24h unten) vs. >7 Tage ohne Aktivität',
  kpiVelocity7d: '7T-Tempo',
  kpiClosed24h: (n: number) => `+${n} in 24h erledigt`,
  kpiVelocity7dTooltip: 'Erledigte Aufgaben offener Epics in den letzten 7 Tagen (und 24 Stunden)',
  kpiReadyToStart: 'Startbereit',
  kpiBlockedSub: (n: number) => `unblockiert · ● ${n} blockiert`,
  kpiReadyToStartTooltip: 'Offene Aufgaben ohne Blocker (parallel startbar) vs. blockierte Aufgaben',
  kpiOverallProgress: 'Gesamtfortschritt',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} Aufgaben`,
  kpiOverallProgressTooltip: 'Gesamtanteil geschlossener Aufgaben über alle offenen Epics',
  liveParallelTitle: 'Gerade in Arbeit (parallele Stränge)',
  streamsLiveBtn: (n: number) => `Aktiv (${n})`,
  streamsLiveTooltip: 'Nur Aufgaben mit Updates in den letzten 7 Tagen anzeigen',
  streamsAllBtn: (n: number) => `Alle (${n})`,
  streamsAllTooltip: 'Alle Aufgaben in Arbeit inklusive stockender (>7T) anzeigen',
  streamsHint: 'Aufgabe anklicken, um direkt zur Kette im Epic zu springen',
  blockerTag: '⚠ Blocker',
  blockerTagTooltip: 'Aufgabe steht auf in_progress, obwohl vorgelagerte Blocker noch offen sind',
  searchEpicsPlaceholder: 'Epics nach ID, Titel, Label oder Bearbeiter suchen…',
  filterLiveOnly: 'Aktiv (<7T)',
  filterLiveOnlyTooltip: 'Epics mit Updates oder Abschlüssen in den letzten 7 Tagen',
  filterAllOpen: 'Offen',
  filterAllOpenTooltip: 'Alle nicht geschlossenen Epics',
  filterWithStale: 'Mit stockenden',
  filterWithStaleTooltip: 'Epics mit laufenden Aufgaben (auch >7T ohne Update)',
  filterWithClosed: 'Inkl. erledigte',
  filterWithClosedTooltip: 'Offene und geschlossene Epics anzeigen',
  prioFilterAria: 'Nach Priorität filtern',
  allPriorities: 'Alle Prioritäten',
  noEpicsInRepoTitle: 'Noch keine Epics in diesem Repository',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `${totalIssues} Aufgaben ohne übergeordnetes Epic gefunden. Erstelle ein Epic (bd create --type=epic) für Übersicht & Wellen.`
      : 'Dieses .beads-Repository enthält noch keine Epics oder Aufgaben.',
  noEpicsMatched: 'Keine Epics entsprechen den Filtern.',
  resetFiltersBtn: 'Filter zurücksetzen',
  subEpicTitle: (id: string) => `Unter-Epic von ${id}`,
  closed7dPill: (n: number) => `+${n} ✓ / 7T`,
  closed24hTooltip: (n: number) => `+${n} in 24h`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `Tempo: ${n7d} Aufgaben in 7 Tagen erledigt (+${n24h} in 24h)`,
  liveCountPill: (n: number) => `⚡ ${n} aktiv`,
  liveCountTooltip: (n: number) => `${n} Aufgaben mit Aktivität in den letzten 7 Tagen`,
  staleCountPill: (n: number) => `⏳ ${n} stockend`,
  staleCountTooltip: (n: number) => `${n} Aufgaben in Arbeit ohne Update seit >7 Tagen`,
  readyCountPill: (n: number) => `○ ${n} bereit`,
  readyCountTooltip: (n: number) => `${n} unblockierte Aufgaben, parallel startbereit`,
  maxWaveTitle: 'Max. Parallelität: Spitzenzahl gleichzeitiger Aufgaben in einer Welle',
  maxWavePill: (n: number) => `∥ bis zu ${n} Spuren`,
  syncGatesTitle: 'Meilensteine (Sync Gates): Knoten, an denen parallele Zweige zusammenlaufen',
  syncGatesPill: (n: number) => `⑃ ${n} Meilenst.`,
  unassigned: 'nicht zugewiesen',
  updatedPrefix: (date: string) => `akt. ${date}`,
  updatedDateTooltip: 'Datum der letzten Änderung in diesem Epic',

  backToPortfolio: '← Alle Epics',
  dagMapTab: 'DAG-Karte',
  dagMapTabTooltip: 'Interaktiver Abhängigkeitsgraph in parallelen Ausführungswellen',
  chainsMilestonesTab: (n: number) => `Aktive Ketten & Meilensteine (${n})`,
  chainsMilestonesTabTooltip: 'Listenansicht für aktive Ketten, Warteschlange, Meilensteine & Engpässe',
  expandHeaderTitle: 'Zusammenfassung ausklappen',
  collapseHeaderTitle: 'Kopfzeile einklappen',
  expandHeaderBtn: '▼ Details',
  collapseHeaderBtn: '▲ Kompakt',
  liveHeaderPill: (n: number) => `⚡ ${n} aktiv`,
  closed7dHeaderPill: (n: number) => `+${n} ✓ in 7T`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `Epic-Fortschritt: ${pct}% (${closed} von ${total} erledigt)`,
  epicLivePill: '⚡ Aktiv (<7T):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `${n7d} Aufgaben mit Aktivität in 7 Tagen (${n24h} in 24h)`,
  in24hParen: (n: number) => ` (${n} in 24h)`,
  epicStalePill: '⏳ Stockend (>7T):',
  epicStalePillTooltip: (n: number) => `${n} Aufgaben in Arbeit ohne Änderung >7 Tage`,
  epicReadyPill: '○ Bereit:',
  epicReadyPillTooltip: (n: number) => `${n} offene Aufgaben ohne Blocker`,
  epicWaveWidthPill: '∥ Max. Spuren:',
  epicWaveWidthTooltip: (n: number) => `Maximale Parallelität: bis zu ${n} gleichzeitige Aufgaben`,
  epicMilestonesPrefix: 'Meilenst.:',
  epicForkCountTooltip: (n: number) => `Verzweigungen (⑂ Fork): ${n} Knoten öffnen 2+ parallele Pfade`,
  epicSyncGateCountTooltip: (n: number) => `Meilensteine (⑃ Sync Gate): ${n} Knoten führen 2+ Zweige zusammen`,
  epicCritPathPill: '★ Krit. Pfad:',
  epicCritPathTooltip: (n: number) => `Verbleibender kritischer Pfad: ${n} offene Schritte in der längsten Kette`,
  epicTreePill: 'Baum:',
  epicTreeTooltip: (n: number) => `Gesamtzahl untergeordneter Aufgaben inkl. Unter-Epics: ${n}`,

  staleInProgressTitle: 'Stockend: seit >7 Tagen nicht aktualisiert',
  openIssueDetailTitle: 'Details öffnen',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `Unteraufgaben: ${c} ✓ erl. · ${ip} ◐ aktiv · ${r} ○ bereit · ${b} ● blockiert`,
  nodeForkTooltip: 'Fork-Knoten: Abschluss öffnet 2+ parallele Zweige',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `Sync Gate / Meilenstein: ${ready} von ${total} eingehenden Zweigen erledigt`,
  critBadge: '★ krit.',
  nodeCritPathTooltip: 'Auf dem kritischen Pfad: Verzögerung verschiebt das Epic-Ende',
  externalBlockersTitle: (ids: string) => `Externe Blocker außerhalb dieser Ansicht: ${ids}`,
  drillIntoTitle: 'Unter-Epic / Detailgraph öffnen',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `Unter-Epic öffnen (${closed} von ${total} Unteraufgaben erledigt)`,
  dagFilterAll: (n: number) => `Alle (${n})`,
  dagFilterAllTooltip: 'Alle Knoten der gewählten Ebene anzeigen',
  dagFilterLive: (n: number) => `Aktiv (${n})`,
  dagFilterLiveTooltip: 'Aktive Ketten (<7T) und direkte Nachbarn',
  dagFilterChains: 'Ketten',
  dagFilterChainsTooltip: 'Nur Knoten aktiver in_progress-Ketten',
  dagFilterOpen: 'Offen',
  dagFilterOpenTooltip: 'Erledigte ausblenden und auf offene Arbeit fokussieren',
  dagFilterCrit: (n: number) => `Krit. (${n})`,
  dagFilterCritTooltip: 'Nur Knoten des verbleibenden kritischen Pfads',
  dagFilterStale: (n: number) => `Stockend (${n})`,
  dagFilterStaleTooltip: 'Nur stockende Ketten ohne Update >7T',
  depthSegTitle: 'Hierarchie-Detailtiefe',
  depthMilestones: 'Meilensteine (L1)',
  depthMilestonesTooltip: 'Nur Unter-Epics & direkte Meilensteine der Ebene 1 mit Gesamtfortschritt',
  depthAll: (n: number) => `Alle (${n})`,
  depthAllTooltip: 'Alle verschachtelten Unteraufgaben vollständig darstellen',
  compactCardsBtn: 'Kompakt',
  compactCardsTitle: 'Einzeilige kompakte Knotenkarten',
  foldClosedBtn: 'Falten ✓',
  foldClosedTitle: 'Erledigte Knoten je Welle zusammenfassen',
  standaloneBtn: (n: number) => `Einzeln (${n})`,
  standaloneTitle: 'Unabhängige Aufgaben ohne Abhängigkeiten ein-/ausblenden',
  softEdgesBtn: (n: number) => `Weiche Links (${n})`,
  softEdgesTitle: 'Schwache Verknüpfungen (related / discovered-from) anzeigen',
  searchNodesPlaceholder: 'Knoten suchen…',
  nextMatchTitle: 'Nächster Treffer',
  jumpActiveBtn: '🎯 Zu aktiven',
  jumpActiveTitle: 'Zu aktiven Aufgaben springen',
  minimapTitle: 'Übersichtskarte umschalten',
  zoomOutTitle: 'Verkleinern',
  zoomLevelTitle: 'Aktueller Zoomfaktor',
  zoomInTitle: 'Vergrößern',
  fitBtn: 'Einpassen',
  fitBtnTitle: 'Gesamten Graphen einpassen',
  noNodesMatched: 'Keine Knoten für diesen Filter.',
  chainFocusSummary: (up: number, down: number) => `↑ ${up} davor · ↓ ${down} danach`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `Transitive Kette: ${up} Voraussetzungen davor, ${down} abhängige Aufgaben danach`,
  showFullGraphBtn: 'Ganzer Graph',
  isolateChainBtn: 'Kette isolieren',
  detailsBtn: 'Details',
  clearSelectionAria: 'Auswahl aufheben',
  waveTitle: (n: number, hasSync: boolean) => `Welle ${n}${hasSync ? ' · ⑃ Meilenst.' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `Topologische Welle ${waveNum} (Tiefe ${waveNum}) — enthält einen Sync-Meilenstein`
      : `Topologische Welle ${waveNum} — parallele Stufe in Tiefe ${waveNum}`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} Kn. · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `In dieser Welle: ${total} gesamt · ◐ ${ip} aktiv · ○ ${r} bereit · ✓ ${c} erledigt`,
  waveClosedStack: (count: number) => `✓ +${count} erledigt in Welle`,
  standaloneClosedStack: (count: number) => `✓ +${count} erledigte Aufgaben`,
  showMoreBtn: 'Zeigen ▾',
  standaloneDivider: (count: number) => `Unabhängige Aufgaben ohne Abhängigkeiten (${count})`,

  liveChainsTitle: 'Aktive Ketten (<7T)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ Stockend (>7T): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: 'Aktuell keine in_progress-Aufgaben in diesem Epic.',
  noFreshChainsShowingStale: 'Keine aktuellen (<7T) Updates — stockende Ketten angezeigt.',
  unlocksCountLabel: 'Entsperrt:',
  unlocksCountTooltip: (n: number) => `Abschluss entsperrt ${n} nachgelagerte Aufgaben`,
  remainingDepthLabel: 'Resttiefe:',
  remainingDepthTooltip: (n: number) => `Längste verbleibende Kette nach dieser Aufgabe: ${n} Schritte`,
  startedWithOpenBlockers: '⚠ Gestartet trotz offener Vorgänger',
  startedWithOpenBlockersTooltip: 'Hinweis: In Arbeit markiert, obwohl Blocker noch offen sind',
  readyQueueTitle: '○ Bereit für parallelen Start',
  noReadyIssues: 'Keine unblockierten offenen Aufgaben.',
  milestonesTitle: '⑃ Verzweigungen & Meilensteine',
  noMilestones: 'Keine Fork- oder Sync-Knoten in diesem Graphen.',
  milestoneBoth: '⑂⑃ Fork + Meilenstein',
  milestoneBothTooltip: 'Führt Zweige zusammen und öffnet wieder mehrere parallele Spuren',
  milestoneSync: (done: number, total: number) => `⑃ Meilenst. (${done}/${total} Spuren)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `Sync Gate: wartet auf ${total} eingehende Spuren (${done} fertig)`,
  milestoneFork: (total: number) => `⑂ Startet ${total} Spuren`,
  milestoneForkTooltip: (total: number) => `Verzweigung: Abschluss öffnet ${total} parallele Spuren`,
  bottlenecksTitle: 'Zentrale Engpässe (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `entsperrt ${n}`,
  bottleneckUnlocksTooltip: (n: number) => `Engpass: Schließen dieser Aufgabe gibt ${n} weitere frei`,

  drawerAria: 'Aufgabendetails',
  loadingIssueTitle: 'Lade Aufgabe…',
  closeAria: 'Schließen',
  loadingFromBd: 'Lade Daten aus bd…',
  assigneeLabel: 'Bearbeiter:',
  createdLabel: 'Erstellt:',
  startedLabel: 'Gestartet:',
  closedLabel: 'Erledigt:',
  openAsSubEpicBtn: '↳ Als Unter-Epic öffnen (Kind-Graph)',
  sectionDescription: 'Beschreibung',
  sectionAcceptance: 'Akzeptanzkriterien',
  sectionDesign: 'Architektur / Design',
  sectionNotes: 'Notizen',
  sectionCloseReason: 'Abschlussgrund',
  sectionDependsOn: (n: number) => `Hängt ab von (${n})`,
  sectionDependents: (n: number) => `Entsperrt / Kinder (${n})`,
  sendToContextBtn: 'Zum Chat-Kontext hinzufügen',
  discussInChatBtn: 'Im Chat besprechen',

  loadingPortfolioAria: 'Lade Epic-Portfolio',
  loadingEpicAria: 'Lade Epic-Karte',
  loadingConnectingSubtitle: 'Verbinde mit MCP-Host…',
  loadingPortfolioSubtitle: 'Scanne Repositories, Epics & aktive Stränge…',
  loadingEpicSubtitle: 'Berechne Abhängigkeitswellen, Meilensteine & kritischen Pfad…',

  epicsSectionTitle: 'Epics',
  featuresSectionTitle: 'Features',
  sectionTabAll: (n: number) => `Alle (${n})`,
  sectionTabEpics: (n: number) => `Epics (${n})`,
  sectionTabFeatures: (n: number) => `Features (${n})`,
  featureBadge: 'Feature',
  kpiOpenFeaturesSub: (n: number) => `· ${n} Features`,
  standaloneFeatureHint: 'Eigenständiges Feature — für Details klicken',
};
