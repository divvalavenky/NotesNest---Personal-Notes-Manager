# Release checklist — Personal Notes Manager v1-import (Import-enabled)

| Field | Value |
| --- | --- |
| Companion plan | `docs/blueprint/release-plan.md` **v1.2** |
| Evaluation | Import-enabled Release — 2026-11-30 Asia/Calcutta |
| Tree | PR #10 `cursor/import-b9-enablement-1661` @ `0cb5565` (+ Release docs commit) |
| App | `personal-notes/` |
| Ship decision | **Ready for local ship (Import-enabled)** |
| Production deployed | **false** (not claimed) |

Fill evidence from real transcripts only. Do not invent passes.

## Blocking for local ship

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| REL-001 | B1–B9 tree exists; `IMPORT_ENABLED` is true | **pass** | App under `personal-notes/`; `src/config.ts` → `export const IMPORT_ENABLED = true` |
| REL-002 | `package-lock.json` committed; runtime deps = react, react-dom, idb | **pass** | Lockfile present; `package.json` dependencies match |
| REL-003 | `npm run typecheck` is `tsc -b`; no TS5094 | **pass** | Script `tsc -b`; exit 0 this session on PR #10 |
| REL-004 | `npm test` completes; AC-001–033 covered (incl. AC-027–029 Import) | **pass** | Vitest **94**/94; Import AC filter covered in suite |
| REL-005 | `npm run build` emits `dist/` via Vite | **pass** | Build exit 0; `dist/index.html` + assets + CSP meta |
| REL-006 | SEC-001 id/timestamp caps (SV-001) | **pass** | Security v2.2 closed; validate tests present; holds on Import path |
| REL-007 | SEC-002 text render; no `dangerouslySetInnerHTML` / `innerHTML` in `src/ui` | **pass** | Grep: no sinks in product `src/` |
| REL-008 | SEC-003 parser bounds/allowlist (SV-003) | **pass** | Security v2.2 closed; exportDocument tests; Import uses `parseExport` |
| REL-009 | SEC-004 categories off plain-object keys (SV-004) | **pass** | Security v2.2 closed |
| REL-010 | Preview CSP + `X-Frame-Options: DENY` (SV-005) | **pass** | `curl -sI http://127.0.0.1:4173/` → CSP + XFO DENY |
| REL-011 | Dev server omits `connect-src 'none'` / strict CSP | **pass** | `curl -sI http://127.0.0.1:5173/` → no CSP/XFO |
| REL-012 | README + SECURITY.md plaintext / preview origin / Import / no certification | **pass** | Docs inspected; Import replace semantics documented |
| REL-013 | SECURITY.md records `npm audit`; no notes `fetch` client | **pass** | `npm audit --omit=dev` → 0; no product `fetch` |
| REL-014 | Channel posts `library_changed` only; failed writes post nothing | **pass** | `notifyLibraryChanged.ts` + repository tests |
| REL-015 | Export downloads `personal-notes-export.json`; no note network payload | **pass** | `Workspace.tsx` download name; Blob/object URL path |
| REL-016 | Delete, local reset, and Import replace ask for confirm | **pass** | `ConfirmDialog` for delete/reset/import; AC-006/007/027–029 |
| REL-019 | Keyboard names + narrow window expose same actions | **pass** | PAC-008 / Workspace.b7 automated coverage |
| REL-021 | No cloud deploy, container, service worker, account, or secret | **pass** | No SW; no `.env`; ADR-007; deploy not performed |
| REL-023 | B9 import tests AC-027–029 | **pass** | `IMPORT_ENABLED=true`; AC-027/028/029 (+ EC-022/027, REV-IMP-001) in suite |

## Non-blocking / residual

| ID | Item | Status | Notes |
| --- | --- | --- | --- |
| REL-017 | Chrome manual rejected-write (AC-030) | **residual** | R-007 — optional owner walkthrough; automated QuotaExceededError mocks pass |
| REL-018 | Firefox manual rejected-write (AC-030) | **residual** | Same as REL-017 |
| REL-020 | Owner copies one export file aside | **owner action** | Operational hygiene before Import replace; does not reopen gates |
| REL-022 | NFR-004 100 ms list target recorded | **pending** | Manual target only; non-blocking |

## Local ship commands

```bash
cd personal-notes
npm ci
npm run typecheck
npm test
npm run build
npm run preview
# open http://127.0.0.1:4173
```

## Honesty

- Production/cloud deployment was **not** performed and is **not** claimed.
- Local preview health was verified this session.
- B9 Import **is** required for this Import-enabled checklist and **passed**.
