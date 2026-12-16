<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=de" title="Demo auf Deutsch öffnen"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**Übersichtlicher Epic-Portfolio-Radar und paralleler Abhängigkeits-DAG-Viewer für [Beads (`bd`)](https://github.com/gastownhall/beads)**

Läuft als **MCP App** in KI-Coding-Hosts (**Antigravity**, **OpenAI Codex**, **Claude Desktop**, **VS Code**, **Cursor**) sowie als **eigenständige lokale Web-UI** in jedem Browser.

[![CI](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)

<p>
  <a href="../../README.md">English</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <strong>Deutsch</strong> ·
  <a href="README.pt.md">Português</a>
</p>

</div>

---

## Screenshots

### Portfolio-Radar — Fokus vs. Warteschlange, Baum-Streams & Unter-Epic-Hierarchie
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### Volumenkarte (Squarified Treemap)
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### Interaktiver paralleler Abhängigkeits-DAG (2D-Canvas + Virtualisierung)
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## Hauptfunktionen

- **Portfolio-Übersicht mit Fokus / Warteschlange**
  - Trennt aktiv voranschreitende Epics (**In Focus Now**) von ruhenden Epics (**Queue & Other Open**).
  - Live-KPIs: offene Epics & Features, aktive (`<7T`) vs. veraltete (`>7T`) Aufgaben, **14-Tage-Velocity-Sparkline**, sofort startbare Aufgaben und Gesamtfortschritt.
  - Smart-Filter für **Fast fertig (`≥65%`)**, **Blockiert**, Priorität (`P0–P3`) sowie ein eigener Bereich für eigenständige **Features**.
- **Drei Portfolio-Ansichtsmodi**
  - **Karten**: segmentierte Fortschrittsbalken, Mini-Wellen-Sparklines, verschachtelte Unter-Epics und aktive Aufgaben.
  - **Volumenkarte (Treemap)**: Kachelgröße proportional zum Aufgabenumfang mit Fortschrittsfüllung und Aktiv-Hervorhebung.
  - **Tabelle**: kompakte, sortierbare Hierarchie-Tabelle mit Größenstufen (`XS`–`XL`).
- **Baumgruppierte aktive Workstreams**
  - Bündelt `in_progress`-Aufgaben unter ihrem obersten Root-Epic und bildet verschachtelte Eltern-Kind-Zweige ab (**Baum / Leiste**).
- **Performanter 2D-Canvas-DAG für parallele Abhängigkeiten**
  - Automatische topologische **Wellen**, **Fork**-Erkennung, **Sync-Gate-/Meilenstein-Knoten (`⑃`)**, Kritischer-Pfad-Hervorhebung, zyklenfeste Darstellung und Umschalten weicher Beziehungen (`related` / `discovered-from`).
  - Flüssiges Pan & Zoom, 2D-Canvas für Kanten und Minimap, DOM-Virtualisierung für große Graphen, Suchsprung, Node-Pinning und Kettenisolation.
- **Schnellstart & 9 Sprachen**
  - Sofortstart durch Festplatten-Snapshot-Cache, Einrichtungsassistent bei fehlendem `bd` oder `.beads`, interaktiver **Demo-Modus**, automatisches Hell/Dunkel-Theme und **9 Sprachen** (`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`).

---

## Schnellstart

### Voraussetzungen

- **Node.js** `20+`
- **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** im `PATH` *(optional für den Demo-Modus)*

### 1. Eigenständige Web-UI (beliebiges Terminal / Browser)

```bash
npx beads-radar --web
```

Oder direkt für ein bestimmtes Beads-Projekt:

```bash
npx beads-radar --web --repo /path/to/your-project
```

Für eine Vorschau ohne `bd` einfach `?demo=1` an die Browser-URL anhängen.

---

### 2. Google Antigravity Plugin

Da `dist/server.mjs` und `dist/app.html` bereits vorkompiliert sind, ist kein `npm install` nötig:

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

Öffne **Beads Radar** danach über das `+`-Menü der Seitenleiste, die globale Sidebar oder per Chat-Anfrage:
> *"Open the visual Beads epic radar"*

Mit `show_epic_inline` lässt sich ein Epic-DAG direkt im Chat einbetten.

---

### 3. OpenAI Codex (CLI & Desktop)

**Option A — Codex Plugin-Marketplace (GitHub):**

```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

Starten Sie die ChatGPT-Desktop-App nach der Installation neu. Öffnen Sie **Beads Radar** in Codex über die linke Seitenleiste oder die Seitenleiste des Chats. Für das Terminal mit Browseransicht wählen Sie Option B.

**Option B — Direkt über die Codex CLI registrieren:**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

Oder in `~/.codex/config.toml` eintragen:

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor (MCP Apps)

Hosts mit `io.modelcontextprotocol/ui`-Unterstützung rendern die Oberfläche direkt inline:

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

*(Für reine Terminal-Clients ohne iframe `"--web-fallback"` in `args` ergänzen.)*

---

## CLI & Konfiguration

```text
beads-radar [options]          Startet den MCP-stdio-Server (Standard für IDEs/Agents)
beads-radar --web [options]    Startet die lokale Web-UI auf 127.0.0.1 im Browser
```

| Flag / Env | Beschreibung |
| :--- | :--- |
| `--web` | Lokale HTTP-Web-UI auf `127.0.0.1` starten und im Browser öffnen |
| `--web-fallback` | Im MCP-Modus die lokale Web-UI bei Aufruf von `open_beads_radar` bei Bedarf starten |
| `--port <n>` | Fester Port für `--web` (Standard: zufälliger freier Port) |
| `--no-open` | Browser-Tab nicht automatisch öffnen |
| `--repo <path>` | Anfänglicher Projektordner mit `.beads` |
| `--data-dir <path>` | Ordner für Status & Cache (Standard: `$XDG_CACHE_HOME/beads-radar` bzw. `~/.cache/beads-radar`) |
| `BEADS_SCAN_ROOTS` | Suchwurzeln überschreiben (Standard: `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`, Tiefe 3) |

---

## Entwicklung & Paketierung

```bash
npm install
npm run check      # tsc --noEmit + Unit-Tests + Vite/esbuild-Builds
npm run package    # erstellt Store-ZIPs im Ordner release/
```

Hinweise zur Einreichung im Antigravity Marketplace, bei OpenAI Codex, npm / MCP Registry und `gastownhall/beads` stehen in [docs/PUBLISHING.md](../PUBLISHING.md).

## Lizenz

[MIT](../../LICENSE) © 2026 brianconnoly
