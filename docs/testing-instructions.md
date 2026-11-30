# Testing instructions — Personal Notes Manager

Canonical case catalog and evidence live in `docs/blueprint/test-plan.md` **v1.3**.

## Scope (Import-enabled build on PR #10)

- Must ACs: **AC-001–026, AC-030–033** (regression)
- Import UI **AC-027–029**: **in gate** (`IMPORT_ENABLED = true`)
- SEC-001 / SEC-003 caps must still **pass**
- App: `/workspace/personal-notes/`
- Do not invent results. States: `designed` | `implemented` | `executed` | `passed` | `failed` | `blocked`

## Commands (cwd `/workspace/personal-notes`)

```bash
npm run typecheck   # tsc -b
npm test            # vitest run
npm run build       # vite build
```

### Stage 6 results (2026-11-30 18:36 IST / Asia/Calcutta) — MVP branch

| Command | State | Result |
| --- | --- | --- |
| `npm run typecheck` | passed | exit 0 |
| `npm test` | passed | **77** tests / 8 files / exit 0 |
| `npm run build` | passed | exit 0; CSP meta on `dist/index.html` |

### SEC remediation re-evidence (2026-11-30 18:54 IST / Asia/Calcutta) — PR #5

Branch: `cursor/sec-remediation-001-003-d4f2`

| Command | State | Result |
| --- | --- | --- |
| `npm run typecheck` | passed | exit 0 |
| `npm test` | passed | **87** tests / 8 files / exit 0 |
| `npm run build` | passed | exit 0; CSP meta incl. object/frame ancestors |
| SEC-001 / SV-001 filter | passed | id 1/80 accept; 81/5000 reject |
| SEC-003 / SV-003 filter | passed | 5000/5001; 32 MiB; 32M sum |
| REV-SEC-R-001 | passed | `__proto__` allowlist reject |
| REV-SEC-R-002 | passed | UUID create length ≤ 80 |
| Import UI | deferred then | `IMPORT_ENABLED === false` |

### Import B9 enablement (2026-11-30 19:44 IST / Asia/Calcutta) — PR #10

Branch: `cursor/import-b9-enablement-1661`

| Command | State | Result |
| --- | --- | --- |
| `npm run typecheck` | passed | exit 0 |
| `npm test` | passed | **94** tests / 8 files / exit 0 |
| `npm run build` | passed | exit 0; CSP meta incl. object/frame ancestors |
| Import AC filter | passed | **9** (AC-027/028/029 + EC-022/027 + REV-IMP-001) |
| SEC-001 / SEC-003 filter | passed | **10** (caps retained) |
| `IMPORT_ENABLED` | true | confirmed |

## Review-owned closures

| Item | State | Notes |
| --- | --- | --- |
| REV-R-003 exact 200 / 100k / empty body | **passed** | Stage 6 `validate.test.ts` |
| REV-R-004 QuotaExceededError / abort | **passed** (automated) | Stage 6; real-browser quota still **blocked** |
| REV-SEC-R-001 `__proto__` | **passed** | SEC re-evidence |
| REV-SEC-R-002 UUID create | **passed** | SEC re-evidence |
| REV-IMP-001 AC-028 field-fail UI | **passed** | Import B9 Test added |
| Real Chrome/Firefox quota (R-007) | **blocked** | No interactive browser quota session |
| NFR-004 100 ms @ 1000 notes | **designed** | Not measured |
| REV-IMP-002 / REV-IMP-003 | **designed** | optional residuals; not blocking |

## MVP / SEC / Import Test verdict

- Stage 6 MVP automated gate: **Approved**
- SEC remediation re-evidence: **Approved**
- Import B9 enablement Test: **Approved** — **Security may start** Import re-verify
- Release: **do not start** until Security clears Import-enabled build
- No Coding remediations required for this Test approval

Evidence: `docs/blueprint/test-plan.md` §5.3 / §16; agent store `internal/test-import-b9-evidence.md`.
