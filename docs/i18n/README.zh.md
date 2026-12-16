<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=zh" title="打开中文在线演示"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**面向 [Beads (`bd`)](https://github.com/gastownhall/beads) 的全局史诗雷达与并行依赖 DAG 可视化工具**

支持作为 **MCP App** 运行于 AI 编程宿主（**Antigravity**、**OpenAI Codex**、**Claude Desktop**、**VS Code**、**Cursor**），也支持在任意浏览器中作为**独立本地 Web UI** 运行。

[![CI](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)

<p>
  <a href="../../README.md">English</a> ·
  <a href="README.ru.md">Русский</a> ·
  <strong>中文</strong> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt.md">Português</a>
</p>

</div>

---

## 界面截图

### 总览视图 — 焦点 / 队列分层、树形活跃流与子史诗层级
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### 体量地图（Squarified Treemap）
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### 交互式并行依赖 DAG 图谱（2D Canvas + 节点虚拟化）
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## 核心特性

- **全局总览与焦点 / 队列分层**
  - 自动将近期活跃史诗（**In Focus Now**）与静默史诗（**Queue & Other Open**）分离展示。
  - 实时 KPI：打开的史诗与独立功能数、近 7 天活跃 vs 停滞（`>7d`）任务、**14 天关闭速率柱状图**、就绪可并行任务数与总体进度。
  - 提供 **“即将完成 (≥65%)”**、**“存在阻塞”**、优先级（`P0–P3`）智能筛选，以及独立的**功能特性（Features）**分区。
- **三种总览展示模式**
  - **卡片视图**：分段进度条、波次迷你火花图、嵌套子史诗列表及正在推进的任务预览。
  - **体量地图（Treemap）**：面积按任务规模比例缩放，内置完成度填充条与活跃状态高亮。
  - **表格视图**：紧凑、可排序的树形表格，附带规模分级标签（`XS`–`XL`）。
- **树形活跃工作流**
  - 按顶层根史诗聚合 `in_progress` 任务，并还原父子任务嵌套树（支持在**树形 / 条带**间一键切换）。
- **高性能 2D Canvas 依赖 DAG 画布**
  - 自动拓扑**波次（Waves）**、**分支点（Fork）**与**汇合里程碑（Sync Gate `⑃`）**识别，支持关键路径高亮、成环安全渲染及软依赖（`related` / `discovered-from`）切换。
  - 流畅平移与缩放、2D Canvas 连线与缩略小地图、大图谱视口 DOM 虚拟化、搜索定位、节点锁定与链路隔离。
- **零门槛引导与 9 国语言支持**
  - 本地快照缓存加速启动，缺少 `bd` 或 `.beads` 仓库时提供分步引导，内置离线交互式**演示模式（Demo Mode）**、浅/深色主题自适应及 **9 种语言**（`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`）。

---

## 快速开始

### 环境要求

- **Node.js** `20+`
- 已安装并在 `PATH` 中可用的 **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** *（交互式演示模式无需此项）*

### 1. 独立浏览器 Web UI（任意终端 / 浏览器）

通过 npm 或本地仓库直接启动：

```bash
npx beads-radar --web
```

或直接打开指定 Beads 项目：

```bash
npx beads-radar --web --repo /path/to/your-project
```

启动后在浏览器 URL 后追加 `?demo=1` 即可零配置体验演示数据。

---

### 2. Google Antigravity 插件

仓库已预构建自包含的 `dist/server.mjs` 和 `dist/app.html`，克隆后无需执行 `npm install`：

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

克隆完成后，可从侧边栏 `+` 菜单、全局侧栏打开 **Beads Radar**，或直接在对话中要求：
> *"Open the visual Beads epic radar"*

也可通过 `show_epic_inline` 工具在对话中直接内嵌史诗 DAG 卡片。

---

### 3. OpenAI Codex（CLI 与 Desktop）

**方式 A — 通过 Codex 插件市场安装（GitHub）：**

```bash
npx codex-marketplace add brianconnoly/beads-radar --plugins
```

*（使用 `.codex-plugin/plugin.json`、`.codex-plugin/mcp.json` 与 `--web-fallback`，在 Codex CLI 中调用 `open_beads_radar` 时会自动在 `127.0.0.1` 打开交互式浏览器界面。）*

**方式 B — 通过 Codex CLI 直接添加 MCP 服务：**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

或添加到 `~/.codex/config.toml`：

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor（MCP Apps）

支持 `io.modelcontextprotocol/ui` 标准的客户端将直接内联渲染交互界面：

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

*（对于不支持 iframe 渲染的纯终端客户端，可在 `args` 中添加 `"--web-fallback"`。）*

---

## CLI 与配置说明

```text
beads-radar [options]          启动 MCP stdio 服务（IDE/Agent 默认模式）
beads-radar --web [options]    启动 127.0.0.1 本地 Web UI 并在浏览器打开
```

| 参数 / 环境变量 | 说明 |
| :--- | :--- |
| `--web` | 在 `127.0.0.1` 启动本地 HTTP Web UI 并自动打开浏览器 |
| `--web-fallback` | 在 MCP 模式下调用 `open_beads_radar` 时按需启动本地 Web UI |
| `--port <n>` | 指定 `--web` 监听端口（默认使用随机空闲端口） |
| `--no-open` | 启动后不自动打开浏览器标签页 |
| `--repo <path>` | 初始打开的 `.beads` 项目路径 |
| `--data-dir <path>` | 状态与缓存目录（默认 `$XDG_CACHE_HOME/beads-radar` 或 `~/.cache/beads-radar`） |
| `BEADS_SCAN_ROOTS` | 自定义仓库扫描根目录（默认扫描 `~/Projects`、`~/projects`、`~/code`、`~/src`、`~/dev`、`~/workspace`，深度 3） |

---

## 本地开发与发布打包

```bash
npm install
npm run check      # 运行 tsc --noEmit + 单元测试 + Vite/esbuild 生产构建
npm run package    # 在 release/ 目录生成各大商店发布压缩包
```

完整上架指南（Antigravity Marketplace、OpenAI Codex、npm / MCP Registry 与 `gastownhall/beads`）请参阅 [docs/PUBLISHING.md](../PUBLISHING.md)。

## 开源协议

[MIT](../../LICENSE) © 2026 brianconnoly
