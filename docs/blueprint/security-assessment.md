# security-assessment.md

## Personal Notes Manager — Import B9 security re-verification

| Field | Value |
| --- | --- |
| Artifact | security-assessment.md |
| Artifact version | **2.2** (Import B9 Security re-verify 2026-11-30 Asia/Calcutta) |
| Agent | security |
| Upstream | PRD v1; requirements.md **v1.2**; architecture.md **v1.2**; project-plan.md **v1.2**; coding-plan.md (B9); review-report.md **v1.2**; test-plan.md **v1.3** (Import B9 Test **approved**, 94/94); security-assessment.md **v2.1** (export-only cleared) |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Complexity used | small (approved PRD and downstream specs) |
| Project-card label | enterprise (metadata mismatch; this review does not add enterprise controls) |
| Review basis | Import-enabled build on PR #10 branch `cursor/import-b9-enablement-1661` after Test v1.3 Import approval |
| Target app | `/workspace/personal-notes/` (B1–B8 + SEC remediations + **B9 Import UI**). **Implemented.** **Not deployed.** `IMPORT_ENABLED = true`. |
| Independent of test | true (Vitest green is evidence input, not automatic clearance) |
| Gate | **Cleared for Release** — Import-enabled build; no open critical/high/medium findings; SEC-001–SEC-008 closed with probes on Import path; SEC-009 accepted residual |
| Built app cleared | **true** (Import-enabled ADR-004 scope; local loopback; no compliance claim) |
| Compliance certification | none claimed |
| Fabricated execution | false |
| PR | https://github.com/divvalavenky/NotesNest---Personal-Notes-Manager/pull/10 |

Test Stage Import B9 approved typecheck exit 0, Vitest **94** passed, build exit 0 on this branch. This re-verification independently re-ran those gates, executed SEC-focused and Import AC probes, captured preview/dev HTTP headers, re-checked ADR-004 controls with Import live, and confirmed SEC-001/003 hold on the Import UI path (file → `parseExport` → confirm → `replaceLibrary`). Export-only Stage 8 clearance does **not** substitute for this Import gate; this **v2.2** clears the Import-enabled build.

## 1. Verdict

The approved threat boundary still matches the product: one owner, one machine, plaintext IndexedDB on the loopback origin, and a plaintext JSON export/import the owner copies. Absence of login remains a requirement (FR-013), not a defect.

**Release may start** for the **Import-enabled** build on this branch. No Coding remediations remain from this Security re-verify.

| Severity | Open | Closed in build | Accepted residual |
| --- | --- | --- | --- |
| Critical | 0 | 0 | 0 |
| High | 0 | 0 | 0 |
| Medium | 0 | 4 (SEC-001–SEC-004) | 0 |
| Low | 0 | 4 (SEC-005–SEC-008) | 0 |
| Informational | 0 | 0 | 1 (SEC-009) |

**Status: ok / cleared.** SEC-001 and SEC-003 **still hold** on the live Import path. Confirm-before-replace, replace-not-merge, file size / note / payload caps, CSP, and no new HTML/network sinks are verified. SEC-002/004/005–008 remain closed. SEC-009 stays accepted.

## 2. Scope and method

In scope: authn/authz as specified (local owner model), validation, data protection, secrets, dependencies, IndexedDB/export/import threats, CSP/host binding, **live Import UI** (B9 / FEAT-020 / T-016), ADR-004 checklist honesty, re-check of SEC-001–SEC-009 with Import enabled.

Out of scope for v1: accounts, SSO, passphrase encryption-at-rest, cloud backup, SIEM, hosted pen-test, multi-tenant isolation. Enterprise project-card label creates none of those obligations.

Method: inspect product source under `personal-notes/src` (esp. `config.ts`, `Toolbar.tsx`, `Workspace.tsx` Import handlers, `exportDocument.ts`, `indexedDbNotesRepository.replaceLibrary`, `ConfirmDialog`); inspect `vite.config.ts`, `SECURITY.md`, `README.md`, lockfile; run `npm run typecheck`, `npm test`, SEC-filtered vitest, Import AC-filtered vitest, `npm run build`; `curl -sI` against `vite preview` and `vite` dev; `npm audit` (prod + all); independent `tsx` probes for SEC-001/003/004; static greps for HTML sinks / `fetch` / `console` / service worker / merge.

## 3. Threat model (unchanged boundary; Import path now live)

### Assets

- Note title, body, category, pin, timestamps in IndexedDB `personal-notes` / store `notes` for `http://127.0.0.1:<port>`.
- Download `personal-notes-export.json` and owner-chosen import files of the same schema.
- Integrity of the last committed library transaction (including all-or-nothing import replace).

### Actors

| Actor | Capability |
| --- | --- |
| Owner (ROLE-OWNER) | Full use of the single library, including Import after confirm |
| Anyone with the owner browser profile | Read/change IndexedDB (accepted NFR-011) |
| Anyone with the export/import file | Read every note in that file (accepted NFR-011) |
| Other OS user without profile access | Does not receive owner IndexedDB; servers bind `127.0.0.1` |
| Other web origin | Does not share this origin’s IndexedDB |
| Same-origin script (XSS / extra same-host script) | Can read IndexedDB — primary in-app abuse path |
| Hostile import file | Must fail closed in `parseExport` before any confirm/`replaceLibrary` |

### Trust boundary

Owner machine + export/import-file copies (NFR-011). No application server, session token, or remote notes API (ADR-001, ADR-007, INT-003).

### Import abuse cases checked this session

- Silent wipe without confirm: blocked — ConfirmDialog required after successful parse; cancel closes dialog with no write.
- Merge-into-library (unexpected retention of prior notes): blocked — `replaceLibrary` clears store then puts validated notes in one transaction (BR-012).
- Hostile oversized / prototype-polluted file: blocked by SEC-003 caps and key allowlists before dialog.
- Overlong id/timestamp on import: blocked by SEC-001 via `validateNote` inside `parseExport`.
- HTML injection via imported body: blocked by React text rendering (SEC-002); no new sinks from B9.

## 4. Findings (Import re-verify status)

### SEC-001 — Medium — Note id and timestamps length policy — **CLOSED** (holds on Import path)

- **evidence_kind:** source + vitest + independent probe
- **status:** closed
- **blocks_release:** false

`validate.ts` exports `ID_MAX = 80` and `TIMESTAMP_MAX = 30`. Applied via `validateNote` on `parseExport` (Import path) and repository load. Import UI calls `parseExport` before confirm; invalid ids/timestamps never reach `replaceLibrary`.

Evidence this session:

- Vitest SEC filter: **10** passed (`SEC-001` / `SEC-003` / `REV-SEC-R` / `SV-001` / `SV-003`).
- Independent `tsx` probe: id length 80 accept; 81 and 5000 reject; whitespace reject.
- Full suite: **94**/94 passed.

### SEC-002 — Medium — Note fields render as text — **CLOSED** (reconfirmed; no new sinks)

- **evidence_kind:** source + static grep
- **status:** closed

No `dangerouslySetInnerHTML` or `innerHTML` under product `src/`. No `eval` / `new Function`. No product `fetch`. No product `console.*`. No service worker. B9 adds file input + ConfirmDialog only; note fields still render as React text children / controlled textarea.

### SEC-003 — Medium — Export parse hard fail-closed bounds — **CLOSED** (holds on Import path)

- **evidence_kind:** source + vitest + independent probe + Import UI wiring
- **status:** closed
- **blocks_release:** false

`exportDocument.ts` still implements: 32 MiB refuse before `JSON.parse`; JSON.parse only; document/note key allowlists (including `__proto__`); `MAX_EXPORT_NOTES` 5000; `MAX_EXPORT_PAYLOAD_SUM` 32_000_000; fresh objects via `validateNote`; fail-closed `{ ok: false }`.

Import UI (`Workspace.handleImportFile`): read file text → `parseExport` → on failure set writeError and **return** (no dialog, no write) → on success open ConfirmDialog → `confirmImport` calls `replaceLibrary` **once**.

Evidence this session:

- Vitest SEC-003 / SV-003 / REV-SEC-R-001: 32 MiB reject; 5000/5001; `__proto__` reject.
- Independent `tsx` probe: 32 MiB reject; 5000 accept / 5001 reject; raw-JSON `__proto__` reject on document and note.
- Import AC filter: **9** passed (AC-027/028/029, EC-022/027, REV-IMP-001).
- `IMPORT_ENABLED = true` in `config.ts`.

### SEC-004 — Medium — Category/title must not become object keys — **CLOSED** (reconfirmed)

- **evidence_kind:** source + independent probe
- **status:** closed

`categoryLabels` uses `Set` + sorted array. Independent probe with categories `__proto__` and `constructor` returned those labels and did not change `Object.prototype.hasOwnProperty`.

### SEC-005 — Low — CSP header + framing directives — **CLOSED**

- **evidence_kind:** source + HTTP header capture
- **status:** closed

Preview middleware sets CSP (baseline + `object-src 'none'; frame-src 'none'; frame-ancestors 'none'`) and `X-Frame-Options: DENY`. Production build injects the same CSP as a meta tag. Dev server omits both.

Evidence this session (`curl -sI`):

- Preview `http://127.0.0.1:4173/`: **200**; CSP header with framing directives; `X-Frame-Options: DENY`.
- Dev `http://127.0.0.1:5173/`: **200**; **no** CSP / XFO headers.
- `dist/index.html` meta matches the extended policy (no `'unsafe-inline'` / `'unsafe-eval'`).

### SEC-006 — Low — Plaintext library/backup owner warnings — **CLOSED**

- **evidence_kind:** documentation inspection
- **status:** closed

`README.md` and `SECURITY.md` state IndexedDB and export JSON are plaintext; Import replace semantics documented; no compliance certification claimed.

### SEC-007 — Low — Lockfile + audit record — **CLOSED**

- **evidence_kind:** filesystem + `npm audit` + docs
- **status:** closed

`package-lock.json` committed. Runtime deps: `react`, `react-dom`, `idb` only. This session: `npm audit --omit=dev` → **0** vulnerabilities. Full `npm audit` → 3 issues in **dev** toolchain only (`vitest` / `@vitest/mocker` / `tinypool`). Not a production notes exfiltration path.

### SEC-008 — Low — Daily notes on preview origin — **CLOSED**

- **evidence_kind:** documentation + scripts
- **status:** closed

Scripts bind `127.0.0.1` with `--strictPort`. README instructs preview for ordinary note-taking; Import available with `IMPORT_ENABLED = true`.

### SEC-009 — Informational — Plaintext at rest — **ACCEPTED**

Matches NFR-011 / FR-013. A modified file that still passes version-1 validation replaces the library **after** the owner confirms (BR-012). Do not add login, passphrase crypto, or export signatures in v1 without a requirements change.

## 5. Import-specific control checks (this session)

| Check | Result | Evidence |
| --- | --- | --- |
| SEC-001 on Import path | **Pass** | `parseExport` → `validateNote` → `validateId` / timestamp bounds before confirm |
| SEC-003 on Import path | **Pass** | Same `parseExport` caps; UI does not bypass parser |
| Confirm before replace | **Pass** | `ConfirmDialog` title “Replace library”; cancel → `setDialog({ kind: "none" })` only |
| Replace-not-merge | **Pass** | `replaceLibrary`: `tx.store.clear()` then `put` each note; no merge API |
| File size / note / payload caps | **Pass** | 32 MiB / 5000 / 32M sum; vitest + tsx |
| CSP unchanged with Import | **Pass** | Preview header + build meta |
| No new sinks from B9 | **Pass** | Grep: no new `dangerouslySetInnerHTML` / `innerHTML` / `fetch` / `eval` / SW |

## 6. ADR-004 checklist — honest verification (Import-enabled)

| Checklist item | Result | Evidence |
| --- | --- | --- |
| Production CSP baseline + framing extras | **Pass** | Meta on `dist/index.html`; HTTP header on preview |
| `X-Frame-Options: DENY` on preview | **Pass** | `curl -sI` this session |
| Strict CSP off dev server | **Pass** | Dev headers omit CSP / XFO |
| No notes API / note-bearing network client | **Pass** | No product `fetch`; export uses Blob + object URL; import uses local FileReader |
| No note text in URLs | **Pass** | No router; fields not in query/path |
| No note text in production logs | **Pass** | No product `console.*` |
| Destructive confirms | **Pass** | Delete, reset, **and Import replace** ConfirmDialog |
| No login added | **Pass** | Opens workspace; no IdP/cookies/tokens |
| No compliance certification claimed | **Pass** | README + SECURITY.md |
| Import enabled (ADR-003 lifted) | **Pass** | `IMPORT_ENABLED = true`; Toolbar file picker wired |
| Id / timestamp bounds (SEC-001) | **Pass** | validate + tests + probe; Import path |
| Export/import parse bounds (SEC-003) | **Pass** | parseExport + tests + probe; Import path |

`SECURITY.md` remains a **local design record**, not a certification. This Stage 7 **v2.2** document is the Security gate result for Release start of the Import-enabled build.

## 7. Controls verified vs design CTL map

| ID | Control | Re-verify |
| --- | --- | --- |
| CTL-001 | No password / IdP | Verified |
| CTL-002 | Notes in IndexedDB + owner export | Verified |
| CTL-003 | No remote notes/telemetry client | Verified |
| CTL-004 | Static HTML/CSS/JS only | Verified |
| CTL-005 | Host `127.0.0.1` | Verified in scripts/config |
| CTL-006 | Production CSP `connect-src 'none'` | Verified meta **and** preview header |
| CTL-007 | Strict CSP off dev server | Verified |
| CTL-008 | No service worker | Verified |
| CTL-009 | Literal search, query cap 200 | Verified |
| CTL-010 | Title/body/category length limits | Verified |
| CTL-011 | Validation failure writes nothing | Verified (Import invalid → banner, no write) |
| CTL-012 | `crypto.randomUUID()` on create | Verified |
| CTL-013 | Delete/reset/**import** confirm | Verified Import ConfirmDialog |
| CTL-014 | Import allowlist / replace tx | Verified parseExport + `clear` then `put` |
| CTL-015 | Import UI (was gated) | **Enabled** and verified (`IMPORT_ENABLED = true`) |
| CTL-016 | `library_changed` payload only type | Verified |
| CTL-017 | Note text out of URL / prod logs | Verified |
| CTL-018 | Quota/abort error surfaces | Automated mocks covered by Test; real-browser residual R-007 unchanged |
| CTL-019 | Unreadable rows not invented | Verified |
| CTL-020 | List rows omit bodies | Verified |
| CTL-021 | Plain CSS, no component CDN | Verified |

## 8. OWASP coverage (Import-enabled build)

| ID | Topic | Re-verify |
| --- | --- | --- |
| A01 | Broken Access Control | Accepted (single owner + loopback) |
| A02 | Cryptographic Failures | Accepted (plaintext; SEC-009) |
| A03 | Injection | Addressed for v1 scope (SEC-001–004 closed; Import path) |
| A04 | Insecure Design | Addressed (confirm + replace-not-merge) |
| A05 | Security Misconfiguration | Addressed (SEC-005/008 closed) |
| A06 | Vulnerable Components | Prod audit clean; dev vitest chain noted |
| A07 | Auth failures | N/A (FR-013) |
| A08 | Integrity | Addressed (parser bounds + single-tx replace + confirm) |
| A09 | Logging | Addressed (no remote sink; no note console) |
| A10 | SSRF | N/A |

## 9. Execution evidence (this Import re-verify session)

Commands under `/workspace/personal-notes` on **2026-11-30** (~19:48 IST Asia/Calcutta; machine UTC ~`2026-11-30T14:18Z`) on branch `cursor/import-b9-enablement-1661` (PR #10) @ `086fda4` baseline before this Security commit:

| Step | Result |
| --- | --- |
| `npm run typecheck` | exit 0 |
| `npm test` | **94** passed / 8 files / exit 0 |
| `npx vitest run -t 'SEC-001\|SEC-003\|REV-SEC-R\|SV-001\|SV-003'` | **10** passed / 84 skipped |
| `npx vitest run -t 'AC-027\|AC-028\|AC-029\|EC-022\|EC-027\|REV-IMP-001'` | **9** passed / 85 skipped |
| `npm run build` | exit 0; extended CSP meta in `dist/index.html` |
| `npm run preview` + `curl -sI http://127.0.0.1:4173/` | 200; CSP header + `X-Frame-Options: DENY` |
| `npm run dev` + `curl -sI http://127.0.0.1:5173/` | 200; **no** CSP / XFO |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm audit` (all) | 3 issues (dev: vitest / tinypool) |
| Source greps | no product `fetch` / `dangerouslySetInnerHTML` / `innerHTML` / `console.*` / service worker; no merge path |
| Independent `tsx` probes | SEC-001 id 81/5000 reject; SEC-003 32 MiB + 5001 reject; raw `__proto__` reject; SEC-004 labels safe |
| `IMPORT_ENABLED` | **true** |
| Import confirm copy | States replace of local notes; unsaved draft discarded |
| `replaceLibrary` | `clear` then `put` in one readwrite tx |

`fabricated` is **false**. No deployment. No invented passes. Upstream Test evidence: store `internal/test-import-b9-evidence.md` (94/94 approved) — used as input, not as clearance.

## 10. Coding remediations

**None** from this Security Import re-verify. SEC-001/003 hold on Import path; confirm, replace-not-merge, caps, CSP, and sink hygiene verified.

Residuals outside Security release gate (unchanged):

- R-007 real-browser quota walkthrough (optional owner)
- NFR-004 timing unmeasured
- Optional Coding REV-R-001 (IDB RMW single-tx)
- Optional REV-IMP-002 / REV-IMP-003

## 11. Assumptions

- Audience remains owner-only for v1.
- Complexity under review is small.
- Import-enabled build is in scope; export-only Stage 8 clearance does not cover Import.
- Test v1.3 Import approval is a prerequisite satisfied; Vitest counts alone are not clearance — this session re-ran probes.
- UTF-16 code-unit field caps remain as owner-approved.
- Replace-not-merge, plain text, case-sensitive categories locked.
- PRD §10 contradiction records ignored per owner.

## 12. Open questions

- None blocking Release start for the Import-enabled build.
- Non-blocking: optional exact Chrome/Firefox version pin; optional passphrase only via a **future** requirements revision.

## 13. Structured handoff — Security → Release (Import-enabled)

| Field | Value |
| --- | --- |
| Specialist | Security Specialist |
| Work completed | Import B9 Security re-verify on PR #10 after Test v1.3 approval; SEC-001/003 confirmed on Import path; confirm / no-merge / caps / CSP / no new sinks verified; ADR-004 checklist re-verified; assessment bumped to **v2.2** |
| Output path | `docs/blueprint/security-assessment.md` |
| Artifact version | **2.2** |
| Input artifacts | test-plan.md **v1.3** (Import approved); review-report.md **v1.2**; security-assessment.md **v2.1**; requirements/architecture/project-plan **v1.2**; `personal-notes/` @ PR #10; store `internal/test-import-b9-evidence.md` |
| Decisions recorded | Import-enabled build **cleared** for Release start; SEC-001–SEC-008 closed; SEC-009 accepted; confirm + replace-not-merge verified; no compliance claim; **not deployed** |
| Assumptions | See §11 |
| Open questions for owner | None for this gate |
| Outstanding issues | R-007 residual; NFR-004 unmeasured; optional REV-R-001 / REV-IMP-002/003; **not deployed** (Release owns local run packaging) |
| Downstream dependencies | **Release** executes release plan against Import-enabled build on this PR / branch |
| Recommended next specialist | **Release** |
| Release may start | **Yes** (Import-enabled) |
| Coding remediations required | **No** |

## 14. Execution honesty

- Source under `/workspace/personal-notes/` was inspected on the Import enablement branch.
- Typecheck, full vitest (94), SEC filter (10), Import AC filter (9), build, preview/dev header captures, npm audit, and independent probes were actually run this session.
- No finding was invented. Closed items cite concrete evidence.
- `built_app_cleared` is **true** for the Import-enabled ADR-004 scope on loopback.
- `deployed` is **false**.
- This document supersedes Stage 7 v2.1 for the Security gate of the Import-enabled build while preserving the same threat model.
