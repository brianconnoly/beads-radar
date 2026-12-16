<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=ru" title="Открыть демо на русском"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**Визуальный радар эпиков и интерактивный DAG-просмотрщик параллельных зависимостей для [Beads (`bd`)](https://github.com/gastownhall/beads)**

Работает как **MCP App** внутри ИИ-харнесов (**Antigravity**, **OpenAI Codex**, **Claude Desktop**, **VS Code**, **Cursor**) и как **автономный локальный Web UI** в любом браузере.

[![CI](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)

<p>
  <a href="../../README.md">English</a> ·
  <strong>Русский</strong> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt.md">Português</a>
</p>

</div>

---

## Скриншоты

### Обзор эпиков — «В фокусе / Очередь», дерево потоков и иерархия подэпиков
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### Карта объёма (Squarified Treemap)
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### Интерактивная DAG-карта параллельных зависимостей (2D Canvas + виртуализация)
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## Основные возможности

- **Портфолио с разделением «В фокусе сейчас» и «Очередь»**
  - Отделяет активно движущиеся эпики (**In Focus Now**) от неактивных (**Queue & Other Open**).
  - Живые KPI: открытые эпики и фичи, свежие (`<7д`) vs застоявшиеся (`>7д`) задачи, **14-дневный спарклайн темпа закрытий**, готовые к старту разблокированные задачи и общий прогресс.
  - Смарт-фильтры **«Почти готово (≥65%)»**, **«С блокерами»**, по приоритету (`P0–P3`) и отдельная секция для корневых **фич (`feature`)**.
- **Три режима отображения портфолио**
  - **Карточки**: сегментированные шкалы прогресса, мини-волны, вложенные списки подэпиков и активные задачи.
  - **Карта объёма (Treemap)**: площадь плиток пропорциональна масштабу задач, с заливкой прогресса и подсветкой живых эпиков.
  - **Таблица**: компактная сортируемая таблица-дерево с бейджами масштаба (`XS`–`XL`).
- **Дерево активных потоков**
  - Группирует задачи `in_progress` под верхним корневым эпиком и восстанавливает вложенную иерархию родитель–потомок (переключение **Дерево / Лента**).
- **Быстрый DAG на 2D Canvas**
  - Автоматические топологические **волны**, **разветвления (Fork)**, **вехи схождения (Sync Gate `⑃`)**, критический путь, устойчивость к циклам и переключение мягких связей (`related` / `discovered-from`).
  - Плавный зум и панорамирование, 2D Canvas для рёбер и миникарты, виртуализация узлов на больших графах, переход по поиску, изоляция цепочки и проваливание в подэпики.
- **Простой старт и 9 языков**
  - Мгновенный запуск с дисковым кэшем снапшотов, мастер настройки при отсутствии `bd` или `.beads`, интерактивный **Демо-режим**, светлая/тёмная тема и **9 языков интерфейса** (`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`).

---

## Быстрый старт

### Требования

- **Node.js** `20+`
- **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** в `PATH` *(не требуется для интерактивного Демо-режима)*

### 1. Автономный Web UI (любой терминал / браузер)

Запуск из npm или локального клона:

```bash
npx beads-radar --web
```

Или сразу с конкретным проектом Beads:

```bash
npx beads-radar --web --repo /path/to/your-project
```

Чтобы посмотреть интерфейс без `bd` и настройки, добавьте `?demo=1` к URL в браузере.

---

### 2. Плагин для Google Antigravity

Поскольку `dist/server.mjs` и `dist/app.html` уже собраны в репозитории, установка не требует `npm install`:

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

После клонирования откройте **Beads Radar** через меню `+` боковой панели, в глобальном сайдбаре или попросите агента в чате:
> *"Открой визуальный радар эпиков Beads"*

Для встраивания карточки эпика прямо в диалог используется инструмент `show_epic_inline`.

---

### 3. OpenAI Codex (CLI и Desktop)

**Вариант A — через маркетплейс плагинов Codex (GitHub):**

```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

После установки перезапустите приложение ChatGPT. В Codex откройте **Beads Radar** из левого меню или на боковой панели чата. Для работы через терминал с открытием в браузере выберите вариант B.

**Вариант B — прямое подключение MCP-сервера через CLI:**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

Либо добавьте в `~/.codex/config.toml`:

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor (MCP Apps)

Хосты с поддержкой стандарта `io.modelcontextprotocol/ui` отображают интерфейс прямо внутри окна приложения:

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

*(Для терминальных клиентов без iframe добавьте `"--web-fallback"` в массив `args`.)*

---

## CLI и конфигурация

```text
beads-radar [options]          Запуск MCP stdio-сервера (по умолчанию для IDE/агентов)
beads-radar --web [options]    Запуск локального Web UI на 127.0.0.1 в браузере
```

| Флаг / Переменная | Описание |
| :--- | :--- |
| `--web` | Запустить локальный HTTP Web UI на `127.0.0.1` и открыть браузер |
| `--web-fallback` | В режиме MCP лениво поднимать локальный Web UI при вызове `open_beads_radar` |
| `--port <n>` | Задать порт для `--web` (по умолчанию случайный свободный порт) |
| `--no-open` | Не открывать вкладку браузера автоматически |
| `--repo <path>` | Начальная директория проекта с `.beads` |
| `--data-dir <path>` | Папка для состояния и кэша (по умолчанию `$XDG_CACHE_HOME/beads-radar` или `~/.cache/beads-radar`) |
| `BEADS_SCAN_ROOTS` | Переопределить корневые папки поиска `.beads` (по умолчанию `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`, глубина 3) |

---

## Разработка и сборка релиза

```bash
npm install
npm run check      # typecheck (tsc --noEmit) + юнит-тесты + сборка Vite и esbuild
npm run package    # сборка ZIP-архивов для сторов в папку release/
```

Инструкция по публикации в Antigravity Marketplace, OpenAI Codex, npm / MCP Registry и `gastownhall/beads` находится в [docs/PUBLISHING.md](../PUBLISHING.md).

## Лицензия

[MIT](../../LICENSE) © 2026 brianconnoly
