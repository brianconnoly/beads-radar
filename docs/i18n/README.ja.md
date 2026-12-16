<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=ja" title="日本語でデモを開く"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**[Beads (`bd`)](https://github.com/gastownhall/beads) 向けの俯瞰エピックポートフォリオレーダー＆並列依存関係 DAG ビューア**

AI 開発ホスト（**Antigravity**、**OpenAI Codex**、**Claude Desktop**、**VS Code**、**Cursor**）向けの **MCP App** として動作し、あらゆるブラウザで**スタンドアロンのローカル Web UI** としても利用できます。

[![CI](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)

<p>
  <a href="../../README.md">English</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.ko.md">한국어</a> ·
  <strong>日本語</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt.md">Português</a>
</p>

</div>

---

## スクリーンショット

### ポートフォリオレーダー — フォーカス / 待機列分離、ツリー型アクティブストリーム＆サブエピック階層
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### 規模マップ（Squarified Treemap）
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### インタラクティブ並列依存 DAG（2D Canvas + ノード仮想化）
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## 主な機能

- **俯瞰ポートフォリオ＆フォーカス / 待機列分離**
  - 直近で動きのあるエピック（**In Focus Now**）と待機中のエピック（**Queue & Other Open**）を分けて表示します。
  - リアルタイム KPI：オープン中のエピック/機能数、7日以内のアクティブ vs 停滞（`>7d`）タスク、**14日間の完了速度スパークライン**、即時着手可能なタスク数、全体進捗率。
  - **まもなく完了（≥65%）**、**ブロックあり**、優先度（`P0–P3`）のスマートフィルタと、独立ルート **機能（Features）** 専用セクションを搭載。
- **3種類のポートフォリオ表示モード**
  - **カード**：進捗バー、ミニウェーブスパークライン、入れ子になったサブエピック一覧、進行中タスクのプレビュー。
  - **規模マップ（Treemap）**：タスク規模に応じたタイル面積で全体像を表示し、完了率の塗りつぶしとアクティブ強調を備えています。
  - **テーブル**：規模ティア（`XS`–`XL`）バッジ付きでソート可能な階層ツリーテーブル。
- **ツリーグループ化されたアクティブストリーム**
  - `in_progress` タスクを最上位ルートエピック配下にまとめ、親子関係を持つ実行ブランチをツリー表示します（**ツリー / ストリップ**切替対応）。
- **高速な 2D Canvas 並列 DAG キャンバス**
  - トポロジカル**ウェーブ**、**分岐（Fork）**、**合流マイルストーン（Sync Gate `⑃`）** の自動検出、クリティカルパス強調、循環依存の安全な回避、ソフト依存（`related` / `discovered-from`）トグル。
  - 滑らかなパン・ズーム、2D Canvas によるエッジ＆ミニマップ描画、大規模グラフ向け DOM 仮想化、検索ジャンプ、ノード固定、チェーン分離表示。
- **手軽な導入と 9 言語対応**
  - ディスクスナップショットキャッシュによる高速起動、`bd` や `.beads` が見つからない場合のガイド付きセットアップ、オフライン**デモモード**、ライト/ダークテーマ連動、**9言語 UI**（`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`）。

---

## クイックスタート

### 前提条件

- **Node.js** `20+`
- `PATH` が通った **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** *（デモモード時は不要）*

### 1. スタンドアロン Web UI（ターミナル / ブラウザ単体）

npm またはローカルクローンからすぐに起動できます：

```bash
npx beads-radar --web
```

特定の Beads プロジェクトを直接開く場合：

```bash
npx beads-radar --web --repo /path/to/your-project
```

`bd` なしで試す場合は、ブラウザの URL 末尾に `?demo=1` を付けて開いてください。

---

### 2. Google Antigravity プラグイン

ビルド済みの `dist/server.mjs` と `dist/app.html` が同梱されているため、`npm install` なしでそのまま動作します：

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

クローン後、サイドペインの `+` メニューやサイドバーから **Beads Radar** を開くか、チャットで次のように依頼してください：
> *"Open the visual Beads epic radar"*

会話内にエピックカードを直接埋め込むには `show_epic_inline` を使います。

---

### 3. OpenAI Codex（CLI & Desktop）

**方法 A — Codex プラグインマーケットプレイス（GitHub）：**

```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

インストール後に ChatGPT デスクトップアプリを再起動します。Codex の左サイドバーまたはチャットのサイドパネルから **Beads Radar** を開けます。ターミナルからブラウザで開く場合は、方法 B を選択してください。

**方法 B — Codex CLI から MCP サーバーを直接登録：**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

または `~/.codex/config.toml` に追記：

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor（MCP Apps）

`io.modelcontextprotocol/ui` 対応ホストはインタラクティブ UI をチャット内に直接表示します：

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

*（iframe 描画非対応のターミナル専用クライアントでは、`args` に `"--web-fallback"` を追加してください。）*

---

## CLI と設定オプション

```text
beads-radar [options]          MCP stdio サーバーを起動（IDE/エージェント用デフォルト）
beads-radar --web [options]    127.0.0.1 でローカル Web UI を起動してブラウザを開く
```

| フラグ / 環境変数 | 説明 |
| :--- | :--- |
| `--web` | `127.0.0.1` でローカル HTTP Web UI を起動し既定のブラウザで開く |
| `--web-fallback` | MCP stdio モードで `open_beads_radar` 実行時に Web UI を遅延起動 |
| `--port <n>` | `--web` サーバーのポート指定（既定：空きエフェメラルポート） |
| `--no-open` | ブラウザタブを自動で開かない |
| `--repo <path>` | 最初に開く `.beads` プロジェクトディレクトリ |
| `--data-dir <path>` | 状態＆キャッシュ保存先（既定：`$XDG_CACHE_HOME/beads-radar` または `~/.cache/beads-radar`） |
| `BEADS_SCAN_ROOTS` | リポジトリ自動検出ルートの上書き（既定：`~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`、深さ 3） |

---

## 開発・リリースパッケージ作成

```bash
npm install
npm run check      # tsc --noEmit + ユニットテスト + Vite/esbuild ビルド
npm run package    # release/ ディレクトリに各ストア向けアーカイブを作成
```

Antigravity Marketplace、OpenAI Codex、npm / MCP Registry、`gastownhall/beads` への公開手順は [docs/PUBLISHING.md](../PUBLISHING.md) を参照してください。

## ライセンス

[MIT](../../LICENSE) © 2026 brianconnoly
