# Release checklist — Personal Notes Manager

# release-plan.md

## Personal Notes Manager — release and operations blueprint

| Field | Value |
| --- | --- |
| Artifact | release-plan.md |
| Agent | release |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Upstream | PRD v1, architecture, project plan, coding plan, test plan, security assessment |
| Complexity used | small (approved PRD and downstream specs) |
| Project-card label | enterprise (metadata mismatch; this plan does not add hosted operations) |
| Release name | v1-mvp (coding batches B1–B8, tasks T-001–T-015) |
| Ship decision | **Blocked** |
| Deployment claimed | false |
| Deployed | false |
| Implemented target app | false |
| Tests | not run (121 cases designed, 0 passed) |
| Security design gate | ok for implementation; built app cleared: false |
| Compliance certification | none |

This blueprint describes how Venky builds, checks, runs, backs up, and rolls back the local notes workspace. It does not start a server, emit assets, or change a browser profile. No command in this session was run against the product.

## 1. Release decision

The product ship is blocked. The blueprint itself is the operations contract for the later build.

Test and Security artifacts are present and marked approved as designs. Their quality outcome is `accepted_for_human_review`. Neither artifact is missing, failed, or `changes_requested`. That is why this plan can be written. It is also why a ship is still closed:

- The application has not been implemented. There is no `dist/`, no lockfile, and no preview process.
- The test plan records 121 cases at `evidence_state: designed`. Passed count is 0. `tests_executed` is false.
- The security assessment passes a **design** gate (no critical or high finding) and sets `built_app_cleared` to false. Open findings SEC-001 through SEC-008 are unverified in code. Security states that the four medium gaps become release blockers if a build ships without them.
- No command transcript, CSP header capture, or browser check exists.

| Gate | Result |
| --- | --- |
| Approved test artifact present | yes, as a design |
| Approved security artifact present | yes, as a design |
| Reviewer `changes_requested` | no |
| Execution evidence | absent |
| Product release | blocked |

Unblock requires a real B1–B8 tree, green local gates, the security remediations observed in that tree, and the checklist in section 12 filled from transcripts. Import (B9 / FEAT-020) stays out of this release.

## 2. Scope of this release

v1-mvp is one static single-page app on the owner machine. IndexedDB database `personal-notes` on `http://127.0.0.1:4173` is the system of record. Backup is a UTF-8 download named `personal-notes-export.json` (`format` `personal-notes-export`, `format_version` 1).

Included when the build exists: FEAT-001 through FEAT-019. The owner can create, edit, delete (after confirm), set one category, search title and body, pin, switch Library and Recent, export, and see empty, no-results, validation, write-failure, and unreadable-data states. `parseExport` and `replaceLibrary` exist in code and unit tests. The Import control stays hidden (`IMPORT_ENABLED = false`).

Excluded: FEAT-020 import UI, FEAT-021 rich text or Markdown, FEAT-022 accounts, sync, sharing, and attachments. No login, no notes HTTP API, no telemetry, no service worker, no cloud host, no container, no SLA.

Audience for operations is Venky alone. The project-card line about students and professionals does not create tenants or a support desk.

## 3. Environments

Three local environments. There is no staging account and no cloud production.

| Id | Origin | Command | Library | CSP | Role |
| --- | --- | --- | --- | --- | --- |
| test | Vitest jsdom | `npm test` | `fake-indexeddb` | none | Domain, repository, and UI cases. Setup file installs `fake-indexeddb/auto` and a `BroadcastChannel` polyfill. |
| local-dev | `http://127.0.0.1:5173` | `npm run dev` | IndexedDB for port 5173 | strict `connect-src 'none'` stays off so Vite HMR can use its local websocket | Coding only. Treat this library as disposable. |
| local-use | `http://127.0.0.1:4173` | `npm run preview` | IndexedDB for port 4173 | production header below | Ordinary notes. This is the release origin. |

Ports 5173 and 4173 are different origins. Notes written on the dev server do not appear on preview. Daily notes belong on preview (SEC-008).

`file://` is an unsupported origin. A double-clicked HTML file is outside this release.

`--strictPort` is part of both scripts. If 4173 is busy, free it and start preview again. Choosing another port creates a new empty library and hides the existing one.

```mermaid
flowchart TB
  subgraph machine [Owner machine]
    dev["dev 127.0.0.1:5173 disposable library"]
    preview["preview 127.0.0.1:4173 release origin"]
    idb[(IndexedDB personal-notes)]
    backup["personal-notes-export.json"]
    browser[Chrome or Firefox profile]
  end
  browser --> preview
  browser --> dev
  preview --> idb
  browser --> backup
```

## 4. Environment configuration

No `.env` file and no secret are required. Do not add API keys, analytics tokens, or a notes service URL.

| Item | v1-mvp value |
| --- | --- |
| Host | `127.0.0.1` only. `0.0.0.0` is outside the approved binding. |
| Dev port | 5173, strict |
| Use port | 4173, strict |
| `IMPORT_ENABLED` | `false` in `src/config.ts`. A source constant, not a remote flag. |
| Database | IndexedDB `personal-notes`, version 1, object store `notes`, key path `id` |
| Export filename | `personal-notes-export.json` |
| Channel | `BroadcastChannel("personal-notes")` payload `{ type: "library_changed" }` only |
| Runtime dependencies | `react@18`, `react-dom@18`, `idb` |
| Product SDK | none |

Production CSP, sent as a **response header** on `vite preview` and the built assets (SEC-005). A meta tag may repeat it. The header is what carries framing rules.

```text
default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'
```

Also send `X-Frame-Options: DENY` on those responses. `script-src` stays free of `'unsafe-inline'` and `'unsafe-eval'`. If the built page fails to load, fix asset URLs. Leave `connect-src 'none'` in place. Keep this policy off the Vite dev server.

## 5. Build

Package manager is npm. The lockfile is a ship input (SEC-007) and does not exist yet.

Scripts from the coding spec:

```text
npm ci
npm run typecheck    # tsc -b
npm test             # vitest run
npm run build        # vite build
npm run preview      # vite preview --host 127.0.0.1 --port 4173 --strictPort
```

REV-001: `typecheck` is `tsc -b` with no `--noEmit` flag. `noEmit: true` lives in `tsconfig.app.json` and `tsconfig.node.json`. `vite build` is the step that writes `dist/`. A TS5094 log means the command line still combines `--noEmit` with `-b`. That build is not releasable.

`dist/` contains static HTML, CSS, and JavaScript. The preview process serves those files and does not accept note payloads.

Node.js version is whatever the lockfile engines field records once B1 exists. This plan does not invent a version number.

## 6. Deployment architecture

Deployment for v1 is starting `vite preview` on the owner machine after `vite build`. There is no remote deploy, container image, Kubernetes manifest, or CDN publish (ADR-007).

| Topic | Decision |
| --- | --- |
| Deploy target | Owner workstation |
| Process | One `vite preview` process |
| Bind | `127.0.0.1:4173` |
| Served | HTML, CSS, and JavaScript from `dist/` |
| System of record | Browser IndexedDB for that origin |
| Backup | JSON file the owner copies |
| Identity | None. The workspace opens with no login. |
| Deploy status | Not performed |

The first time the release origin is opened, the repository creates database version 1 if it is absent. No seed notes are loaded.

## 7. Infrastructure

| Piece | v1 |
| --- | --- |
| Compute | The owner laptop or desktop |
| OS user | The person who can open the browser profile |
| Browsers | Current desktop Chrome and Firefox (NFR-009) |
| Network | Loopback. External network is unnecessary for capture and export (AC-033). |
| Disk | Browser profile storage plus any folder where the owner stores export files |
| Containers | None |
| Cloud accounts | None |
| On-call | None (NFR-005) |

Capacity target is about 1,000 notes and 100,000 characters per body, bounded by browser quota (NFR-006). A quota failure surfaces an error and keeps the last committed store. That target has no measurement in this plan.

## 8. Migrations and data

There is no server database and no migration runner.

IndexedDB v1:

| Step | Behavior |
| --- | --- |
| Create | First open of `personal-notes` version 1 creates object store `notes` with `keyPath: "id"`. |
| Upgrade | v1 ships no `onupgradeneeded` data rewrite. A later version bump is a new release. |
| Down migration | None. Rollback does not run a schema downgrade. |
| Destructive clear | `resetLibrary` runs only after the owner confirms, and only for unreadable local data. |
| Import replace | Implemented in the repository and hidden in the UI until B9 is approved. |

Before any future schema or format change, the owner downloads `personal-notes-export.json` and copies it somewhere outside the browser profile. The export stores the original timestamp strings and note fields. `format_version` 1 is closed: unknown keys fail a later import.

Session UI state (open draft, query, filter, Library versus Recent) may disappear on reload. The library reloads from IndexedDB. A release check that reloads the page must assert stored notes, not leftover form state.

## 9. CI/CD

v1 has no hosted pipeline and no deploy job. The release gate is a local sequence the owner runs in the project directory and saves as transcripts.

```text
npm ci
npm run typecheck
npm test
npm run build
npm audit
npm run preview
```

Then capture response headers from `http://127.0.0.1:4173/` and walk the manual rows in the checklist. Stop the preview process when finished if the machine should not keep serving the app. Notes remain in the profile.

Optional focused runs (`npx vitest run src/domain`, `src/persistence`, `src/ui`) help during a batch. A focused run does not clear unrun suites.

Evidence that would move the ship gate:

- The typecheck transcript with script text `tsc -b` and no TS5094.
- The Vitest summary. UI titles include AC-001 through AC-026 and AC-030 through AC-033. AC-027 through AC-029 stay out.
- The `vite build` output path.
- Header capture showing the CSP in section 4 and `X-Frame-Options: DENY`.
- A header capture from the dev server showing that `connect-src 'none'` is absent there.
- `SECURITY.md` containing the `npm audit` summary, the plaintext warning, and an explicit statement that no compliance certification is claimed.
- One Chrome pass and one Firefox pass for a rejected write (AC-030). `fake-indexeddb` does not close that check.

This session has none of those artifacts. Adding a GitHub Action that publishes the site would violate ADR-007.

## 10. Health checks

Health means the local preview is serving the workspace. There is no uptime SLO and no external probe.

When preview is running, a later operator can check:

| Check | Expected |
| --- | --- |
| Process | `vite preview` listening on `127.0.0.1:4173` |
| `GET /` | HTTP 200 and an HTML document |
| CSP header | The section 4 policy, including `connect-src 'none'` and `frame-ancestors 'none'` |
| Framing header | `X-Frame-Options: DENY` |
| App entry | Workspace visible with no password field |
| Data plane | IndexedDB `personal-notes` opens for that origin |
| Write path | A failed write shows an error and does not show success |
| Network | Create, search, pin, and export complete with no note-bearing request |

Planned commands, not run here:

```text
curl -sI http://127.0.0.1:4173/
curl -sI http://127.0.0.1:5173/
```

Failure signals the owner can see: preview process exit, strict-port failure, validation banner, write-failure banner, unreadable-data banner. A closed laptop serves nothing, and that matches NFR-005.

## 11. Logging and monitoring

| Channel | v1 rule |
| --- | --- |
| Product telemetry | Absent. No analytics SDK and no error-reporting client. |
| Production console | Note titles and bodies stay out of `console` output in the production build. |
| URLs | Note text stays out of the query string and the path. |
| Preview access log | May show static asset paths. It must not receive note bodies, because the app does not post them. |
| Multi-tab notice | `{ type: "library_changed" }` only. |
| Status page | None. |
| Alert routing | None. The owner is the only operator. |

Browser devtools on the owner profile can read IndexedDB. That access sits inside the approved threat boundary (NFR-011).

## 12. Release checklist

Every row is **pending**. Evidence column is empty because nothing was executed.

| ID | Item | Blocks ship | Status |
| --- | --- | --- | --- |
| REL-001 | B1–B8 tree exists and `IMPORT_ENABLED` is false | yes | pending |
| REL-002 | `package-lock.json` committed; runtime deps limited to react, react-dom, and idb | yes | pending |
| REL-003 | `npm run typecheck` is `tsc -b` and completes without TS5094 | yes | pending |
| REL-004 | `npm test` completes; titles cover AC-001–AC-026 and AC-030–AC-033 | yes | pending |
| REL-005 | `npm run build` emits `dist/` via Vite | yes | pending |
| REL-006 | SEC-001 id and timestamp caps (SV-001) | yes | pending |
| REL-007 | SEC-002 note fields render as text; `src/ui` has no `dangerouslySetInnerHTML` or `innerHTML` (SV-002) | yes | pending |
| REL-008 | SEC-003 parser bounds and allowlist (SV-003) | yes | pending |
| REL-009 | SEC-004 categories stay off plain-object keys (SV-004) | yes | pending |
| REL-010 | Preview headers carry the extended CSP and `X-Frame-Options: DENY` (SV-005) | yes | pending |
| REL-011 | Dev server omits `connect-src 'none'` | yes | pending |
| REL-012 | README and SECURITY.md state plaintext IndexedDB and export, preview origin for daily notes, hidden Import, and no certification (SV-006, SEC-008) | yes | pending |
| REL-013 | SECURITY.md records `npm audit`; source has no notes `fetch` client (SV-007) | yes | pending |
| REL-014 | Channel post is `library_changed` with no note fields; failed writes post nothing (SV-008) | yes | pending |
| REL-015 | Export downloads `personal-notes-export.json` and a fetch spy sees no note payload (SV-009) | yes | pending |
| REL-016 | Delete and local reset ask for confirm | yes | pending |
| REL-017 | Chrome manual check for a rejected write (AC-030) | yes | pending |
| REL-018 | Firefox manual check for a rejected write (AC-030) | yes | pending |
| REL-019 | Keyboard names and a narrow window still expose the same actions | yes | pending |
| REL-020 | Owner copies one export file aside before calling the slice usable | yes | pending |
| REL-021 | No cloud deploy, container, service worker, account, or secret | yes | pending |
| REL-022 | NFR-004 100 ms list target recorded on the owner machine | no, manual target | pending |
| REL-023 | B9 import tests AC-027–AC-029 | no, out of this release | pending |

REL-022 stays a recorded target. Missing it leads to an in-memory scan change, not a new service, and it does not by itself fail this design’s CI gate. REL-023 waits for an explicit FEAT-020 approval.

## 13. Security prerequisites

Design gate: ok. Built application: not cleared. Counts from the assessment: critical 0, high 0, medium 4 open, low 4 open, informational 1 accepted (SEC-009 plaintext at rest).

Ship prerequisites, to be closed in the named batches:

| Finding | Severity | When | Release effect until observed |
| --- | --- | --- | --- |
| SEC-001 id and timestamp length | medium | B2 | Blocks ship |
| SEC-002 render note fields as text | medium | B5–B6, check in B8 | Blocks ship |
| SEC-003 fail-closed export parse | medium | B3 | Blocks ship |
| SEC-004 no category or title object keys | medium | B3 | Blocks ship |
| SEC-005 CSP header and framing | low | B8 | Blocks ship |
| SEC-006 plaintext run notes | low | B8 | Blocks ship |
| SEC-007 lockfile and audit record | low | B1 and B8 | Blocks ship |
| SEC-008 daily notes on preview | low | B8 | Blocks ship |
| SEC-009 plaintext residual | informational | accepted | Does not add a passphrase |

Do not add login, at-rest encryption, export signatures, `unsafe-eval`, a notes HTTP client, or note text on `BroadcastChannel` in order to “pass” this list.

## 14. Rollback and recovery

There is no remote replica and no trash view. Recovery copies are the last committed IndexedDB transaction on the same origin, and any `personal-notes-export.json` the owner still has.

**Same origin.** Roll back code without changing host or port. `http://127.0.0.1:4173` must stay the release origin. A new port, a switch to dev port 5173, another browser, or `file://` shows an empty library even when the old data is intact.

**Static assets.**

1. Stop the current `vite preview` process.
2. Keep the previous `dist/` (for example a sibling folder or a git revision of the last checklist-complete build).
3. Start preview from that previous output, still bound to `127.0.0.1:4173`.
4. Reload the workspace. Stored notes for that origin remain.

The first release has no previous `dist/`. Rollback of a bad first build is to stop preview. Data written on 4173 remains until the profile is cleared.

**Data.**

- A failed write or aborted transaction leaves the previous store. The UI shows an error.
- Confirmed delete is permanent inside the app.
- Confirmed reset clears the store. Export the readable subset first.
- Until B9 is approved, the app cannot restore a library from the JSON file. The file is still the copy to keep outside the profile.
- Two tabs: last successful commit wins. A dirty editor stays in place and shows that a newer save exists. There is no merge.

**Owner recovery sequence** once the app exists:

1. If the page fails to load, restart preview on 4173 from the last good `dist/`.
2. If the library opens and a write fails, leave the data in place and copy an export if export still works.
3. If the unreadable-data banner appears, export the readable subset, then reset only after confirm.
4. If the browser profile is gone, the remaining recovery copy is the export file. Restoring it inside the app waits for an approved B9.

No recovery-time or recovery-point commitment is offered. NFR-005 sets availability to “the local app is open.”

## 15. Operational handover

Handover recipient: Venky. There is no ops team.

When a later build exists, day-to-day use is:

1. In the project directory, run `npm run build` after the checklist commands when the sources changed.
2. Run `npm run preview`.
3. Open `http://127.0.0.1:4173` in the chosen Chrome or Firefox profile.
4. Use `npm run dev` only while coding, and expect a separate disposable library on port 5173.
5. After a meaningful editing session, download `personal-notes-export.json` and copy it to a folder you control. The file is plaintext.
6. Stop preview with the process interrupt. Notes stay in that browser profile for origin 4173.

Operator facts to keep with the app:

- Anyone who can open that browser profile, or anyone who receives the JSON file, can read the notes.
- v1 has no passphrase. This release claims no compliance certification.
- Import is hidden. A backup file cannot be loaded back in until FEAT-020 is approved.
- Delete and reset ask for confirm and then discard data inside the app.
- Another browser on the same machine has its own empty library.
- Support path is the owner. No ticket queue and no uptime promise.

Design sources if behavior is unclear: requirements for behavior, architecture for structure, coding plan for batches and REV-001 / REV-002, test plan for case ids, security assessment for SEC and SV ids, this document for run, backup, and rollback.

## 16. Assumptions

- Audience and operator are Venky. The project-card audience of students and professionals is superseded for v1.
- Complexity for release is small. The enterprise label does not add a hosted platform, SSO, or an on-call rotation.
- Test and Security designs are the approved upstream artifacts. Their acceptance for human review is not a passed test run and not a cleared build.
- The release origin is `http://127.0.0.1:4173`. The dev origin is disposable.
- `IMPORT_ENABLED` stays false. B9 is a later release.
- IndexedDB version 1 is created on first open. v1 includes no data migration.
- Backup and rollback depend on the owner copying the JSON file and keeping the preview origin stable.
- Length limits follow the specs plus SEC-001 caps once coding lands them.
- Plaintext at rest is the accepted residual SEC-009.
- PRD section 10 contradictions were unreadable. This plan adds no extra operational constraint from them.
- No market, budget, SLA, or certification figure is invented.

## 17. Open questions

- Should the project record `complexity_profile` change from enterprise to small? Operations already follow small.
- Should FEAT-020 import enter the first usable build? This release leaves it out until you approve B9.
- Are there readable PRD section 10 contradiction texts that change backup or hosting?
- Are UTF-16 caps (title 200, body 100,000, category 40), plus SEC-001 id and timestamp caps, the limits to enforce?
- Should the 100 ms list target become a ship blocker, or stay a manual note? This plan leaves it as REL-022, non-blocking.
- For AC-030, this plan asks for one Chrome pass and one Firefox pass. Say if a single daily browser is enough.
- Where on disk should the previous `dist/` and the copied JSON backups live? The path is yours to choose.

## 18. Execution honesty

This blueprint was written from the approved PRD and the architecture, planning, coding, test, and security artifacts. The Personal Notes Manager application has not been implemented, deployed, or tested in this session. No preview process was started. No header was captured. `deployment_claimed` is false. `deployed` is false. `implemented_target_app` is false. Test status is `not_run`.

