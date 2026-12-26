# SETUPDESIGN — Initialize Project Design Guidance

Use this prompt manually to initialize or update `DESIGN.md` in the project root. It supports both existing and new applications. This task changes documentation only unless the user explicitly requests UI implementation.

## Select a Mode First

Before mapping the UI or writing `DESIGN.md`, ask the user to select one mode:

1. **Existing Project** — the application already has an implementation that is the primary source of evidence.
2. **New Project** — the application has not been built, or its implementation is not yet the source of truth.

Do not begin writing `DESIGN.md` until the user has selected a mode.

## Procedure

1. Read `AGENTS.md`, applicable local instructions, the root `DESIGN.md`, and relevant product/UX documents (including `dev/PRD.md`, `dev/USER-FLOW.md`, and any `dev/flows/FLOW-*.md` when present). Preserve design decisions that remain valid.
2. Follow the procedure for the selected mode.

### Existing Project Mode

1. Identify the frontend stack, entry points, primary routes or screens, layouts, design tokens, stylesheets, shared components, fonts, icons, and visual assets in the codebase. Follow the project's declared framework version and package manager.
2. To understand the UI structurally, use `codebase-memory-mcp` tools (`search_graph`, `trace_path`, `get_code_snippet`) when available; verify material findings in source code.
3. For UI/UX work, review compliance with [Web interface guidelines](../../rules/WEB-INTERFACE-GUIDELINES.md) (`.agent-knowledge/static/rules/WEB-INTERFACE-GUIDELINES.md`), `.agent-knowledge/static/rules/antislop/UI.md` (open needed sections of `.agent-knowledge/static/rules/antislop/details/UI-CATALOG.md`), `.agent-knowledge/static/rules/antislop/LAYOUT-MOBILE.md` (for responsive/mobile work), and `.agent-knowledge/static/agents/ui-designer.md` (for component and design-system structure). When installed globally (`~/.agents/skills/`), use `ui-research` for evidence-based UI research and `learn-taste` at the end of a session to capture user design corrections with reasons into `DESIGN.md`. If a tool or skill is unavailable, follow the installation instructions in `AGENTS.md` before relying on it.
4. If the application can run or is already open, inspect relevant pages and states with Playwright MCP. Use Chrome DevTools MCP to inspect computed styles or visual problems that are difficult to confirm from source. When the project includes design-tool files or the user requests work in an external design tool via MCP (for example, inspecting frames, artboards, tokens, or previews), follow the matching design-tool rule referenced in `AGENTS.md` and read the tool skill if available. If the relevant tool is unavailable, proceed from the available source and assets, then state the runtime-inspection limitation.
5. Record findings in three clear groups:
   - **Current appearance:** patterns evidenced by source code or the observed UI.
   - **User direction:** explicitly requested preferences or visual changes.
   - **Proposals:** visual improvements inferred from the audit but not yet approved or implemented.
6. Populate an empty `DESIGN.md`, or update only affected sections of an existing one. Do not restate still-valid preferences or change code in this documentation-only mode.
7. Check that the resulting guidance is consistent with components, pages, and assets that actually exist. Mark unknowns; do not invent brand, color, typography, breakpoint, or design decisions.

### New Project Mode

1. Collect the following visual direction before writing: product goal and audience, platform and primary screen types, available brand identity or assets, visual references and anti-references, desired visual character, responsive and accessibility needs, voice & tone preferences, and approved design decisions.
2. If material direction is unavailable, ask the user and wait for an answer. Do not invent a brand, color palette, typography, motion, breakpoints, iconography, or interaction patterns. If the user cannot be asked, label the result **draft without direction** with calm defaults (`ENERGY 1 / RHYTHM 1 / MOTION 1`; R-37).
3. Formulate visual direction from the provided decisions and align with `.agent-knowledge/static/rules/antislop/UI.md`, `.agent-knowledge/static/rules/antislop/LAYOUT-MOBILE.md`, `.agent-knowledge/static/rules/WEB-INTERFACE-GUIDELINES.md`, and `.agent-knowledge/static/agents/ui-designer.md`. Record each approved decision as guidance and each unapproved option as a draft or proposal.
4. Write `DESIGN.md` as initial foundation-first guidance before designing feature screens. When an external design tool is in scope, mirror the baseline tokens and core reusable components on a dedicated Design System foundation page first. Do not describe tokens, components, assets, or UI behavior as existing until implementation evidence is available.

## What to Map

Establish and keep concise all **9 Design System pillars** (marking gaps as `TBD` or `draft` rather than inventing facts):

1. **Branding:** product name, purpose, visual character, and one deliberate identity motif.
2. **Design principles & philosophy:** core UX principles plus `ENERGY` / `RHYTHM` / `MOTION` dials (R-19, R-37).
3. **Typography guidelines:** primary/secondary families (installed/declared faces and weights only), limited type scale, line heights, `tabular-nums`, and typographic ellipsis (`…`).
4. **Color schemes:** tiered token/variable architecture (**Primitives → Semantic aliases**, with optional derived alpha/mix rules and collection inheritance) instead of flat color styles alone — covering canvas, surface, border, divider, text primary/secondary/muted, deliberate accent cap, status colors, and supported theme mode(s) (R-29, R-34). Note the mapping between design-tool variables/modes and code tokens (e.g., CSS custom properties, Tailwind v4 `@theme`, DTCG).
5. **Iconography:** consistent stroke/fill style, bounding sizes, semantic colors, and no decorative emojis (R-04).
6. **Design patterns:** spacing grid (4px/8px), radius scale, elevation/border rules, responsive breakpoints (per `LAYOUT-MOBILE.md`), and component/screen states (`Default`, `Loading`, `Empty`, `Error`, `Permission Denied`, `Offline / Timeout`, aligned with `dev/USER-FLOW.md` and `dev/flows/` when available).
7. **UI components:** core reusable library (buttons, inputs, cards, rows, navigation, feedback) with variants, interactive states, and (when prototyping in a design tool) variable-driven states/modes (`setVariable`, `setVariableMode`, `conditional`) to reduce redundant screens.
8. **Accessibility standards:** WCAG AA contrast (`4.5:1` normal / `3:1` large text), `:focus-visible`, keyboard navigation, `44×44px` minimum touch targets, and `prefers-reduced-motion`.
9. **Voice & tone guidelines:** language, formality, date/time/number/unit formatting, actionable empty/error microcopy, and visible markers for unbuilt features (e.g., `(Segera)` / `Coming soon`).

For an existing project, also record material visual inconsistencies, their locations, and proposed fixes.

Do not inventory every component or copy all CSS values. In an existing project, reference source files or components for details readily available in the codebase. In a new project, reference design decisions or user direction. Record only decisions, conventions, and relationships between patterns that are not already clear from those sources.

## Direction for Visual Changes

- **Foundation-first gate:** establish the 9-pillar baseline in `DESIGN.md` (and on a dedicated Design System foundation page when using an external design tool) before designing feature screens. Keep variable collections (primitives, semantic aliases, modes, extended collections), token exports, and reusable components synchronized between `DESIGN.md` and the design tool; verify contrast in every defined mode.
- For an added feature in an existing project, preserve the current product's visual patterns and behavior unless the user requests new direction.
- For a new project, treat approved design decisions as the primary direction; do not substitute a default style for user direction.
- Separate requested feature visual requirements from the already implemented appearance. Describe new requirements as targets or proposals until the UI change is actually made.
- When user direction conflicts with an older pattern, record the latest direction as the target decision and identify the pattern that needs replacement; do not silently expand the redesign to other pages.
- Do not add dependencies, replace the design system, create a new brand, or change product flow solely for visual consistency without a concrete need.
- If the user requests UI implementation, perform only the requested visual scope, follow the project's architecture and components, and verify the appearance at relevant screen sizes and states when tools are available.

## Completion Criteria

- The user selected a mode before `DESIGN.md` was written.
- The root `DESIGN.md` covers all 9 Design System pillars (with unknowns explicitly marked `TBD` or `draft`) and explains relevant visual patterns and user direction for subsequent development.
- For an existing project, observed facts, requested targets, and unapproved proposals are distinguishable.
- For a new project, approved decisions are distinguishable from unapproved drafts or proposals (or labeled **draft without direction** with `ENERGY 1 / RHYTHM 1 / MOTION 1` when direction could not be collected).
- When an external design tool is in scope, the Design System foundation page, variable/alias token architecture (primitives → semantic aliases + modes), stateful prototype variables (when applicable), and reusable components are aligned with `DESIGN.md` (and any tool-specific rule in `AGENTS.md` was followed).
- The guidance is concise enough for UI work and does not require a wholesale redesign.
- Report changed files, observation sources (source, route, design-tool page, or UI state), and any remaining limitations or open visual decisions.
