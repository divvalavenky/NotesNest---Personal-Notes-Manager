# IMPLEMENTATION_TRACKER — Personal Notes Manager

> Project-specific tracker for Coordinator + eight specialists.
> Never mark a feature **Completed** merely because code was generated — require verification evidence.

## Status legend

Not Started · In Progress · Blocked · Implemented · Testing · Failed · Verified · Completed

## Tracker

| Specialist | Task / Req ID | Module | Status | Files changed | Verification | Test evidence | Blockers | Next actions |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Coding | T-001 | MOD-HOST | Implemented | `personal-notes/` scaffold | `npm run typecheck` / `test` / `build` | Review reconfirmed 70 pass | — | Test |
| Coding | T-002 | MOD-DOMAIN | Implemented | `src/domain/note.ts`, `validate.ts` | typecheck + validate tests | EC labels need hygiene (REV-R-002) | — | Test / optional Coding |
| Coding | T-003 | MOD-DOMAIN | Implemented | `src/domain/query.ts` | typecheck + query tests | AC-011–024 named | — | Test |
| Coding | T-004 | MOD-DOMAIN | Implemented | `src/domain/exportDocument.ts` | typecheck + export tests | AC-025/028, EC-001/022 | — | Test |
| Coding | T-005 | MOD-REPO | Implemented | `src/persistence/*` | typecheck + repo tests | AC-002/019/030, EC-020/021 | REV-R-001 RMW tx | optional Coding |
| Coding | T-006 | MOD-REPO | Implemented | repo tests | same | library_changed post | quota path thin (REV-R-004) | Test |
| Coding | T-007 | MOD-UI, MOD-SESSION | Implemented | `src/ui/*`, `session/` | typecheck + UI tests | AC-031/032 | — | Test |
| Coding | T-008 | MOD-UI, MOD-SESSION | Implemented | Workspace create/edit | UI tests | AC-001–005 | — | Test |
| Coding | T-009 | MOD-UI | Implemented | organize/find UI | UI tests | AC-006–024 | — | Test |
| Coding | T-010 | MOD-UI | Implemented | export + failure UI | UI tests | AC-025/026/030 | — | Test |
| Coding | T-011 | MOD-UI | Implemented | BroadcastChannel UI | B7 tests | PAC-007 / EC-019 | — | Test |
| Coding | T-012 | MOD-UI | Implemented | a11y names + narrow CSS | B7 tests | PAC-008 | — | Test |
| Coding | T-013 | MOD-UI | Implemented | `Workspace.test.tsx` | Must AC titles | AC-001–026, 030–033 | — | Test |
| Coding | T-014 | MOD-HOST | Implemented | `SECURITY.md`, CSP in build | build emits CSP meta | local design record only | — | Security later |
| Coding | T-015 | MOD-HOST | Implemented | `README.md` | docs present | — | — | Test |
| Coding | T-016 | MOD-UI | Not Started | — | — | — | Import gated | Wait for approval |
| Review | Stage 5 | — | Implemented | `docs/blueprint/review-report.md` | code + local gates | review-report.md v1.0 | none blocking | Test |

Statuses above are **Implemented** with Coding/Review-local command evidence only — not formal Test **Verified** / **Completed**.

## Sequence gates

| Gate | Required before | Status |
| --- | --- | --- |
| Instruction understanding report confirmed | Coding | Done (prior) |
| Coding MVP B1–B8 | Review | Done (local evidence) |
| Review report vs requirements/architecture | Test | Done (v1.0; handoff to Test) |
| Test stage completed + approved | Security | Not Started |
| Security stage completed + approved | Release | Not Started |

## Session resume notes

- Coding (2026-11-30): MVP app at `personal-notes/` on `cursor/mvp-b1-b8-035c`. Commands: `npm run typecheck`, `npm test` (70 passed), `npm run build` (CSP meta present). `IMPORT_ENABLED = false`. Do not claim Test/Security/deploy clearance.
- Review (2026-11-30): `docs/blueprint/review-report.md` v1.0. No blocking Must findings. Import gated = expected. Optional Coding: REV-R-001 (single-tx RMW), REV-R-002 (EC label fixes). Test owns REV-R-003/004 (boundary + quota/abort evidence).
- Next action: **Test** Specialist — execute formal test plan; do not invent passes.
