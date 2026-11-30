# Security guidance — Personal Notes Manager

# security-assessment.md

## Personal Notes Manager — security assessment

| Field | Value |
| --- | --- |
| Artifact | security-assessment.md |
| Agent | security |
| Upstream | PRD v1, requirements.md, architecture.md, project-plan.md, coding-plan.md, test-plan.md |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Complexity used | small (approved PRD and downstream specs) |
| Project-card label | enterprise (metadata mismatch; this review does not add enterprise controls) |
| Review basis | Approved design artifacts only |
| Target app | Not implemented, not deployed, and not tested. No source tree was inspected. No command was run. |
| Independent of test | true |
| Gate | Pass for implementation. No critical or high finding. |
| Built app cleared | false |
| Compliance certification | none claimed |
| Fabricated execution | false |

This is a design review of the local single-owner notes workspace. Functional test coverage in test-plan.md is context only. Those cases are `designed`, and a designed security checklist is not evidence that a control exists in code.

## 1. Verdict

The approved threat boundary matches the product: one person, one machine, notes in that browser profile, and a JSON file the owner copies. Absence of login is a requirement (FR-013, BR-001), and adding a passphrase would break that requirement. This review accepts plaintext IndexedDB and a plaintext export inside that boundary.

The design already specifies the controls that matter for that boundary: loopback hosting, a production CSP with `connect-src 'none'`, no notes HTTP API, no telemetry, literal search, closed import validation, and confirms on destructive actions.

Four medium gaps sit in the specification and must be closed while coding. They do not fail this gate, because no critical or high issue contradicts the approved threat model. They become release blockers if a later build ships without them.

| Severity | Open | Accepted residual |
| --- | --- | --- |
| Critical | 0 | 0 |
| High | 0 | 0 |
| Medium | 4 | 0 |
| Low | 4 | 0 |
| Informational | 0 | 1 |

**Status: ok.** Implementation may proceed under the remediations below. This document does not clear a built or deployed application.

## 2. Scope and method

Reviewed artifacts: PRD v1, requirements, architecture (ADR-001 through ADR-007), project plan (T-001 through T-016), coding plan batches B1 through B9, and the test plan (121 designed cases).

In scope: authentication and authorization as specified, data exposure, input validation, injection, secrets, dependency expectations, IndexedDB, loopback hosting, CSP, privacy of note text, import and export, and abuse of the local trust boundary.

Out of scope for v1, and not recommended from this review: accounts, SSO, encryption-at-rest that needs a passphrase, cloud backup, SIEM, penetration testing of a hosted environment, and multi-tenant isolation. The project-card label `enterprise` does not create those obligations.

Method: trace each sensitive flow (save, search, export, import, reset, multi-tab notice) against the written contracts. Where the contract is silent, record a finding with a concrete change. Where the contract already forbids a behavior, record a control and a verification step.

## 3. Threat model

### Assets

- Note title, body, category, pin, and timestamps in IndexedDB database `personal-notes` for origin `http://127.0.0.1:<port>`.
- The downloaded file `personal-notes-export.json`.
- Integrity of the library (last committed transaction).

### Actors

| Actor | Capability in this design |
| --- | --- |
| Owner (ROLE-OWNER) | Full use of the single library. No second role exists. |
| Anyone who can use the owner browser profile | Can read and change IndexedDB, including via DevTools. Accepted by NFR-011. |
| Anyone who obtains the export file | Can read every note in that file. Accepted by NFR-011. |
| Another OS user without profile access | Does not receive the owner IndexedDB. The dev and preview servers bind `127.0.0.1`. |
| A website on another origin | Does not share this origin’s IndexedDB. The static server is specified to carry HTML, CSS, and JS only, so a cross-origin read of the page yields the app shell, not the library. |
| A same-origin script (XSS or an extra file served from the same host and port) | Can read IndexedDB and call the repository. This is the main in-app abuse path. |

### Trust boundary

The boundary is the owner machine plus copies of the export file (NFR-011). The browser origin on `127.0.0.1` is the application boundary. There is no application server, no session token, and no remote notes API (ADR-001, ADR-007, INT-003).

DNS rebinding against a public hostname that later resolves to `127.0.0.1` yields the static assets for the attacker origin. It does not yield IndexedDB stored for `http://127.0.0.1`. That path stays closed as long as note payloads stay off the static server and the owner opens the app on the loopback origin.

### Abuse cases the design already constrains

- Exfiltration of note text over the network from the production app: blocked by the specified CSP `connect-src 'none'` and by the ban on a notes client (NFR-002, AC-026).
- Search ReDoS: blocked by literal substring matching (EC-009, BR-005). `new RegExp(userQuery)` is incompatible with that rule.
- Silent library wipe on a bad import file: blocked by whole-file validation before `replaceLibrary`, and by one readwrite transaction whose abort keeps the previous store (AC-028, ADR-006).
- Import UI in the MVP: hidden with `IMPORT_ENABLED = false` (ADR-003). Parser and `replaceLibrary` still exist and must be safe.
- Note text on `BroadcastChannel("personal-notes")`: the specified payload is `{ type: "library_changed" }` only (REV-002).
- Failed writes reported as success: forbidden (AC-030, NFR-003).

### Abuse cases the specification leaves open

See findings SEC-001 through SEC-004.

## 4. Findings

### SEC-001 — Medium — Note id and timestamps have no maximum length

- **evidence_kind:** specification
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

VR-001 through VR-003 cap title, body, and category. VR-005 requires a non-empty unique `id` and does not cap length. VR-006 and VR-007 require ISO-8601 instants and do not cap the string. Local `create` uses `crypto.randomUUID()`, which is bounded. Import (and any row already in IndexedDB) can carry a multi-megabyte `id` or timestamp. `loadLibrary` and `parseExport` then hold that string in memory. A file that still has one valid note shape can stall the tab before the later note-count story applies.

**Remediation (batch B2, rechecked in B3):**

- Cap `id` at 1 to 80 characters after trim. Reject empty, whitespace, and longer values. Local creates stay on `crypto.randomUUID()`.
- Accept timestamps only as a strict UTC instant of bounded length, for example `YYYY-MM-DDTHH:mm:ss.sssZ` with length at most 30. Reject other shapes on import. Keep the local-write clock clamp specified for VR-007.
- Apply the same checks when `loadLibrary` classifies a row as readable. An overlong id is an unreadable row, not a note to render.

### SEC-002 — Medium — Note fields must render as text

- **evidence_kind:** specification
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

Bodies are plain text and may contain `<`, `>`, and script-like strings (VR-002). The coding spec uses a `textarea` and tells the list to show titles. It does not forbid `dangerouslySetInnerHTML`, `innerHTML`, or turning the body into HTML to preserve newlines. A stored body such as an HTML snippet would run in the origin if any view assigns it as HTML. Same-origin script can read IndexedDB. Production `connect-src 'none'` blocks `fetch` exfiltration and does not block a scripted download of the export or a local rewrite of the library.

Markdown and rich text are out of v1 (FEAT-021). They stay out.

**Remediation (batches B5 and B6, static check in B8):**

- Render title, body, category, empty-state copy, and error banners as React text children.
- Preserve line breaks with CSS `white-space: pre-wrap` on the body element.
- Do not auto-link URLs in note text in v1.
- Do not call `dangerouslySetInnerHTML`, assign `innerHTML`, or interpolate note fields into HTML strings.
- Show fixed validation and write-failure strings. Keep the note body out of `console` output in the production build and out of the URL (already required; keep it).
- Add a source check under `src/ui` for `dangerouslySetInnerHTML` and `innerHTML`. Reclassify this finding to high if a build renders note fields as HTML.

### SEC-003 — Medium — Export parse needs a hard fail-closed bound

- **evidence_kind:** specification
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

`parseExport` is in the MVP even though the Import control waits for B9. ADR-006 rejects unknown keys, duplicate ids, and invalid notes. The spec does not cap file size or note count, and it does not name `JSON.parse` as the only parser.

`JSON.parse` of a hostile file can exhaust memory before validation runs. A recursive merge of parsed objects can honor `__proto__` even when a later allowlist was intended. `Object.keys` plus an allowlist avoids that only if no assignment uses the raw key on a plain object first.

**Remediation (batch B3, UI wiring only in an approved B9):**

- Read the file as text and refuse input over 32 MiB before `JSON.parse`. 1,000 notes at the body cap are well under that cap; larger input is hostile or accidental.
- Parse with `JSON.parse` only. Do not use `eval`, `new Function`, or a YAML/JSON superset parser.
- Allow only these document keys: `format`, `format_version`, `exported_at`, `notes`. Allow only Note keys: `id`, `title`, `body`, `category`, `pinned`, `created_at`, `updated_at`. Any other key, including `__proto__`, `constructor`, and `prototype`, fails the file.
- Cap `notes.length` at 5,000. Refuse the file when the sum of title, body, category, and id lengths exceeds 32 million code units.
- Build notes with explicit property copies into fresh objects. Do not `Object.assign` the parsed value onto a shared prototype or a repository record.
- Keep the current rule: failure returns `{ ok: false }` and the caller does not touch IndexedDB. B9 still confirms before `replaceLibrary`.

### SEC-004 — Medium — Category and title must not become object keys

- **evidence_kind:** specification
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

VR-003 allows a category label of 1 to 40 characters, so the labels `__proto__` and `constructor` are valid. Assigning `groups[note.category] = ...` on a plain object uses the `__proto__` setter and can change that object’s prototype. Duplicate titles are allowed (EC-003), so a title-keyed object is also the wrong structure.

**Remediation (batch B3, used by the filter UI in B6):**

- `categoryLabels` returns a string array, as the coding spec already sketches.
- Group and index notes with `Map` or arrays. Do not build a plain object whose keys are titles or categories.
- Keep filter match as string equality (BR-004).

### SEC-005 — Low — CSP should be a response header, with a few extra directives

- **evidence_kind:** specification
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

The production policy in architecture and the coding spec is:

`default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'`

That policy is the right baseline. `frame-ancestors` is ignored when delivered only in a `<meta>` tag, so a meta tag alone does not stop framing. Clickjacking of `http://127.0.0.1:4173` is low probability (the preview server must be running, and an HTTPS page cannot frame this HTTP origin), and it is cheap to close.

**Remediation (batch B8, production build and `vite preview` only):**

- Send the policy as an HTTP response header. A meta tag may repeat it; the header is the one that carries framing rules.
- Extend the policy with `object-src 'none'; frame-src 'none'; frame-ancestors 'none'`.
- Set `X-Frame-Options: DENY` on the same responses.
- Keep `script-src` free of `'unsafe-inline'` and `'unsafe-eval'`. If the production build fails to load, fix emitted asset URLs. Leave `connect-src 'none'` in place.
- Keep this policy off the Vite dev server so HMR can use its local websocket (R-008).
- Prefer external CSS so `style-src 'self'` holds. Avoid a style exception that also relaxes scripts.

### SEC-006 — Low — Run notes must describe the plaintext library and backup

- **evidence_kind:** accepted_risk
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

NFR-011 already states the boundary. README is the owner-facing place that boundary becomes operational. The export is a normal download named `personal-notes-export.json`. A synced Downloads folder or a shared machine profile is enough to copy every note.

**Remediation (batch B8, README and SECURITY.md):**

- State that IndexedDB for `http://127.0.0.1` and the JSON file are plaintext copies of the notes.
- State that anyone who can open that browser profile, or anyone who receives the file, can read the notes.
- State that v1 has no passphrase and that this review does not certify compliance.
- Keep login and at-rest encryption out of v1.

### SEC-007 — Low — Lock the dependency set and record an audit

- **evidence_kind:** specification
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

Runtime dependencies are `react`, `react-dom`, and `idb`. Dev dependencies are the Vite and Vitest toolchain. No analytics SDK and no agent SDK belong in the product (ADR-002, NFR-002). The coding spec does not require a lockfile or an audit record.

**Remediation (B1 lockfile, B8 record):**

- Commit `package-lock.json`.
- Add no CDN scripts, font hosts, or error-reporting clients.
- Run `npm audit` at the B8 stop and paste the summary into `SECURITY.md`. Treat a network or telemetry dependency as a scope violation. A vulnerability with no fix yet stays recorded; it does not justify a phone-home updater.

### SEC-008 — Low — Daily notes belong on the preview origin

- **evidence_kind:** specification
- **responsible_agent:** coding
- **status:** open
- **blocks_release:** false

`npm run dev` (port 5173) and `npm run preview` (port 4173) are different origins, so they do not share IndexedDB. The dev server intentionally has no strict CSP. Notes typed against the dev server sit in an origin whose scripts come from the toolchain, including HMR.

**Remediation (README, batch B8):**

- Use `npm run preview` on `127.0.0.1:4173` for ordinary note-taking.
- Use the dev server for coding. Treat its library as disposable.
- Keep `--host 127.0.0.1`. Serving on `0.0.0.0` publishes the static app on the LAN. It still does not publish the owner IndexedDB, and it is outside the approved host binding.
- Keep `file://` unsupported so the database origin stays stable.

### SEC-009 — Informational — Plaintext at rest is an accepted residual

- **evidence_kind:** accepted_risk
- **responsible_agent:** coding
- **status:** accepted
- **blocks_release:** false

Architecture section 11 declines encryption-at-rest because a passphrase is a login step excluded by FR-013. Export files are unsigned. A modified file that still passes version-1 validation replaces the library after the owner confirms (BR-012), once B9 is approved.

This residual matches NFR-011. Do not add crypto, login, or a signature scheme in v1. A later version can revisit a passphrase only with a requirements change. Until then, SEC-006 is the owner-facing control.

## 5. Controls already specified

These are design controls. They are not verified in a build.

| ID | Control | Source |
| --- | --- | --- |
| CTL-001 | Single role, no password, cookie, token, or identity provider | FR-013, BR-001, ADR-001 |
| CTL-002 | Notes stay in IndexedDB and in owner-triggered export files | NFR-001, INT-001 |
| CTL-003 | No remote notes API, telemetry, account client, or third-party notes service | NFR-002, INT-003, ADR-002 |
| CTL-004 | Static server delivers HTML, CSS, and JS only | Architecture §7 |
| CTL-005 | Host binding `127.0.0.1` for dev and preview | ADR-007, coding scripts |
| CTL-006 | Production CSP with `connect-src 'none'` and `base-uri 'self'` | Architecture §13, T-014 |
| CTL-007 | Strict CSP stays off the dev server | R-008, SEC-005 |
| CTL-008 | No service worker | Architecture §7 |
| CTL-009 | Literal title and body search, query cap 200, category excluded from search | BR-005, VR-008, EC-009 |
| CTL-010 | Field length limits for title, body, and category | VR-001–VR-003 |
| CTL-011 | Validation failure writes nothing | FR-016 |
| CTL-012 | Ids from `crypto.randomUUID()` on create; stable afterwards | BR-011 |
| CTL-013 | Delete, reset, and import replace require an explicit confirm | NFR-008, AC-007, AC-029 |
| CTL-014 | Import allowlist, duplicate-id failure, all-or-nothing replace in one transaction | ADR-006, AC-028 |
| CTL-015 | Import control hidden until B9 (`IMPORT_ENABLED = false`) | ADR-003 |
| CTL-016 | `library_changed` carries no note fields | REV-002 |
| CTL-017 | Note text stays out of URLs and production logs | AC-026, coding §6 |
| CTL-018 | Quota and abort surface an error and keep the last good store | AC-030, EC-020 |
| CTL-019 | Unreadable rows are not replaced with invented notes | EC-021 |
| CTL-020 | List rows omit bodies | Architecture §6, NFR-004 |
| CTL-021 | Plain CSS from the app origin; no component CDN | Architecture §5 |

## 6. OWASP coverage

Mapped to the OWASP Top 10 (2021) for this local app. "Addressed" means the design specifies a fitting control. It does not mean a test passed.

| ID | Topic | Coverage | Notes |
| --- | --- | --- | --- |
| A01 | Broken Access Control | Accepted | One owner and one library. Loopback binding is the network control. Profile access is inside the threat boundary. |
| A02 | Cryptographic Failures | Accepted | Plaintext IndexedDB and export. See SEC-009. Loopback HTTP carries the static app, not note payloads. |
| A03 | Injection | Partial | Literal search and plain text are specified. SEC-002, SEC-003, and SEC-004 close HTML, JSON, and prototype-key gaps. No SQL. |
| A04 | Insecure Design | Addressed | Threat boundary, out-of-scope list, and destructive confirms are explicit. Enterprise label is not allowed to add services. |
| A05 | Security Misconfiguration | Partial | CSP, loopback, and no service worker are specified. SEC-005 and SEC-008 tighten header delivery and which origin holds real notes. |
| A06 | Vulnerable Components | Partial | Small dependency set. SEC-007 requires a lockfile and an audit record. |
| A07 | Identification and Authentication Failures | Not applicable | FR-013 forbids an identity step. This is not recorded as an authentication defect. |
| A08 | Software and Data Integrity Failures | Partial | Single-transaction replace and pre-write validation are specified. SEC-001 and SEC-003 bound hostile records and files. Export signatures are out of v1 (SEC-009). |
| A09 | Security Logging and Monitoring Failures | Addressed | No remote log pipeline. Production builds must keep note text out of console output. A personal local app has no on-call sink. |
| A10 | Server-Side Request Forgery | Not applicable | No server-side requests and no notes route. |

## 7. Verification recommendations

The test plan’s `security_checklist` (TC-SEC-01 through TC-SEC-06) and `host_scaffold` cases are necessary and insufficient. They were not executed. Passing them later would still miss SEC-001 through SEC-004, because those cases are absent from the catalog.

Add these checks when the named batch exists. Leave them `designed` until a real run produces a log.

| ID | When | Check | Finding |
| --- | --- | --- | --- |
| SV-001 | B2 | Validator rejects an id longer than 80 characters and a non-strict timestamp. Local UUID create still succeeds. | SEC-001 |
| SV-002 | B5–B8 | `src/ui` has no `dangerouslySetInnerHTML` or `innerHTML`. A body containing `<script>` renders as text. Newlines remain visible via CSS. | SEC-002 |
| SV-003 | B3 | `parseExport` rejects a payload over the size cap without calling the repository, rejects a `__proto__` key, and rejects `notes.length` above 5,000. | SEC-003 |
| SV-004 | B3 | A note categorized `__proto__` appears in the label array and does not change `Object.prototype`. | SEC-004 |
| SV-005 | B8 | Preview response headers include the extended CSP and `X-Frame-Options: DENY`. Dev server responses omit `connect-src 'none'`. The preview app still loads. | SEC-005 |
| SV-006 | B8 | README and SECURITY.md contain the plaintext warning and state that no compliance certification is claimed. | SEC-006 |
| SV-007 | B8 | `package-lock.json` exists. SECURITY.md records `npm audit` output. `src/` has no notes `fetch` client. | SEC-007 |
| SV-008 | B4 | A committed write posts `{ type: "library_changed" }` only. The message has no title or body. A failed write posts nothing. | CTL-016 |
| SV-009 | B6 | Export uses a local download named `personal-notes-export.json`. The test double for `fetch` sees no note payload. | CTL-002, AC-026 |
| SV-010 | B9 only | Confirm copy states that the current library will be replaced. Cancel calls nothing. Invalid files leave the store. | CTL-013, CTL-014 |

TC-SEC-01 through TC-SEC-06 remain useful for CSP text, absence of a notes client, URL and log hygiene, confirms, and the dev-server exception. They do not replace SV-001 through SV-004.

fake-indexeddb evidence does not close AC-030 on Chrome or Firefox. That limitation is already in the test plan (R-007) and is an integrity check, separate from this gate.

## 8. What this review does not ask for

- A login, passphrase, or encryption layer in v1.
- A notes REST API, sync service, or dependency on an agent SDK.
- Weakening CSP so the dev server or a failed build "works."
- Treating the enterprise project label as a requirement for SSO, audit logging backends, or a penetration test.
- Marking TC-SEC-* or any AC as passed.

## 9. Assumptions

- Audience is the owner only. The project-card audience of students and professionals is superseded for v1.
- Complexity under review is small. The enterprise field is a metadata mismatch.
- The approved threat boundary is machine and export-file access. This review uses that boundary.
- The MVP hides import. Parser and `replaceLibrary` are still in the security scope.
- React 18 text children are the intended renderer. That is a specification expectation until SV-002 is observed in a tree that exists.
- Loopback HTTP is acceptable because note bodies are not posted to the static server.
- Chrome and Firefox on the owner machine are the browsers. Exact versions are not mandated.
- PRD section 10 contradictions were unreadable. No extra security constraint was taken from them.
- Test-plan cases, including the security checklist, were not run.

## 10. Open questions

- Should `complexity_profile` change from enterprise to small? This assessment already follows small and does not add enterprise security scope.
- Should B9 ship in the first usable build? Until it is approved, keep `IMPORT_ENABLED` false. SEC-003 still applies to `parseExport` in the MVP.
- Are there readable PRD section 10 contradiction texts that change the threat boundary?
- Are the UTF-16 caps (title 200, body 100,000, category 40) the limits to enforce, in addition to the id and timestamp caps in SEC-001?
- Does a future version want a passphrase? That needs a new requirements revision. It is not a v1 defect.

## 11. Implementer notes

- Close SEC-001 in B2, SEC-003 and SEC-004 in B3, SEC-002 in B5 and B6, and SEC-005 through SEC-008 in B8.
- Preserve CTL-001 through CTL-021. A fix that adds login, a notes HTTP client, `unsafe-eval`, or note text on `BroadcastChannel` is a security regression.
- UI code calls `NotesRepository`. It does not open IndexedDB itself.
- `SECURITY.md` is a local checklist record. It is not a certification and not a statement that tests passed.
- Stop after B8 unless FEAT-020 is explicitly approved. If B9 is approved, implement SV-010 with the SEC-003 parser.
- Do not mark the target app implemented, deployed, or tested unless that work was actually run.

## 12. Execution honesty

This assessment was written from the approved PRD and the requirements, architecture, planning, coding, and test artifacts. The Personal Notes Manager application has not been implemented, deployed, or tested in this session. No source file was opened. No npm script was run. `fabricated` is false. `independent_of_test` is true. `implemented_target_app` is false. `deployed` is false.

