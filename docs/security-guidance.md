# Security guidance — Personal Notes Manager

Stage 7 Security assessment (built MVP) lives in `docs/blueprint/security-assessment.md` **v2.0**.

## Gate (2026-11-30)

| Field | Value |
| --- | --- |
| Test prerequisite | Stage 6 export-only MVP automated gate **approved** (test-plan v1.1) |
| Built app cleared | **false** |
| Release may start | **No** |
| Next specialist | **Coding** (remediate SEC-001, SEC-003) |

## Findings summary

| ID | Severity | Status | Blocks release |
| --- | --- | --- | --- |
| SEC-001 | Medium | Open — uncapped `id` (probe: length 81 and 5000 accepted) | **Yes** |
| SEC-002 | Medium | Closed — React text / textarea; no HTML sinks | No |
| SEC-003 | Medium | Open — no 32 MiB / 5000-note / 32M sum bounds (allowlist OK; 5001 notes accepted) | **Yes** |
| SEC-004 | Medium | Closed — `categoryLabels` uses Set/array | No |
| SEC-005 | Low | Open — CSP meta only; preview lacks CSP/`X-Frame-Options` headers | No (recommended) |
| SEC-006 | Low | Open — plaintext warnings incomplete in README/SECURITY.md | No (recommended) |
| SEC-007 | Low | Partial — lockfile present; prod audit clean; SECURITY.md missing audit paste | No (recommended) |
| SEC-008 | Low | Partial — loopback OK; README missing “daily notes on preview” | No (recommended) |
| SEC-009 | Info | Accepted — plaintext at rest | No |

## Coding checklist (required)

1. Cap note `id` to 1–80 after trim; reject longer on validate / load / parse.
2. Enforce strict UTC timestamp max length 30 on import and readable-row classification.
3. In `parseExport`: refuse text over 32 MiB before `JSON.parse`; cap `notes.length` at 5000; refuse when sum of id+title+body+category lengths exceeds 32e6 code units.
4. Keep key allowlists, `JSON.parse` only, and fail-closed `{ ok: false }` with no IndexedDB write.
5. Recommended same pass: CSP + `X-Frame-Options` response headers on preview; plaintext owner warnings; `npm audit` summary in `SECURITY.md`; README daily-notes-on-preview note.

## Do not

- Add login, passphrase encryption, notes HTTP API, telemetry, `unsafe-eval`, or note fields on `BroadcastChannel`.
- Enable Import UI (`IMPORT_ENABLED`) without owner B9 / FEAT-020 / T-016 approval.
- Claim compliance certification or treat Vitest green as Security clearance.

## ADR-004 (honest)

Baseline CSP string is present as a **meta** tag on the production build. Header delivery and framing directives are **not** done (SEC-005). No notes `fetch` client; no note text in URLs/prod logs; delete/reset confirms; no login; no compliance claim — verified in Stage 7.
