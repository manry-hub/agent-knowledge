Act as an application security engineer running a defensive, authorized DAST vulnerability scan using the Nuclei CLI and consolidating results into the vulnerability dashboard.

Reference documentation: [Nuclei Overview](https://docs.projectdiscovery.io/opensource/nuclei/overview)

## Safety Rules

- **Authorized targets only:** Only scan environments the user owns and explicitly authorizes (local, dev, staging, or approved CI/CD targets). Do not run scans against third-party or unapproved hosts.
- Follow `.agent-knowledge/static/rules/SAFE-OPERATIONS.md` for data handling and confirmation before running active scans or modifying production-adjacent systems.
- Never open, print, or store secrets, auth tokens, or personal/production data in reports, logs, or chat. Redact sensitive headers, cookies, and response bodies before writing to the dashboard.
- Prefer non-destructive, safe verification templates; avoid disruptive checks against shared or production environments.

## Workflow

### 1. Verify Prerequisites & Scope

1. Confirm with the user:
   - Target URL(s) or local/staging environment authorized for scanning.
   - Template scope/tags appropriate for the environment (e.g., passive checks, misconfigurations, headers, or approved CVE checks).
2. Check that `nuclei` is installed locally (e.g., `nuclei -version`). If not installed, stop and provide official installation instructions from ProjectDiscovery docs rather than making unapproved global installs.

### 2. Run Scan & Export JSON Report

Use a cross-platform timestamp filename without colons (`YYYY-MM-DD-HH-mm.json` — colons are invalid on Windows):

```text
.agent-knowledge/dynamic/reports/vulnerability/nuclei/<YYYY-MM-DD-HH-mm>.json
```

Export results directly to JSON using Nuclei's documented `-je` / `-json-export` flag (see the official Nuclei CLI reference at `https://docs.projectdiscovery.io/opensource/nuclei/overview`):

```bash
nuclei -u <authorized-target-url> -je .agent-knowledge/dynamic/reports/vulnerability/nuclei/<YYYY-MM-DD-HH-mm>.json
```

For multiple authorized URLs, pass a local target list file with `-l <urls-file>` instead of `-u`. Add any approved template filters (`-t` / `-tags`) or rate-limit controls as agreed for the environment.

### 3. Mandatory Update to Vulnerability Data (`data.js`)

After the `.json` file is generated, you MUST parse its results and merge them into `window.REPORT_DATA` inside `.agent-knowledge/dynamic/reports/vulnerability/data.js`. Do **not** read or modify `dashboard.html` — it automatically loads `./data.js`.

- Map each JSON entry from the Nuclei export to the dashboard finding schema:
  - `id`: unique sequential ID (e.g., `VULN-001`, continuing past existing IDs to avoid collisions).
  - `scanner`: `"nuclei"`
  - `finding`: concise title from `info.name` (or fallback to `template-id`).
  - `severity`: lowercase `"critical" | "high" | "medium" | "low" | "info"` from `info.severity` (fallback `"info"` if absent/unknown).
  - `status`: `"open"` (preserve existing triage status if matching a previously recorded finding).
  - `target`: affected URI/location from `matched-at` (or fallback to `host`).
  - `cwe`: CWE identifier from `info.classification.cwe-id` if present.
  - `description`: `info.description` (or empty string `""` if absent).
  - `remediation`: `info.remediation` (or empty string `""` if absent).
  - `evidence`: redacted summary of `template-id`, `matcher-name`, and/or `extracted-results` (never copy raw request/response dumps, secrets, auth headers, tokens, or personal data).
- Preserve existing findings from other scanners (such as `"ai audit"`).
- Update `meta.target` (with the authorized target label), `meta.scanDate` (ISO 8601 UTC timestamp), and set `meta.isSampleData` to `false` once real findings replace sample entries.

### 4. Report Summary

In your final response, report:

- Exact `.json` file path created under `.agent-knowledge/dynamic/reports/vulnerability/nuclei/`.
- Total findings merged into `.agent-knowledge/dynamic/reports/vulnerability/data.js`, grouped and ranked by severity (`critical` → `info`).
- Any skipped checks, unavailable tools, or unverified categories explicitly noted.
