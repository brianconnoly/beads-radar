# Publishing Guide for Beads Radar

This guide covers publishing and submitting **Beads Radar** across all supported marketplaces and community directories.

Before publishing any new version:

```bash
npm run check
agy plugin validate . --strict
npm run package
```

`npm run package` outputs two self-contained store archives into `release/` (containing prebuilt `dist/`, assets, skills, and licenses without `node_modules/`):
- `release/beads-radar-antigravity-v1.1.0.zip`
- `release/beads-radar-codex-v1.1.0.zip`

---

## 1. Antigravity Agent Marketplace

All required Antigravity manifests (`plugin.json`, `mcp_config.json`, `skills/beads-radar/SKILL.md`, `assets/logo.svg`, `README.md`, `LICENSE`) live at the repository root.

1. Confirm strict validation passes cleanly with 0 warnings:
   ```bash
   agy plugin validate . --strict
   ```
2. Submit the public repository URL (`https://github.com/brianconnoly/beads-radar`) or attach `release/beads-radar-antigravity-v1.1.0.zip` via the submission portal linked in the [Antigravity Build Plugins documentation](https://antigravity.google/docs/build-plugins).

---

## 2. OpenAI Codex Plugin Directory & Marketplace

Codex-specific manifests live cleanly alongside Antigravity without conflicting with `agy` validation:
- `.codex-plugin/plugin.json`
- `.codex-plugin/mcp.json` (runs the bundled server over stdio for native panels)
- `.agents/plugins/marketplace.json` (local source with on-use authentication)

### Instant GitHub installation for Codex users:
```bash
codex plugin marketplace add brianconnoly/beads-radar
codex plugin add beads-radar@beads-radar
```

After restarting the desktop app, verify that **Beads Radar** opens from both the global sidebar and a conversation’s side panel. Check that `show_epic_inline` still renders inside a message.

### Submitting to the OpenAI Plugins Portal:
1. Ensure developer/organization verification is complete in the OpenAI developer portal.
2. Upload `release/beads-radar-codex-v1.1.0.zip` in the **Plugins** dashboard and complete automated checks + review.
*(Note: Because `beads-radar` wraps the local `bd` CLI over `stdio`, scope/target local `CODEX` product support when prompted.)*

---

## 3. npm & Official MCP Registry (`registry.modelcontextprotocol.io`)

`package.json` includes `"bin": { "beads-radar": "dist/server.mjs" }`, `"mcpName": "io.github.brianconnoly/beads-radar"`, and `server.json` follows the `2025-12-11` MCP Registry schema.

1. **Publish to npm:**
   ```bash
   npm run check
   npm pack --dry-run
   npm publish --access public
   ```
2. **Publish metadata to the Official MCP Registry:**
   ```bash
   mcp-publisher validate server.json
   mcp-publisher login github
   mcp-publisher publish server.json
   ```

---

## 4. Beads Community Tools (`gastownhall/beads`)

Add **Beads Radar** to [`docs/COMMUNITY_TOOLS.md`](https://github.com/gastownhall/beads/blob/main/docs/COMMUNITY_TOOLS.md) by opening a pull request against `gastownhall/beads`:

```markdown
- **[Beads Radar](https://github.com/brianconnoly/beads-radar)** — Visual epic portfolio dashboard (Focus/Queue split, Squarified Treemap, sortable hierarchy table, 14-day velocity sparkline, and tree-grouped active workstreams) plus an interactive 2D Canvas parallel dependency DAG viewer (`--web` standalone browser UI and MCP App for Antigravity, Codex, Claude Desktop, VS Code, and Cursor; 9 languages).
```
