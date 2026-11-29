# 001 — CLI Update Command

Date: 2026-11-29

## Checklist

- [x] Add `update` command to CLI in `bin/cli.mjs`
- [x] Auto-replace `AGENTS.md` and `.agent-knowledge/static/` files
- [x] Preserve all existing project-specific files in `.agent-knowledge/dynamic/`
- [x] Default to current directory (`process.cwd()`) without requiring `target-dir`
- [x] Add automated unit tests in `test/cli.test.mjs`
- [x] Update documentation in `README.md`

## Change Description

Implemented `agent-knowledge update [target-dir]` to streamline updating projects that already have AgentKnowledge installed. The command automatically refreshes `AGENTS.md` and all static rules, role profiles, prompts, and templates under `.agent-knowledge/static/`, while preserving all existing project living documentation (PRD, SDD, LESSON.md, tasks, workflows, ADRs) under `.agent-knowledge/dynamic/` without requiring repeated interactive confirmations.

## Modified Files

- `bin/cli.mjs` — edit
- `test/cli.test.mjs` — edit
- `README.md` — edit
- `.agent-knowledge/dynamic/reports/tasks/001-cli-update-command.md` — add

## Review

- Result: Successfully implemented `update` command supporting zero-prompt static refreshes and dynamic file preservation.
- Verification: Ran `node --test test/cli.test.mjs` (11/11 tests passing, including CLI launcher integration).
- Follow-up: Refresh local installation with `node install.mjs`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | CLI help and argument parsing for `update` command | Pass |
| 2 | `agent-knowledge update` without parameters executes against current directory | Pass |
| 3 | Static files and `AGENTS.md` are refreshed to template versions | Pass |
| 4 | Existing customized dynamic files (`PRD.md`, `LESSON.md`) are preserved intact | Pass |
| 5 | End-to-end binary launcher execution via `execFileSync` | Pass |
