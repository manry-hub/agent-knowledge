# User Flows — {Product Name / Flow Name}

> **IMMUTABLE — DO NOT MODIFY THIS FILE.**
>
> Use this file as the structural guide:
> - **Single-file mode (small/medium apps):** write or update `.agent-knowledge/dynamic/docs/dev/USER-FLOW.md`.
> - **Multi-file mode (larger/multi-module apps):** use `.agent-knowledge/dynamic/docs/dev/USER-FLOW.md` as the index (sections 1–3, 5, and 7) and place detailed flows in `.agent-knowledge/dynamic/docs/dev/flows/FLOW-{incremental-number}-{flow-summary}.md` (sections 1 metadata, 4, 6, and 7).

> **Status:** `{DRAFT / APPROVED / CURRENT}` — update only with verified evidence or approved decisions.
> **Date:** `{YYYY-MM-DD}`
> **Platform(s):** `{Web / Mobile / Desktop / CLI / Hybrid}`
> **Primary Roles:** `{role_1, role_2}`
> **Related Docs:** `dev/PRD.md`, `DESIGN.md`, `notes/SPEC-{n}-{summary}.md` (when applicable)

---

## 1. Scope & Layout Mode

- **Mode:** `{Single-file / Multi-file index / Standalone flow file}`
- **In Scope:** `{modules, journeys, or screens covered}`
- **Out of Scope:** `{excluded journeys or future flows}`

---

## 2. Information Architecture / Navigation Map

Use **Mermaid syntax** (`flowchart`) to show the top-level layout shell, navigation hierarchy, and entry points across screens.

```mermaid
flowchart TD
  entry([App Entry]) --> authCheck{Authenticated?}
  authCheck -->|No| scrLogin[SCR-001: Sign In]
  authCheck -->|Yes| scrHome[SCR-002: Home / Dashboard]
  scrLogin --> scrHome
  scrHome --> scrFeature[SCR-003: Feature List]
  scrFeature --> scrDetail[SCR-004: Item Detail]
```

---

## 3. Screen Inventory

| Screen ID | Screen Name | Route / Path | Allowed Roles | Design Tool Reference (Frame / Artboard) | Notes |
| --- | --- | --- | --- | --- | --- |
| `SCR-001` | `{Sign In}` | `{/login}` | `{Guest}` | `{page/frame-id or TBD}` | `{key purpose}` |
| `SCR-002` | `{Dashboard}` | `{/}` | `{role_1, role_2}` | `{page/frame-id or TBD}` | `{key purpose}` |

*(In multi-file mode, keep the master inventory in `dev/USER-FLOW.md` and list only the screens touched by a flow inside `dev/flows/FLOW-{n}-{summary}.md`.)*

---

## 4. Core User Flows

### Flow Index *(use in `dev/USER-FLOW.md` for multi-file mode)*

| Flow ID | Flow Name | Primary Role | File | Status |
| --- | --- | --- | --- | --- |
| `FLOW-001` | `{Onboarding / Sign In}` | `{Guest}` | `{dev/flows/FLOW-1-auth.md or inline}` | `{DRAFT / APPROVED / CURRENT}` |

### `FLOW-001`: {Flow Name}

- **Goal:** `{What the user is trying to accomplish}`
- **Actor / Role:** `{role}`
- **Preconditions:** `{e.g., user is unauthenticated / record exists / permission granted}`
- **Entry Point:** `{button, route, deep link, notification, or prior screen}`
- **Exit / Success State:** `{destination screen, confirmation feedback, or persisted state}`

#### Flow Diagram (Mermaid)

Include happy path, decision branches, cancel/back actions, and error or redirect paths.

```mermaid
flowchart TD
  start([Entry Point]) --> step1[SCR-001: User fills form]
  step1 --> submit{Valid input?}
  submit -->|No| inlineErr[Show inline validation error]
  inlineErr --> step1
  submit -->|Yes| apiCall{Request succeeds?}
  apiCall -->|No| sysErr[Show error state + retry option]
  sysErr --> step1
  apiCall -->|Yes| done([SCR-002: Success state])
```

#### Step-by-Step Breakdown

| Step | Screen ID | User Action | System Response | Next Screen / State |
| --- | --- | --- | --- | --- |
| 1 | `SCR-001` | `{clicks / submits / navigates}` | `{validates / calls API / updates state}` | `SCR-002` or `{error state}` |

---

## 5. Screen State Matrix

Record every required UI state per screen so design and implementation cover more than the happy path. Use `N/A` only when a state genuinely cannot occur.

| Screen ID | Default | Loading | Empty | Error | Permission Denied | Offline / Timeout |
| --- | --- | --- | --- | --- | --- | --- |
| `SCR-001` | `{form ready}` | `{submit pending}` | `{N/A}` | `{invalid creds / banner}` | `{N/A}` | `{retry toast / banner}` |
| `SCR-002` | `{populated view}` | `{skeleton / spinner}` | `{empty copy + CTA}` | `{fallback + retry}` | `{403 view / redirect}` | `{cached / offline notice}` |

---

## 6. Edge Cases & Exception Paths

| ID | Trigger / Condition | Expected UX Behavior | Recovery Action |
| --- | --- | --- | --- |
| `EDGE-001` | `{validation failure, expired session, duplicate submit, destructive action, missing record}` | `{inline message, confirm dialog, redirect, or fallback screen}` | `{retry, cancel, sign in again, or go back}` |

---

## 7. Traceability & Open Questions

### Traceability

| Flow ID | Screen ID(s) | PRD Story (`US-xxx`) | Spec Req (`REQ-xxx`) | Test Cases (`TC-xxx`) |
| --- | --- | --- | --- | --- |
| `FLOW-001` | `SCR-001, SCR-002` | `{US-001}` | `{REQ-001}` | `{TC-001 or TBD}` |

### Open Questions

- `{Unresolved UX decision, copy choice, or missing requirement — or None}`
