# release-plan.md

## Personal Notes Manager — Import-enabled release readiness evaluation

| Field | Value |
| --- | --- |
| Artifact | release-plan.md |
| Artifact version | **1.2** (Import-enabled Release readiness 2026-11-30 Asia/Calcutta) |
| Agent | release |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Upstream | PRD v1; requirements.md **v1.2**; architecture.md **v1.2**; project-plan.md **v1.2**; coding-plan.md (B9); review-report.md **v1.2**; test-plan.md **v1.3** (Import approved); security-assessment.md **v2.2** (Import-enabled cleared) |
| Complexity used | small (approved PRD and downstream specs) |
| Project-card label | enterprise (metadata mismatch; this plan does not add hosted operations) |
| Release name | v1-import (coding batches B1–B9, tasks T-001–T-016) |
| Evaluation basis | PR #10 branch `cursor/import-b9-enablement-1661` @ `0cb5565` (Security v2.2 cleared; Release gates re-run this session) |
| Target app | `/workspace/personal-notes/` |
| Ship decision | **Ready for local ship** (Import-enabled build on owner machine) |
| Deployment claimed | **false** |
| Deployed | **false** (no cloud/host production publish) |
| Local preview verified | **true** (`vite preview` on `127.0.0.1:4173`, headers captured this session) |
| Implemented target app | **true** |
| Tests | **94/94** passed (re-run this session on PR #10) |
| Security gate | **cleared** (security-assessment.md **v2.2**; SEC-001–SEC-008 closed; SEC-009 accepted; Import path verified) |
| Compliance certification | none |
| Fabricated execution | false |
| Checklist companion | `docs/release-checklist.md` |
| PR | https://github.com/divvalavenky/NotesNest---Personal-Notes-Manager/pull/10 |

This Import-enabled evaluation re-ran local gates on PR #10 after Test **v1.3** approval and Security **v2.2** clearance. It does **not** claim a production/cloud deployment. Export-only Stage 8 (release-plan **v1.1** on `main`) remains historically valid for the gated build; **this v1.2** is the Release result for `IMPORT_ENABLED = true`.

## 1. Release decision

| Gate | Result |
| --- | --- |
| Test Import approved (94/94, v1.3) | **yes** (Coordinator + test-plan.md v1.3; reconfirmed this session) |
| Security Import cleared (v2.2) | **yes** (Coordinator + security-assessment.md v2.2) |
| Import-enabled build on PR #10 | **yes** (HEAD `0cb5565` at evaluation start; Release docs commit follows) |
| Local typecheck / test / build | **pass** this session |
| Preview health + CSP / XFO | **pass** this session |
| Import UI (B9 / FEAT-020 / T-016) | **enabled** — required and verified |
| Cloud / production deploy | **not performed** — not required for v1 local SPA |

**Verdict: Ready for local ship (Import-enabled).** The owner can install, build, and run the Import-enabled app on the workstation via `npm run preview` at `http://127.0.0.1:4173`. Outstanding items below are residuals or owner operational steps — they do **not** reopen the Test or Security gates and do **not** block local use of the cleared Import-enabled build.

### Outstanding (honest)

| Item | Blocks local ship? | Notes |
| --- | --- | --- |
| R-007 real-browser quota walkthrough (REL-017/018 / AC-030) | **No** | Residual per Test/Security; automated QuotaExceededError mocks pass; optional owner Chrome/Firefox confirm |
| NFR-004 100 ms list target (REL-022) | **No** | Manual target only |
| Owner export copy aside (REL-020) | **No** | Operational hygiene; especially before first Import replace |
| Optional Coding REV-R-001 (IDB RMW) | **No** | Non-blocking review residual |
| Optional REV-IMP-002 / REV-IMP-003 | **No** | Non-blocking Import review residuals |
| PR #10 merge to `main` | **No** for local ship from this branch | Owner may merge when ready; Release evaluation uses PR #10 HEAD |
| Production/cloud deployment | N/A | Not in v1 scope (ADR-007); **not claimed** |

## 2. Scope of this release

v1-import is one static single-page app on the owner machine. IndexedDB database `personal-notes` on `http://127.0.0.1:4173` is the system of record. Backup is a UTF-8 download named `personal-notes-export.json` (`format` `personal-notes-export`, `format_version` 1). Restore uses **Import** (file picker → `parseExport` → ConfirmDialog → `replaceLibrary`).

**Included:** FEAT-001 through FEAT-020. Create, edit, delete (after confirm), one category, search title/body, pin, Library/Recent, export, **import** (replace-not-merge after confirm), empty/no-results/validation/write-failure/unreadable-data states. `IMPORT_ENABLED = true`.

**Excluded:** FEAT-021 rich text/Markdown, FEAT-022 accounts/sync/sharing/attachments. No login, no notes HTTP API, no telemetry, no service worker, no cloud host, no container, no SLA.

Audience for operations: Venky alone.

## 3. Environments

Three local environments. No staging account and no cloud production.

| Id | Origin | Command | Library | CSP | Role |
| --- | --- | --- | --- | --- | --- |
| test | Vitest jsdom | `npm test` | `fake-indexeddb` | none | Domain, repository, and UI cases |
| local-dev | `http://127.0.0.1:5173` | `npm run dev` | IndexedDB for port 5173 | strict CSP off (HMR) | Coding only; disposable library |
| local-use | `http://127.0.0.1:4173` | `npm run preview` | IndexedDB for port 4173 | production CSP + XFO | Ordinary notes — **release origin** |

Ports 5173 and 4173 are different origins. Daily notes belong on preview (SEC-008). `file://` is unsupported. `--strictPort` is required; changing ports creates a new empty library.

## 4. Environment configuration

No `.env` and no secrets. Do not add API keys, analytics tokens, or a notes service URL.

| Item | v1-import value |
| --- | --- |
| Host | `127.0.0.1` only |
| Dev port | 5173, strict |
| Use port | 4173, strict |
| `IMPORT_ENABLED` | `true` in `src/config.ts` |
| Database | IndexedDB `personal-notes`, version 1, store `notes`, keyPath `id` |
| Export filename | `personal-notes-export.json` |
| Import path | file picker → `parseExport` (SEC-003) → ConfirmDialog → `replaceLibrary` (BR-012 replace-not-merge) |
| Channel | `BroadcastChannel("personal-notes")` → `{ type: "library_changed" }` only |
| Runtime dependencies | `react`, `react-dom`, `idb` |
| Node (this session) | v22.23.4 (no package `engines` pin; lockfile present) |

Production CSP (response header on preview + meta on build HTML):

```text
default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'
```

Also: `X-Frame-Options: DENY` on preview. No `'unsafe-inline'` / `'unsafe-eval'`. Strict CSP stays off the Vite dev server.

## 5. Build

Package manager: npm. Lockfile committed (SEC-007).

```text
cd personal-notes
npm ci
npm run typecheck    # tsc -b  (REV-001: no --noEmit on CLI)
npm test             # vitest run
npm run build        # vite build → dist/
npm run preview      # vite preview --host 127.0.0.1 --port 4173 --strictPort
```

### Evidence this session (PR #10 @ `0cb5565`, ~19:52 IST Asia/Calcutta / machine UTC `2026-11-30T14:22Z`)

| Step | Result |
| --- | --- |
| `npm run typecheck` | exit 0 (`tsc -b`, no TS5094) |
| `npm test` | **94** passed / 8 files / exit 0 |
| `npm run build` | exit 0; `dist/` emitted; CSP meta present |
| `npm audit --omit=dev` | **0** vulnerabilities |
| Preview `curl -sI http://127.0.0.1:4173/` | 200; CSP + `X-Frame-Options: DENY` |
| Dev `curl -sI http://127.0.0.1:5173/` | 200; **no** CSP / XFO |
| `IMPORT_ENABLED` | `true` |

## 6. Deployment architecture

Deployment for v1 = start `vite preview` on the owner machine after `vite build`. There is no remote deploy, container, Kubernetes, or CDN publish (ADR-007).

| Topic | Decision |
| --- | --- |
| Deploy target | Owner workstation |
| Process | One `vite preview` process |
| Bind | `127.0.0.1:4173` |
| Served | Static HTML/CSS/JS from `dist/` |
| System of record | Browser IndexedDB for that origin |
| Backup / restore | Export JSON download; Import replace after confirm |
| Identity | None |
| Cloud deploy status | **Not performed** |
| Local preview this session | **Verified** (process + headers) |

## 7. Infrastructure

| Piece | v1 |
| --- | --- |
| Compute | Owner laptop/desktop |
| Browsers | Current desktop Chrome and Firefox (NFR-009) |
| Network | Loopback; external network unnecessary for capture/export/import |
| Containers / cloud / on-call | None |

Capacity ~1,000 notes / 100,000 chars per body, bounded by browser quota (NFR-006). Quota failure surfaces an error and keeps the last committed store. Real-browser quota walkthrough remains residual R-007.

## 8. Migrations and data

No server database. IndexedDB v1 creates store `notes` on first open. No down-migration. `resetLibrary` only after confirm for unreadable data. Import replace is available in the UI (`IMPORT_ENABLED = true`): successful parse → confirm → `replaceLibrary` clears then puts in one transaction. Before schema/format changes, download and copy `personal-notes-export.json` outside the browser profile. Before first Import on a library you care about, keep an export copy aside (REL-020).

## 9. CI/CD

v1 has no hosted deploy job. Local release sequence (executed this session except optional manual browser rows):

```text
npm ci
npm run typecheck
npm test
npm run build
npm audit --omit=dev
npm run preview
# then curl -sI http://127.0.0.1:4173/ and manual checklist rows
```

Do not add a GitHub Action that publishes the site (would violate ADR-007).

## 10. Health checks

| Check | Expected | This session |
| --- | --- | --- |
| Process | `vite preview` on `127.0.0.1:4173` | **pass** |
| `GET /` | HTTP 200 + HTML | **pass** |
| CSP header | Section 4 policy | **pass** |
| `X-Frame-Options` | `DENY` | **pass** |
| Dev omits strict CSP | no CSP/XFO on 5173 | **pass** |
| App entry | Workspace, no password | source + tests confirm; no login UI |
| Data plane | IndexedDB `personal-notes` | repository + tests |
| Write-failure path | Error, no success | automated AC-030 mocks |
| Import path | parse → confirm → replace; cancel/invalid leave store | AC-027/028/029 (+ EC-022/027) |
| Network | No note-bearing requests | no product `fetch` |

```text
curl -sI http://127.0.0.1:4173/
curl -sI http://127.0.0.1:5173/
```

## 11. Logging and monitoring

| Channel | v1 rule |
| --- | --- |
| Product telemetry | Absent |
| Production console | No note titles/bodies in product `console.*` (verified: none in product src) |
| URLs | Note text not in query/path |
| Multi-tab | `{ type: "library_changed" }` only |
| Status page / alerts | None — owner is sole operator |

## 12. Release checklist summary

Full evidence table: `docs/release-checklist.md`.

Blocking rows for Import-enabled local ship (REL-001–REL-016, REL-019, REL-021, REL-023): **pass** this session (REL-019 via automated PAC-008 keyboard/confirm coverage; REL-023 via AC-027–029 + `IMPORT_ENABLED=true`).

Non-blocking / residual:

- REL-017 / REL-018 — R-007 residual (optional real browser)
- REL-020 — owner backup copy
- REL-022 — NFR-004 timing

## 13. Security prerequisites

Security assessment **v2.2**: Import-enabled build **cleared**. Critical/high/medium open: **0**. SEC-001–SEC-008 **closed** (SEC-001/003 hold on Import path). SEC-009 plaintext at rest **accepted**. No Coding remediations from Security. Confirm-before-replace and replace-not-merge verified.

## 14. Rollback and recovery

No remote replica. Keep `http://127.0.0.1:4173` as the release origin.

**Static assets**

1. Stop current `vite preview`.
2. Restore previous `dist/` (sibling folder or prior git revision of a checklist-complete build).
3. Start preview from that output on `127.0.0.1:4173`.
4. Reload — IndexedDB for that origin remains.

**Data**

- Failed write leaves previous store.
- Confirmed delete/reset/import-replace are permanent inside the app.
- Invalid import leaves library unchanged; cancel leaves library unchanged.
- Restore from JSON: use Import after confirm (replace-not-merge). Keep export copies outside the profile.
- Two tabs: last successful commit wins; dirty editor is not merged; confirmed import discards dirty draft (EC-027).

**Owner recovery**

1. Page fails → restart preview on 4173 from last good `dist/`.
2. Write fails → leave data; export if possible.
3. Unreadable-data banner → export readable subset, then reset after confirm.
4. Profile gone → only export file remains; restore via Import after confirm.
5. Accidental Import replace → only prior export file outside the profile can restore prior notes.

No RTO/RPO commitment. NFR-005 = “the local app is open.”

## 15. Operational handover (local run instructions)

Recipient: Venky.

```bash
cd personal-notes
npm ci
npm run typecheck
npm test
npm run build
npm run preview
# open http://127.0.0.1:4173 in Chrome or Firefox
```

Day-to-day:

1. Rebuild after source changes (`npm run build`).
2. `npm run preview` → `http://127.0.0.1:4173`.
3. Use `npm run dev` only while coding (disposable library on 5173).
4. After meaningful edits, Export → copy `personal-notes-export.json` somewhere you control (plaintext).
5. Import replaces the **whole** library after confirm — cancel or invalid file leaves notes unchanged.
6. Stop preview with process interrupt; notes stay in the browser profile for origin 4173.

Operator facts: profile or export file = full note access; no passphrase; no compliance claim; Import enabled (replace-not-merge); delete/reset/import confirm then apply; other browsers have separate empty libraries.

## 16. Assumptions

- Operator is Venky; complexity for release is small.
- Test v1.3 and Security v2.2 are approved upstream gates (Coordinator confirmed).
- Release origin is `http://127.0.0.1:4173`.
- `IMPORT_ENABLED` is true; B9 / FEAT-020 / T-016 is in this release.
- Replace-not-merge, plain text, case-sensitive categories remain locked.
- R-007 / NFR-004 residuals do not block local ship.
- Plaintext at rest remains accepted SEC-009.
- No market, budget, SLA, or certification figure invented.
- Local ship from this PR branch is valid before merge; merge to `main` is an owner action, not a Release claim of cloud deploy.

## 17. Open questions

- None blocking Import-enabled local ship.
- Non-blocking: optional owner Chrome/Firefox AC-030 quota walkthrough; optional NFR-004 measurement; optional exact browser version pin; optional REV-R-001 / REV-IMP-002/003.

## 18. Structured handoff — Release → Owner / Coordinator (Import-enabled)

| Field | Value |
| --- | --- |
| Specialist | Release Specialist |
| Work completed | Import-enabled Release readiness on PR #10 after Security v2.2; gates re-run; preview/dev headers captured; release-plan + checklist + PROJECT_CONTEXT updated |
| Output path | `docs/blueprint/release-plan.md` |
| Artifact version | **1.2** |
| Input artifacts | test-plan.md **v1.3**; security-assessment.md **v2.2**; PROJECT_CONTEXT Security→Release Import handoff; `personal-notes/` on `cursor/import-b9-enablement-1661` @ `0cb5565` |
| Decisions recorded | **Ready for local ship (Import-enabled)**; no production deploy claimed; Import UI required and verified; R-007 residual non-blocking |
| Assumptions | See §16 |
| Open questions for owner | None blocking |
| Outstanding issues | R-007 optional; NFR-004 unmeasured; optional REV-R-001 / REV-IMP-002/003; PR #10 may still need owner merge; **not cloud-deployed** |
| Downstream dependencies | Owner runs local preview for daily use with Import; Coordinator may close Import enablement track; merge PR #10 when ready |
| Recommended next | Owner local ship / Coordinator close Import Release |
| Production deployed | **false** |

## 19. Execution honesty

- Evaluated on PR #10 branch `cursor/import-b9-enablement-1661` @ `0cb5565` (Security clearance commit) with Release docs following.
- Typecheck, vitest 94, build, prod audit, preview/dev header captures were **actually run** this session.
- `deployment_claimed` is **false**. `deployed` (cloud/production) is **false**.
- Local preview health was verified; that is **not** a production deployment.
- Import UI **is** enabled and covered by AC-027–029. No fabricated passes.
- Export-only release-plan **v1.1** is historical for the gated MVP; **v1.2** supersedes it for Import-enabled Release readiness.
