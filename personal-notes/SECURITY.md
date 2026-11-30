# Security checklist — Personal Notes Manager (ADR-004)

This file is a **local design record** for the MVP production build. It is not a compliance certification, penetration-test report, or third-party audit. **v1 has no passphrase** and makes **no compliance claim** (GDPR/SOC2/HIPAA or similar).

## Plaintext trust boundary (SEC-006)

- IndexedDB for the loopback origin (`http://127.0.0.1:<port>`) stores notes in **plaintext**.
- Export file `personal-notes-export.json` is a **plaintext** JSON copy of the library.
- Anyone who can open the owner browser profile, or anyone who receives the export file, can read every note.
- There is no login, cookie, identity provider, or at-rest passphrase in v1 (FR-013 / NFR-011).

## Checklist

| Item | Record |
| --- | --- |
| Production CSP | `default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'` — meta on build HTML; HTTP response header + `X-Frame-Options: DENY` on `vite preview` (not the Vite HMR dev server). |
| Framing | `frame-ancestors 'none'` is effective only as an HTTP header (meta ignores it). Preview middleware sets CSP header and `X-Frame-Options: DENY`. A bare static file host without those headers cannot enforce framing denial from the SPA alone. |
| No notes API | The app does not call a remote notes service. There is no application server for note CRUD. |
| No note text in URLs | Note title/body/category are not placed in the URL query or path. |
| No note text in production logs | The production bundle does not `console.log` note content. |
| Destructive confirms | Delete, reset, and Import replace require an explicit confirm dialog. Escape/Cancel leave data unchanged. |
| No login | No accounts, passwords, cookies, or identity provider were added. |
| Compliance claim | **None.** This checklist does not claim GDPR/SOC2/HIPAA or similar compliance. |
| Id / timestamp bounds (SEC-001) | `id` 1–80 after trim; timestamps strict UTC `YYYY-MM-DDTHH:mm:ss[.sss]Z` length ≤ 30; applied via `validateNote` on parse and `loadLibrary`. |
| Export parse bounds (SEC-003) | Refuse text over 32 MiB before `JSON.parse`; max 5000 notes; max 32M code-unit sum of id+title+body+category; key allowlists; fail-closed. Import UI (B9) reuses the same `parseExport` caps before confirm → `replaceLibrary`. Formal Import clearance: `docs/blueprint/security-assessment.md` **v2.2** (this file is still not that clearance). |

## Dependency audit (SEC-007)

Recorded under `/workspace/personal-notes` (lockfile committed). Runtime product deps: `react`, `react-dom`, `idb`. No CDN scripts, telemetry, or agent SDK in product dependencies.

| Command | Result (Coding remediation pass) |
| --- | --- |
| `npm audit --omit=dev` | **0** vulnerabilities |
| `npm audit` (all) | Dev-toolchain only: `vitest` / `@vitest/mocker` moderate; `tinypool` (via vitest) critical — no production notes exfiltration path; optional later vitest major upgrade is hygiene, not a phone-home updater |

## Scope reminder

IndexedDB for the loopback origin is the system of record. The owner’s machine and browser profile bound the trust boundary. Export JSON is a local file the owner can copy. This file is **not** Security clearance of a built app.
