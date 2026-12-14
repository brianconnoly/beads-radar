import type { EffectiveStatus } from '../types.js';
import type { Messages } from './types.js';

export const KO: Messages = {
  overviewBtn: '에픽 목록',
  mapPrefix: '맵:',
  repoSelectAria: 'Beads 저장소',
  repoDbErrorOption: '(⚠ DB 오류 — 재시도)',
  repoSummaryOption: (openEpics: number, activeTasks: number) =>
    `(${openEpics} 에픽 · ⚡${activeTasks})`,
  addProjectBtn: '+ 프로젝트',
  addProjectTitle: '.beads가 포함된 프로젝트 폴더 추가',
  addProjectPlaceholder: '/path/to/my-project (.beads 포함 디렉터리)',
  openBtn: '열기',
  cancelBtn: '취소',
  autoBtn: '자동',
  autoActiveBtn: '⟳ 자동 (30초)',
  autoTitle: '30초마다 자동 새로고침',
  refreshBtn: '↻ 새로고침',
  refreshingBtn: '불러오는 중…',
  syncingBtn: '⟳ 동기화 중…',
  langToggleTitle: '인터페이스 언어',
  generatedAtTooltip: '이 스냅샷을 마지막으로 불러오거나 동기화한 시각',
  cachedWarning: (msg: string) => `캐시된 스냅샷 표시 중 (${msg})`,
  cancelledError: (reason: string) => `실행이 취소됨: ${reason}`,
  emptyNoData: 'Beads 데이터가 없습니다.',
  emptyConnecting: '호스트에 연결 중…',
  discussPrompt: (id: string, title: string, status: string) =>
    `Beads 이슈 ${id} ("${title}", 상태: ${status})에 대해 논의해 봅시다.`,

  copyBtn: '복사',
  copiedBtn: '복사됨 ✓',
  bdNotFoundStep: '1/2단계 · Beads CLI 설치',
  bdNotFoundTitle: 'Beads CLI (bd)를 찾을 수 없습니다',
  bdNotFoundDesc:
    'Beads Radar는 bd CLI로 이슈 그래프를 읽습니다. 아래 명령어 중 하나로 Beads를 설치한 뒤 "다시 확인"을 누르세요.',
  tabMacos: 'macOS',
  tabLinux: 'Linux',
  tabWindows: 'Windows',
  tabNpm: 'npm',
  tabGo: 'Go',
  cmdBrewCaption: 'Homebrew (macOS / Linux 권장)',
  cmdScriptCaption: '빠른 설치 스크립트 (macOS / Linux)',
  cmdNpmCaption: 'npm 전역 CLI 패키지',
  cmdGoCaption: 'Go 툴체인 (Linux / macOS / Windows)',
  cmdWindowsHint: '위의 Go / npm 탭으로 설치하거나 WSL / Git Bash를 사용하세요.',
  checkAgainBtn: '다시 확인',
  checkingEnvBtn: '확인 중…',
  askAgentInstallBtn: '에이전트에게 Beads 설치 요청',
  askAgentInstallPrompt:
    '내 시스템에 Beads CLI (bd)가 설치되어 있지 않거나 PATH에 없습니다. `bd` 설치 및 `bd --version` 확인을 도와주세요.',
  tryDemoBtn: '대화형 데모 체험하기',
  beadsDocsBtn: 'Beads 문서 ↗',
  troubleshootTitle: '이미 bd를 설치했는데도 인식되지 않나요?',
  troubleshootPathHint: (isWin: boolean) =>
    isWin
      ? 'bd.exe가 PATH에 있는지 확인(`where bd`)하고, 방금 PATH를 수정했다면 IDE를 재시작하세요.'
      : 'bd가 PATH에 있는지(`which bd`) 또는 `~/.local/bin`, `/opt/homebrew/bin`, `~/go/bin`, `~/.cargo/bin`에 있는지 확인하세요.',
  searchedPathsLabel: '검색한 경로:',

  noReposStep: '2/2단계 · Beads 프로젝트 연결',
  bdReadyBadge: (version: string | null) =>
    version ? `✓ Beads CLI 준비됨 (${version})` : '✓ Beads CLI 준비됨',
  noReposTitle: 'Beads 저장소를 찾을 수 없습니다',
  noReposDesc: 'bd CLI는 설치되어 있지만 기본 스캔 경로에서 `.beads` 폴더를 찾지 못했습니다.',
  initCardTitle: '프로젝트에 Beads 초기화',
  initCardDesc: '저장소 루트에서 실행해 `.beads`와 첫 번째 에픽을 생성하세요:',
  askAgentInitBtn: '에이전트에게 bd init 실행 요청',
  askAgentInitPrompt:
    'Beads (`bd`)가 설치되어 있습니다. 현재 프로젝트 폴더에 `bd init`을 실행하고 필요하면 첫 에픽을 만들어 주세요.',
  openCardTitle: '기존 프로젝트 열기',
  openCardDesc: '이미 `.beads` 디렉터리가 있는 폴더 경로를 입력하세요:',
  rescanBtn: '다시 스캔',
  scanRootsDetailsTitle: '스캔된 폴더 및 BEADS_SCAN_ROOTS 설정',
  scanRootsCustomLabel: '사용자 지정 BEADS_SCAN_ROOTS 활성:',
  scanRootsDefaultLabel: '기본 스캔 루트 (깊이 3):',
  scanRootsEnvTip: '팁: 환경 변수 `BEADS_SCAN_ROOTS`를 설정해 자동 탐색 경로를 지정할 수 있습니다.',
  addProjectNowBtn: '프로젝트 경로 추가…',

  createFirstEpicLabel: '빠른 시작 — 첫 번째 에픽 만들기:',
  askAgentCreateEpicsBtn: '에이전트에게 이슈를 에픽으로 정리 요청',
  askAgentCreateEpicsPrompt:
    '이 저장소에 상위 에픽이 없는 이슈들이 있습니다. 검토해서 에픽별로 정리해 주세요.',

  dbErrorTitle: 'Beads 데이터베이스를 읽지 못했습니다',
  dbErrorDesc:
    '선택한 저장소의 이슈를 불러오지 못했습니다. 보통 `.beads` 잠금, 손상 또는 스키마 불일치 때문입니다.',
  dbErrorDetailsTitle: '오류 세부 정보',
  dbErrorDoctorHint: '저장소 폴더에서 DB 진단을 실행하세요:',
  askAgentDiagnoseBtn: '에이전트와 오류 진단',
  askAgentDiagnosePrompt: (repo: string, err: string) =>
    `Beads Radar가 "${repo}"를 불러오는 중 오류가 발생했습니다: "${err}". \`bd doctor\` 등으로 진단하고 해결을 도와주세요.`,
  switchRepoLabel: '다른 저장소로 전환:',

  demoBannerText: '대화형 데모 모드 — 샘플 Beads 데이터를 탐색 중 (bd CLI 불필요)',
  exitDemoBtn: '데모 종료',

  helpBtnTitle: '도움말 및 환경 진단',
  helpModalTitle: 'Beads Radar — 도움말 및 진단',
  helpEnvSection: '실행 환경',
  helpOsLabel: '플랫폼',
  helpBdLabel: 'Beads CLI',
  helpBdMissing: 'PATH에서 찾을 수 없음',
  helpScanRootsLabel: '스캔 루트',
  helpControlsSection: 'DAG 맵 조작법',
  helpCtrlZoom: '커서 중심 확대 / 축소',
  helpCtrlZoomKeys: '휠 / 핀치',
  helpCtrlPan: '웨이브와 레인 이동',
  helpCtrlPanKeys: '캔버스 드래그',
  helpCtrlPin: '상위·하위 의존 체인 집중 보기',
  helpCtrlPinKeys: '노드 클릭',
  helpCtrlDrawer: '이슈 상세 및 의존성 열기',
  helpCtrlDrawerKeys: '더블클릭 / ℹ',
  helpCtrlSearch: '일치하는 노드로 이동',
  helpCtrlSearchKeys: '검색 + Enter',
  helpLinksSection: '리소스 및 데모',
  helpRadarRepoBtn: 'Beads Radar GitHub ↗',
  retryBtn: '다시 시도',

  statusClosed: '완료',
  statusInProgress: '진행 중',
  statusReady: '대기 완료',
  statusEpicOpen: '열림',
  statusBlocked: '차단됨',
  statusDeferred: '보류',
  statusStale: '정체',
  priorityTooltip: (p: number) => {
    if (p === 0) return '우선순위 P0 — 긴급 / 즉시 해결 필요';
    if (p === 1) return '우선순위 P1 — 높음';
    if (p === 2) return '우선순위 P2 — 보통 (기본)';
    if (p === 3) return '우선순위 P3 — 낮음';
    return `우선순위 P${p} — 백로그`;
  },
  statusTooltip: (status: EffectiveStatus, stale?: boolean, isEpic?: boolean) => {
    if (status === 'in_progress' && stale) {
      return '정체됨: in_progress 상태이지만 7일 이상 업데이트가 없음';
    }
    if (isEpic && status === 'ready') {
      return '열린 에픽: 진행 중이거나 완료 대기 중';
    }
    switch (status) {
      case 'closed':
        return '완료: 작업이 닫힘';
      case 'in_progress':
        return '진행 중: 현재 활발히 작업 중';
      case 'ready':
        return '시작 가능: 선행 차단 작업이 모두 완료됨';
      case 'blocked':
        return '차단됨: 열려 있는 선행 의존 작업 완료를 기다리는 중';
      case 'deferred':
        return '보류: 나중에 처리하도록 미뤄짐';
      default:
        return String(status);
    }
  },
  freshnessUpdatedAgo: (age: string) => `${age} 전 업데이트`,
  freshnessStaleFor: (age: string) => `${age} 동안 업데이트 없이 진행 중`,
  freshnessLastActivity: (age: string) => `마지막 활동: ${age} 전`,
  progressTitle: (closed: number, total: number) =>
    `진행률 막대: 전체 ${total}건 중 ${closed}건 완료 (초록=완료, 파랑=진행 중, 노랑=시작 가능, 빨강=차단, 보라=보류)`,
  progressPctTooltip: (pct: number, closed: number, total: number) =>
    `완료율: ${pct}% (${total}개 중 ${closed}개 닫힘)`,
  legendInProgressTooltip: (n: number) => `◐ 진행 중: 현재 활성 이슈 ${n}개`,
  legendReadyTooltip: (n: number) => `○ 시작 가능: 차단 없는 이슈 ${n}개`,
  legendBlockedTooltip: (n: number) => `● 차단됨: 선행 작업 대기 중 ${n}개`,
  miniWaveTitle: '실행 웨이브 미리보기 (왼쪽→오른쪽): 초록=완료, 파랑=진행, 노랑=대기, 빨강=차단',
  miniWaveColTooltip: (
    waveNum: number,
    closed: number,
    inProgress: number,
    ready: number,
    blocked: number,
  ) =>
    `웨이브 ${waveNum}: ✓ ${closed} 완료 · ◐ ${inProgress} 진행 · ○ ${ready} 준비 · ● ${blocked} 차단`,

  kpiOpenEpics: '열린 에픽',
  kpiWithActivity: (n: number) => `활성: ${n}`,
  kpiOpenEpicsTooltip: '저장소의 미완료 에픽 총수와 현재 활성 작업이 있는 에픽 수',
  kpiLiveInProgress: '활성 진행 (<7일)',
  kpiLiveSub: (last24h: number, stale: number) => `24시간 ${last24h} · ⏳ ${stale} 정체`,
  kpiLiveInProgressTooltip:
    '최근 7일 이내 업데이트된 진행 중 작업 수(아래 24시간 내) vs 7일 이상 멈춘 작업 수',
  kpiVelocity7d: '7일 처리량',
  kpiClosed24h: (n: number) => `24시간 내 +${n} 완료`,
  kpiVelocity7dTooltip: '열린 에픽에서 최근 7일(및 24시간) 동안 완료된 작업 수',
  kpiReadyToStart: '시작 가능',
  kpiBlockedSub: (n: number) => `차단 없음 · ● ${n} 차단됨`,
  kpiReadyToStartTooltip: '선행 차단 없이 바로 병렬로 시작할 수 있는 작업 수 vs 차단된 작업 수',
  kpiOverallProgress: '열린 에픽 전체 진행률',
  kpiTasksCount: (closed: number, total: number) => `${closed} / ${total} 이슈`,
  kpiOverallProgressTooltip: '열린 에픽에 속한 전체 작업의 합산 완료율',
  liveParallelTitle: '현재 작업 중 (병렬 워크스트림)',
  streamsLiveBtn: (n: number) => `활성 (${n})`,
  streamsLiveTooltip: '최근 7일 내 업데이트된 작업만 표시',
  streamsAllBtn: (n: number) => `전체 (${n})`,
  streamsAllTooltip: '정체된 작업(>7일)을 포함한 모든 진행 중 작업 표시',
  streamsHint: '작업을 클릭하면 해당 에픽의 체인으로 이동합니다',
  blockerTag: '⚠ 선행 미완료',
  blockerTagTooltip: '선행 차단 이슈가 아직 열려 있지만 in_progress 상태로 표시됨',
  searchEpicsPlaceholder: 'ID, 제목, 라벨 또는 담당자로 에픽 검색…',
  filterLiveOnly: '활성 (<7일)',
  filterLiveOnlyTooltip: '최근 7일 내 업데이트나 완료가 있었던 에픽',
  filterAllOpen: '열림',
  filterAllOpenTooltip: '닫히지 않은 모든 에픽',
  filterWithStale: '진행/정체 포함',
  filterWithStaleTooltip: 'in_progress 작업이 하나라도 있는 에픽(7일 이상 정체 포함)',
  filterWithClosed: '완료 포함',
  filterWithClosedTooltip: '열린 에픽과 완료된 에픽 모두 표시',
  prioFilterAria: '우선순위 필터',
  allPriorities: '모든 우선순위',
  noEpicsInRepoTitle: '이 저장소에 아직 에픽이 없습니다',
  noEpicsInRepoDesc: (totalIssues: number) =>
    totalIssues > 0
      ? `상위 에픽이 없는 이슈 ${totalIssues}개를 찾았습니다. Beads에서 에픽(bd create --type=epic)을 만들면 진행률과 의존성 웨이브를 볼 수 있습니다.`
      : '이 .beads 저장소에 아직 에픽이나 이슈가 없습니다.',
  noEpicsMatched: '현재 필터와 일치하는 에픽이 없습니다.',
  resetFiltersBtn: '필터 초기화',
  subEpicTitle: (id: string) => `${id} 하위의 서브 에픽`,
  closed7dPill: (n: number) => `+${n} ✓ / 7일`,
  closed24hTooltip: (n: number) => `24시간 내 +${n}`,
  closed7dTooltip: (n7d: number, n24h: number) =>
    `속도: 최근 7일간 ${n7d}건 완료 (24시간 내 +${n24h})`,
  liveCountPill: (n: number) => `⚡ ${n} 활성`,
  liveCountTooltip: (n: number) => `최근 7일 내 업데이트된 진행 중 작업 ${n}개`,
  staleCountPill: (n: number) => `⏳ ${n} 정체`,
  staleCountTooltip: (n: number) => `7일 이상 업데이트가 없는 진행 중 작업 ${n}개`,
  readyCountPill: (n: number) => `○ ${n} 준비`,
  readyCountTooltip: (n: number) => `병렬로 바로 시작 가능한 미차단 작업 ${n}개`,
  maxWaveTitle: '최대 병렬 폭: 단일 웨이브에서 동시에 진행 가능한 최대 작업 수',
  maxWavePill: (n: number) => `∥ 최대 ${n} 레인`,
  syncGatesTitle: '합류 지점 / 마일스톤 (Sync Gates): 병렬 분기가 모이는 지점',
  syncGatesPill: (n: number) => `⑃ ${n} 마일스톤`,
  unassigned: '담당자 없음',
  updatedPrefix: (date: string) => `업데이트 ${date}`,
  updatedDateTooltip: '이 에픽 내 가장 최근 작업 업데이트 날짜',

  backToPortfolio: '← 모든 에픽',
  dagMapTab: 'DAG 맵',
  dagMapTabTooltip: '실행 웨이브별로 배치된 대화형 의존성 그래프',
  chainsMilestonesTab: (n: number) => `활성 체인 및 마일스톤 (${n})`,
  chainsMilestonesTabTooltip: '활성 워크스트림, 대기열, 마일스톤, 병목 목록 보기',
  expandHeaderTitle: '에픽 요약 펼치기',
  collapseHeaderTitle: '헤더를 한 줄로 접기',
  expandHeaderBtn: '▼ 자세히',
  collapseHeaderBtn: '▲ 접기',
  liveHeaderPill: (n: number) => `⚡ ${n} 활성`,
  closed7dHeaderPill: (n: number) => `7일 +${n} ✓`,
  epicCompactProgressTooltip: (pct: number, closed: number, total: number) =>
    `에픽 완료율: ${pct}% (${total}개 중 ${closed}개 완료)`,
  epicLivePill: '⚡ 활성 (<7일):',
  epicLivePillTooltip: (n7d: number, n24h: number) =>
    `7일 이내 활동이 있는 진행 중 작업 ${n7d}개 (24시간 내 ${n24h}개)`,
  in24hParen: (n: number) => ` (24시간 ${n})`,
  epicStalePill: '⏳ 정체 (>7일):',
  epicStalePillTooltip: (n: number) => `7일 넘게 업데이트가 없는 진행 중 작업 ${n}개`,
  epicReadyPill: '○ 준비:',
  epicReadyPillTooltip: (n: number) => `선행 차단 없이 바로 시작 가능한 작업 ${n}개`,
  epicWaveWidthPill: '∥ 최대 레인:',
  epicWaveWidthTooltip: (n: number) => `가장 넓은 웨이브에서 동시 실행 가능한 최대 작업 수: ${n}`,
  epicMilestonesPrefix: '마일스톤:',
  epicForkCountTooltip: (n: number) => `분기점 (⑂ Fork): 2개 이상 병렬 경로로 갈라지는 노드 ${n}개`,
  epicSyncGateCountTooltip: (n: number) => `합류 마일스톤 (⑃ Sync Gate): 2+ 분기가 모이는 노드 ${n}개`,
  epicCritPathPill: '★ 임계 경로:',
  epicCritPathTooltip: (n: number) => `남은 임계 경로 길이: 가장 긴 미완료 체인 ${n}단계`,
  epicTreePill: '트리:',
  epicTreeTooltip: (n: number) => `중첩 서브 에픽과 하위 작업 포함한 전체 후손 수: ${n}`,

  staleInProgressTitle: '정체됨: 7일 이상 업데이트 없음',
  openIssueDetailTitle: '이슈 상세 열기',
  subtasksTitle: (c: number, ip: number, r: number, b: number) =>
    `하위 작업: ${c} ✓ 완료 · ${ip} ◐ 진행 · ${r} ○ 준비 · ${b} ● 차단`,
  nodeForkTooltip: '분기 노드 (Fork): 이 작업이 끝나면 2개 이상의 병렬 분기가 열립니다',
  nodeSyncGateTooltip: (ready: number, total: number) =>
    `마일스톤 (합류 게이트): 들어오는 ${total}개 병렬 분기 중 ${ready}개 완료`,
  critBadge: '★ 핵심',
  nodeCritPathTooltip: '임계 경로 포함: 이 작업이 지연되면 에픽 전체 완료가 늦어집니다',
  externalBlockersTitle: (ids: string) => `현재 에픽 외부의 차단 이슈: ${ids}`,
  drillIntoTitle: '서브 에픽 / 하위 그래프 열기',
  drillIntoDetailedTitle: (closed: number, total: number) =>
    `하위 에픽 그래프 열기 (${total}개 중 ${closed}개 완료)`,
  dagFilterAll: (n: number) => `전체 (${n})`,
  dagFilterAllTooltip: '선택한 계층 깊이의 모든 노드 표시',
  dagFilterLive: (n: number) => `활성 (${n})`,
  dagFilterLiveTooltip: '최근 7일 내 업데이트된 체인과 인접 노드만 표시',
  dagFilterChains: '체인',
  dagFilterChainsTooltip: '현재 진행 중인 체인에 연결된 노드만 표시',
  dagFilterOpen: '미완료',
  dagFilterOpenTooltip: '완료된 노드를 숨기고 남은 작업에 집중',
  dagFilterCrit: (n: number) => `임계 (${n})`,
  dagFilterCritTooltip: '남은 임계 경로상의 노드만 표시',
  dagFilterStale: (n: number) => `정체 (${n})`,
  dagFilterStaleTooltip: '7일 이상 업데이트 없는 정체 체인만 표시',
  depthSegTitle: '계층 상세 수준',
  depthMilestones: '마일스톤 (L1)',
  depthMilestonesTooltip: '상위 서브 에픽과 직접 마일스톤을 요약 진행률과 함께 표시',
  depthAll: (n: number) => `전체 (${n})`,
  depthAllTooltip: '모든 중첩 수준의 하위 작업을 펼쳐서 표시',
  compactCardsBtn: '조밀하게',
  compactCardsTitle: '한 줄 요약 노드 카드 사용',
  foldClosedBtn: '완료 접기 ✓',
  foldClosedTitle: '각 웨이브 내 완료된 노드를 접어 요약 표시',
  standaloneBtn: (n: number) => `단독 (${n})`,
  standaloneTitle: '의존 연결이 없는 독립 작업 표시 전환',
  softEdgesBtn: (n: number) => `약한 연결 (${n})`,
  softEdgesTitle: '약한 연결선(related / discovered-from) 표시',
  searchNodesPlaceholder: '노드 검색…',
  nextMatchTitle: '다음 검색 결과',
  jumpActiveBtn: '🎯 활성으로',
  jumpActiveTitle: '진행 중인 작업 위치로 이동',
  minimapTitle: '미니맵 켜기/끄기',
  zoomOutTitle: '축소',
  zoomLevelTitle: '현재 캔버스 확대 비율',
  zoomInTitle: '확대',
  fitBtn: '맞춤',
  fitBtnTitle: '전체 그래프를 화면에 맞추기',
  noNodesMatched: '선택한 필터와 일치하는 노드가 없습니다.',
  chainFocusSummary: (up: number, down: number) => `↑ 상위 ${up} · ↓ 하위 ${down}`,
  chainFocusSummaryTooltip: (up: number, down: number) =>
    `연결 체인: 선행 작업 ${up}개(상위), 후속 의존 작업 ${down}개(하위)`,
  showFullGraphBtn: '전체 그래프 보기',
  isolateChainBtn: '체인만 보기',
  detailsBtn: '상세',
  clearSelectionAria: '선택 해제',
  waveTitle: (n: number, hasSync: boolean) => `웨이브 ${n}${hasSync ? ' · ⑃ 마일스톤' : ''}`,
  waveHeaderTooltip: (waveNum: number, hasSync: boolean) =>
    hasSync
      ? `위상 웨이브 ${waveNum} (의존 깊이 ${waveNum}) — 병렬 분기가 모이는 마일스톤 포함`
      : `위상 웨이브 ${waveNum} — 의존 깊이 ${waveNum}의 병렬 실행 단계`,
  waveSummary: (total: number, ip: number, r: number, c: number) =>
    `${total} 노드 · ◐ ${ip} · ○ ${r} · ✓ ${c}`,
  waveSummaryTooltip: (total: number, ip: number, r: number, c: number) =>
    `이 웨이브 총 ${total}개: ◐ ${ip} 진행 중 · ○ ${r} 준비 · ✓ ${c} 완료`,
  waveClosedStack: (count: number) => `✓ 웨이브 내 완료 +${count}건`,
  standaloneClosedStack: (count: number) => `✓ 완료된 작업 +${count}건`,
  showMoreBtn: '펼치기 ▾',
  standaloneDivider: (count: number) => `의존 관계가 없는 독립 작업 (${count})`,

  liveChainsTitle: '활성 실행 체인 (<7일)',
  staleChainsBtn: (count: number, open: boolean) => `⏳ 정체 (>7일): ${count} ${open ? '▾' : '▸'}`,
  noActiveChains: '이 에픽에는 현재 in_progress 이슈가 없습니다.',
  noFreshChainsShowingStale: '최근 7일 내 업데이트된 작업이 없어 정체된 체인을 표시합니다.',
  unlocksCountLabel: '잠금 해제:',
  unlocksCountTooltip: (n: number) => `이 작업을 완료하면 하위 작업 ${n}개가 직간접적으로 열립니다`,
  remainingDepthLabel: '남은 깊이:',
  remainingDepthTooltip: (n: number) => `이 작업 이후 남은 최장 의존 체인은 ${n}단계입니다`,
  startedWithOpenBlockers: '⚠ 선행 작업 미완료 상태로 시작됨',
  startedWithOpenBlockersTooltip: '주의: 선행 차단 작업이 아직 닫히지 않았는데 진행 중으로 표시됨',
  readyQueueTitle: '○ 병렬 시작 가능 대기열',
  noReadyIssues: '차단 해제된 열린 이슈가 없습니다.',
  milestonesTitle: '⑃ 병렬 분기 및 합류 마일스톤',
  noMilestones: '이 그래프에는 분기 또는 합류 노드가 없습니다.',
  milestoneBoth: '⑂⑃ 분기 + 마일스톤',
  milestoneBothTooltip: '여러 선행 분기를 합류시킨 뒤 다시 여러 병렬 레인으로 분기합니다',
  milestoneSync: (done: number, total: number) => `⑃ 마일스톤 (${done}/${total} 레인)`,
  milestoneSyncTooltip: (done: number, total: number) =>
    `합류 게이트: 들어오는 ${total}개 분기 대기 중 (${done}개 완료)`,
  milestoneFork: (total: number) => `⑂ ${total}개 레인 시작`,
  milestoneForkTooltip: (total: number) => `분기 지점: 완료 시 ${total}개의 병렬 레인이 열립니다`,
  bottlenecksTitle: '핵심 병목 노드 (Bottlenecks)',
  bottleneckUnlocks: (n: number) => `${n}개 해제`,
  bottleneckUnlocksTooltip: (n: number) => `핵심 병목: 이 이슈를 닫으면 하위 ${n}개 작업이 풀립니다`,

  drawerAria: '이슈 상세 정보',
  loadingIssueTitle: '이슈 불러오는 중…',
  closeAria: '닫기',
  loadingFromBd: 'bd에서 세부 정보를 불러오는 중…',
  assigneeLabel: '담당자:',
  createdLabel: '생성:',
  startedLabel: '시작:',
  closedLabel: '완료:',
  openAsSubEpicBtn: '↳ 서브 에픽으로 열기 (하위 의존성 그래프)',
  sectionDescription: '설명',
  sectionAcceptance: '인수 조건',
  sectionDesign: '설계 / Design',
  sectionNotes: '메모',
  sectionCloseReason: '완료 사유',
  sectionDependsOn: (n: number) => `선행 의존성 (${n})`,
  sectionDependents: (n: number) => `해제 대상 / 하위 작업 (${n})`,
  sendToContextBtn: '채팅 컨텍스트에 추가',
  discussInChatBtn: '채팅에서 논의하기',

  loadingPortfolioAria: '에픽 포트폴리오 불러오는 중',
  loadingEpicAria: '에픽 맵 불러오는 중',
  loadingConnectingSubtitle: 'MCP 호스트에 연결 중…',
  loadingPortfolioSubtitle: '저장소, 에픽 및 병렬 워크스트림 스캔 중…',
  loadingEpicSubtitle: '의존성 웨이브, 마일스톤 및 임계 경로 계산 중…',

  epicsSectionTitle: '에픽',
  featuresSectionTitle: '기능 (Features)',
  sectionTabAll: (n: number) => `전체 (${n})`,
  sectionTabEpics: (n: number) => `에픽 (${n})`,
  sectionTabFeatures: (n: number) => `기능 (${n})`,
  featureBadge: '기능',
  kpiOpenFeaturesSub: (n: number) => `· 기능 ${n}`,
  standaloneFeatureHint: '독립 기능 — 클릭하여 상세 보기',
};
