<div align="center">

<img src="assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=en" title="Try Live Demo in English"><img src="assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**Bird's-eye epic portfolio radar and parallel dependency DAG viewer for [Beads (`bd`)](https://github.com/gastownhall/beads)**

Works as an **MCP App** inside AI coding harnesses (**Antigravity**, **OpenAI Codex**, **Claude Desktop**, **VS Code**, **Cursor**) and as a **standalone local Web UI** in any browser.

[![CI](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)

<p>
  <strong>English</strong> ·
  <a href="docs/i18n/README.ru.md">Русский</a> ·
  <a href="docs/i18n/README.zh.md">中文</a> ·
  <a href="docs/i18n/README.ko.md">한국어</a> ·
  <a href="docs/i18n/README.ja.md">日本語</a> ·
  <a href="docs/i18n/README.fr.md">Français</a> ·
  <a href="docs/i18n/README.es.md">Español</a> ·
  <a href="docs/i18n/README.de.md">Deutsch</a> ·
  <a href="docs/i18n/README.pt.md">Português</a>
</p>

</div>

---

## Screenshots

### Portfolio Radar — Focus vs. Queue, Tree Active Streams & Sub-Epic Hierarchy
![Beads Radar Portfolio Overview](assets/screenshots/portfolio.png)

### Volume Map (Squarified Treemap)
![Beads Radar Volume Map](assets/screenshots/treemap.png)

### Interactive Parallel Dependency DAG (2D Canvas + Virtualized Nodes)
![Beads Radar Dependency DAG](assets/screenshots/dag.png)

---

## Key Features

- **Bird's-Eye Portfolio & Focus/Queue Split**
  - Separates actively moving epics (**In Focus Now**) from idle epics (**Queue & Other Open**).
  - Real-time KPIs: Open Epics/Features, `<7d` Active vs. `>7d` Stale tasks, **14-day Velocity Sparkline**, Ready-to-Start unblocked work, and overall completion.
  - Smart filters for **Almost Done (`≥65%`)**, **Blocked**, **Priority (`P0–P3`)**, and **Standalone Root Features** (shown in a dedicated **Features** section).
- **Three Portfolio View Modes**
  - **Cards**: rich progress bars, mini execution wave sparklines, nested sub-epic summaries, and active stream snippets.
  - **Volume Map**: squarified treemap sized by task scope with completion fill and active-work highlights.
  - **Table**: compact, sortable hierarchical tree table with scope tier badges (`XS`–`XL`).
- **Tree-Grouped Active Workstreams**
  - Groups `in_progress` tasks under their top root epic and reconstructs nested parent-child execution branches (switchable between **Tree** and flat **Strip** views).
- **High-Performance Parallel DAG Canvas**
  - Automatic topological **waves**, **Fork** detection, **Sync Gate / Milestone** convergence (`⑃`), critical path highlighting, cycle-resilient edge routing, and soft dependency (`related` / `discovered-from`) toggles.
  - Smooth pan/zoom, live 2D Canvas edge rendering & minimap, viewport DOM virtualization for large graphs, search jump, node pinning, chain isolation, and sub-epic drill-down.
- **Zero-Friction Onboarding & Multi-Language UX**
  - Progressive startup with disk snapshot caching, guided setup when `bd` or `.beads` repos are missing, interactive offline **Demo Mode**, light/dark theme sync, and **9 built-in languages** (`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`).

---

## Quick Start

### Prerequisites

- **Node.js** `20+`
- **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** installed and available in `PATH` *(optional for interactive Demo Mode)*

### 1. Standalone Web UI (Any Terminal / Browser)

Run immediately from npm or a local clone:

```bash
npx beads-radar --web
```

Or open a specific Beads project directly:

```bash
npx beads-radar --web --repo /path/to/your-project
```

To explore with zero setup or without `bd`, append `?demo=1` in your browser once the server starts.

---

### 2. Google Antigravity Plugin

Because `dist/server.mjs` and `dist/app.html` are prebuilt and self-contained, cloning requires zero `npm install`:

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

Once installed, open **Beads Radar** from the side-pane `+` menu, the sidebar, or ask the agent:
> *"Open the visual Beads epic radar"*

Or embed an epic inline in chat via `show_epic_inline`.

---

### 3. OpenAI Codex (CLI & Desktop)

**Option A — Codex Plugin Marketplace (GitHub):**

```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

Restart the ChatGPT desktop app after installation. In Codex, open **Beads Radar** from the left sidebar or the conversation’s side panel. For a terminal-only setup that opens a browser, use option B.

**Option B — Register MCP server directly via Codex CLI:**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

Or add to `~/.codex/config.toml`:

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor (MCP Apps)

MCP hosts supporting `io.modelcontextprotocol/ui` render the interactive UI natively inline:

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

*(For terminal-only hosts without iframe rendering, pass `"--web-fallback"` in `args`.)*

---

## CLI & Configuration

```text
beads-radar [options]          Start MCP stdio server (default for IDE/agent harnesses)
beads-radar --web [options]    Start standalone local Web UI on 127.0.0.1 and open browser
```

| Flag / Env | Description |
| :--- | :--- |
| `--web` | Start local HTTP Web UI on `127.0.0.1` and open in default browser |
| `--web-fallback` | In MCP stdio mode, lazily start the local Web UI when `open_beads_radar` is called |
| `--port <n>` | Custom port for `--web` (default: random ephemeral port) |
| `--no-open` | Do not auto-open a browser tab |
| `--repo <path>` | Initial repository folder containing `.beads` |
| `--data-dir <path>` | Directory for state & disk cache (default: `$XDG_CACHE_HOME/beads-radar` or `~/.cache/beads-radar`) |
| `BEADS_SCAN_ROOTS` | Override auto-discovery roots (defaults to `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`, depth 3) |

---

## Development & Release Packaging

```bash
npm install
npm run check      # runs tsc --noEmit + unit tests + Vite/esbuild production builds
npm run package    # creates store-ready archives in release/
```

See [docs/PUBLISHING.md](docs/PUBLISHING.md) for store submission steps (Antigravity Agent Marketplace, OpenAI Codex, npm / MCP Registry, and `gastownhall/beads` `COMMUNITY_TOOLS.md`).

## License

[MIT](LICENSE) © 2026 brianconnoly
