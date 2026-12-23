# 1 — Universalize devdocs templates and organize non-web codestyle guides

Date: 2026-12-23

## Checklist

- [x] Move and clean `DART-FLUTTER.md`, `REACT-NATIVE.md`, `TYPESCRIPT-ELECTRON.md`, and `TYPESCRIPT-TAURI.md` into `.agent-knowledge/static/rules/codestyle/`
- [x] Generalize `SDD-TEMPLATE.md`, `PRD-TEMPLATE.md`, `DEVDOCS-SETUP.md`, and `.agent-knowledge/dynamic/docs/README.md` across Web/API, Desktop, Mobile, CLI, and Library project types
- [x] Generalize `DEPLOYMENT-TEMPLATE.md`, `NETWORK-TOPOLOGY-TEMPLATE.md`, and `PRODDOCS-SETUP.md` (plus `Last Updated:` header consistency)
- [x] Clean and add `GITHUB-ACTIONS.md` rule and merge net-new Docker/CI hardening guidance into `DOCKER-COMPOSE.md`, removing raw root drafts
- [x] Run `node --test` to verify links, context budgets, and CLI stack filtering

## Change Description

Moved four newly added non-web codestyle guides from the repository root into `.agent-knowledge/static/rules/codestyle/`, cleaned Notion-export artifacts (broken `[symbol](http://symbol)` links, escaped fenced code blocks, doubled bullet spacing), and removed the root duplicates. Generalized the development documentation templates and setup guide so they are platform-neutral across web, desktop, mobile, CLI, and library projects while keeping existing ISO 42010 sections and `N/A` opt-out rules intact.

## Modified Files

- `.agent-knowledge/static/rules/codestyle/DART-FLUTTER.md` — add (moved from root, cleaned export artifacts)
- `.agent-knowledge/static/rules/codestyle/REACT-NATIVE.md` — add (moved from root, cleaned export artifacts)
- `.agent-knowledge/static/rules/codestyle/TYPESCRIPT-ELECTRON.md` — add (moved from root, fixed escaped code fence)
- `.agent-knowledge/static/rules/codestyle/TYPESCRIPT-TAURI.md` — add (moved from root, compacted spacing)
- `DART-FLUTTER.md` — delete (moved to codestyle directory)
- `REACT-NATIVE.md` — delete (moved to codestyle directory)
- `TYPESCRIPT-ELECTRON.md` — delete (moved to codestyle directory)
- `TYPESCRIPT-TAURI.md` — delete (moved to codestyle directory)
- `.agent-knowledge/static/templates/SDD-TEMPLATE.md` — edit (generalized Project Type, diagrams, Interface/Routing/Communication, Security, Deployment/Distribution, Tech Stack, and Storage sections)
- `.agent-knowledge/static/templates/PRD-TEMPLATE.md` — edit (replaced web-specific elevator pitch example with neutral placeholder)
- `.agent-knowledge/static/commands/setups/DEVDOCS-SETUP.md` — edit (aligned non-web guidance and added pointer to desktop/mobile role profiles and codestyle guides)
- `.agent-knowledge/dynamic/docs/README.md` — edit (generalized living-doc descriptions for storage, auth, authorization, network, and deployment/distribution)
- `.agent-knowledge/static/templates/DEPLOYMENT-TEMPLATE.md` — edit (added `Target Type`, non-server distribution channels for Desktop/Mobile/CLI, and standardized `Last Updated:`)
- `.agent-knowledge/static/templates/NETWORK-TOPOLOGY-TEMPLATE.md` — edit (added `Not Applicable` note for offline/local-only software and standardized `Last Updated:`)
- `.agent-knowledge/static/commands/setups/PRODDOCS-SETUP.md` — edit (aligned wording for server + non-server distribution and `N/A` network topology)
- `.agent-knowledge/static/rules/codestyle/GITHUB-ACTIONS.md` — add (deduplicated & cleaned from root `github-actions.md`)
- `.agent-knowledge/static/commands/DOCKER-COMPOSE.md` — edit (merged BuildKit secrets, multi-arch, smoke test, `dive`, JSON stdout/stderr logging, Trivy/Grype/Snyk, cosign/DCT, and `--exit-code-from`)
- `github-actions.md`, `docker.md` — delete (merged/moved from root)
- `.agent-knowledge/dynamic/reports/tasks/1-universal-devdocs-and-codestyles.md` — add/update

## Review

- Result: All edits applied cleanly on branch `feature/optimize-agent-knowledge`.
- Verification: `node --test` passed (`17/17`, `0` failed, `580.5ms`). Also confirmed `test/cli.test.mjs` baseline was not modified; restored the `## 1. Database Topology` heading in `SDD-TEMPLATE.md` to preserve existing contract assertions.
- Follow-up: Commit changes when ready alongside other work on `feature/optimize-agent-knowledge`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | `node --test` (CLI, stack filter, link checker, size budgets) | Pass (17/17) |

Not tested with a real downstream desktop/mobile project initialization; automated CLI & link validation covers the template structure and `--stack` matching.
