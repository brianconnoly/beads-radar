<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=pt" title="Abrir a demonstração em português"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**Radar panorâmico de portfólio de épicos e visualizador DAG de dependências paralelas para [Beads (`bd`)](https://github.com/gastownhall/beads)**

Funciona como um **MCP App** em ambientes de agentes de IA (**Antigravity**, **OpenAI Codex**, **Claude Desktop**, **VS Code**, **Cursor**) e como uma **Web UI local independente** em qualquer navegador.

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
  <a href="README.de.md">Deutsch</a> ·
  <strong>Português</strong>
</p>

</div>

---

## Capturas de tela

### Radar de portfólio — Foco vs. Fila, fluxos ativos em árvore e hierarquia de sub-épicos
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### Mapa de volume (Squarified Treemap)
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### DAG interativo de dependências paralelas (Canvas 2D + virtualização)
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## Principais recursos

- **Visão geral do portfólio e separação Foco / Fila**
  - Separa automaticamente épicos com movimentação recente (**In Focus Now**) dos inativos (**Queue & Other Open**).
  - KPIs em tempo real: épicos e funcionalidades abertas, trabalho ativo (`<7d`) vs. parado (`>7d`), **sparkline de velocidade de 14 dias**, tarefas desbloqueadas prontas para iniciar e progresso geral.
  - Filtros inteligentes **Quase prontos (`≥65%`)**, **Bloqueados**, prioridade (`P0–P3`) e seção dedicada para **Funcionalidades (`Features`)** independentes.
- **Três modos de visualização do portfólio**
  - **Cartões**: barras de progresso segmentadas, mini-ondas de execução, sub-épicos aninhados e resumo de tarefas ativas.
  - **Mapa de volume (Treemap)**: área proporcional ao escopo das tarefas com preenchimento de conclusão e destaque ativo.
  - **Tabela**: tabela hierárquica compacta e ordenável com selos de porte (`XS`–`XL`).
- **Fluxos ativos agrupados em árvore**
  - Agrupa tarefas `in_progress` sob seu épico raiz e reconstrói ramificações pai-filho (**Árvore / Faixa**).
- **Canvas DAG paralelo em 2D de alta performance**
  - Detecção automática de **ondas** topológicas, **Forks**, **marcos de convergência (Sync Gate `⑃`)**, caminho crítico, resiliência a ciclos e alternância de dependências fracas (`related` / `discovered-from`).
  - Zoom e navegação suaves, renderização Canvas 2D para arestas e minimapa, virtualização DOM para grafos grandes, busca rápida, fixação de nós e isolamento de cadeias.
- **Início rápido e 9 idiomas**
  - Inicialização progressiva com cache em disco, assistente guiado quando falta `bd` ou `.beads`, **modo Demo** interativo offline, tema claro/escuro sincronizado e **9 idiomas** (`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`).

---

## Início rápido

### Pré-requisitos

- **Node.js** `20+`
- **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** instalado e no `PATH` *(opcional para o modo Demo)*

### 1. Web UI independente (qualquer terminal / navegador)

```bash
npx beads-radar --web
```

Ou aponte diretamente para um projeto Beads:

```bash
npx beads-radar --web --repo /path/to/your-project
```

Adicione `?demo=1` no navegador para explorar dados de demonstração sem precisar do `bd`.

---

### 2. Plugin para Google Antigravity

Como `dist/server.mjs` e `dist/app.html` já vêm pré-compilados, não é necessário rodar `npm install`:

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

Depois, abra o **Beads Radar** pelo menu `+` do painel lateral, pela barra lateral ou pedindo no chat:
> *"Open the visual Beads epic radar"*

Use `show_epic_inline` para incorporar o grafo DAG diretamente na conversa.

---

### 3. OpenAI Codex (CLI e Desktop)

**Opção A — Marketplace de plugins Codex (GitHub):**

```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

Reinicie o aplicativo do ChatGPT para desktop após a instalação. No Codex, abra o **Beads Radar** pela barra lateral esquerda ou pelo painel lateral da conversa. Para usar o terminal e abrir a interface no navegador, escolha a opção B.

**Opção B — Registrar servidor MCP diretamente pela Codex CLI:**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

Ou adicione ao `~/.codex/config.toml`:

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor (MCP Apps)

Clientes compatíveis com `io.modelcontextprotocol/ui` renderizam a interface diretamente na conversa:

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

*(Em clientes apenas de terminal sem iframe, adicione `"--web-fallback"` em `args`.)*

---

## CLI e configuração

```text
beads-radar [options]          Inicia o servidor MCP stdio (padrão para IDEs/agentes)
beads-radar --web [options]    Inicia a Web UI local em 127.0.0.1 no navegador
```

| Flag / Variável | Descrição |
| :--- | :--- |
| `--web` | Inicia a Web UI HTTP local em `127.0.0.1` e abre o navegador |
| `--web-fallback` | No modo MCP, inicia a Web UI sob demanda ao chamar `open_beads_radar` |
| `--port <n>` | Porta personalizada para `--web` (padrão: porta aleatória disponível) |
| `--no-open` | Não abrir aba do navegador automaticamente |
| `--repo <path>` | Diretório inicial do projeto contendo `.beads` |
| `--data-dir <path>` | Diretório para estado e cache (padrão: `$XDG_CACHE_HOME/beads-radar` ou `~/.cache/beads-radar`) |
| `BEADS_SCAN_ROOTS` | Substitui diretórios raiz de busca (padrão: `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`, profundidade 3) |

---

## Desenvolvimento e empacotamento

```bash
npm install
npm run check      # tsc --noEmit + testes unitários + builds Vite/esbuild
npm run package    # gera arquivos ZIP prontos para lojas em release/
```

Consulte [docs/PUBLISHING.md](../PUBLISHING.md) para publicação no Antigravity Marketplace, OpenAI Codex, npm / MCP Registry e `gastownhall/beads`.

## Licença

[MIT](../../LICENSE) © 2026 brianconnoly
