# FigCraft Rules

Operational and design rules for working with FigCraft via MCP (`figcraft-cli mcp`) in this repository.

> **Scope:** Complements FigCraft's built-in MCP `instructions` (coordinates, auto-layout, component/variant APIs, comments, `design.*`, resources). This file focuses strictly on **gaps not covered by the built-in instructions**: live/headless preflight, folder boundaries, engine gotchas, mandatory verification, and integration with this repository's UI/UX workflow.

## Related Project References

Read the relevant companion doc(s) before starting non-trivial FigCraft work:

- **Design direction & tokens:** root `DESIGN.md` 
- **User flows & screen states:** `.agent-knowledge/dynamic/docs/dev/USER-FLOW.md`, `.agent-knowledge/dynamic/docs/dev/flows/FLOW-*.md`, and `.agent-knowledge/static/templates/USER-FLOW-TEMPLATE.md`
- **Design role & component architecture:** `.agent-knowledge/static/agents/ui-designer.md`
- **Anti-slop UI rules & checklist:** `.agent-knowledge/static/rules/antislop/UI.md` and needed sections of `.agent-knowledge/static/rules/antislop/details/UI-CATALOG.md`
- **Mobile & responsive layout:** `.agent-knowledge/static/rules/antislop/LAYOUT-MOBILE.md`
- **Technical web accessibility & polish:** `.agent-knowledge/static/rules/WEB-INTERFACE-GUIDELINES.md`
- **Code/UI audit checklist (post-handoff):** `.agent-knowledge/static/commands/UI-AUDIT.md`

---

## 1. Connection & Live Mode Preflight

- Use a single MCP server entry (`figcraft` running `figcraft-cli mcp`) with both required flags: `--automation-read-root` and `--automation-write-root`. Do not use the deprecated `--attach` mode (`figcraft-desktop`).
- Before designing, call `inspect_ui` to verify whether the session is connected to the **live desktop window** (`agentLink.error == null`) or running in `backend: "headless"`.
- If the task expects live mode and `backend` reports `"headless"`, stop and ask the user to enable **Preferences › AI agents › Let AI agents use this window** and **Allow Agent Control**, then restart the MCP session.
- If `figcraft-cli mcp` fails due to a root mismatch, check `agent_folders` in FigCraft and ensure the configured MCP roots cover every folder listed there plus the workspace directory.

## 2. Folder Boundaries & Saving

- Never bypass an `automation path rejected` error by copying or moving files into another folder to work around FigCraft's configured `agent_folders`.
- When a target `.figcraft` file is outside the window's allowed folders, ask the user to either:
  1. Open the file manually in the FigCraft window and continue editing live, or
  2. Update the allowed read/write folders under **Preferences › AI agents**.
- When editing a manually opened document outside `write_folder`, do not force `save_file` — remind the user to save manually (`Ctrl+S`).

## 3. Foundation-First Design System Gate

Do **not** jump straight into designing feature screens before establishing a design system baseline. For a new project (or when root `DESIGN.md` is missing), build and align the foundation first:

1. **Branding** — product name, visual character, and one deliberate identity motif.
2. **Design principles & philosophy** — core UX principles and `ENERGY` / `RHYTHM` / `MOTION` dials (R-19, R-37).
3. **Typography guidelines** — limited type scale (avoid ad-hoc sizes), installed font families/weights only, and line-height rules.
4. **Color schemes** — tiered variable tokens (Primitives → Semantic aliases with theme mode(s)) covering background, surface, border, text primary/secondary/muted, 1 deliberate accent, and status colors (prefer variables over flat color styles).
5. **Iconography** — consistent stroke/fill style, bounding boxes, and sizing scale (no ad-hoc primitive placeholders in final screens).
6. **Design patterns** — 4px/8px spacing grid, radius scale, elevation/border rules, and state patterns (`Default`, `Loading`, `Empty`, `Error`, `Permission Denied`, `Offline / Timeout`).
7. **UI components** — build reusable FigCraft components (with variants/properties for states) for repeated UI before assembling pages.
8. **Accessibility standards** — WCAG AA contrast (`4.5:1` normal / `3:1` large), focus indicators, keyboard navigation, and `44×44px` minimum touch targets.
9. **Voice & tone guidelines** — language, formality, date/number/unit formatting, and actionable microcopy for empty/error states.

- Record the approved baseline (keeping drafts/proposals distinct) in root `DESIGN.md` via `DESIGN-SETUP.md`, and mirror tokens/components on a dedicated **`00 — Design System`** page in FigCraft.
- If visual direction is missing and the user cannot clarify, label the system **draft without direction** with calm defaults (`ENERGY 1 / RHYTHM 1 / MOTION 1`; R-37).
- **Anchor screens to user flows:** when `.agent-knowledge/dynamic/docs/dev/USER-FLOW.md` or `dev/flows/FLOW-*.md` exists, align each frame with its `SCR-xxx` ID and flow (`FLOW-xxx`), and record the FigCraft page/frame reference back in the **Screen Inventory** (`Design Tool Reference (Frame / Artboard)`).
- **No dead navigation or fake controls:** every nav item, tab, and button must map to a real screen/flow or carry a visible `"Coming soon"` label (R-24, R-26).

## 4. Variables, Alias Inheritance & Stateful Prototyping

- **Prefer variables over static color styles:** flat color styles do not scale for complex design systems. Store tokens in FigCraft variable collections (`variable.createCollection`, `variable.create`, `variable.set`) across `color`, `number`, `string`, `boolean`, and `easing` types. When a reusable paint, effect, grid, or text style is needed, bind its fields to variables via `style.bind` so style consumers still react to mode changes.
- **Layered token architecture (Primitive → Semantic Alias → Modes):**
  - Keep raw values (e.g., `neutral/900`, `brand/500`, spacing/radius primitives) in a **Primitives** collection.
  - Build purpose-based tokens (e.g., `bg/canvas`, `bg/surface`, `border/subtle`, `text/primary`, `accent/primary`, `status/error`) in a **Semantic** collection using `{alias: <variable>}` (same type, cycle-free) and, where appropriate, derived color calculations: `{alpha: {variable, opacity}}` and `{mix: {from, to, t}}`.
  - Model themes (`Light` / `Dark`) and density/brand variations with **modes** (`variable.addMode`, `variable.setMode`) and **extended collections** (`variable.extendCollection`, `variable.resetOverride`), or across libraries (`library.aliasVariable`, `library.extendCollection`).
  - Bind variables directly to layer properties, component/variant properties (`componentProperties/<name>`), and styles (`variable.bind`). Export synchronized tokens for code handoff via `variable.export` (`json`, `css`, `tailwind`, `dart`, `uno`, or `dtcg`).
- **Stateful prototyping with fewer screens:**
  - Do **not** duplicate full screens solely for local state transitions (tabs, toggles, counters, filters, theme switches, or inline validation). Drive those states with variables instead.
  - Use `proto.interaction.add` / `proto.action.add` with `setVariable` (expressions such as `"count + 1"`), `setVariableMode` (runtime theme/mode switching), and `conditional` (`if / else if / else` via `proto.conditional.addBlock`).
  - Bind interaction timing (`duration`, `delay`, `easing`) to `number` / `easing` variables via `proto.interaction.bind` so mode changes re-time motion consistently, and check expressions with `proto.evaluate`.
  - **HTML export caveat:** `file.exportPrototypeHtml` runs `number`, `string`, and `boolean` variables, `setVariableMode`, and `conditional` actions offline, but layers bound to color variables keep their statically exported look in HTML. Verify dynamic color-mode prototypes directly inside FigCraft when accurate runtime color switching matters.

## 5. Layer Construction & Layout Safety

- **Always pass `fills: []` explicitly on structural/wrapper frames.** Newly created `frame` nodes default to a solid white (`#FFFFFF`) fill in FigCraft.
- **Never guess node IDs.** Always read exact IDs from `create_node` / `batch` outputs or `get_node(..., outline: true)` before running bulk `set_properties` calls.
- **Use only installed `fontStyle` faces.** For example, the built-in `Inter` font supports `Regular`, `Italic`, `SemiBold`, and `Bold` (not `Medium`, which falls back to `Regular` with a warning).
- **Prefer `batch` / `node.create` with `$ref`** to construct layouts cleanly, accurately, and as a single undo step. Reserve `pointer`, `key`, and `type_text` for explicit UI/canvas interaction testing (structural API calls do not animate the cursor).
- **Budget total dimensions before building auto-layout frames** (padding, gaps, row heights) and use `sizingH: "fill"` / `sizingV: "hug"` intentionally to prevent clipping and overflow.
- **Align components & tokens with `ui-designer.md`:** follow the built-in MCP component/variant workflow while mapping repeated UI and styles to the project's semantic tokens.

## 6. Visual Quality, Accessibility & Mobile Rules

- **Anti-slop discipline (`UI.md` / `UI-CATALOG.md`):**
  - Keep active palettes tight (2–3 core colors + 1 deliberate accent; R-29) and keep glass, glow, shadow, and pill radius within dose caps (R-10–R-13).
  - Avoid decorative emoji in headings/buttons/lists (R-04), generic buzzwords (R-16), vague CTAs like "Get Started" (R-15), and unlabeled fake data (R-17, R-18, R-23, R-38).
- **Accessibility baseline (`ui-designer.md` / `WEB-INTERFACE-GUIDELINES.md` / R-25):**
  - Minimum contrast **4.5:1** for normal text and **3:1** for large text (18px+), including over gradients.
  - Clear heading/type hierarchy and explicit interactive states (`default`, `hover`, `active`, `focus`, `disabled`).
- **Mobile & responsive layout (`LAYOUT-MOBILE.md` / R-03):**
  - Treat mobile as a distinct reflowed layout (not a squeezed desktop). Define multi-state breakpoints where content actually breaks (single → 2-col → multi-col as needed), not only two device-named widths.
  - Minimum **44 × 44 px** interactive touch targets with spacing between adjacent targets.
  - Reserve space for fixed headers/bottom nav bars and device safe areas so content is never covered or clipped.

## 7. Verification & Handoff

- **Visual verification (final evaluation only):** reserve `screenshot` (e.g., `ids: [<rootFrameId>], scale: 2`) strictly for **final evaluation** once all design changes are complete — inspect the rendered image to catch white wrapper fills, contrast issues, misalignment, clipping, or wrong target IDs. Do not take intermediate screenshots during iterative edits.
- **Automated FigCraft checks:** run `design.audit` (and `design.fix` when appropriate) to catch spacing, radius, type, color contrast, copy, and naming inconsistencies. When the file defines multiple variable modes (e.g., `Light` / `Dark`), pass `modes: { <collection>: <mode> }` to `design.audit` / `design.assert` to verify WCAG contrast in every active mode.
- **Sync living docs after material changes:** update affected sections of `DESIGN.md` (keeping current patterns, user direction, and proposals distinct) and populate `Design Tool Reference (Frame / Artboard)` in `dev/USER-FLOW.md` / `dev/flows/FLOW-*.md`.
- **Post-implementation audit:** once designs are translated into code, run `.agent-knowledge/static/commands/UI-AUDIT.md` (plus `LAYOUT-MOBILE.md` for responsive changes) to verify accessibility, focus, motion, mobile touch behavior, and copy compliance.

## 8. Token Efficiency

Keep FigCraft MCP usage minimal, targeted, and grouped:

- **Inspection:**
  - Never inspect the entire document unless explicitly required.
  - Use `inspect_document` with the smallest practical depth.
  - Use `get_node` (with `outline: true` when only IDs/structure are needed) to inspect specific layers.
  - Avoid repeatedly reading unchanged nodes.
- **Editing:**
  - Group related changes using `batch` (Section 5).
  - Reuse existing components and instances instead of recreating existing elements.
  - Do not repeat commands that have already succeeded.
- **Visual verification:**
  - Use `screenshot` **strictly for final evaluation only** once all changes are done — never after every operation or during intermediate steps.
  - Target specific frames (`ids: [<rootFrameId>]`) instead of the entire page.
- **Workflow:**
  1. Inspect the minimum required context.
  2. Plan the changes.
  3. Execute grouped operations.
  4. Inspect changed elements only.
  5. Take a single `screenshot` at final evaluation.
  6. Fix only confirmed issues.
- **Token management:**
  - Keep MCP responses concise and avoid unnecessary restatements of tool results.
  - Do not request information already available in context.
  - Never dump the full document JSON into the conversation.
