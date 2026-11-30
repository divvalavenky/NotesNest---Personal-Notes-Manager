# release-plan.md

## Personal Notes Manager — Stage 8 release readiness evaluation

| Field | Value |
| --- | --- |
| Artifact | release-plan.md |
| Artifact version | **1.1** (Stage 8 Release readiness 2026-11-30 Asia/Calcutta) |
| Agent | release |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Upstream | PRD v1; requirements.md v1.1; architecture.md v1.1; project-plan.md v1.1; coding-plan.md; review-report.md v1.1; test-plan.md **v1.2** (approved); security-assessment.md **v2.1** (cleared) |
| Complexity used | small (approved PRD and downstream specs) |
| Project-card label | enterprise (metadata mismatch; this plan does not add hosted operations) |
| Release name | v1-mvp (coding batches B1–B8, tasks T-001–T-015) |
| Evaluation basis | Merged `origin/main` @ `a0a978c` (PR #5 merge: SEC remediations + Test/Security docs) |
| Target app | `/workspace/personal-notes/` |
| Ship decision | **Ready for local ship** (export-only MVP on owner machine) |
| Deployment claimed | **false** |
| Deployed | **false** (no cloud/host production publish) |
| Local preview verified | **true** (`vite preview` on `127.0.0.1:4173`, headers captured this session) |
| Implemented target app | **true** |
| Tests | **87/87** passed (re-run this session on `main`) |
| Security gate | **cleared** (security-assessment.md **v2.1**; SEC-001–SEC-008 closed; SEC-009 accepted) |
| Compliance certification | none |
| Fabricated execution | false |
| Checklist companion | `docs/release-checklist.md` |

This Stage 8 evaluation re-ran local gates on the cleared tree after owner merge of PR #5 into `main`. It does **not** claim a production/cloud deployment. Import UI remains gated (`IMPORT_ENABLED = false`) and is **not** required for this release.

## 1. Release decision

| Gate | Result |
| --- | --- |
| Test re-evidence approved (87/87) | **yes** (Coordinator + test-plan.md v1.2; reconfirmed this session) |
| Security re-verify cleared (v2.1) | **yes** (Coordinator + security-assessment.md v2.1) |
| Cleared build on `main` | **yes** (PR #5 merged; HEAD `a0a978c`) |
| Local typecheck / test / build | **pass** this session |
| Preview health + CSP / XFO | **pass** this session |
| Import UI (B9) | **gated** — not required |
| Cloud / production deploy | **not performed** — not required for v1 local SPA |

**Verdict: Ready for local ship.** The owner can install, build, and run the export-only MVP on the workstation via `npm run preview` at `http://127.0.0.1:4173`. Outstanding items below are residuals or owner operational steps — they do **not** reopen the Test or Security gates and do **not** block local use of the cleared MVP.

### Outstanding (honest)

| Item | Blocks local ship? | Notes |
| --- | --- | --- |
| PR #5 merge to `main` | **No** (resolved) | Owner merged; evaluation uses `origin/main` |
| R-007 real-browser quota walkthrough (REL-017/018 / AC-030) | **No** | Residual per Test/Security; automated QuotaExceededError mocks pass; optional owner Chrome/Firefox confirm |
| NFR-004 100 ms list target (REL-022) | **No** | Manual target only |
| B9 Import UI (REL-023) | **No** | Explicitly gated; Coordinator: do not require B9 |
| Owner export copy aside (REL-020) | **No** | Operational hygiene before calling the slice “daily usable” |
| Optional Coding REV-R-001 (IDB RMW) | **No** | Non-blocking review residual |
| Production/cloud deployment | N/A | Not in v1 scope (ADR-007); **not claimed** |

## 2. Scope of this release

v1-mvp is one static single-page app on the owner machine. IndexedDB database `personal-notes` on `http://127.0.0.1:4173` is the system of record. Backup is a UTF-8 download named `personal-notes-export.json` (`format` `personal-notes-export`, `format_version` 1).

**Included:** FEAT-001 through FEAT-019. Create, edit, delete (after confirm), one category, search title/body, pin, Library/Recent, export, empty/no-results/validation/write-failure/unreadable-data states. `parseExport` and `replaceLibrary` exist in code and unit tests. Import control hidden (`IMPORT_ENABLED = false`).

**Excluded:** FEAT-020 import UI, FEAT-021 rich text/Markdown, FEAT-022 accounts/sync/sharing/attachments. No login, no notes HTTP API, no telemetry, no service worker, no cloud host, no container, no SLA.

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

| Item | v1-mvp value |
| --- | --- |
| Host | `127.0.0.1` only |
| Dev port | 5173, strict |
| Use port | 4173, strict |
| `IMPORT_ENABLED` | `false` in `src/config.ts` |
| Database | IndexedDB `personal-notes`, version 1, store `notes`, keyPath `id` |
| Export filename | `personal-notes-export.json` |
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

### Evidence this session (`main` @ `a0a978c`, ~19:03 IST Asia/Calcutta / machine UTC `2026-11-30T13:33Z`)

| Step | Result |
| --- | --- |
| `npm run typecheck` | exit 0 (`tsc -b`, no TS5094) |
| `npm test` | **87** passed / 8 files / exit 0 |
| `npm run build` | exit 0; `dist/` emitted |
| `npm audit --omit=dev` | **0** vulnerabilities |
| Preview `curl -sI http://127.0.0.1:4173/` | 200; CSP + `X-Frame-Options: DENY` |
| Dev `curl -sI http://127.0.0.1:5173/` | 200; **no** CSP / XFO |
| `IMPORT_ENABLED` | `false` |

## 6. Deployment architecture

Deployment for v1 = start `vite preview` on the owner machine after `vite build`. There is no remote deploy, container, Kubernetes, or CDN publish (ADR-007).

| Topic | Decision |
| --- | --- |
| Deploy target | Owner workstation |
| Process | One `vite preview` process |
| Bind | `127.0.0.1:4173` |
| Served | Static HTML/CSS/JS from `dist/` |
| System of record | Browser IndexedDB for that origin |
| Backup | JSON file the owner copies |
| Identity | None |
| Cloud deploy status | **Not performed** |
| Local preview this session | **Verified** (process + headers) |

## 7. Infrastructure

| Piece | v1 |
| --- | --- |
| Compute | Owner laptop/desktop |
| Browsers | Current desktop Chrome and Firefox (NFR-009) |
| Network | Loopback; external network unnecessary for capture/export |
| Containers / cloud / on-call | None |

Capacity ~1,000 notes / 100,000 chars per body, bounded by browser quota (NFR-006). Quota failure surfaces an error and keeps the last committed store. Real-browser quota walkthrough remains residual R-007.

## 8. Migrations and data

No server database. IndexedDB v1 creates store `notes` on first open. No down-migration. `resetLibrary` only after confirm for unreadable data. Import replace exists in repository but UI is hidden until B9. Before schema/format changes, download and copy `personal-notes-export.json` outside the browser profile.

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

Blocking rows for local ship (REL-001–REL-016, REL-019, REL-021): **pass** this session (REL-019 via automated PAC-008 keyboard/confirm coverage).

Non-blocking / out-of-scope:

- REL-017 / REL-018 — R-007 residual (optional real browser)
- REL-020 — owner backup copy
- REL-022 — NFR-004 timing
- REL-023 — B9 Import (gated)

## 13. Security prerequisites

Security assessment **v2.1**: built export-only MVP **cleared**. Critical/high/medium open: **0**. SEC-001–SEC-008 **closed**. SEC-009 plaintext at rest **accepted**. No Coding remediations from Security. Import remains gated.

## 14. Rollback and recovery

No remote replica. Keep `http://127.0.0.1:4173` as the release origin.

**Static assets**

1. Stop current `vite preview`.
2. Restore previous `dist/` (sibling folder or prior git revision of a checklist-complete build).
3. Start preview from that output on `127.0.0.1:4173`.
4. Reload — IndexedDB for that origin remains.

**Data**

- Failed write leaves previous store.
- Confirmed delete/reset are permanent inside the app.
- Until B9, restore from JSON inside the app is unavailable; keep export copies outside the profile.
- Two tabs: last successful commit wins; dirty editor is not merged.

**Owner recovery**

1. Page fails → restart preview on 4173 from last good `dist/`.
2. Write fails → leave data; export if possible.
3. Unreadable-data banner → export readable subset, then reset after confirm.
4. Profile gone → only export file remains; in-app restore waits for B9.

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
5. Stop preview with process interrupt; notes stay in the browser profile for origin 4173.

Operator facts: profile or export file = full note access; no passphrase; no compliance claim; Import hidden; delete/reset confirm then discard; other browsers have separate empty libraries.

## 16. Assumptions

- Operator is Venky; complexity for release is small.
- Test v1.2 and Security v2.1 are approved upstream gates (Coordinator confirmed).
- Release origin is `http://127.0.0.1:4173`.
- `IMPORT_ENABLED` stays false; B9 is a later release.
- R-007 / NFR-004 residuals do not block local ship.
- Plaintext at rest remains accepted SEC-009.
- No market, budget, SLA, or certification figure invented.

## 17. Open questions

- None blocking local ship.
- Non-blocking: optional owner Chrome/Firefox AC-030 quota walkthrough; optional NFR-004 measurement; B9 when owner approves; optional exact browser version pin.

## 18. Structured handoff — Release → Owner / Coordinator

| Field | Value |
| --- | --- |
| Specialist | Release Specialist |
| Work completed | Stage 8 readiness on merged `main` after PR #5; gates re-run; preview/dev headers captured; release-plan + checklist + PROJECT_CONTEXT updated |
| Output path | `docs/blueprint/release-plan.md` |
| Artifact version | **1.1** |
| Input artifacts | test-plan.md v1.2; security-assessment.md v2.1; PROJECT_CONTEXT Security→Release handoff; `personal-notes/` @ `a0a978c` |
| Decisions recorded | **Ready for local ship**; no production deploy claimed; Import remains gated; R-007 residual non-blocking |
| Assumptions | See §16 |
| Open questions for owner | None blocking |
| Outstanding issues | R-007 optional; NFR-004 unmeasured; optional REV-R-001; B9 gated; **not cloud-deployed** |
| Downstream dependencies | Owner runs local preview for daily use; Coordinator may close Stage 8; do not enable B9 without approval |
| Recommended next | Owner local ship / Coordinator Stage 8 close |
| Production deployed | **false** |

## 19. Execution honesty

- Evaluated on merged `origin/main` after PR #5 (`a0a978c`).
- Typecheck, vitest 87, build, prod audit, preview/dev header captures were **actually run** this session.
- `deployment_claimed` is **false**. `deployed` (cloud/production) is **false**.
- Local preview health was verified; that is **not** a production deployment.
- Import UI was not enabled. No fabricated passes.
