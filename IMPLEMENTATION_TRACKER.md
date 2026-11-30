# IMPLEMENTATION_TRACKER — Personal Notes Manager

> Project-specific tracker for Coordinator + eight specialists.
> Never mark a feature **Completed** merely because code was generated — require verification evidence.

## Status legend

Not Started · In Progress · Blocked · Implemented · Testing · Failed · Verified · Completed

## Tracker

| Specialist | Task / Req ID | Module | Status | Files changed | Verification | Test evidence | Blockers | Next actions |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Coding | T-001 | MOD-HOST | Implemented | `personal-notes/` scaffold | `npm run typecheck` / `test` / `build` | `/tmp/b8-test-final.txt` (70 pass) | — | Review |
| Coding | T-002 | MOD-DOMAIN | Implemented | `src/domain/note.ts`, `validate.ts` | typecheck + validate tests | EC-002/004–008/025 named | — | Review |
| Coding | T-003 | MOD-DOMAIN | Implemented | `src/domain/query.ts` | typecheck + query tests | AC-011–024 named | — | Review |
| Coding | T-004 | MOD-DOMAIN | Implemented | `src/domain/exportDocument.ts` | typecheck + export tests | AC-025/028, EC-001/022 | — | Review |
| Coding | T-005 | MOD-REPO | Implemented | `src/persistence/*` | typecheck + repo tests | AC-002/019/030, EC-020/021 | — | Review |
| Coding | T-006 | MOD-REPO | Implemented | repo tests | same | library_changed post | — | Review |
| Coding | T-007 | MOD-UI, MOD-SESSION | Implemented | `src/ui/*`, `session/` | typecheck + UI tests | AC-031/032 | — | Review |
| Coding | T-008 | MOD-UI, MOD-SESSION | Implemented | Workspace create/edit | UI tests | AC-001–005 | — | Review |
| Coding | T-009 | MOD-UI | Implemented | organize/find UI | UI tests | AC-006–024 | — | Review |
| Coding | T-010 | MOD-UI | Implemented | export + failure UI | UI tests | AC-025/026/030 | — | Review |
| Coding | T-011 | MOD-UI | Implemented | BroadcastChannel UI | B7 tests | PAC-007 / EC-019 | — | Review |
| Coding | T-012 | MOD-UI | Implemented | a11y names + narrow CSS | B7 tests | PAC-008 | — | Review |
| Coding | T-013 | MOD-UI | Implemented | `Workspace.test.tsx` | Must AC titles | AC-001–026, 030–033 | — | Review |
| Coding | T-014 | MOD-HOST | Implemented | `SECURITY.md`, CSP in build | build emits CSP meta | local design record only | — | Security later |
| Coding | T-015 | MOD-HOST | Implemented | `README.md` | docs present | — | — | Review |
| Coding | T-016 | MOD-UI | Not Started | — | — | — | Import gated | Wait for approval |

Statuses above are **Implemented** with Coding-local command evidence only — not formal Test **Verified** / **Completed**.

## Sequence gates

| Gate | Required before | Status |
| --- | --- | --- |
| Instruction understanding report confirmed | Coding | Done (prior) |
| Coding MVP B1–B8 | Review | Done (local evidence) |
| Test stage completed + approved | Security | Not Started |
| Security stage completed + approved | Release | Not Started |

## Session resume notes

- Coding (2026-11-30): MVP app at `personal-notes/` on `cursor/mvp-b1-b8-035c`. Commands: `npm run typecheck`, `npm test` (70 passed), `npm run build` (CSP meta present). `IMPORT_ENABLED = false`. Do not claim Test/Security/deploy clearance.
- Next action: **Review** Specialist against requirements v1.1 + architecture v1.1 + coding MVP.
