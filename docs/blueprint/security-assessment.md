# security-assessment.md

## Personal Notes Manager — Stage 7 security re-verification (post-remediation)

| Field | Value |
| --- | --- |
| Artifact | security-assessment.md |
| Artifact version | **2.1** (Stage 7 Security re-verify 2026-11-30 Asia/Calcutta) |
| Agent | security |
| Upstream | PRD v1; requirements.md v1.1; architecture.md v1.1; project-plan.md v1.1; coding-plan.md; review-report.md **v1.1**; test-plan.md **v1.2** (SEC remediation re-evidence **approved**); security-assessment.md **v2.0** (prior Stage 7 block) |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Complexity used | small (approved PRD and downstream specs) |
| Project-card label | enterprise (metadata mismatch; this review does not add enterprise controls) |
| Review basis | Built export-only MVP on PR #5 branch `cursor/sec-remediation-001-003-d4f2` after Coding remediations + Test re-evidence approval |
| Target app | `/workspace/personal-notes/` (B1–B8 + SEC remediations). **Implemented.** **Not deployed.** Import UI gated (`IMPORT_ENABLED = false`). |
| Independent of test | true (Vitest green is evidence input, not automatic clearance) |
| Gate | **Cleared for Release** — no open critical/high/medium findings; SEC-001–SEC-008 closed with probes; SEC-009 accepted residual |
| Built app cleared | **true** (export-only MVP / ADR-004 scope; local loopback; no compliance claim) |
| Compliance certification | none claimed |
| Fabricated execution | false |
| PR | https://github.com/divvalavenky/NotesNest---Personal-Notes-Manager/pull/5 |

Test Stage SEC remediation re-evidence approved typecheck exit 0, Vitest **87** passed, build exit 0 on this branch. This re-verification independently re-ran those gates, executed SEC-focused probes, captured preview/dev HTTP headers, and re-checked ADR-004 controls in source. Import remains gated and is not a Must defect.

## 1. Verdict

The approved threat boundary still matches the product: one owner, one machine, plaintext IndexedDB on the loopback origin, and a plaintext JSON export the owner copies. Absence of login remains a requirement (FR-013), not a defect.

**Release may start** for the export-only MVP on this branch. No Coding remediations remain from this Security re-verify.

| Severity | Open | Closed in build | Accepted residual |
| --- | --- | --- | --- |
| Critical | 0 | 0 | 0 |
| High | 0 | 0 | 0 |
| Medium | 0 | 4 (SEC-001–SEC-004) | 0 |
| Low | 0 | 4 (SEC-005–SEC-008) | 0 |
| Informational | 0 | 0 | 1 (SEC-009) |

**Status: ok / cleared.** Prior v2.0 release blockers SEC-001 and SEC-003 are **closed** with real evidence. Recommended lows SEC-005–SEC-008 are **closed**. SEC-002 and SEC-004 remain closed (reconfirmed). SEC-009 stays accepted.

## 2. Scope and method

In scope: authn/authz as specified (local owner model), validation, data protection, secrets, dependencies, IndexedDB/export threats, CSP/host binding, import parser safety while UI gated, ADR-004 checklist honesty, re-check of SEC-001–SEC-009 after remediation.

Out of scope for v1: accounts, SSO, passphrase encryption-at-rest, cloud backup, SIEM, hosted pen-test, multi-tenant isolation, B9 Import UI. Enterprise project-card label creates none of those obligations.

Method: inspect product source under `personal-notes/src`; inspect `vite.config.ts`, `SECURITY.md`, `README.md`, lockfile; run `npm run typecheck`, `npm test`, SEC-filtered vitest, `npm run build`; `curl -sI` against `vite preview` and `vite` dev; `npm audit` (prod + all); independent `tsx` probes for SEC-001/003/004; static greps for HTML sinks / `fetch` / `console` / service worker.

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

## 4. Findings (re-verify status)

### SEC-001 — Medium — Note id and timestamps length policy — **CLOSED**

- **evidence_kind:** source + vitest + independent probe
- **status:** closed
- **blocks_release:** false

`validate.ts` exports `ID_MAX = 80` and `TIMESTAMP_MAX = 30`. `validateId` rejects empty/whitespace and lengths > 80 after trim. Timestamps require strict UTC `YYYY-MM-DDTHH:mm:ss[.sss]Z` with length ≤ 30. Applied via `validateNote` on `parseExport` and repository load.

Evidence this session:

- Vitest: `SEC-001 / SV-001` accept id length 1 and 80; reject 81 and 5000; whitespace reject.
- Independent `tsx` probe: same accept/reject outcomes.
- Vitest `REV-SEC-R-002`: local create UUID length 36 ≤ 80.
- Full suite: 87/87 passed (includes these cases).

### SEC-002 — Medium — Note fields render as text — **CLOSED** (reconfirmed)

- **evidence_kind:** source + static grep
- **status:** closed

No `dangerouslySetInnerHTML` or `innerHTML` under `src/ui` (or product `src/`). No `eval` / `new Function`. Body editing uses controlled `<textarea>` (preserves newlines). Titles/categories render as React text children. No product `console.*` logging note text.

### SEC-003 — Medium — Export parse hard fail-closed bounds — **CLOSED**

- **evidence_kind:** source + vitest + independent probe
- **status:** closed
- **blocks_release:** false

`exportDocument.ts` implements:

- Refuse text over `MAX_EXPORT_TEXT_LENGTH` (32 MiB) **before** `JSON.parse`.
- `JSON.parse` only.
- Document/note key allowlists (unknown keys including `__proto__` fail).
- Cap `notes.length` at `MAX_EXPORT_NOTES` (5000).
- Refuse when sum of id+title+body+category exceeds `MAX_EXPORT_PAYLOAD_SUM` (32_000_000).
- Notes built via `validateNote` into fresh objects; fail-closed `{ ok: false }`.

Evidence this session:

- Vitest SEC-003/SV-003: 32 MiB reject; 5000 accept / 5001 reject; 32M sum reject.
- Vitest REV-SEC-R-001: `__proto__` rejected on document and note via raw JSON strings.
- Independent `tsx` probe: 32 MiB reject; 5000 ok / 5001 reject.
- Import UI still gated (`IMPORT_ENABLED = false`).

### SEC-004 — Medium — Category/title must not become object keys — **CLOSED** (reconfirmed)

- **evidence_kind:** source + independent probe
- **status:** closed

`categoryLabels` uses `Set` + sorted array. Independent probe with categories `__proto__` and `constructor` returned those labels and did not change `Object.prototype.hasOwnProperty`.

### SEC-005 — Low — CSP header + framing directives — **CLOSED**

- **evidence_kind:** source + HTTP header capture
- **status:** closed

`vite.config.ts` preview middleware sets CSP (baseline + `object-src 'none'; frame-src 'none'; frame-ancestors 'none'`) and `X-Frame-Options: DENY`. Production build also injects the same CSP as a meta tag. Dev server omits both headers (HMR).

Evidence this session (`curl -sI`):

- Preview `http://127.0.0.1:4173/`: **200**; `Content-Security-Policy: … frame-ancestors 'none'`; `X-Frame-Options: DENY`.
- Dev `http://127.0.0.1:5173/`: **200**; **no** CSP / XFO headers.
- `dist/index.html` meta matches the extended policy (no `'unsafe-inline'` / `'unsafe-eval'`).

### SEC-006 — Low — Plaintext library/backup owner warnings — **CLOSED**

- **evidence_kind:** documentation inspection
- **status:** closed

`README.md` and `SECURITY.md` state IndexedDB and export JSON are plaintext; profile/file access can read notes; v1 has no passphrase; no compliance certification claimed.

### SEC-007 — Low — Lockfile + audit record — **CLOSED**

- **evidence_kind:** filesystem + `npm audit` + docs
- **status:** closed

`package-lock.json` committed. Runtime deps: `react`, `react-dom`, `idb` only — no CDN/telemetry/agent SDK. This session: `npm audit --omit=dev` → **0** vulnerabilities. Full `npm audit` → 3 issues in **dev** toolchain only (`vitest` / `@vitest/mocker` moderate; `tinypool` critical via vitest). `SECURITY.md` records that summary. Dev issues are hygiene; not a production notes exfiltration path; force-upgrade to vitest 5 is optional later, not required for this gate.

### SEC-008 — Low — Daily notes on preview origin — **CLOSED**

- **evidence_kind:** documentation + scripts
- **status:** closed

Scripts bind `127.0.0.1` with `--strictPort`. README instructs: use `npm run preview` for ordinary note-taking; treat the **dev** library as disposable (different IndexedDB origin); `file://` unsupported.

### SEC-009 — Informational — Plaintext at rest — **ACCEPTED**

Matches NFR-011 / FR-013. Do not add login, passphrase crypto, or export signatures in v1 without a requirements change.

## 5. ADR-004 checklist — honest verification

| Checklist item | Result | Evidence |
| --- | --- | --- |
| Production CSP baseline + framing extras | **Pass** | Meta on `dist/index.html`; HTTP header on preview with `object-src` / `frame-src` / `frame-ancestors` |
| `X-Frame-Options: DENY` on preview | **Pass** | `curl -sI` this session |
| Strict CSP off dev server | **Pass** | Dev headers omit CSP / XFO |
| No notes API / note-bearing network client | **Pass** | No product `fetch`; export uses Blob + object URL |
| No note text in URLs | **Pass** | No router; fields not in query/path |
| No note text in production logs | **Pass** | No product `console.*` |
| Destructive confirms | **Pass** | Confirm dialog for delete and local reset |
| No login added | **Pass** | Opens workspace; no IdP/cookies/tokens |
| No compliance certification claimed | **Pass** | README + SECURITY.md |
| Import gated | **Pass** | `IMPORT_ENABLED = false` |
| Id / timestamp bounds (SEC-001) | **Pass** | validate + tests + probe |
| Export parse bounds (SEC-003) | **Pass** | parseExport + tests + probe |

`SECURITY.md` remains a **local design record**, not a certification. This Stage 7 **v2.1** document is the Security gate result for Release start.

## 6. Controls verified vs design CTL map

| ID | Control | Re-verify |
| --- | --- | --- |
| CTL-001 | No password / IdP | Verified |
| CTL-002 | Notes in IndexedDB + owner export | Verified |
| CTL-003 | No remote notes/telemetry client | Verified |
| CTL-004 | Static HTML/CSS/JS only | Verified |
| CTL-005 | Host `127.0.0.1` | Verified in scripts/config |
| CTL-006 | Production CSP `connect-src 'none'` | Verified meta **and** preview header |
| CTL-007 | Strict CSP off dev server | Verified |
| CTL-008 | No service worker | Verified (no SW registration) |
| CTL-009 | Literal search, query cap 200 | Verified (`query.ts`) |
| CTL-010 | Title/body/category length limits | Verified |
| CTL-011 | Validation failure writes nothing | Verified path |
| CTL-012 | `crypto.randomUUID()` on create | Verified |
| CTL-013 | Delete/reset confirm | Verified (import confirm N/A until B9) |
| CTL-014 | Import allowlist / replace tx | Parser allowlist + bounds verified; UI replace gated |
| CTL-015 | Import hidden | Verified |
| CTL-016 | `library_changed` payload only type | Verified (`notifyLibraryChanged.ts`) |
| CTL-017 | Note text out of URL / prod logs | Verified |
| CTL-018 | Quota/abort error surfaces | Automated mocks covered by Test; real-browser residual R-007 unchanged (non-blocking for this Security gate) |
| CTL-019 | Unreadable rows not invented | Verified in repository load path |
| CTL-020 | List rows omit bodies | Verified |
| CTL-021 | Plain CSS, no component CDN | Verified |

## 7. OWASP coverage (built app, post-remediation)

| ID | Topic | Re-verify |
| --- | --- | --- |
| A01 | Broken Access Control | Accepted (single owner + loopback) |
| A02 | Cryptographic Failures | Accepted (plaintext; SEC-009) |
| A03 | Injection | Addressed for v1 scope (SEC-001–004 closed) |
| A04 | Insecure Design | Addressed for local threat model |
| A05 | Security Misconfiguration | Addressed (SEC-005/008 closed) |
| A06 | Vulnerable Components | Prod audit clean; audit recorded (SEC-007); dev vitest chain noted |
| A07 | Auth failures | N/A (FR-013) |
| A08 | Integrity | Addressed for v1 parser/id bounds; export signatures out of v1 |
| A09 | Logging | Addressed (no remote sink; no note console) |
| A10 | SSRF | N/A |

## 8. Execution evidence (this re-verify session)

Commands under `/workspace/personal-notes` on **2026-11-30** (~19:00 IST Asia/Calcutta; machine UTC ~`2026-11-30T13:28Z`) on branch `cursor/sec-remediation-001-003-d4f2` (PR #5):

| Step | Result |
| --- | --- |
| `npm run typecheck` | exit 0 |
| `npm test` | **87** passed / 8 files / exit 0 |
| `npx vitest run -t 'SEC-001\|SEC-003\|REV-SEC-R'` | **10** passed / 77 skipped |
| `npm run build` | exit 0; extended CSP meta in `dist/index.html` |
| `npm run preview` + `curl -sI http://127.0.0.1:4173/` | 200; CSP header + `X-Frame-Options: DENY` |
| `npm run dev` + `curl -sI http://127.0.0.1:5173/` | 200; **no** CSP / XFO |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm audit` (all) | 3 issues (dev: vitest / tinypool) |
| Source greps | no product `fetch` / `dangerouslySetInnerHTML` / `innerHTML` / `console.*` / service worker |
| Independent `tsx` probes | SEC-001 id 81/5000 reject; SEC-003 32 MiB + 5001 reject; SEC-004 `__proto__` labels safe |
| `IMPORT_ENABLED` | **false** |

`fabricated` is **false**. No deployment. No B9 Import UI enabled. No invented passes.

## 9. Coding remediations

**None** from this Security re-verify. Prior required SEC-001/SEC-003 and recommended SEC-005–SEC-008 are closed.

Residuals outside Security release gate (unchanged from Test):

- R-007 real-browser quota walkthrough (optional owner)
- NFR-004 timing unmeasured
- Optional Coding REV-R-001 (IDB RMW single-tx)
- B9 Import remains gated until owner approval

## 10. Assumptions

- Audience remains owner-only for v1.
- Complexity under review is small.
- Export-only MVP; Import UI gated; parser still in security scope and verified.
- Test v1.2 SEC re-evidence approval is a prerequisite satisfied; Vitest counts alone are not clearance — this session re-ran probes.
- UTF-16 code-unit field caps remain as owner-approved.
- PRD §10 contradiction records ignored per owner.

## 11. Open questions

- None blocking Release start.
- Non-blocking: optional exact Chrome/Firefox version pin; optional passphrase only via a **future** requirements revision; B9 Import when owner approves.

## 12. Structured handoff — Security → Release

| Field | Value |
| --- | --- |
| Specialist | Security Specialist |
| Work completed | Stage 7 re-verification after SEC-001/003 (+005–008) remediations on PR #5; ADR-004 checklist re-verified with evidence; findings closed; assessment bumped to v2.1 |
| Output path | `docs/blueprint/security-assessment.md` |
| Artifact version | **2.1** |
| Input artifacts | test-plan.md **v1.2** (SEC re-evidence approved); review-report.md v1.1; security-assessment.md v2.0; `personal-notes/` @ PR #5 |
| Decisions recorded | Built export-only MVP **cleared** for Release start; SEC-001–SEC-008 closed; SEC-009 accepted; Import remains gated; no compliance claim |
| Assumptions | See §10 |
| Open questions for owner | None for this gate |
| Outstanding issues | R-007 residual; NFR-004 unmeasured; optional REV-R-001; B9 gated; **not deployed** (Release owns local run packaging) |
| Downstream dependencies | **Release** executes release plan against cleared MVP; do not enable B9 without owner approval |
| Recommended next specialist | **Release** |
| Release may start | **Yes** |
| Coding remediations required | **No** |

## 13. Execution honesty

- Source under `/workspace/personal-notes/` was inspected on the remediation branch.
- Typecheck, full vitest (87), SEC filter (10), build, preview/dev header captures, npm audit, and independent probes were actually run this session.
- No finding was invented. Closed items cite concrete evidence.
- `built_app_cleared` is **true** for the export-only MVP ADR-004 scope on loopback.
- `deployed` is **false**.
- This document supersedes Stage 7 v2.0 for the Security gate while preserving the same threat model.
