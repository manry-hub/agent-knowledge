# 2 — Add User Flow Template and Multi-File Support

Date: 2026-12-25

## Checklist

- [x] Create `feature/user-flow-template` branch (from `main`, which is ahead of `develop`)
- [x] Add `.agent-knowledge/static/templates/USER-FLOW-TEMPLATE.md` supporting both single-file (`dev/USER-FLOW.md`) and multi-file (`dev/USER-FLOW.md` index + `dev/flows/FLOW-{incremental-number}-{flow-summary}.md`) layouts
- [x] Scaffold `.agent-knowledge/dynamic/docs/dev/flows/.gitkeep`
- [x] Register `dev/USER-FLOW.md` and `dev/flows/FLOW-{incremental-number}-{summary}.md` in `.agent-knowledge/dynamic/docs/README.md`
- [x] Add lightweight cross-reference in `.agent-knowledge/static/templates/PRD-TEMPLATE.md`
- [x] Update `.agent-knowledge/static/commands/setups/DESIGN-SETUP.md` to reference `dev/USER-FLOW.md` / `dev/flows/` and use tool-agnostic design-tool MCP wording
- [x] Run `node --test` and confirm test baselines remain untouched

## Change Description

Added a dedicated UX user flow documentation template (`USER-FLOW-TEMPLATE.md`) that bridges `PRD.md` (user stories and scope) and `DESIGN.md` (visual system and tokens). The template uses Mermaid syntax (`flowchart`) consistently with repository conventions, supports both single-file and multi-file layouts (`dev/flows/`), and captures information architecture, screen inventory with generic design-tool frame/artboard references, core branching flows, a per-screen state matrix (`Default`, `Loading`, `Empty`, `Error`, `Permission Denied`, `Offline / Timeout`), edge cases, and `FLOW-xxx` / `SCR-xxx` ↔ `US-xxx` / `REQ-xxx` / `TC-xxx` traceability.

`DESIGN-SETUP.md` was updated to read `dev/USER-FLOW.md` and `dev/flows/FLOW-*.md` when present and to refer generally to external design-tool MCP servers rather than naming a specific tool.

## Modified Files

- `.agent-knowledge/static/templates/USER-FLOW-TEMPLATE.md` — add
- `.agent-knowledge/dynamic/docs/dev/flows/.gitkeep` — add
- `.agent-knowledge/dynamic/docs/README.md` — edit
- `.agent-knowledge/static/templates/PRD-TEMPLATE.md` — edit
- `.agent-knowledge/static/commands/setups/DESIGN-SETUP.md` — edit
- `.agent-knowledge/dynamic/reports/tasks/2-user-flow-template.md` — add

## Review

- Result: All planned template, index, and setup updates completed cleanly with no tool-specific lock-in.
- Verification: `node --test` passed; `git diff --stat -- test/` confirmed no existing tests were modified.
- Follow-up: None required unless the user also wants a user flow diagram in root `README.md` or a commit/PR opened.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | `node --test` | Pass (17/17) |
