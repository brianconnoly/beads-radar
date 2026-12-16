<div align="center">

<img src="../../assets/logo.svg" alt="Beads Radar Logo" width="72" height="72" />

# Beads Radar

<a href="https://brianconnoly.github.io/beads-radar/?lang=fr" title="Ouvrir la démo en français"><img src="../../assets/try-live-demo.svg" alt="Try Live Demo" width="182" height="44" /></a>

**Radar de portefeuille d'épics et visualiseur DAG de dépendances parallèles pour [Beads (`bd`)](https://github.com/gastownhall/beads)**

Fonctionne comme une **MCP App** dans les assistants IA (**Antigravity**, **OpenAI Codex**, **Claude Desktop**, **VS Code**, **Cursor**) et comme **interface Web locale autonome** dans n'importe quel navigateur.

[![CI](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/brianconnoly/beads-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)

<p>
  <a href="../../README.md">English</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <strong>Français</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt.md">Português</a>
</p>

</div>

---

## Captures d'écran

### Radar du portefeuille — Focus vs File d'attente, flux actifs en arbre et hiérarchie de sous-épics
![Beads Radar Portfolio Overview](../../assets/screenshots/portfolio.png)

### Carte de volume (Squarified Treemap)
![Beads Radar Volume Map](../../assets/screenshots/treemap.png)

### DAG interactif des dépendances parallèles (Canvas 2D + virtualisation)
![Beads Radar Dependency DAG](../../assets/screenshots/dag.png)

---

## Fonctionnalités clés

- **Vue d'ensemble et séparation Focus / File d'attente**
  - Distingue automatiquement les épics actifs (**In Focus Now**) de ceux en attente (**Queue & Other Open**).
  - KPI en temps réel : épics et fonctionnalités ouverts, tâches actives (`<7j`) vs figées (`>7j`), **sparkline de vélocité sur 14 jours**, tâches prêtes sans blocage et progression globale.
  - Filtres intelligents **Presque terminés (`≥65%`)**, **Bloqués**, priorité (`P0–P3`) et section dédiée aux **Fonctionnalités (`Features`)** autonomes.
- **Trois modes d'affichage du portefeuille**
  - **Cartes** : barres de progression segmentées, mini-vagues d'exécution, sous-épics imbriqués et aperçu des tâches en cours.
  - **Carte de volume (Treemap)** : surface proportionnelle à l'ampleur des tâches, remplissage d'avancement et mise en évidence des épics actifs.
  - **Tableau** : arborescence compacte et triable avec badges de taille (`XS`–`XL`).
- **Flux de travail actifs groupés en arbre**
  - Regroupe les tâches `in_progress` sous leur épic racine et reconstruit les branches parent-enfant (**Arbre / Ruban**).
- **Canvas DAG parallèle haute performance**
  - Détection automatique des **vagues** topologiques, **Forks**, **jalons de convergence (Sync Gate `⑃`)**, chemin critique, gestion des cycles et bascule des dépendances faibles (`related` / `discovered-from`).
  - Zoom et déplacement fluides, rendu Canvas 2D des arêtes et minimap, virtualisation DOM pour les grands graphes, recherche rapide, épinglage et isolation de chaîne.
- **Démarrage fluide et 9 langues**
  - Démarrage instantané avec cache sur disque, assistant de configuration si `bd` ou `.beads` est absent, **mode Démo** interactif hors ligne, thème clair/sombre synchronisé et **9 langues** (`EN`, `RU`, `ZH`, `KO`, `JA`, `FR`, `ES`, `DE`, `PT`).

---

## Démarrage rapide

### Prérequis

- **Node.js** `20+`
- **[Beads CLI (`bd`)](https://github.com/gastownhall/beads)** installé et présent dans le `PATH` *(facultatif pour le mode Démo)*

### 1. Interface Web autonome (tout terminal / navigateur)

```bash
npx beads-radar --web
```

Ou pour cibler directement un projet Beads :

```bash
npx beads-radar --web --repo /path/to/your-project
```

Ajoutez `?demo=1` dans votre navigateur pour explorer sans configuration ni `bd`.

---

### 2. Plugin Google Antigravity

`dist/server.mjs` et `dist/app.html` étant déjà compilés, aucun `npm install` n'est requis :

```bash
git clone https://github.com/brianconnoly/beads-radar ~/.gemini/config/plugins/beads-radar
```

Ouvrez ensuite **Beads Radar** depuis le menu `+` du panneau latéral, la barre latérale ou via le chat :
> *"Open the visual Beads epic radar"*

Utilisez `show_epic_inline` pour intégrer une carte DAG directement dans la conversation.

---

### 3. OpenAI Codex (CLI & Desktop)

**Option A — Marketplace de plugins Codex (GitHub) :**

```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

Après l’installation, redémarrez l’application de bureau ChatGPT. Dans Codex, ouvrez **Beads Radar** depuis la barre latérale gauche ou le panneau latéral du chat. Pour utiliser le terminal avec un affichage dans le navigateur, choisissez l’option B.

**Option B — Enregistrement MCP direct via Codex CLI :**

```bash
codex mcp add beads_radar -- npx -y beads-radar --web-fallback
```

Ou dans `~/.codex/config.toml` :

```toml
[mcp_servers.beads_radar]
command = "npx"
args = ["-y", "beads-radar", "--web-fallback"]
```

---

### 4. Claude Desktop / VS Code / Cursor (MCP Apps)

Les hôtes compatibles `io.modelcontextprotocol/ui` affichent l'interface directement en ligne :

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

*(Pour les clients en terminal sans iframe, ajoutez `"--web-fallback"` dans `args`.)*

---

## CLI et configuration

```text
beads-radar [options]          Démarre le serveur MCP stdio (par défaut pour IDE/agents)
beads-radar --web [options]    Démarre l'interface Web locale sur 127.0.0.1 dans le navigateur
```

| Option / Env | Description |
| :--- | :--- |
| `--web` | Démarre l'interface HTTP Web sur `127.0.0.1` et ouvre le navigateur |
| `--web-fallback` | En mode MCP, lance l'interface Web locale à la demande lors d'un appel `open_beads_radar` |
| `--port <n>` | Port personnalisé pour `--web` (par défaut : port éphémère aléatoire) |
| `--no-open` | Ne pas ouvrir automatiquement d'onglet dans le navigateur |
| `--repo <path>` | Dossier projet initial contenant `.beads` |
| `--data-dir <path>` | Dossier d'état et de cache (par défaut `$XDG_CACHE_HOME/beads-radar` ou `~/.cache/beads-radar`) |
| `BEADS_SCAN_ROOTS` | Racines de recherche personnalisées (par défaut `~/Projects`, `~/projects`, `~/code`, `~/src`, `~/dev`, `~/workspace`, profondeur 3) |

---

## Développement et empaquetage

```bash
npm install
npm run check      # tsc --noEmit + tests unitaires + builds Vite/esbuild
npm run package    # génère les archives pour les boutiques dans release/
```

Consultez [docs/PUBLISHING.md](../PUBLISHING.md) pour la soumission sur Antigravity Marketplace, OpenAI Codex, npm / MCP Registry et `gastownhall/beads`.

## Licence

[MIT](../../LICENSE) © 2026 brianconnoly
