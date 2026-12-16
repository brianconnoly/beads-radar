<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=es" title="Abrir la demo en español"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**Radar panorámico de portafolio de épicas y visor DAG de dependencias paralelas para [Beads (`bd`)](https://github.com/gastownhall/beads)**

Funciona como **MCP App** dentro de entornos de agentes IA (**Antigravity**, **OpenAI Codex**, **Claude Desktop**, **VS Code**, **Cursor**) y como **Web UI local independiente** en cualquier navegador.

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
  <strong>Español</strong> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt.md">Português</a>
</p>

</div>

---

## Capturas de pantalla

### Radar de portafolio — Foco vs. Cola, flujos activos en árbol y jerarquía de sub-épicas
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### Mapa de volumen (Squarified Treemap)
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### DAG interactivo de dependencias paralelas (Canvas 2D + virtualización)
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## Características principales

- **Portafolio panorámico y división Foco / Cola**
  - Separa automáticamente las épicas con actividad reciente (**In Focus Now**) de las inactivas (**Queue & Other Open**).
  - KPIs en vivo: épicas y funcionalidades abiertas, trabajo activo (`<7d`) vs. estancado (`>7d`), **gráfico sparkline de velocidad de 14 días**, tareas listas sin bloqueos y progreso total.
  - Filtros inteligentes **Casi listas (`≥65%`)**, **Bloqueadas**, prioridad (`P0–P3`) y sección dedicada para **Funcionalidades (`Features`)** independientes.
- **Tres modos de visualización del portafolio**
  - **Tarjetas**: barras de progreso segmentadas, mini olas de ejecución, sub-épicas anidadas y vista previa de tareas en curso.
  - **Mapa de volumen (Treemap)**: área proporcional al tamaño de tareas con relleno de avance y resalte activo.
  - **Tabla**: tabla jerárquica compacta y ordenable con indicadores de tamaño (`XS`–`XL`).
- **Flujos activos agrupados en árbol**
  - Agrupa las tareas `in_progress` bajo su épica raíz superior y reconstruye las ramas padre-hijo (**Árbol / Cinta**).
- **Lienzo DAG paralelo en Canvas 2D de alto rendimiento**
  - Detección automática de **olas** topológicas, **Forks**, **hitos de convergencia (Sync Gate `⑃`)**, ruta crítica, tolerancia a ciclos y conmutador de dependencias blandas (`related` / `discovered-from`).
  - Paneo y zoom fluidos, renderizado en Canvas 2D para aristas y minimapa, virtualización DOM para grafos grandes, búsqueda rápida, fijación de nodos y aislamiento de cadenas.
- **Inicio instantáneo y 9 idiomas**
  - Arranque progresivo con caché en disco, asistente de configuración si falta `bd` o `.beads`, **modo Demo** interactivo sin conexión, tema claro/oscuro automático y **9 idiomas** (`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`).

---

## Inicio rápido

### Requisitos

- **Node.js** `20+`
- **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** instalado y en `PATH` *(opcional para el modo Demo)*

### 1. Web UI independiente (cualquier terminal / navegador)

```bash
npx beads-radar --web
```

O abre directamente un proyecto Beads concreto:

```bash
npx beads-radar --web --repo /path/to/your-project
```

Añade `?demo=1` en el navegador para explorar datos de muestra sin configuración ni `bd`.

---

### 2. Plugin para Google Antigravity

Como `dist/server.mjs` y `dist/app.html` ya están compilados, no hace falta ejecutar `npm install`:

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

Después abre **Beads Radar** desde el menú `+` del panel lateral, la barra lateral o pidiéndolo en el chat:
> *"Open the visual Beads epic radar"*

O incrusta una tarjeta DAG en el chat mediante `show_epic_inline`.

---

### 3. OpenAI Codex (CLI y Desktop)

**Opción A — Marketplace de plugins de Codex (GitHub):**

```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

Reinicia la aplicación de escritorio de ChatGPT tras la instalación. En Codex, abre **Beads Radar** desde la barra lateral izquierda o el panel lateral del chat. Para usar la terminal y abrir la interfaz en el navegador, elige la opción B.

**Opción B — Registrar el servidor MCP directamente en Codex CLI:**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

O añade a `~/.codex/config.toml`:

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor (MCP Apps)

Los clientes compatibles con `io.modelcontextprotocol/ui` renderizan la interfaz directamente en el chat:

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

*(En clientes de terminal sin iframe, añade `"--web-fallback"` dentro de `args`.)*

---

## CLI y configuración

```text
beads-radar [options]          Inicia el servidor MCP stdio (por defecto para IDE/agentes)
beads-radar --web [options]    Inicia la Web UI local en 127.0.0.1 y abre el navegador
```

| Opción / Variable | Descripción |
| :--- | :--- |
| `--web` | Inicia la HTTP Web UI local en `127.0.0.1` y abre el navegador |
| `--web-fallback` | En modo MCP, lanza la Web UI bajo demanda al llamar a `open_beads_radar` |
| `--port <n>` | Puerto personalizado para `--web` (por defecto: puerto libre aleatorio) |
| `--no-open` | No abrir automáticamente una pestaña del navegador |
| `--repo <path>` | Carpeta de proyecto inicial con `.beads` |
| `--data-dir <path>` | Carpeta para estado y caché (por defecto `$XDG_CACHE_HOME/beads-radar` o `~/.cache/beads-radar`) |
| `BEADS_SCAN_ROOTS` | Rutas personalizadas de escaneo (por defecto `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`, profundidad 3) |

---

## Desarrollo y empaquetado

```bash
npm install
npm run check      # tsc --noEmit + pruebas unitarias + compilación Vite/esbuild
npm run package    # genera archivos listos para tiendas en release/
```

Consulta [docs/PUBLISHING.md](../PUBLISHING.md) para ver los pasos de publicación en Antigravity Marketplace, OpenAI Codex, npm / MCP Registry y `gastownhall/beads`.

## Licencia

[MIT](../../LICENSE) © 2026 brianconnoly
