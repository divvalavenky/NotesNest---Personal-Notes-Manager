# Testing instructions — Personal Notes Manager

Canonical case catalog and Stage 6 evidence live in `docs/blueprint/test-plan.md` **v1.1**.

## Scope (export-only MVP)

- Must ACs: **AC-001–026, AC-030–033**
- Import UI **AC-027–029**: deferred (`IMPORT_ENABLED = false`) — do **not** fail Must for missing Import
- App: `/workspace/personal-notes/`
- Do not invent results. States: `designed` | `implemented` | `executed` | `passed` | `failed` | `blocked`

## Commands (cwd `/workspace/personal-notes`)

```bash
npm run typecheck   # tsc -b
npm test            # vitest run
npm run build       # vite build
```

### Stage 6 results (2026-11-30 18:36 IST / Asia/Calcutta)

| Command | State | Result |
| --- | --- | --- |
| `npm run typecheck` | passed | exit 0 |
| `npm test` | passed | **77** tests / 8 files / exit 0 |
| `npm run build` | passed | exit 0; CSP meta on `dist/index.html` |

## Review-owned closures executed in Stage 6

| Item | State | Notes |
| --- | --- | --- |
| REV-R-003 exact 200 / 100k / empty body | **passed** | `validate.test.ts` EC-004 / EC-005 / EC-007 |
| REV-R-004 QuotaExceededError / abort | **passed** (automated) | repo stubs + UI mock repository; validation-only titles clarified |
| Real Chrome/Firefox quota (R-007) | **blocked** | No interactive browser quota session in this environment |
| NFR-004 100 ms @ 1000 notes | **designed** | Not measured |

## MVP Test verdict

**Approved** for export-only MVP automated gate. **Security may start.** No Coding remediations required for Test approval (optional REV-R-001 remains Coding non-blocking).

Evidence detail: `docs/blueprint/test-plan.md` §5.1 / §14; agent store `internal/test-stage6-evidence.md`.
