# project-plan.md

## Personal Notes Manager — development plan

| Field | Value |
| --- | --- |
| Artifact | project-plan.md |
| Artifact version | 1.2 (Import enablement delta) |
| Companion | Implementer notes at the end (project-plan.agent.md) |
| Upstream | PRD v1, requirements.md **v1.2**, architecture.md **v1.2** |
| Owner | Venky |
| Product | Personal Notes Manager v1 |
| Complexity used | small (approved PRD, requirements, architecture, and owner 2026-11-30) |
| Project-card label | enterprise (metadata only; owner confirmed — do not widen scope) |
| Architecture | Local single-page modular monolith |
| Stack | TypeScript, React 18, Vite, IndexedDB, Vitest, Testing Library, fake-indexeddb, plain CSS |
| MVP | Must workspace on loopback, including export, tests, and the local security checklist (T-001–T-015 / coding batches B1–B8) — **shipped / Stage 8 cleared** on `main` |
| Next release | Import / full replace (FR-012, US-010) — **B9 / FEAT-020 / T-016** — **owner-approved**; ADR-003 gate lifted (architecture v1.2); scheduled for Coding now |
| Target app status | Export-only MVP implemented and Stage 8 cleared. Import UI still `IMPORT_ENABLED = false` until B9 lands. This plan does not claim Import is implemented, tested, or security-cleared. |
| Stage 3 validation | 2026-11-30 — Project Planning Specialist; see Version history |
| Import delta | 2026-11-30 — Project Planning Specialist; un-gates T-016 / M5 / B9 for Coding |

Effort figures are **estimates** in person-hours for one engineer. They are not dates and not a commitment.

### Version history

| Version | Date (UTC) | Change |
| --- | --- | --- |
| 1.0 | (pack) | Approved development plan embedded in enablement pack. |
| 1.1 | 2026-11-30 | Stage 3 validation against requirements v1.1 and architecture v1.1: confirmed modules, tasks, dependencies, sequence, milestones, and export-only MVP; Import gated as B9 / FEAT-020 / T-016; closed owner-resolved open questions; mapped milestones to coding batches B1–B8 / B9. No task-graph redesign. |
| 1.2 | 2026-11-30 | Import enablement delta against requirements v1.2 and architecture v1.2: owner approved B9; ADR-003 gate lifted; schedule T-016 / FEAT-020 / M5 with dependencies on existing `parseExport` / `replaceLibrary`; AC-027–AC-029 (+ EC-022 / EC-027) verification package; handoff to Coding. No task-graph redesign. |

## 1. Outcome

Build a local web workspace Venky opens directly in a desktop browser. Notes stay in IndexedDB for `http://127.0.0.1`. The owner can create, edit, delete, categorize, search, pin, and review recent notes, and can download a version-1 JSON backup. There is no account, no notes API, and no cloud sync.

The first usable build (Must set / export-only MVP) **shipped** and Stage 8 cleared. **Import (FR-012) is now the next scheduled release** — owner-approved, ADR-003 gate lifted (architecture v1.2), Planning schedules **B9 / FEAT-020 / T-016** for Coding.

## 2. MVP (shipped)

**Goal:** One owner can capture and retrieve personal notes on their machine, including a local export file, with behavior checked against the Must acceptance criteria.

Included: FEAT-001 through FEAT-019 and tasks T-001 through T-015 (coding batches **B1–B8**). **Status: done** on merged `main` (Stage 8 Ready for local ship).

The owner can:

- Open the app on loopback with no login
- Create, edit, and delete notes (delete asks for confirm)
- Set or clear one category and filter by that exact label
- Search title and body as a literal substring, combined with the category filter
- Pin notes and switch between Library order and Recent order
- See empty, no-results, validation, and write-failure states
- Keep the last successful save across reload
- Download `personal-notes-export.json` (`format_version` 1), including an empty library
- Use the keyboard for those actions
- Run the app from local files while the machine has no external network

`parseExport` and `replaceLibrary` were built and unit-tested in the MVP so the schema and the transaction exist. The Import control remains hidden (`IMPORT_ENABLED = false`) until Coding executes **B9 / FEAT-020 / T-016** (now **approved to start**).

## 3. Next release (Import) and later

| Feature | Title | Note |
| --- | --- | --- |
| FEAT-020 | Import and replace | Should (FR-012, US-010). Task **T-016** / coding batch **B9** / milestone **M5**. **Owner-approved; ADR-003 gate lifted.** Coding may start now. A valid file replaces the whole library after confirm (not merge). Depends on existing `parseExport` (T-004) and `replaceLibrary` (T-005/T-006). |
| FEAT-021 | Rich text or Markdown | Out of the approved PRD. Plain text stays until a new requirements change. |
| FEAT-022 | Accounts, sync, sharing, attachments | Out of v1 (BR-014). A multi-user or hosted product needs a new architecture. The enterprise label does not authorize this work. |

## 4. Modules

Architecture v1.2 (unchanged modules from v1.1) names four runtime modules (Workspace UI, Session state, Domain, NotesRepository). This plan adds **MOD-HOST** for scaffold, CSP, and run notes — toolchain work that is not a fifth runtime layer.

| ID | Name | Architecture mapping | Responsibility |
| --- | --- | --- | --- |
| MOD-HOST | App host | Deployment / ADR-007 / ADR-004 | Vite + React + TypeScript scaffold, loopback scripts, production CSP, run notes |
| MOD-DOMAIN | Domain | Domain | Note shape, VR-001–VR-011, `selectVisible`, sort, `buildExport`, `parseExport` |
| MOD-REPO | Notes repository | NotesRepository | Only IndexedDB writer. Load, create, update content, set pin, delete, replace, reset |
| MOD-SESSION | Session state | Session state | Draft, dirty flag, query, category filter, Library vs Recent. Dropped on reload |
| MOD-UI | Workspace UI | Workspace UI | Single screen: toolbar, list, editor, confirms, banners, keyboard access |

Suggested layout (a plan, not existing files; coding-plan may expand UI file splits):

```text
src/domain/note.ts
src/domain/validate.ts
src/domain/query.ts
src/domain/exportDocument.ts
src/persistence/NotesRepository.ts
src/persistence/indexedDbNotesRepository.ts
src/session/sessionState.ts
src/ui/Workspace.tsx
src/main.tsx
```

UI code calls `NotesRepository`. It does not open IndexedDB itself.

## 5. Features

| ID | Title | Module | MVP | Traces to |
| --- | --- | --- | --- | --- |
| FEAT-001 | Loopback app shell | MOD-HOST | yes | NFR-005, NFR-009, ADR-007 |
| FEAT-002 | Note validation | MOD-DOMAIN | yes | FR-016, VR-001–VR-007 |
| FEAT-003 | Search, category match, and sort | MOD-DOMAIN | yes | FR-004, FR-006, FR-007, FR-009, BR-004–BR-008 |
| FEAT-004 | Version-1 export document | MOD-DOMAIN | yes | FR-011, NFR-012, ADR-006 |
| FEAT-005 | IndexedDB repository | MOD-REPO | yes | FR-010, NFR-003, NFR-006, ADR-005 |
| FEAT-006 | Session state | MOD-SESSION | yes | FR-015, EC-015, EC-016 |
| FEAT-007 | Create a note | MOD-UI | yes | FR-001, US-001 |
| FEAT-008 | Edit and unsaved-change guard | MOD-UI | yes | FR-002, FR-015, FR-018, US-002 |
| FEAT-009 | Delete after confirm | MOD-UI | yes | FR-003, US-003 |
| FEAT-010 | One category and filter | MOD-UI | yes | FR-005, FR-006, US-004, US-008 |
| FEAT-011 | Search in the workspace | MOD-UI | yes | FR-007, US-005 |
| FEAT-012 | Pin and unpin | MOD-UI | yes | FR-008, US-006 |
| FEAT-013 | Recent view | MOD-UI | yes | FR-009, US-007 |
| FEAT-014 | Library, empty, and no-results | MOD-UI | yes | FR-004, FR-013, FR-017, US-012 |
| FEAT-015 | Export download | MOD-UI | yes | FR-011, FR-014, US-009, INT-001 |
| FEAT-016 | Write failure and unreadable data | MOD-UI | yes | US-011, EC-020, EC-021 |
| FEAT-017 | Multi-tab last commit | MOD-UI | yes | EC-019 |
| FEAT-018 | Keyboard access | MOD-UI | yes | NFR-007 |
| FEAT-019 | Local security checklist | MOD-HOST | yes | NFR-001, NFR-002, NFR-011, ADR-004 |
| FEAT-020 | Import and replace | MOD-UI | no (next release) | FR-012, US-010, INT-002; B9 / T-016 — **approved to schedule** |
| FEAT-021 | Rich text or Markdown | MOD-UI | no | Deferred. Plain text is the v1 body. |
| FEAT-022 | Accounts, sync, sharing | MOD-HOST | no | BR-014, INT-003. Out of v1. |

## 6. Milestones

| ID | Title | Coding batches | Goal |
| --- | --- | --- | --- |
| M1 | Scaffold and domain | B1–B3 (T-001–T-004) | The app project boots on loopback. Pure validation, query, and export functions exist with unit tests written beside them. |
| M2 | Repository | B4 (T-005–T-006) | IndexedDB is the system of record. Commit, abort, replace, and unreadable-load tests are written. |
| M3 | Must workspace | B5–B7 (T-007–T-012) | The owner can capture, organize, find, pin, review, and export notes in one screen. |
| M4 | Verification | B8 (T-013–T-015) | UI tests map to Must AC ids. The ADR-004 checklist is filled in. MVP is the usable slice. |
| M5 | Import | B9 (T-016) | Restore from a version-1 file. **Approved to start** after shipped MVP + architecture ADR-003 gate lift. |

M1 through M4 are the MVP (**done** after B8 / T-015). M5 is **B9 / FEAT-020 / T-016** — next Coding work.

## 7. Tasks

Serial order is in section 8. Hours are estimates.

| ID | Milestone | Title | Depends on | Priority | Complexity | Hours (estimate) | Parallel | Modules |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-001 | M1 | Scaffold the local Vite app | — | must | low | 3 | no | MOD-HOST |
| T-002 | M1 | Note model and validators with unit tests | T-001 | must | medium | 6 | no | MOD-DOMAIN |
| T-003 | M1 | `selectVisible`, filter labels, and sort with unit tests | T-002 | must | medium | 5 | yes | MOD-DOMAIN |
| T-004 | M1 | `buildExport` and `parseExport` with unit tests | T-002 | must | medium | 5 | yes | MOD-DOMAIN |
| T-005 | M2 | IndexedDB `NotesRepository` | T-002 | must | high | 8 | yes | MOD-REPO |
| T-006 | M2 | Repository failure and transaction tests | T-005 | must | medium | 6 | yes | MOD-REPO |
| T-007 | M3 | Workspace shell and session state | T-003, T-005 | must | medium | 6 | yes | MOD-UI, MOD-SESSION |
| T-008 | M3 | Create, edit, validation, timestamps, unsaved guard | T-007 | must | high | 8 | no | MOD-UI, MOD-SESSION, MOD-DOMAIN, MOD-REPO |
| T-009 | M3 | Delete, category, filter, search, pin, Recent | T-008 | must | high | 10 | no | MOD-UI, MOD-SESSION, MOD-DOMAIN |
| T-010 | M3 | Export download and error / unreadable / reset UI | T-004, T-006, T-007 | must | medium | 5 | yes | MOD-UI, MOD-DOMAIN, MOD-REPO |
| T-011 | M3 | Multi-tab `BroadcastChannel` behavior | T-005, T-009 | must | medium | 4 | no | MOD-UI, MOD-REPO |
| T-012 | M3 | Keyboard access and narrow layout | T-009, T-010 | must | medium | 4 | no | MOD-UI |
| T-013 | M4 | UI tests mapped to Must AC ids | T-011, T-012 | must | high | 8 | no | MOD-UI, MOD-DOMAIN, MOD-REPO |
| T-014 | M4 | ADR-004 security checklist on the production build | T-013 | must | low | 3 | no | MOD-HOST, MOD-UI |
| T-015 | M4 | Local run notes for the MVP slice | T-014 | must | low | 2 | no | MOD-HOST |
| T-016 | M5 / B9 | Import control, confirm, and replace | T-004, T-006, T-015 (all Verified) | should | medium | 6 | no | MOD-UI, MOD-DOMAIN, MOD-REPO |

### T-001 — Scaffold the local Vite app

Create the TypeScript, React 18, and Vite project. Add Vitest, Testing Library, and `fake-indexeddb`. Serve the dev server and preview on `127.0.0.1`. Ship plain CSS from the app origin. Add no application server, notes route, service worker, or product SDK.

Done when:

- The project is a static SPA toolchain aimed at loopback.
- Test tooling can import domain modules and a fake IndexedDB.
- No notes HTTP client exists in the scaffold.

### T-002 — Note model and validators

Implement `Note` and `NoteDraft`. Enforce VR-001 through VR-007 with JavaScript string length. Title trims to 1–200. Body may be empty through 100,000 and keeps newlines. Category is null or one trimmed line of 1–40 with no newline or tab. `created_at` is immutable. On a local write, if the clock would put `updated_at` before `created_at`, store `created_at` as `updated_at`. Import validation must reject that case instead of clamping.

Done when unit tests cover EC-002, EC-004, EC-005, EC-006, EC-007, EC-008, and EC-025, and a failing validation throws before any repository call.

### T-003 — Query and sort

Implement pure `selectVisible(notes, query, category, view)` and the distinct category list (ascending code units, plus All).

- Category filter is exact and case-sensitive.
- Query is trimmed, capped at 200 characters, and matched as a case-insensitive literal substring of title or body.
- An empty query does not filter text.
- Category text is not a search field.
- Library order is pinned, then `updated_at` descending via `Date.parse`, then title ascending, then id ascending.
- Recent order is `updated_at` descending with the same ties. Pin stays visible and does not change that order.

Done when unit tests cover AC-011 through AC-018 and AC-020 through AC-024 at the function level, plus EC-009, EC-010, EC-011, EC-012, EC-014, and EC-026.

### T-004 — Export document

Implement `buildExport` and `parseExport`. Envelope is `format: "personal-notes-export"`, `format_version: 1`, `exported_at`, and `notes`. Parser accepts only that format and numeric version 1. Unknown keys, duplicate ids, and any invalid note fail the whole file. A valid empty `notes` array succeeds. Parser has no storage side effect.

Done when unit tests cover AC-025 at the document level, AC-028 at the parser level, and EC-001 / EC-022 for the empty valid file versus invalid JSON.

### T-005 — IndexedDB repository

Database `personal-notes`, version 1, object store `notes`, key `id`. Implement the architecture `NotesRepository` interface.

- `loadLibrary` returns valid notes, or readable notes plus `unreadable_local_data`. It never invents notes.
- `create` assigns `crypto.randomUUID()`, `created_at`, and `updated_at`.
- `updateContent` writes title, body, category, and a new `updated_at`, and copies stored `pinned` and `created_at`.
- `setPinned` writes pin and `updated_at`, and copies stored content and `created_at`.
- `delete` removes one id.
- `replaceLibrary` clears and puts inside one readwrite transaction. Abort leaves the previous store.
- `resetLibrary` clears after the caller has already confirmed.
- `QuotaExceededError` and aborted transactions reject. Callers must not treat rejection as success.

### T-006 — Repository tests

Use `fake-indexeddb`. Cover reload of a committed note, pin versus content read-modify-write, delete, replace abort keeping the previous store, empty replace, reset, quota or aborted write, and a store that mixes valid and invalid records.

Done when tests are mapped to AC-002, AC-019, AC-030, EC-020, and EC-021. This plan does not record those tests as passed.

### T-007 — Workspace shell and session state

One screen, no router, no login. On load, read the library through the repository. Session state holds the open draft, dirty flag, query, category filter, and Library versus Recent. That session state is allowed to disappear on reload.

Regions: toolbar, list (title, category or Uncategorized, pin, `updated_at`; bodies stay out of the row), editor, dialogs, banners.

Done when an empty library shows a create action (AC-031) and a saved library opens with no identity step (AC-032).

### T-008 — Create and edit

A new note has no id until the first successful create. Title, body, and category share Save and mark the draft dirty. Invalid fields show a message and leave the previous note unchanged. `created_at` stays fixed. `updated_at` moves on a successful content save. Switching notes or starting another draft while title, body, or category is dirty asks to save, discard, or cancel.

Done when AC-001, AC-002, AC-003, AC-004, and AC-005 are observable in the UI, including a reload of a saved note.

### T-009 — Organize and find

- Delete asks for confirm. Cancel leaves the note. Confirm removes it from library, search, filters, and Recent, including after reload. A dirty editor is discarded on confirmed delete.
- One category field. Clearing stores null. Relabeling one note leaves other notes alone. The filter list drops a label when no note still uses it. `Work` and `work` stay distinct.
- Search and category filter call `selectVisible`. No-results keeps stored notes.
- Pin on a saved note calls `setPinned` immediately and bumps `updated_at`. Unsaved title, body, and category stay dirty. Pin on an unsaved draft waits for the first save.
- Library and Recent use the domain sort. Pin marker stays visible in Recent.

Done when AC-006 through AC-024 are observable.

### T-010 — Export and failure UI

Export downloads UTF-8 `personal-notes-export.json` and does not upload note content. An empty library still downloads a valid envelope with `"notes": []`. A rejected write shows an error and does not claim success. Unreadable local data shows an error, keeps the readable subset available to export, and offers reset only after confirm.

Done when AC-025, AC-026, and AC-030 are observable, and EC-001, EC-020, and EC-021 have a UI path.

This task may proceed beside T-008 and T-009 when export and banners live in their own components. If they share one `Workspace` file, run T-010 after T-009.

### T-011 — Multi-tab

After each committed write, post on `BroadcastChannel("personal-notes")`. A clean editor reloads the list. A dirty editor shows that a newer save exists and leaves draft fields unchanged. Last successful transaction wins. There is no merge UI.

Done when EC-019 is observable across two tabs on the same origin.

### T-012 — Keyboard and narrow layout

Native controls with accessible names for search, category, Library, Recent, New, Save, Delete, Pin, and Export. Confirms are modal dialogs. Escape and Cancel leave data unchanged. The same actions remain available in a narrow window.

### T-013 — UI tests for Must criteria

Add Testing Library tests mapped to AC-001 through AC-026 and AC-030 through AC-033. Include reload, empty library, failed write, no-results, and offline loopback behavior (no note-bearing network call). Import criteria AC-027 through AC-029 stay with T-016.

Done when each of those AC ids is named on a test. This plan does not mark any test passed.

### T-014 — Security checklist

On the production build, record the ADR-004 check:

- Production CSP is `default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'`.
- Vite HMR may use a local websocket in dev only.
- The app has no notes API, telemetry of note content, or account service.
- Note text is absent from URLs and production logs.
- Delete and local reset ask for confirm.
- The checklist adds no login and claims no compliance certification.

Done when the checklist is written against the build. It has not been executed by this plan.

### T-015 — MVP run notes

Document how the owner starts `vite` and `vite preview` on `127.0.0.1`, that IndexedDB for that origin is the library, that `file://` is unsupported, and that Import is hidden. State that export is the backup the owner copies.

### T-016 — Import (next release) — B9 / FEAT-020 / M5

**Start criteria (met):** Owner approved Import (PNM-14); requirements **v1.2**; architecture **v1.2** (ADR-003 Import UI gate lifted); MVP T-001–T-015 / B1–B8 Verified on `main`; this Planning delta schedules Coding.

**Do not redesign.** Reuse existing contracts already on `main`:

| Prerequisite | Task | Status | Role in B9 |
| --- | --- | --- | --- |
| `parseExport` (+ SEC-003 caps) | T-004 | Verified | Fail-closed parse before any store write (AC-028) |
| `replaceLibrary` (+ abort/empty tests) | T-005 / T-006 | Verified | Single readwrite replace after confirm (AC-027); abort leaves prior store |
| ConfirmDialog + Toolbar Import stub | T-007–T-010 | Verified | Reuse confirm UX; flip `IMPORT_ENABLED` |
| MVP run notes / security checklist | T-014 / T-015 | Verified | Update run notes: Import is available (no longer hidden) |

**Coding sequence (single package WP-9 / B9 — serial):**

1. Set `IMPORT_ENABLED = true` (local constant; no remote flag).
2. Wire toolbar Import → `<input type="file" accept="application/json,.json">` → read UTF-8 text.
3. Call `parseExport`. On failure: error banner; library and dirty draft unchanged (AC-028; SEC-003 caps retained).
4. On success: ConfirmDialog for **full library replace** (BR-012, NFR-008). Cancel → call nothing (AC-029; EC-027 cancel path).
5. Confirm → `replaceLibrary(notes)` once. On commit: refresh library; discard dirty draft (EC-027); clear selection if prior id absent. On abort/quota: error; previous store intact.
6. Valid empty `notes: []` replaces with nothing only after confirm (EC-022).
7. Keyboard / accessible name for Import (NFR-007); update README/run notes (Import no longer hidden).
8. UI tests named **AC-027**, **AC-028**, **AC-029** (plus EC-022 / EC-027 coverage). Do not loosen `parseExport` / `replaceLibrary` contracts.

**Out of scope for T-016:** merge-import, rich text, new modules, stack change, accounts/sync, cloud deploy.

Done when AC-027, AC-028, and AC-029 are observable and covered by tests. This plan does **not** mark those tests passed. After Coding B9: Review → Test → Security → Release for the Import-enabled build.

## 8. Implementation order

Execute in this order when one person is building (matches architecture §20 and coding batches B1–B9):

1. T-001 (B1) — **done**
2. T-002 (B2) — **done**
3. T-003 (B3) — **done**
4. T-004 (B3) — **done** (`parseExport` Verified)
5. T-005 (B4) — **done** (`replaceLibrary` Verified)
6. T-006 (B4) — **done**
7. T-007 (B5) — **done**
8. T-008 (B5) — **done**
9. T-009 (B6) — **done**
10. T-010 (B6) — **done**
11. T-011 (B7) — **done**
12. T-012 (B7) — **done**
13. T-013 (B8) — **done**
14. T-014 (B8) — **done**
15. T-015 (B8) — **done** (MVP / Stage 8 cleared)
16. T-016 (B9) — **next; approved to start** (Import enablement)

`from` depends on `to` in the dependency list. The graph has no cycles. No dependency-order change in this Import delta (v1.2): T-016 still depends on T-004, T-006, and T-015.

```mermaid
flowchart LR
  T001[T-001] --> T002[T-002]
  T002 --> T003[T-003]
  T002 --> T004[T-004]
  T002 --> T005[T-005]
  T005 --> T006[T-006]
  T003 --> T007[T-007]
  T005 --> T007
  T007 --> T008[T-008]
  T008 --> T009[T-009]
  T004 --> T010[T-010]
  T006 --> T010
  T007 --> T010
  T009 --> T011[T-011]
  T005 --> T011
  T009 --> T012[T-012]
  T010 --> T012
  T011 --> T013[T-013]
  T012 --> T013
  T013 --> T014[T-014]
  T014 --> T015[T-015]
  T015 --> T016[T-016]
  T004 --> T016
  T006 --> T016
```

## 9. Parallel work

Parallel tasks still wait for their foundation dependencies.

| Window | Tasks | Condition |
| --- | --- | --- |
| After T-002 | T-003, T-004, T-005 | Separate folders: query, export, persistence |
| After T-003 and T-005 | T-006 and T-007 | Repository tests beside the shell |
| After T-004, T-006, and T-007 | T-010 beside T-008 then T-009 | Only when export and banners are separate components |

T-001, T-002, T-008, T-009, T-011, T-012, T-013, T-014, T-015, and T-016 stay serial.

## 10. Estimates

| Slice | Tasks | Hours (estimate) |
| --- | --- | --- |
| M1 Scaffold and domain | T-001–T-004 | 19 |
| M2 Repository | T-005–T-006 | 14 |
| M3 Must workspace | T-007–T-012 | 37 |
| M4 Verification | T-013–T-015 | 13 |
| MVP total | T-001–T-015 | 83 |
| M5 Import | T-016 | 6 |
| If import is approved | T-001–T-016 | 89 |

83 person-hours is about **10 to 12 focused days** for one engineer. That matches the PRD delivery label (a small personal build, days of focused work). It is an estimate until build time is actually spent.

## 11. Technical risks

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-001 | IndexedDB is tied to one browser profile and origin. Another browser, or a `file://` open, will not show the library. | Document loopback as the only supported origin in T-015. Export is the portable copy. |
| R-002 | Browser quota can reject a large library. NFR-006 is a goal, not a measurement. | Surface `QuotaExceededError`. Keep the previous transaction. Record any later measurement outside this plan. |
| R-003 | The 100 ms list target (NFR-004) is unverified at 1,000 notes with large bodies. | Keep search in memory and bodies out of list rows. If a later measurement misses the target, speed up the in-memory scan before adding a service or a stored index. |
| R-004 | The project card says enterprise. Extra services would break the local threat model. | Follow the small PRD. FEAT-022 stays unscheduled. |
| R-005 | Two tabs can overwrite one note. There is no merge. | T-011: last commit wins, and a dirty editor is left in place. |
| R-006 | Import replace can wipe the current library. | B9: validate the whole file (`parseExport` + SEC-003), then confirm, then one `replaceLibrary` transaction. Cancel and invalid paths leave the library unchanged. |
| R-007 | `fake-indexeddb` can disagree with Chrome or Firefox quota and abort behavior. | Repository tests use the fake. AC-030 and EC-020 also need one check in the owner’s browser during T-013. |
| R-008 | A strict production CSP blocks Vite HMR if it is applied to the dev server. | Use the strict `connect-src 'none'` policy on the production build only. |
| R-009 | PRD section 10 contradictions rendered as `[object Object]` and were not applied. | Owner confirmed: ignore. Build to requirements.md v1.1 and architecture.md v1.1 only. |
| R-010 | Client-clock timestamps can go backwards. | Clamp local `updated_at` up to `created_at`. Reject import files that fail VR-007. |

## 12. Acceptance criteria

A story is done when its criteria are observable. Writing a test is part of the task. This plan records no passed run.

| ID | Task | Criterion |
| --- | --- | --- |
| AC-001 | T-008 | A non-empty title and optional body, once saved, appear in the library. |
| AC-002 | T-008 | After reload, that note keeps title, body, category, and pin state. |
| AC-003 | T-008 | A blank or whitespace title is rejected with a visible message and creates no note. |
| AC-004 | T-008 | An edit saves new text and a later `updated_at`. `created_at` stays the same. |
| AC-005 | T-008 | Unsaved title, body, or category asks to save or discard before the draft is dropped. |
| AC-006 | T-009 | Confirmed delete removes the note from library, search, filters, and Recent after reload. |
| AC-007 | T-009 | Cancelled delete leaves content, pin, and category unchanged. |
| AC-008 | T-009 | One saved category label shows on the note and can filter the library. |
| AC-009 | T-009 | Clearing the category stores none and removes the note from that label’s filter. |
| AC-010 | T-009 | The editor stores at most one category label. |
| AC-011 | T-009 | A title substring search returns those notes. |
| AC-012 | T-009 | A phrase that exists only in a body returns that note. |
| AC-013 | T-009 | A query with no match shows no-results and keeps stored notes when cleared. |
| AC-014 | T-009 | Search is case-insensitive (`Launch Plan` matches `launch plan`). |
| AC-015 | T-009 | Search does not match the category label. |
| AC-016 | T-009 | Clearing the query restores the active category’s notes. |
| AC-017 | T-009 | Default library lists every pinned note above every unpinned note, newest `updated_at` first inside each group. |
| AC-018 | T-009 | A successful unpin leaves the pinned group. |
| AC-019 | T-009 | A pin survives reload. |
| AC-020 | T-009 | Recent lists the newest `updated_at` first. |
| AC-021 | T-009 | Saving a note in Recent moves it first when its `updated_at` is latest. |
| AC-022 | T-009 | Recent ignores pin for order and still shows the pin marker. |
| AC-023 | T-009 | A category filter lists only that exact label. |
| AC-024 | T-009 | Search plus category requires both to match. |
| AC-025 | T-010 | Export is UTF-8 JSON with `format` `personal-notes-export`, `format_version` 1, `exported_at`, and every note field. Empty library exports `notes: []`. |
| AC-026 | T-010 | Export is a local download. Note content is not uploaded. |
| AC-027 | T-016 | Confirmed import makes the library match the file, including ids and timestamps. |
| AC-028 | T-016 | Invalid JSON, wrong version, duplicate ids, or invalid notes leave the library unchanged and show an error. |
| AC-029 | T-016 | Cancelling import leaves the library unchanged. |
| AC-030 | T-010 | A rejected write shows an error, does not claim success, and leaves the last good copy after reload. |
| AC-031 | T-007 | An empty library shows an empty state and a create action. |
| AC-032 | T-007 | Saved notes open straight into the library with no login. |
| AC-033 | T-013 | Create, edit, search, pin, filter, and export complete against local data with no external network. |
| PAC-001 | T-001 | Scaffold targets loopback, TypeScript, React 18, Vite, Vitest, Testing Library, and fake-indexeddb, with no notes HTTP route. |
| PAC-002 | T-002 | Validators enforce VR-001–VR-007 and fail before a write. Unit tests cover the length and whitespace edge cases. |
| PAC-003 | T-003 | `selectVisible` implements literal search, exact category match, and both sort orders. |
| PAC-004 | T-004 | `buildExport` / `parseExport` implement the closed version-1 schema, including unknown keys and duplicate ids. |
| PAC-005 | T-005 | Repository methods use the architecture transactions. UI modules do not call IndexedDB directly. |
| PAC-006 | T-006 | Repository tests cover commit, read-modify-write, replace abort, quota or abort, and unreadable records. |
| PAC-007 | T-011 | A second tab reloads when clean and preserves a dirty draft while showing that a newer save exists. |
| PAC-008 | T-012 | Named controls and modal confirms are usable from the keyboard, including a narrow window. |
| PAC-009 | T-013 | Must AC ids AC-001–AC-026 and AC-030–AC-033 are named on UI tests. |
| PAC-010 | T-014 | The production CSP, no note-bearing network call, no note text in URLs or logs, and destructive confirms are recorded. No compliance claim. |
| PAC-011 | T-015 | Run notes name IndexedDB, loopback, and (pre-B9) a hidden Import control. After B9, run notes state Import is available. |
| PAC-012 | T-016 / B9 | Import UI enabled (`IMPORT_ENABLED = true`); file → `parseExport` → confirm → `replaceLibrary`; tests named AC-027–AC-029 (+ EC-022 / EC-027). No merge-import; SEC-003 caps retained. |

## 13. Assumptions

- Audience is Venky only. The project-card line about students and professionals is superseded for v1.
- Complexity for planning is **small**. The enterprise field is metadata only (owner-confirmed 2026-11-30).
- Export-only MVP shipped (T-001–T-015 / B1–B8). **Import is approved and scheduled** as **B9 / FEAT-020 / T-016** (ADR-003 gate lifted; architecture v1.2 on `main`).
- Stack is the architecture v1.2 choice (unchanged from v1.1): TypeScript, React 18, Vite, IndexedDB `personal-notes` / `notes`. It is not a scope change.
- Length limits use JavaScript UTF-16 code units (owner-approved assumption).
- Category match stays case-sensitive. Import replaces the library and does **not** merge (BR-012 locked).
- Dirty state includes title, body, and category (FR-015 / AC-005). Confirmed import discards a dirty draft (EC-027). Pin on a saved note is its own write.
- After successful import, session chrome (search/filter/view) may remain; a selected id absent from the imported library must clear.
- SEC-003 parse caps (32 MiB / 5,000 notes / 32M field-sum) and SEC-001 id/timestamp caps remain mandatory on the Import path.
- PRD §10 `[object Object]` contradiction records are ignored; no extra constraints (owner-confirmed).
- Session UI state does not need to survive reload.
- One engineer. Hours are estimates.
- No market, budget, SLA, or compliance claim is added.
- This Import delta does not implement, test, security-clear, or deploy Import.

## 14. Open questions

### Resolved (owner / requirements v1.2 / architecture v1.2 — 2026-11-30)

- First usable build was **export-only MVP** (shipped / Stage 8 cleared). **Import UI approved** for B9 / FEAT-020 / T-016; ADR-003 gate lifted.
- PRD §10 `[object Object]` records: ignore; no extra constraints.
- Complexity = small; enterprise card label is metadata only.
- Plain text bodies; case-sensitive categories; replace-on-import (**not merge**); UTF-16 length units; dirty guard includes category; EC-027 dirty+import.

### Remaining (non-blocking for Coding)

- Exact desktop Chrome/Firefox version: none required beyond “current” on the owner’s machine (NFR-009). Escalate only if the owner later mandates a pin.

No planning blockers. Owner questions for this stage: **none**. Coding may start B9.

## 15. Implementer notes (project-plan.agent.md)

- You are implementing Personal Notes Manager from this plan. MVP `implementation_order` T-001 → T-015 / B1–B8 is **done**.
- **Next:** execute **B9 / FEAT-020 / T-016** (WP-9). Do not build FEAT-021 or FEAT-022.
- requirements.md **v1.2** wins on behavior. architecture.md **v1.2** wins on structure. This plan wins on task order and release cut. If requirements and architecture conflict, keep the required behavior and adjust the structure.
- B9 reuses `parseExport` and `replaceLibrary` — do not change their contracts or loosen SEC-003 / SEC-001 caps.
- UI code calls `NotesRepository`. It does not issue IndexedDB requests.
- Map Import UI tests to **AC-027, AC-028, AC-029** (and cover EC-022 / EC-027). A failed parse or aborted replace must show an error and must not report success.
- Keep the product local: one owner, IndexedDB, JSON file, loopback static files. No server, auth, sync, merge-import, or agent SDK.
- After B9 code lands: hand off to Review → Test → Security → Release. Do not mark Import security-cleared or deployed unless that work was actually run.
- This planning artifact is a roadmap. Producing the Import delta did not implement Import.

## 16. Execution honesty

This roadmap was validated Stage 3 (v1.1) against requirements/architecture v1.1, then updated for Import enablement (v1.2) against requirements **v1.2** and architecture **v1.2** (both on `main`). Export-only MVP is shipped and Stage 8 cleared. Import is **scheduled** for Coding B9 but is **not** implemented, UI-tested, security-cleared, or released by this document. Estimate totals are planning figures, not tracked time. No Import AC or PAC id is marked passed here.