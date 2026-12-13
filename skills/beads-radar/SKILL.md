---
name: beads-radar
description: Visual overview of Beads (bd) epics, parallel workstreams, active chains, and milestones using the Beads Radar MCP App.
---

# Beads Radar

Use this skill whenever the user wants a visual overview of Beads (`bd`) epics, progress, active parallel chains, readiness, bottlenecks, or milestones.

## Usage

- Call the Beads Radar MCP tool `open_beads_radar` (passing `workspaceRoot` if known from the current workspace, and optional `epicId` if the user asks about a specific epic).
- Use the Beads Radar MCP tool `show_epic_inline` when the user specifically wants an epic card embedded inline inside the conversation.
- After opening the radar, keep your text summary brief — the interactive UI shows the bird's-eye portfolio, parallel DAG waves, active chains, and issue details.
