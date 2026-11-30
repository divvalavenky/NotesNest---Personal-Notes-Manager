# security-assessment.md

## Personal Notes Manager — Stage 7 security assessment (built MVP)

| Field | Value |
| --- | --- |
| Artifact | security-assessment.md |
| Artifact version | **2.0** (Stage 7 Security execution 2026-11-30) |
| Agent | security |
| Upstream | PRD v1; requirements.md v1.1; architecture.md v1.1; project-plan.md v1.1; coding-plan.md; review-report.md v1.0; test-plan.md **v1.1** (Stage 6 **approved** for export-only MVP automated gate) |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Complexity used | small (approved PRD and downstream specs) |
| Project-card label | enterprise (metadata mismatch; this review does not add enterprise controls) |
| Review basis | Built export-only MVP under `/workspace/personal-notes/` after Test Stage 6 approval |
| Target app | `/workspace/personal-notes/` (B1–B8). **Implemented.** **Not deployed.** Import UI gated (`IMPORT_ENABLED = false`). |
| Independent of test | true (assessment does not treat Vitest green as Security clearance) |
| Gate | **Blocked for Release** — medium remediations SEC-001 and SEC-003 remain open in the built tree |
| Built app cleared | **false** |
| Compliance certification | none claimed |
| Fabricated execution | false |

Stage 6 Test approved the export-only MVP automated gate (typecheck exit 0; Vitest **77** passed; build exit 0). This Stage 7 assessment inspects that build against ADR-004 and prior design findings SEC-001–SEC-009. Import remains gated and is not treated as a Must defect.

## 1. Verdict

The approved threat boundary still matches the product: one owner, one machine, plaintext IndexedDB on the loopback origin, and a plaintext JSON export the owner copies. Absence of login remains a requirement (FR-013), not a defect.

Controls verified in the built tree include: loopback host scripts, production CSP **meta** with `connect-src 'none'`, no notes HTTP/`fetch` client in product source, no `dangerouslySetInnerHTML` / `innerHTML`, literal search, closed export key allowlist, `categoryLabels` via `Set`/array, confirm dialogs for delete/reset, `library_changed` without note fields, and Import hidden.

Two **medium** design remediations were **not** closed in code and remain **release blockers** per the design assessment contract:

1. **SEC-001** — `id` and timestamp strings still lack hard length caps.
2. **SEC-003** — `parseExport` still lacks pre-parse size / note-count / payload-sum bounds (allowlist and `JSON.parse`-only are present).

| Severity | Open (blocks or recommended) | Closed in build | Accepted residual |
| --- | --- | --- | --- |
| Critical | 0 | 0 | 0 |
| High | 0 | 0 | 0 |
| Medium | **2** (SEC-001, SEC-003) | 2 (SEC-002, SEC-004) | 0 |
| Low | **4** (SEC-005–SEC-008; recommended Coding) | 0 | 0 |
| Informational | 0 | 0 | 1 (SEC-009) |

**Status: changes_requested for Coding.** Release must **not** start until SEC-001 and SEC-003 are remediated and Security re-verifies. Low findings SEC-005–SEC-008 should ship in the same Coding pass when practical; they are not the medium release-blocker class but leave ADR-004 / ops hygiene incomplete.

## 2. Scope and method

In scope: authn/authz as specified (local owner model), validation, data protection, secrets, dependencies, IndexedDB/export threats, CSP/host binding, import parser safety while UI gated, ADR-004 checklist honesty.

Out of scope for v1: accounts, SSO, passphrase encryption-at-rest, cloud backup, SIEM, hosted pen-test, multi-tenant isolation. Enterprise project-card label creates none of those obligations.

Method: read product source under `personal-notes/src` (excluding inventing passes); inspect `vite.config.ts`, `SECURITY.md`, `README.md`, `package.json` / lockfile; rebuild; curl `vite preview` response headers; `npm audit` (all + `--omit=dev`); temporary Vitest probes for SEC-001/003/004 (deleted after run; not left in tree).

## 3. Threat model (unchanged boundary)

### Assets

- Note title, body, category, pin, timestamps in IndexedDB `personal-notes` / store `notes` for `http://127.0.0.1:<port>`.
- Download `personal-notes-export.json`.
- Integrity of the last committed library transaction.

### Actors

| Actor | Capability |
| --- | --- |
| Owner (ROLE-OWNER) | Full use of the single library |
| Anyone with the owner browser profile | Read/change IndexedDB (accepted NFR-011) |
| Anyone with the export file | Read every note in that file (accepted NFR-011) |
| Other OS user without profile access | Does not receive owner IndexedDB; servers bind `127.0.0.1` |
| Other web origin | Does not share this origin’s IndexedDB |
| Same-origin script (XSS / extra same-host script) | Can read IndexedDB — primary in-app abuse path |

### Trust boundary

Owner machine + export-file copies (NFR-011). No application server, session token, or remote notes API (ADR-001, ADR-007, INT-003).

## 4. Findings (Stage 7 status)

### SEC-001 — Medium — Note id (and timestamp length policy) still uncapped — **OPEN** — **blocks_release: true**

- **evidence_kind:** source + probe
- **responsible_agent:** coding
- **status:** open

`validateId` in `personal-notes/src/domain/validate.ts` only rejects non-string / empty; no 1–80 cap after trim. Stage 7 probe: `validateId("a".repeat(81))` and `validateId("x".repeat(5000))` both **accepted**. Local create still uses `crypto.randomUUID()` (bounded), but `loadLibrary` / `parseExport` → `validateNote` → `validateId` accept hostile overlong ids from IndexedDB or a file.

Timestamps use `Date.parse` via `isIso8601` without a max length of 30. Garbage suffixes tend to fail `Date.parse`, but the SEC-001 contract (strict UTC instant, length ≤ 30) is not implemented as a hard bound.

**Remediation:** Cap `id` 1–80 after trim; accept only strict UTC instants with length ≤ 30 (e.g. `YYYY-MM-DDTHH:mm:ss.sssZ`); apply on import and `loadLibrary` readability. Keep local UUID creates.

### SEC-002 — Medium — Note fields render as text — **CLOSED**

- **evidence_kind:** source + build scan
- **status:** closed

No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function` under `personal-notes/src` (product paths). `NoteList` renders `{note.title}` / category as React text children. Body is a controlled `<textarea>`. Banners use fixed copy. Production bundle scan for those sinks: no matches. List rows omit bodies.

### SEC-003 — Medium — Export parse missing hard fail-closed bounds — **OPEN** — **blocks_release: true**

- **evidence_kind:** source + probe
- **responsible_agent:** coding
- **status:** open (partially mitigated)

Present and verified:

- `JSON.parse` only (`exportDocument.ts`).
- Document/note key allowlists; unknown keys (including `"__proto__"`) fail — probe rejected `__proto__` document key.
- Notes built via `validateNote` into fresh objects (not `Object.assign` onto shared prototypes).

Still missing:

- Refuse input over **32 MiB** before `JSON.parse`.
- Cap `notes.length` at **5,000**.
- Refuse when sum of title+body+category+id lengths exceeds **32 million** code units.

Stage 7 probe: `parseExport` of a valid document with **5001** notes returned `{ ok: true }` (**ACCEPT_GAP**).

**Remediation:** Add the three bounds above; keep fail-closed `{ ok: false }` with no repository touch. Import UI stays gated until B9.

### SEC-004 — Medium — Category/title must not become object keys — **CLOSED**

- **evidence_kind:** source + probe
- **status:** closed

`categoryLabels` uses `Set` + sorted array (`query.ts`). Probe with categories `__proto__` and `constructor` returned those labels and did not pollute `Object.prototype`. No title-/category-keyed plain object grouping found in product source.

### SEC-005 — Low — CSP header + framing directives — **OPEN**

- **evidence_kind:** source + HTTP header capture
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false (recommended)

`vite.config.ts` injects CSP as a **meta** tag on build HTML only. Captured `curl -sI http://127.0.0.1:4173/` on `npm run preview` (2026-11-30): **no** `Content-Security-Policy` response header, **no** `X-Frame-Options`. Meta content matches ADR-004 baseline string; missing `object-src 'none'; frame-src 'none'; frame-ancestors 'none'`. Dev server correctly omits strict CSP for HMR.

**Remediation:** Send extended CSP + `X-Frame-Options: DENY` as preview/build response headers; keep strict policy off the Vite dev server.

### SEC-006 — Low — Plaintext library/backup owner warnings incomplete — **OPEN**

- **evidence_kind:** documentation inspection
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false (recommended)

`SECURITY.md` states no compliance claim and local trust boundary but does not clearly state IndexedDB and export JSON are **plaintext** and readable by anyone with the browser profile or the file. `README.md` describes IndexedDB/export but omits the plaintext / shared-profile warning and “no passphrase / no compliance certification” language required by the design remediation.

### SEC-007 — Low — Lockfile + audit record — **PARTIAL**

- **evidence_kind:** filesystem + `npm audit`
- **responsible_agent:** coding
- **status:** open (record missing)
- **blocks_release:** false (recommended)

`package-lock.json` is committed. Runtime dependencies (`react`, `react-dom`, `idb`): `npm audit --omit=dev` → **0 vulnerabilities** (this session). Full `npm audit` reports **3** issues in **dev** toolchain only (`vitest` / `@vitest/mocker` moderate; `tinypool` critical via vitest). Fix wants vitest major (`5.1.2`). No CDN/telemetry/agent SDK in product deps. **`SECURITY.md` does not yet paste an audit summary.**

**Remediation:** Record the audit summary (prod clean; dev vitest/tinypool noted; no phone-home updater). Optional later vitest major upgrade is Test/Coding hygiene, not a production notes exfiltration path.

### SEC-008 — Low — Daily notes on preview origin — **PARTIAL**

- **evidence_kind:** documentation + scripts
- **status:** open (docs incomplete)
- **blocks_release:** false (recommended)

Scripts bind `127.0.0.1` with `--strictPort` on 5173/4173. README states loopback and that `file://` is unsupported. It does **not** clearly instruct: use `npm run preview` for ordinary note-taking; treat the **dev** origin library as disposable (different IndexedDB origin).

### SEC-009 — Informational — Plaintext at rest — **ACCEPTED**

Matches NFR-011 / FR-013. Do not add login, passphrase crypto, or export signatures in v1 without a requirements change.

## 5. ADR-004 checklist — honest verification

| Checklist item | Result | Evidence |
| --- | --- | --- |
| Production CSP baseline string | **Pass (meta only)** | `dist/index.html` meta: `default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'` after `npm run build` this session |
| CSP as HTTP header + framing extras | **Fail / not done** | Preview response headers lack CSP and `X-Frame-Options` (SEC-005) |
| No notes API / note-bearing network client | **Pass** | No `fetch` in product `src/` (non-test); export uses `Blob` + `URL.createObjectURL`; UI tests spy that `fetch` is unused on export |
| No note text in URLs | **Pass** | No router; note fields not placed in query/path |
| No note text in production logs | **Pass** | No `console.*` in product `src/`; production JS scan found no console/fetch/HTML sinks |
| Destructive confirms | **Pass** | `ConfirmDialog` for delete and local reset; Escape cancels |
| No login added | **Pass** | Opens workspace; `IMPORT_ENABLED = false`; no IdP/cookies/tokens |
| No compliance certification claimed | **Pass** | `SECURITY.md` states none |
| Import gated | **Pass** | `config.ts` `IMPORT_ENABLED = false`; Toolbar hides Import |

`SECURITY.md` remains a **local design record**, not clearance. This Stage 7 document is the Security gate result.

## 6. Controls verified vs design CTL map

| ID | Control | Stage 7 |
| --- | --- | --- |
| CTL-001 | No password / IdP | Verified |
| CTL-002 | Notes in IndexedDB + owner export | Verified |
| CTL-003 | No remote notes/telemetry client | Verified |
| CTL-004 | Static HTML/CSS/JS only | Verified |
| CTL-005 | Host `127.0.0.1` | Verified in scripts |
| CTL-006 | Production CSP `connect-src 'none'` | Verified as **meta**; header open (SEC-005) |
| CTL-007 | Strict CSP off dev server | Verified (plugin skips `ctx.server`) |
| CTL-008 | No service worker | Verified (no SW registration in product src) |
| CTL-009 | Literal search, query cap 200 | Verified (`query.ts`) |
| CTL-010 | Title/body/category length limits | Verified |
| CTL-011 | Validation failure writes nothing | Verified path (validators throw before write) |
| CTL-012 | `crypto.randomUUID()` on create | Verified |
| CTL-013 | Delete/reset confirm | Verified (import confirm N/A until B9) |
| CTL-014 | Import allowlist / replace tx | Parser allowlist verified; UI replace gated |
| CTL-015 | Import hidden | Verified |
| CTL-016 | `library_changed` payload only type | Verified (`notifyLibraryChanged.ts`) |
| CTL-017 | Note text out of URL / prod logs | Verified |
| CTL-018 | Quota/abort error surfaces | Covered by Test Stage 6 automated mocks; real-browser residual R-007 unchanged |
| CTL-019 | Unreadable rows not invented | Verified in repository load path |
| CTL-020 | List rows omit bodies | Verified |
| CTL-021 | Plain CSS, no component CDN | Verified |

## 7. OWASP coverage (built app)

| ID | Topic | Stage 7 |
| --- | --- | --- |
| A01 | Broken Access Control | Accepted (single owner + loopback) |
| A02 | Cryptographic Failures | Accepted (plaintext; SEC-009) |
| A03 | Injection | Mostly addressed (SEC-002/004 closed); SEC-001/003 bounds still open |
| A04 | Insecure Design | Addressed for local threat model |
| A05 | Security Misconfiguration | Partial (SEC-005/008) |
| A06 | Vulnerable Components | Prod audit clean; record audit in SECURITY.md (SEC-007); dev vitest chain noted |
| A07 | Auth failures | N/A (FR-013) |
| A08 | Integrity | Partial until SEC-001/003 closed |
| A09 | Logging | Addressed (no remote sink; no note console) |
| A10 | SSRF | N/A |

## 8. Execution evidence (this session)

Commands under `/workspace/personal-notes` on **2026-11-30** (Asia/Calcutta; machine clock UTC):

| Step | Result |
| --- | --- |
| `npm run build` | exit 0; CSP meta in `dist/index.html` |
| `npm run preview` + `curl -sI http://127.0.0.1:4173/` | 200; **no** CSP / `X-Frame-Options` headers |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm audit` (all) | 3 issues (dev: vitest / tinypool) |
| Source greps | no product `fetch` / `dangerouslySetInnerHTML` / `innerHTML` / `console.*` |
| Temporary Vitest probes (deleted after) | SEC-001 id oversize accepted; SEC-003 5001 notes accepted; `__proto__` key rejected; SEC-004 labels safe |

`fabricated` is **false**. No deployment. No B9 Import UI enabled.

## 9. Coding remediations (required before Release)

| Priority | ID | Work |
| --- | --- | --- |
| **Required** | SEC-001 | Cap id 1–80; strict timestamp ≤ 30 chars; apply on parse + load |
| **Required** | SEC-003 | 32 MiB pre-parse; max 5000 notes; 32M code-unit sum; keep allowlist |
| Recommended same pass | SEC-005 | CSP + frame headers on preview/build |
| Recommended same pass | SEC-006 | Plaintext warnings in README + SECURITY.md |
| Recommended same pass | SEC-007 | Paste audit summary into SECURITY.md |
| Recommended same pass | SEC-008 | README: daily notes on preview; disposable dev library |

After Coding: Review (spot-check) → Test (add/assert SV-001 / SV-003 cases) → Security re-verification → then **Release**.

Do **not** start B9 Import without owner approval.

## 10. Assumptions

- Audience remains owner-only for v1.
- Complexity under review is small.
- Export-only MVP; Import UI gated; parser still in scope.
- Test Stage 6 approval is a prerequisite satisfied; Vitest counts are not Security clearance.
- UTF-16 code-unit field caps remain as owner-approved.
- PRD §10 contradiction records ignored per owner.

## 11. Open questions

- None blocking Security’s Coding remediation list.
- Non-blocking: optional exact Chrome/Firefox version pin; optional passphrase in a **future** requirements revision only.

## 12. Structured handoff — Security → Coding (blocked Release)

| Field | Value |
| --- | --- |
| Specialist | Security Specialist |
| Work completed | Stage 7 independent assessment of built export-only MVP after Test v1.1 approval; ADR-004 checklist verified with evidence; findings updated |
| Output path | `docs/blueprint/security-assessment.md` |
| Artifact version | **2.0** |
| Input artifacts | test-plan.md v1.1 (approved); review-report.md v1.0; requirements/architecture v1.1; `personal-notes/` |
| Decisions recorded | Built app **not** cleared; Release **must not** start; SEC-001 and SEC-003 are release blockers; SEC-002/004 closed; lows open recommended |
| Assumptions | See §10 |
| Open questions for owner | None for this gate |
| Outstanding issues | SEC-001, SEC-003 required; SEC-005–008 recommended; R-007 real-browser quota residual (Test); NFR-004 unmeasured; B9 gated; not deployed |
| Downstream dependencies | **Coding** remediates → Review/Test as needed → Security re-check → **Release** |
| Recommended next specialist | **Coding** (not Release) |
| Release may start | **No** |

## 13. Execution honesty

- Source under `/workspace/personal-notes/` was inspected.
- Build, preview header capture, npm audit, and probes were actually run this session.
- No finding was invented. Closed items cite concrete evidence; open items cite missing controls observed in code or probes.
- `built_app_cleared` remains **false**.
- `deployed` is **false**.
- This document supersedes the design-only v1 assessment for the Stage 7 gate while preserving the same threat model.
