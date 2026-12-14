# Beads Radar

Visual epic portfolio radar and parallel dependency DAG viewer for [Beads (`bd`)](https://github.com/steveyegge/beads), packaged as an MCP App plugin for Antigravity and compatible MCP hosts.

## Features

- **Bird's-eye Epic Portfolio**: Track open epics, active vs. stale (`>7d`) `in_progress` items, 24h / 7d completion velocity, unblocked ready work, and mini wave sparklines across repositories.
- **Interactive Parallel DAG Canvas**:
  - Automatic topological **waves** with **fork** and **sync-gate / milestone** detection.
  - Critical path highlighting, cycle-resilient edge rendering, and soft dependency (`related` / `discovered-from`) toggle.
  - Pan, zoom, minimap navigation, search jump, node pinning, chain isolation, and foldable closed stacks.
  - Hierarchy depth switching (`Milestones (L1)` vs `All` descendants) and sub-epic drill-down.
- **Active Chains & Milestones View**: Dedicated view for live workstreams (upstream + downstream tails), ready-to-start parallel queue, milestones, and bottlenecks.
- **Progressive Loading & Fast Cache**: Self-contained disk snapshot + compact issue cache with instant shell startup and silent background synchronization.
- **9-Language & Theme-Aware UX**: Full UI, metric tooltips, and interactive demo mode in **English, Русский, 中文, 한국어, 日本語, Français, Español, Deutsch, and Português** (with automatic host locale detection and topbar language selector), full light and dark host theming, and guided setup when `bd` or `.beads` repos are missing.

## Prerequisites

- **Node.js** `20+`
- **Beads CLI (`bd`)** installed and available in `PATH`

## Quick Install (Antigravity Plugin)

Because `dist/server.mjs` and `dist/app.html` are prebuilt and self-contained, no `npm install` is required for end users:

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

Once cloned, Antigravity discovers the plugin automatically:
- Open **Beads Radar** from the side-pane `+` menu, the global sidebar, or by asking in chat (e.g. *"Open the visual Beads epic radar"*).
- Use `show_epic_inline` to embed an epic DAG card inline inside a conversation.

## Configuration

- **Repository discovery**: By default, Beads Radar scans the current workspace directory (when not `$HOME` or `/`) along with `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, and `~/workspace` (depth 3).
- **Custom scan roots**: Set `BEADS_SCAN_ROOTS` to override the scan directories (colon-separated on macOS/Linux, semicolon-separated on Windows).
- **Manual project addition**: Click **`+ Project`** in the top bar to register any directory containing `.beads`.

## Development

```bash
npm install
npm run check      # runs typecheck + unit tests + production build
```

Individual scripts:

- `npm run typecheck` — TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run unit tests (`graph` & `beads` server logic) via `node --test`
- `npm run build` — Build self-contained `dist/app.html` (Vite singlefile) and `dist/server.mjs` (esbuild bundle)

## License

[MIT](LICENSE) © 2026 brianconnoly
