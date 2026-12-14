import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const JA: Messages = {
  overviewBtn: 'エピック一覧',
  mapPrefix: 'マップ:',
  repoSelectAria: 'Beads リポジトリ',
  repoDbErrorOption: '(⚠ DB エラー — 再試行)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} エピック · ⚡${activeTasks})`,
  addProjectBtn: '+ プロジェクト',
  addProjectTitle: '.beads を含むプロジェクトディレクトリを追加',
  addProjectPlaceholder: '/path/to/my-project（.beads を含むディレクトリ）',
  openBtn: '開く',
  cancelBtn: 'キャンセル',
  autoBtn: '自動',
  autoActiveBtn: '⟳ 自動 (30秒)',
  autoTitle: '30秒ごとに自動更新',
  refreshBtn: '↻ 更新',
  refreshingBtn: '読込中…',
  syncingBtn: '⟳ 同期中…',
  langToggleTitle: '表示言語',
  generatedAtTooltip: 'このスナップショットを最後に読み込みまたは同期した時刻',
  cachedWarning: (msg: string) => `キャッシュを表示中 (${msg})`,
  cancelledError: (reason: string) => `実行がキャンセルされました: ${reason}`,
  emptyNoData: 'Beads データがありません。',
  emptyConnecting: 'ホストに接続中…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Beads タスク ${id}（"${title}"、ステータス: ${status}）について相談しましょう。`,

  copyBtn: 'コピー',
  copiedBtn: 'コピー済み ✓',
  bdNotFoundStep: 'ステップ 1 / 2 · Beads CLI のインストール',
  bdNotFoundTitle: 'Beads CLI (bd) が見つかりません',
  bdNotFoundDesc:
    'Beads Radar は bd CLI 経由で課題グラフを読み取ります。以下のコマンドでインストールし、「再確認」を押してください。',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew（macOS / Linux 推奨）',
  cmdScriptCaption: 'クイックインストールスクリプト（macOS / Linux）',
  cmdNpmCaption: 'npm グローバル CLI パッケージ',
  cmdGoCaption: 'Go ツールチェーン（Linux / macOS / Windows）',
  cmdWindowsHint: '上の Go / npm タブ、または WSL / Git Bash を使ってインストールできます。',
  checkAgainBtn: '再確認',
  checkingEnvBtn: '確認中…',
  askAgentInstallBtn: 'エージェントにインストールを依頼',
  askAgentInstallPrompt:
    'Beads CLI (bd) が未インストールまたは PATH に見つかりません。`bd` のインストールと `bd --version` の確認を手伝ってください。',
  tryDemoBtn: 'インタラクティブデモを見る',
  beadsDocsBtn: 'Beads ドキュメント ↗',
  troubleshootTitle: 'bd をインストール済みなのに検出されない場合',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? 'bd.exe が PATH に含まれているか確認（`where bd`）し、PATH 更新後は IDE を再起動してください。'
      : 'bd が PATH にあるか（`which bd`）、`~/.local/bin`、`/opt/homebrew/bin`、`~/go/bin`、`~/.cargo/bin` に配置されているか確認してください。',
  searchedPathsLabel: '検索したディレクトリ:',

  noReposStep: 'ステップ 2 / 2 · Beads プロジェクトを接続',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI 準備完了 (${version})` : '✓ Beads CLI 準備完了',
  noReposTitle: 'Beads リポジトリが見つかりません',
  noReposDesc: 'bd CLI は利用可能ですが、既定のスキャン範囲に `.beads` フォルダが見つかりませんでした。',
  initCardTitle: 'プロジェクトで Beads を初期化',
  initCardDesc: 'リポジトリのルートで以下を実行し、`.beads` と最初のエピックを作成します:',
  askAgentInitBtn: 'エージェントに bd init を依頼',
  askAgentInitPrompt:
    'Beads (`bd`) はインストール済みです。現在のプロジェクトで `bd init` を実行し、必要なら最初のエピックを作成してください。',
  openCardTitle: '既存プロジェクトを開く',
  openCardDesc: 'すでに `.beads` ディレクトリがあるフォルダのパスを入力してください:',
  rescanBtn: '再スキャン',
  scanRootsDetailsTitle: 'スキャン対象フォルダと BEADS_SCAN_ROOTS 設定',
  scanRootsCustomLabel: '有効な BEADS_SCAN_ROOTS:',
  scanRootsDefaultLabel: '既定のスキャンルート（深さ 3）:',
  scanRootsEnvTip: 'ヒント: 環境変数 `BEADS_SCAN_ROOTS` で自動検出フォルダをカスタマイズできます。',
  addProjectNowBtn: 'プロジェクトパスを追加…',

  createFirstEpicLabel: 'クイックスタート — 最初のエピックを作成:',
  askAgentCreateEpicsBtn: 'エージェントにタスクをエピックへ整理させる',
  askAgentCreateEpicsPrompt:
    'このリポジトリには親エピックのない課題があります。確認してエピックごとに整理してください。',

  dbErrorTitle: 'Beads データベースの読み込みに失敗しました',
  dbErrorDesc:
    '選択したリポジトリの課題を読み込めませんでした。`.beads` のロック、破損、または古いスキーマが原因の可能性があります。',
  dbErrorDetailsTitle: 'エラー詳細',
  dbErrorDoctorHint: 'リポジトリ内でデータベース診断を実行してください:',
  askAgentDiagnoseBtn: 'エージェントと原因を診断',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar が "${repo}" の読み込みに失敗しました: "${err}"。\`bd doctor\` などで診断し修正を手伝ってください。`,
  switchRepoLabel: '別のリポジトリに切り替え:',

  demoBannerText: 'インタラクティブデモモード — サンプルデータを表示中（bd CLI 不要）',
  exitDemoBtn: 'デモを終了',

  helpBtnTitle: 'ヘルプと環境診断',
  helpModalTitle: 'Beads Radar — ヘルプと診断',
  helpEnvSection: '実行環境',
  helpOsLabel: 'プラットフォーム',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'PATH に見つかりません',
  helpScanRootsLabel: 'スキャンルート',
  helpControlsSection: 'DAG マップ操作',
  helpCtrlZoom: 'カーソル中心に拡大・縮小',
  helpCtrlZoomKeys: 'ホイール / ピンチ',
  helpCtrlPan: 'ウェーブとレーンをパン移動',
  helpCtrlPanKeys: 'キャンバスをドラッグ',
  helpCtrlPin: '上流・下流の依存チェーンを強調',
  helpCtrlPinKeys: 'ノードをクリック',
  helpCtrlDrawer: '課題の詳細と依存関係を開く',
  helpCtrlDrawerKeys: 'ダブルクリック / ℹ',
  helpCtrlSearch: '一致するノードへ順に移動',
  helpCtrlSearchKeys: '検索 + Enter',
  helpLinksSection: 'リソースとデモ',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: '再試行',

  statusClosed: '完了',
  statusInProgress: '進行中',
  statusReady: '着手可能',
  statusEpicOpen: 'オープン',
  statusBlocked: 'ブロック中',
  statusDeferred: '保留',
  statusStale: '停滞',
  priorityTooltip: (p: number) => {
    if (p === 0) return '優先度 P0 — 最重要 / 緊急ブロッカー';
    if (p === 1) return '優先度 P1 — 高優先度';
    if (p === 2) return '優先度 P2 — 中（標準）';
    if (p === 3) return '優先度 P3 — 低優先度';
    return `優先度 P${p} — バックログ`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return '停滞中: in_progress ですが 7 日以上更新されていません';
    }
    if (isEpic && status === 'ready') {
      return 'オープンなエピック: 進行中または完了待ち';
    }
    switch (status) {
      case 'closed':
        return '完了: 作業はクローズ済みです';
      case 'in_progress':
        return '進行中: 現在アクティブに作業中';
      case 'ready':
        return '着手可能: すべての前提ブロック課題が完了済み';
      case 'blocked':
        return 'ブロック中: 未完了の前提タスクを待機中';
      case 'deferred':
        return '保留: 後回しに設定済み';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `${age}前に更新`,
  freshnessStaleFor: (age: string) => `${age}間更新なしで進行中`,
  freshnessLastActivity: (age: string) => `最終アクティビティ: ${age}前`,
  progressTitle: (closed: number, total: number) =>
    `進捗バー: ${total} 件中 ${closed} 件完了（緑=完了, 青=進行中, 黄=着手可, 赤=ブロック, 紫=保留）`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `完了率: ${pct}%（${total} 件中 ${closed} 件完了）`,
  legendInProgressTooltip: (n: number) => `◐ 進行中: ${n} 件が現在アクティブ`,
  legendReadyTooltip: (n: number) => `○ 着手可能: ブロックなしの課題 ${n} 件`,
  legendBlockedTooltip: (n: number) => `● ブロック中: 依存待ちの課題 ${n} 件`,
  miniWaveTitle: '実行ウェーブ概要（左→右）: 緑=完了, 青=進行中, 黄=着手可, 赤=ブロック',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `ウェーブ ${waveNum}: ✓ ${closed} 完了 · ◐ ${inProgress} 進行中 · ○ ${ready} 準備完了 · ● ${blocked} ブロック`,

  kpiOpenEpics: 'オープンエピック',
  kpiWithActivity: (n: number) => `稼働中: ${n}`,
  kpiOpenEpicsTooltip: '未クローズのエピック総数と、現在アクティブな作業があるエピック数',
  kpiLiveInProgress: '稼働中 (<7日)',
  kpiLiveSub: (last24h: number, stale: number) => `24時間 ${last24h} · ⏳ ${stale} 停滞`,
  kpiLiveInProgressTooltip:
    '直近 7 日以内に更新された進行中タスク数（24時間以内を下に表示）と 7 日以上停滞しているタスク数',
  kpiVelocity7d: '7日間の完了数',
  kpiClosed24h: (n: number) => `24時間で +${n} 完了`,
  kpiVelocity7dTooltip: 'オープンエピックで直近 7 日間（および 24 時間）にクローズされた課題数',
  kpiReadyToStart: '着手可能',
  kpiBlockedSub: (n: number) => `ブロックなし · ● ${n} ブロック`,
  kpiReadyToStartTooltip: '未解決のブロッカーがなく並列着手できるタスク数とブロック中のタスク数',
  kpiOverallProgress: 'オープン全体の進捗',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} タスク`,
  kpiOverallProgressTooltip: 'オープンなエピックに属する全タスクの合計完了率',
  liveParallelTitle: '現在進行中（並列ワークストリーム）',
  streamsLiveBtn: (n: number) => `稼働中 (${n})`,
  streamsLiveTooltip: '直近 7 日以内に更新されたタスクのみ表示',
  streamsAllBtn: (n: number) => `すべて (${n})`,
  streamsAllTooltip: '停滞（>7日）を含むすべての進行中タスクを表示',
  streamsHint: 'タスクをクリックするとエピック内のチェーンへ移動します',
  blockerTag: '⚠ ブロッカー有',
  blockerTagTooltip: '前提のブロック課題が未完了のまま in_progress になっています',
  searchEpicsPlaceholder: 'ID、タイトル、ラベル、担当者でエピック検索…',
  filterLiveOnly: '稼働中 (<7日)',
  filterLiveOnlyTooltip: '過去 7 日間に更新または完了があったエピック',
  filterAllOpen: 'オープン',
  filterAllOpenTooltip: '未クローズのすべてのエピック',
  filterWithStale: '停滞含む',
  filterWithStaleTooltip: 'in_progress タスクを含むエピック（7日以上の停滞を含む）',
  filterWithClosed: '完了済み含む',
  filterWithClosedTooltip: 'オープンとクローズ済みの両方を表示',
  prioFilterAria: '優先度で絞り込み',
  allPriorities: 'すべての優先度',
  noEpicsInRepoTitle: 'このリポジトリにはまだエピックがありません',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `親エピックのない課題が ${totalIssues} 件見つかりました。bd create --type=epic でエピックを作成すると進捗とウェーブが表示されます。`
      : 'この .beads リポジトリにはまだエピックも課題もありません。',
  noEpicsMatched: '現在のフィルタに一致するエピックがありません。',
  resetFiltersBtn: 'フィルタをリセット',
  subEpicTitle: (id: string) => `${id} 配下のサブエピック`,
  closed7dPill: (n: number) => `+${n} ✓ / 7日`,
  closed24hTooltip: (n: number) => `24時間で +${n}`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `ベロシティ: 直近 7 日間で ${n7d} 件完了（24時間で +${n24h}）`,
  liveCountPill: (n: number) => `⚡ ${n} 稼働`,
  liveCountTooltip: (n: number) => `直近 7 日以内に更新された進行中タスク ${n} 件`,
  staleCountPill: (n: number) => `⏳ ${n} 停滞`,
  staleCountTooltip: (n: number) => `7 日以上更新されていない進行中タスク ${n} 件`,
  readyCountPill: (n: number) => `○ ${n} 準備`,
  readyCountTooltip: (n: number) => `ブロックなしで並列着手できるタスク ${n} 件`,
  maxWaveTitle: '最大並列幅: 1 つのウェーブで同時に進行可能な最大タスク数',
  maxWavePill: (n: number) => `∥ 最大 ${n} レーン`,
  syncGatesTitle: '合流点 / マイルストーン（Sync Gates）: 並列ブランチが合流する地点',
  syncGatesPill: (n: number) => `⑃ ${n} マイルストーン`,
  unassigned: '未割当',
  updatedPrefix: (date: string) => `更新 ${date}`,
  updatedDateTooltip: 'このエピック内の最新タスク更新日',

  backToPortfolio: '← エピック一覧',
  dagMapTab: 'DAG マップ',
  dagMapTabTooltip: '並列実行ウェーブごとに整理されたインタラクティブ依存関係図',
  chainsMilestonesTab: (n: number) => `アクティブチェーンとマイルストーン (${n})`,
  chainsMilestonesTabTooltip: '進行中チェーン、準備完了キュー、マイルストーン、ボトルネックの一覧',
  expandHeaderTitle: 'エピック概要を展開',
  collapseHeaderTitle: 'ヘッダーを 1 行に折りたたむ',
  expandHeaderBtn: '▼ 詳細',
  collapseHeaderBtn: '▲ 折りたたむ',
  liveHeaderPill: (n: number) => `⚡ ${n} 稼働`,
  closed7dHeaderPill: (n: number) => `7日で +${n} ✓`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `エピック達成率: ${pct}%（${total} 件中 ${closed} 件完了）`,
  epicLivePill: '⚡ 稼働 (<7日):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `7日以内に更新された進行中タスク ${n7d} 件（24時間以内 ${n24h} 件）`,
  in24hParen: (n: number) => `（24時間 ${n}）`,
  epicStalePill: '⏳ 停滞 (>7日):',
  epicStalePillTooltip: (n: number) => `7日を超えて更新のない進行中タスク ${n} 件`,
  epicReadyPill: '○ 着手可:',
  epicReadyPillTooltip: (n: number) => `未解決のブロックがなくすぐ開始できるタスク ${n} 件`,
  epicWaveWidthPill: '∥ 最大レーン:',
  epicWaveWidthTooltip: (n: number) => `最も広いウェーブで同時実行可能な最大タスク数: ${n}`,
  epicMilestonesPrefix: 'マイルストーン:',
  epicForkCountTooltip: (n: number) => `分岐 (⑂ Fork): 2本以上の並列ブランチを生むノード ${n} 個`,
  epicSyncGateCountTooltip: (n: number) => `合流 (⑃ Sync Gate): 2+ 本のブランチが合流するノード ${n} 個`,
  epicCritPathPill: '★ クリティカルパス:',
  epicCritPathTooltip: (n: number) => `残りのクリティカルパス長: 最長の未完了依存鎖はあと ${n} ステップ`,
  epicTreePill: 'ツリー:',
  epicTreeTooltip: (n: number) => `入れ子のサブエピック・サブタスクを含む全子孫タスク数: ${n}`,

  staleInProgressTitle: '停滞中: 7日以上更新なし',
  openIssueDetailTitle: '課題の詳細を開く',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `サブタスク: ${c} ✓ 完了 · ${ip} ◐ 進行中 · ${r} ○ 着手可 · ${b} ● ブロック`,
  nodeForkTooltip: '分岐ノード (Fork): このタスクを完了すると 2 本以上の並列ブランチが開始できます',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `合流マイルストーン: ${total} 本の入力ブランチのうち ${ready} 本が完了`,
  critBadge: '★ 重要',
  nodeCritPathTooltip: 'クリティカルパス上: このタスクが遅れるとエピック全体の完了が遅れます',
  externalBlockersTitle: (ids: string) => `このエピック外のブロッカー: ${ids}`,
  drillIntoTitle: 'サブエピック / 入れ子グラフを開く',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `サブエピックのグラフを開く（${total} 件中 ${closed} 件完了）`,
  dagFilterAll: (n: number) => `すべて (${n})`,
  dagFilterAllTooltip: '現在の階層深度の全ノードを表示',
  dagFilterLive: (n: number) => `稼働 (${n})`,
  dagFilterLiveTooltip: '直近7日以内に更新されたアクティブチェーンと隣接ノードのみ表示',
  dagFilterChains: 'チェーン',
  dagFilterChainsTooltip: '現在進行中（in_progress）のチェーンに接続されたノードのみ表示',
  dagFilterOpen: '未完了',
  dagFilterOpenTooltip: '完了ノードを隠し、残りの作業に集中',
  dagFilterCrit: (n: number) => `重要 (${n})`,
  dagFilterCritTooltip: '残りのクリティカルパス上のノードのみ表示',
  dagFilterStale: (n: number) => `停滞 (${n})`,
  dagFilterStaleTooltip: '7日以上更新のない停滞チェーンのみ表示',
  depthSegTitle: '階層の詳細レベル',
  depthMilestones: 'マイルストーン (L1)',
  depthMilestonesTooltip: '第1階層のサブエピックと主要マイルストーンを集約進捗で表示',
  depthAll: (n: number) => `すべて (${n})`,
  depthAllTooltip: 'すべての入れ子階層の全サブタスクを展開して表示',
  compactCardsBtn: 'コンパクト',
  compactCardsTitle: '1行表示のコンパクトカードに切り替え',
  foldClosedBtn: '完了を畳む ✓',
  foldClosedTitle: '各ウェーブ内の完了ノードをまとめて折りたたむ',
  standaloneBtn: (n: number) => `独立 (${n})`,
  standaloneTitle: '依存線のない独立タスクの表示切替',
  softEdgesBtn: (n: number) => `弱い関連 (${n})`,
  softEdgesTitle: 'ソフトリンク（related / discovered-from）を表示',
  searchNodesPlaceholder: 'ノードを検索…',
  nextMatchTitle: '次の一致へ',
  jumpActiveBtn: '🎯 稼働へ',
  jumpActiveTitle: '進行中のタスクへ移動・ズーム',
  minimapTitle: 'ミニマップ表示切替',
  zoomOutTitle: '縮小',
  zoomLevelTitle: '現在のキャンバス拡大率',
  zoomInTitle: '拡大',
  fitBtn: '全体表示',
  fitBtnTitle: 'グラフ全体を画面に収める',
  noNodesMatched: '選択したフィルタに一致するノードがありません。',
  chainFocusSummary: (up: number, down: number) => `↑ 上流 ${up} · ↓ 下流 ${down}`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `依存チェーン: 上流の前提タスク ${up} 件、下流の後続タスク ${down} 件`,
  showFullGraphBtn: '全体を表示',
  isolateChainBtn: 'チェーンを分離',
  detailsBtn: '詳細',
  clearSelectionAria: '選択解除',
  waveTitle: (n: number, hasSync: boolean) => `ウェーブ ${n}${hasSync ? ' · ⑃ マイルストーン' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `トポロジカル・ウェーブ ${waveNum}（依存深さ ${waveNum}）— 並列ブランチが合流するマイルストーンを含む`
      : `トポロジカル・ウェーブ ${waveNum} — 依存深さ ${waveNum} の並列実行ステージ`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} ノード · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `このウェーブ計 ${total} 件: ◐ ${ip} 進行中 · ○ ${r} 着手可 · ✓ ${c} 完了`,
  waveClosedStack: (count: number) => `✓ ウェーブ内の完了 +${count} 件`,
  standaloneClosedStack: (count: number) => `✓ 完了済みタスク +${count} 件`,
  showMoreBtn: '表示 ▾',
  standaloneDivider: (count: number) => `依存関係のない独立タスク (${count})`,

  liveChainsTitle: '稼働中チェーン (<7日)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ 停滞 (>7日): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: 'このエピックには現在 in_progress の課題がありません。',
  noFreshChainsShowingStale: '直近7日の更新がないため、停滞中のチェーンを表示しています。',
  unlocksCountLabel: '解放数:',
  unlocksCountTooltip: (n: number) => `このタスクを完了すると下流の ${n} 件が直接または連鎖的に解除されます`,
  remainingDepthLabel: '残り深さ:',
  remainingDepthTooltip: (n: number) => `このタスク以降に残る最長の依存鎖は ${n} ステップです`,
  startedWithOpenBlockers: '⚠ 前提未完了のまま着手',
  startedWithOpenBlockersTooltip: '警告: 上流のブロック課題が未クローズのまま進行中になっています',
  readyQueueTitle: '○ 並列着手可能キュー',
  noReadyIssues: 'ブロック解除されたオープン課題はありません。',
  milestonesTitle: '⑃ 並列分岐と合流マイルストーン',
  noMilestones: 'このグラフに分岐または合流ノードはありません。',
  milestoneBoth: '⑂⑃ 分岐 + マイルストーン',
  milestoneBothTooltip: '複数の先行ブランチを合流させ、さらに複数の並列レーンへ分岐します',
  milestoneSync: (done: number, total: number) => `⑃ マイルストーン (${done}/${total} レーン)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `合流ゲート: ${total} 本の入力ブランチ待機中（${done} 本完了）`,
  milestoneFork: (total: number) => `⑂ ${total} レーン開始`,
  milestoneForkTooltip: (total: number) => `分岐ポイント: 完了すると ${total} 本の並列レーンが開きます`,
  bottlenecksTitle: '主要ボトルネック (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `${n} 件を解放`,
  bottleneckUnlocksTooltip: (n: number) => `高影響ボトルネック: これを完了すると下流 ${n} 件が解放されます`,

  drawerAria: '課題の詳細',
  loadingIssueTitle: '課題を読み込み中…',
  closeAria: '閉じる',
  loadingFromBd: 'bd から詳細を取得中…',
  assigneeLabel: '担当:',
  createdLabel: '作成:',
  startedLabel: '開始:',
  closedLabel: '完了:',
  openAsSubEpicBtn: '↳ サブエピックとして開く（子タスクグラフ）',
  sectionDescription: '説明',
  sectionAcceptance: '受け入れ基準',
  sectionDesign: '設計 / Design',
  sectionNotes: 'メモ',
  sectionCloseReason: 'クローズ理由',
  sectionDependsOn: (n: number) => `前提依存 (${n})`,
  sectionDependents: (n: number) => `解放先 / 子タスク (${n})`,
  sendToContextBtn: 'チャットコンテキストに追加',
  discussInChatBtn: 'チャットで相談する',

  loadingPortfolioAria: 'エピック一覧を読み込み中',
  loadingEpicAria: 'エピックマップを読み込み中',
  loadingConnectingSubtitle: 'MCP ホストに接続中…',
  loadingPortfolioSubtitle: 'リポジトリ・エピック・進行中チェーンをスキャン中…',
  loadingEpicSubtitle: '依存ウェーブ・マイルストーン・クリティカルパスを計算中…',

  epicsSectionTitle: 'エピック',
  featuresSectionTitle: '機能 (Features)',
  sectionTabAll: (n: number) => `すべて (${n})`,
  sectionTabEpics: (n: number) => `エピック (${n})`,
  sectionTabFeatures: (n: number) => `機能 (${n})`,
  featureBadge: '機能',
  kpiOpenFeaturesSub: (n: number) => `· 機能 ${n}`,
  standaloneFeatureHint: '単独の機能項目 — クリックで詳細を表示',
};
