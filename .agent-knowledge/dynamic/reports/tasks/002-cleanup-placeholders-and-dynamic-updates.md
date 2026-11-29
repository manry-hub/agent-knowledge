# 002 — Cleanup Placeholders and Dynamic Updates

Date: 2026-11-29

## Checklist

- [x] Delete root placeholder `DESIGN.md`
- [x] Delete empty placeholder documents in `.agent-knowledge/dynamic/docs/dev/` (`PRD.md`)
- [x] Delete empty placeholder documents in `.agent-knowledge/dynamic/docs/dev/sdd/` (`ARCHITECTURE.md`, `AUTHENTICATION.md`, `AUTHORIZATION.md`, `DATABASE.md`, `SECURITY.md`, `TECHNOLOGYSTACK.md`)
- [x] Delete empty placeholder documents in `.agent-knowledge/dynamic/docs/prod/` (`DEPLOYMENT.md`, `NETWORK-TOPOLOGY.md`)
- [x] Add `.gitkeep` to `.agent-knowledge/dynamic/docs/dev/`, `docs/dev/sdd/`, and `docs/prod/`
- [x] Skip `.gitkeep` files from conflict prompting in `init`
- [x] Designate `docs/README.md` and `reports/LESSON.md` (smart merged) as the official dynamic files updated by `agent-knowledge update`
- [x] Update test suite in `test/cli.test.mjs` (13/13 passing)
- [x] Refresh local CLI installation via `install.mjs`

## Change Description

Removed all 0-byte and placeholder documentation files from the template bundle because actual documentation is initiated via `static/commands/setups/`. Added `.gitkeep` files to keep directory structures tracked in Git. Updated `bin/cli.mjs` so `.gitkeep` never triggers interactive conflict prompts, and enhanced `update` to refresh `docs/README.md` and smart-merge `reports/LESSON.md` without overwriting custom project lessons.

## Modified Files

- `DESIGN.md` — delete
- `.agent-knowledge/dynamic/docs/dev/PRD.md` — delete
- `.agent-knowledge/dynamic/docs/dev/sdd/ARCHITECTURE.md` — delete
- `.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md` — delete
- `.agent-knowledge/dynamic/docs/dev/sdd/AUTHORIZATION.md` — delete
- `.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md` — delete
- `.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md` — delete
- `.agent-knowledge/dynamic/docs/dev/sdd/TECHNOLOGYSTACK.md` — delete
- `.agent-knowledge/dynamic/docs/prod/DEPLOYMENT.md` — delete
- `.agent-knowledge/dynamic/docs/prod/NETWORK-TOPOLOGY.md` — delete
- `.agent-knowledge/dynamic/docs/dev/.gitkeep` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/.gitkeep` — add
- `.agent-knowledge/dynamic/docs/prod/.gitkeep` — add
- `bin/cli.mjs` — edit
- `test/cli.test.mjs` — edit
- `.agent-knowledge/dynamic/reports/tasks/002-cleanup-placeholders-and-dynamic-updates.md` — add

## Review

- Result: Cleaned up empty placeholders, established `.gitkeep` tracking, streamlined conflict prompts, and enabled safe dynamic updates.
- Verification: Ran `node --test test/cli.test.mjs` (13/13 tests passing).
- Follow-up: Local CLI refreshed via `node install.mjs`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Deleted placeholders are no longer bundled into new/updated targets | Pass |
| 2 | `.gitkeep` files are not reported as conflicts during `agent-knowledge init` | Pass |
| 3 | `agent-knowledge update` refreshes `docs/README.md` to latest template | Pass |
| 4 | `agent-knowledge update` smart merges `reports/LESSON.md` preserving user lessons | Pass |
| 5 | Guidance reference tests pass with dynamic document output exceptions | Pass |
