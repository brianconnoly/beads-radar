<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=ko" title="한국어로 데모 열기"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**[Beads (`bd`)](https://github.com/gastownhall/beads)를 위한 한눈에 보는 에픽 포트폴리오 레이더 및 병렬 의존성 DAG 뷰어**

AI 코딩 호스트(**Antigravity**, **OpenAI Codex**, **Claude Desktop**, **VS Code**, **Cursor**)의 **MCP App**으로 동작하며, 일반 브라우저에서도 **독립형 로컬 Web UI**로 실행됩니다.

[![CI](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)

<p>
  <a href="../../README.md">English</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">中文</a> ·
  <strong>한국어</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt.md">Português</a>
</p>

</div>

---

## 스크린샷

### 포트폴리오 레이더 — 포커스 vs 대기열, 트리형 활성 스트림 및 하위 에픽 계층
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### 규모 맵 (Squarified Treemap)
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### 대화형 병렬 의존성 DAG (2D Canvas + 노드 가상화)
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## 주요 기능

- **한눈에 보는 포트폴리오 및 포커스/대기열 분리**
  - 최근 움직임이 있는 에픽(**In Focus Now**)과 대기 중인 에픽(**Queue & Other Open**)을 분리하여 표시합니다.
  - 실시간 KPI: 열린 에픽/기능 수, `<7일` 활성 vs `>7일` 정체 작업, **14일 완료 속도 스파크라인**, 즉시 시작 가능한 작업 수, 전체 진행률.
  - **거의 완료됨(≥65%)**, **차단 작업 포함**, 우선순위(`P0–P3`) 스마트 필터 및 독립 루트 **기능(Features)** 전용 섹션을 제공합니다.
- **세 가지 포트폴리오 보기 모드**
  - **카드**: 진행률 바, 미니 실행 웨이브 스파크라인, 중첩된 하위 에픽 목록 및 활성 작업 미리보기.
  - **규모 맵(Treemap)**: 작업 규모에 비례한 타일 면적, 진행률 채움 표시 및 활성 에픽 강조.
  - **테이블**: 규모 등급(`XS`–`XL`) 배지가 포함된 정렬 가능한 계층형 트리 테이블.
- **트리 그룹화 활성 워크스트림**
  - 최상위 루트 에픽 아래로 `in_progress` 작업을 묶고 부모-자식 실행 가지를 트리 형태로 재구성합니다(**트리 / 스트립** 전환 지원).
- **고성능 2D Canvas 병렬 DAG 캔버스**
  - 토폴로지 **웨이브**, **분기점(Fork)**, **동기화 게이트/마일스톤(Sync Gate `⑃`)** 자동 감지, 임계 경로 강조, 순환 의존성 안전 처리, 소프트 의존성(`related` / `discovered-from`) 토글.
  - 부드러운 팬/줌, 2D Canvas 간선 및 미니맵 렌더링, 대규모 그래프 DOM 가상화, 검색 점프, 노드 고정 및 체인 격리 지원.
- **간편한 온보딩 및 9개 언어 지원**
  - 디스크 스냅샷 캐시를 통한 빠른 시작, `bd` 또는 `.beads` 저장소가 없을 때 단계별 설정 안내, 오프라인 **데모 모드**, 라이트/다크 테마 동기화 및 **9개 언어**(`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`) 지원.

---

## 빠른 시작

### 사전 요구 사항

- **Node.js** `20+`
- `PATH`에 설치된 **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** *(데모 모드에서는 선택 사항)*

### 1. 독립형 Web UI (모든 터미널 / 브라우저)

npm 또는 로컬 클론에서 바로 실행할 수 있습니다:

```bash
npx beads-radar --web
```

특정 Beads 프로젝트를 바로 열려면:

```bash
npx beads-radar --web --repo /path/to/your-project
```

`bd` 없이 체험하려면 브라우저 주소 끝에 `?demo=1`을 추가하세요.

---

### 2. Google Antigravity 플러그인

`dist/server.mjs`와 `dist/app.html`이 미리 빌드되어 포함되어 있으므로 별도의 `npm install` 없이 바로 사용할 수 있습니다:

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

설치 후 사이드 패널 `+` 메뉴나 사이드바에서 **Beads Radar**를 열거나 채팅으로 요청하세요:
> *"Open the visual Beads epic radar"*

대화 안에 에픽 카드를 인라인으로 임베드하려면 `show_epic_inline`을 사용하세요.

---

### 3. OpenAI Codex (CLI 및 Desktop)

**방법 A — Codex 플러그인 마켓플레이스(GitHub):**

```bash
npx codex-marketplace add brianconnoly/beads-radar --plugins
```

*(Codex CLI에서 `open_beads_radar` 호출 시 `127.0.0.1` 브라우저 Web UI가 열리도록 `.codex-plugin/plugin.json`, `.codex-plugin/mcp.json`, `--web-fallback`을 사용합니다.)*

**방법 B — Codex CLI로 MCP 서버 직접 등록:**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

또는 `~/.codex/config.toml`에 추가:

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor (MCP Apps)

`io.modelcontextprotocol/ui`를 지원하는 호스트는 대화 내에 UI를 직접 렌더링합니다:

```json
{
  "mcpServers": {
    "beads_radar": {
      "command": "npx",
      "args": ["-y", "beads-radar"]
    }
  }
}
```

*(iframe을 지원하지 않는 터미널 전용 클라이언트에서는 `args`에 `"--web-fallback"`을 추가하세요.)*

---

## CLI 및 환경 설정

```text
beads-radar [options]          MCP stdio 서버 시작 (IDE/에이전트 기본값)
beads-radar --web [options]    127.0.0.1에서 독립형 로컬 Web UI 시작 및 브라우저 열기
```

| 플래그 / 환경 변수 | 설명 |
| :--- | :--- |
| `--web` | `127.0.0.1`에서 로컬 HTTP Web UI를 시작하고 기본 브라우저로 열기 |
| `--web-fallback` | MCP stdio 모드에서 `open_beads_radar` 호출 시 로컬 Web UI를 지연 실행 |
| `--port <n>` | `--web` 서버 포트 지정 (기본값: 임의의 사용 가능한 포트) |
| `--no-open` | 브라우저 탭을 자동으로 열지 않음 |
| `--repo <path>` | `.beads`가 포함된 초기 저장소 경로 |
| `--data-dir <path>` | 상태 및 디스크 캐시 디렉터리 (기본값: `$XDG_CACHE_HOME/beads-radar` 또는 `~/.cache/beads-radar`) |
| `BEADS_SCAN_ROOTS` | 저장소 자동 탐색 루트 재정의 (기본값: `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`, 깊이 3) |

---

## 개발 및 릴리스 패키징

```bash
npm install
npm run check      # tsc --noEmit + 단위 테스트 + Vite/esbuild 프로덕션 빌드
npm run package    # release/ 폴더에 스토어용 아카이브 생성
```

Antigravity Marketplace, OpenAI Codex, npm / MCP Registry 및 `gastownhall/beads` 배포 가이드는 [docs/PUBLISHING.md](../PUBLISHING.md)를 참고하세요.

## 라이선스

[MIT](../../LICENSE) © 2026 brianconnoly
