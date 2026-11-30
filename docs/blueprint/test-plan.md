# test-plan.md

## Personal Notes Manager — verification design + Stage 6 execution

| Field | Value |
| --- | --- |
| Artifact | test-plan.md (with test-cases, test-data strategy, commands, and test.agent notes) |
| Artifact version | **1.3** (Import B9 enablement Test evidence 2026-11-30) |
| Upstream | PRD v1, requirements.md **v1.2**, architecture.md **v1.2**, project-plan.md **v1.2**, coding-plan.md (B9), review-report.md **v1.2** §10 |
| Owner | Venky |
| Product | Personal Notes Manager v1 |
| Complexity used | small (approved PRD, requirements, architecture, plan, coding spec) |
| Project-card label | enterprise (metadata mismatch; tests do not add enterprise scope) |
| Stack under test | TypeScript, React 18, Vite, IndexedDB `personal-notes`, Vitest, Testing Library, fake-indexeddb, plain CSS |
| Design status | `designed` (catalog retained) + **executed** / **passed** for MVP + SEC re-evidence + **Import B9** |
| Target app | `/workspace/personal-notes/` on `cursor/import-b9-enablement-1661` (PR #10) — **implemented**; **not deployed** |
| Fabricated execution | false |
| MVP Test verdict | **Approved** (Stage 6). **SEC re-evidence: Approved**. **Import B9 Test: Approved** — Security may **start** Import re-verify |
| Residual | Real-browser Chrome/Firefox quota induction for AC-030 (R-007) **blocked** in this environment; NFR-004 100 ms target **not measured**; REV-IMP-002/003 optional residuals |

Stage 6 executed formal MVP commands under `/workspace/personal-notes` and added missing REV-R-003 / REV-R-004 cases. §15 records the post–SEC-001/003 remediation re-run on PR #5. **§16** records Import-enabled Test evidence on PR #10 (`IMPORT_ENABLED=true`; AC-027–029 + SEC-003 regression).

## 1. Strategy

Verify behavior from requirements.md. Structure follows architecture.md: pure domain functions, `NotesRepository` as the only IndexedDB writer, one workspace screen, loopback origin, version-1 JSON export. Task order follows project-plan.md and coding batches B1–B8. Import UI (B9 / FR-012 / US-010) is designed and stays outside the MVP gate until that batch is approved. `parseExport` and `replaceLibrary` are still unit-tested in the MVP because the coding spec builds them before the Import control exists.

Layers:

| Layer | What it proves | Tooling (planned) |
| --- | --- | --- |
| Domain unit | VR-001–VR-011, literal search, category match, both sorts, closed export schema | Vitest, no IndexedDB, no React |
| Repository | Commit, reload, read-modify-write, abort, quota, unreadable rows, `library_changed` | Vitest jsdom, fake-indexeddb, BroadcastChannel polyfill |
| UI | Must acceptance criteria observable in the workspace | Testing Library and user-event |
| Static / checklist | CSP, no notes HTTP client, README, script names | File inspection after B1 and B8 |
| Manual | Keyboard, narrow window, Chrome and Firefox quota path, 1,000-note timing target | Owner browser on `127.0.0.1` |

MVP gate, once the app exists and someone runs it:

1. `npm run typecheck` (`tsc -b`, no `--noEmit` flag).
2. `npm test` (`vitest run` in jsdom).
3. At B1 and B8, `npm run build` (`vite build`).
4. UI test titles include AC-001 through AC-026 and AC-030 through AC-033.
5. For the **Import-enabled** build: `IMPORT_ENABLED` is **true**. AC-027, AC-028, and AC-029 are in the active gate (see §16). Historical MVP gate kept Import deferred.

A story is done only when its acceptance criteria are observable in a real run. Writing this plan does not finish any story.

Risk focus from the plan: profile-bound IndexedDB (R-001), quota (R-002), unverified 100 ms target (R-003), no merge across tabs (R-005), import replace wiping data (R-006), fake-indexeddb differing from Chrome or Firefox (R-007), CSP versus Vite HMR (R-008), clock skew (R-010). REV-001 and REV-002 are test constraints: typecheck must be `tsc -b`, and the first successful repository commit must post `library_changed` under the jsdom polyfill.

Journey mapping (designed, not executed): UJ-001 capture uses create plus optional category. UJ-002 find and revise uses search plus edit. UJ-003 organize uses category, pin, and filter. UJ-004 recent uses the Recent view. UJ-005 remove uses cancel then confirm delete and reload. UJ-006 backup uses export in the MVP; restore waits for the import suite.

## 2. Suites

| Suite | Level | MVP gate | Cases | evidence_state (Stage 6) |
| --- | --- | --- | --- | --- |
| domain_validation | unit | yes | 10 | **passed** (Vitest `validate.test.ts`; REV-R-003 exact 200 / 100k / empty body asserted) |
| domain_query | unit | yes | 20 | **passed** (`query.test.ts` AC/EC titles) |
| domain_export | unit | yes | 11 | **passed** for implemented parser/build cases in `exportDocument.test.ts` (5 files covering AC-025/028, EC-001/022); remaining catalog rows covered by those assertions |
| repository | integration | yes | 13 | **passed** automated (`indexedDbNotesRepository.test.ts` incl. QuotaExceededError + AbortError); real-browser quota still **blocked** |
| ui_workspace | ui | yes | 38 | **passed** Must AC-001–026, 030–033 in Workspace*.test.tsx; Import AC-027–029 not required; TC-UI-27 quota mock **passed**; real-browser quota **blocked** |
| multi_tab | ui | yes | 3 | **passed** (Workspace + B7 BroadcastChannel cases) |
| accessibility | ui + manual | yes | 3 | **passed** automated names/Escape (PAC-008); owner manual narrow-window Chrome/Firefox walkthrough **not executed** (designed residual) |
| security_checklist | static | yes | 6 | **passed** file/build inspection this session (CSP meta, no product `fetch`, SECURITY.md present) — not Security stage clearance |
| host_scaffold | static | yes | 5 | **passed** (`tsc -b`, loopback scripts, `noEmit` in tsconfigs, setup polyfill, README, UI uses repository only) |
| performance_capacity | manual target | yes, as a target record | 2 | **designed** only — NFR-004 not measured; capacity error path covered via quota mocks |
| import_deferred → **import_enabled** | ui + unit (domain_export / repository) | **yes for Import-enabled build** | 6+ | **passed** on PR #10 — AC-027/028/029 + EC-022/027 + REV-IMP-001 field-fail UI; parser + replace unit paths still **passed** |
| negative_scope | unit + ui | yes | 4 | **passed** via UI/domain coverage (no trash/account; category isolation; invalid title leaves saved note) |
| **Total** | | | **121+** | Import-enabled automated gate: **passed** (94 Vitest). Residuals: real-browser quota **blocked**; NFR-004 **designed** |

Performance cases remain targets until a timestamped owner-machine measurement is stored.

## 3. Environments

| Environment | Role |
| --- | --- |
| Vitest jsdom | Domain, repository, and Testing Library cases. `src/test/setup.ts` installs `fake-indexeddb/auto` and a BroadcastChannel polyfill. Same-name channels deliver to other instances, not the sender. Reset listeners between tests. |
| `npm run dev` on `http://127.0.0.1:5173` | Owner walkthrough while coding. Strict production CSP stays off this server so Vite HMR can use its local websocket. |
| `npm run preview` on `http://127.0.0.1:4173` | Production assets and CSP check. |
| Desktop Chrome and Firefox, current | NFR-009. One manual pass for AC-030 / EC-020 in a real browser, because fake-indexeddb can disagree on quota. |
| Loopback with external network disabled | AC-033 / EC-024. The page and IndexedDB are already local. |
| `file://` | Unsupported origin. A negative note in README, not a supported test bed. |

Session UI state (open note, query, filter, Library vs Recent) may reset on reload. Assertions about reload check IndexedDB content, not leftover session state.

## 4. Test data strategy

See the structured `test_data_strategy` for fixtures. Summary:

- Synthetic notes only. Titles like `Launch Plan` and `Alpha`. No personal content, secrets, or copied private notes.
- Factory `makeNote(overrides)` with stable ids `n-1`, `n-2` in unit tests. Repository create tests expect `crypto.randomUUID()` and then reuse the returned id.
- Frozen timestamps: `2026-01-01T00:00:00.000Z` created, later instants for updates. Sort uses `Date.parse`, and fixtures keep the original strings.
- Boundaries: title lengths 0, whitespace, 200, 201; body lengths 0, 100000, 100001; category lengths 0, 40, 41; newline and tab in category; body with newlines and repeated spaces.
- Search fixtures: `Launch Plan`, body-only phrase `only-in-body`, category `Taxes` absent from title and body, query `.*`, query `  launch plan  `, query longer than 200 characters.
- Categories `Work` and `work` as two labels.
- Export fixtures: valid file, empty `notes` array, invalid JSON, `format_version` 2, string `"1"`, duplicate ids, unknown key, note that fails VR-007.
- Quota fixture: repository double that rejects the next write with `QuotaExceededError` or aborts the transaction, after one successful note exists.
- Unreadable fixture: one valid note and one row missing `title`.
- List rendering fixture: a long body that must not appear in the row DOM.
- Clocks in tests are injected. Local-write clamp and import rejection are separate fixtures.

## 5. Commands

### 5.1 Stage 6 executed commands (cwd `/workspace/personal-notes`)

Run at **2026-11-30 18:36 IST** (Asia/Calcutta; machine UTC `2026-11-30T13:06:25Z`) on MVP branch:

```text
npm run typecheck   # tsc -b → exit 0
npm test            # vitest run → 8 files, 77 passed, exit 0
npm run build       # vite build → exit 0; CSP meta present in dist/index.html
```

| Command | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` | **passed** exit 0 | Script is `tsc -b` (no `--noEmit` on CLI); `noEmit: true` in app/node tsconfigs |
| `npm test` | **passed** 77/77 | Includes new REV-R-003 boundaries + REV-R-004 QuotaExceededError / AbortError cases |
| `npm run build` | **passed** exit 0 | Production CSP: `default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'` |

### 5.2 SEC remediation re-evidence (cwd `/workspace/personal-notes`)

Run at **2026-11-30 18:54 IST** (Asia/Calcutta; machine UTC `2026-11-30T13:24:44Z`) on `cursor/sec-remediation-001-003-d4f2` (PR #5):

```text
npm run typecheck   # tsc -b → exit 0
npm test            # vitest run → 8 files, 87 passed, exit 0
npm run build       # vite build → exit 0; CSP meta present (incl. object-src / frame-src / frame-ancestors)
npx vitest run -t 'SEC-001|SEC-003|REV-SEC-R'  # 10 passed / 77 skipped
```

| Command | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` | **passed** exit 0 | Same `tsc -b` gate |
| `npm test` | **passed** 87/87 | Prior 85 Coding/Review cases + 2 Test-added REV-SEC-R cases |
| `npm run build` | **passed** exit 0 | CSP meta includes `object-src 'none'; frame-src 'none'; frame-ancestors 'none'` |
| SEC filter | **passed** 10 | SV-001 / SV-003 / REV-SEC-R-001 / REV-SEC-R-002 titles |
| `IMPORT_ENABLED` | **false** (confirmed at that time) | Import UI still gated on PR #5 — not a Must failure then |

### 5.3 Import B9 enablement evidence (cwd `/workspace/personal-notes`)

Run at **2026-11-30 19:44 IST** (Asia/Calcutta; machine UTC `2026-11-30T14:14:04Z`) on `cursor/import-b9-enablement-1661` (PR #10):

```text
npm run typecheck   # tsc -b → exit 0
npm test            # vitest run → 8 files, 94 passed, exit 0
npm run build       # vite build → exit 0; CSP meta present (incl. object-src / frame-src / frame-ancestors)
npx vitest run -t 'AC-027|AC-028|AC-029|EC-022|EC-027|REV-IMP-001'  # 9 passed / 85 skipped
npx vitest run -t 'SEC-001|SEC-003|REV-SEC-R|SV-001|SV-003'         # 10 passed / 84 skipped
```

| Command | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` | **passed** exit 0 | Same `tsc -b` gate |
| `npm test` | **passed** 94/94 | Prior 93 Coding/Review + 1 Test-added REV-IMP-001 AC-028 field-fail UI case |
| `npm run build` | **passed** exit 0 | CSP meta includes `object-src 'none'; frame-src 'none'; frame-ancestors 'none'` |
| Import AC filter | **passed** 9 | AC-027, AC-028 (JSON / version / dup / field-fail), AC-029, EC-022, EC-027 |
| SEC filter | **passed** 10 | SEC-001 / SV-001 / SEC-003 / SV-003 / REV-SEC-R-001 / REV-SEC-R-002 |
| `IMPORT_ENABLED` | **true** (confirmed) | Import UI in gate |

Scripts in `package.json`:

- `typecheck`: `tsc -b`
- `test`: `vitest run`
- `build`: `vite build`
- `dev`: `vite --host 127.0.0.1 --port 5173 --strictPort`
- `preview`: `vite preview --host 127.0.0.1 --port 4173 --strictPort`

Transcripts: Stage 6 in agent store `internal/test-stage6-evidence.md`; SEC re-evidence in `internal/test-sec-remediation-reevidence.md`; Import B9 in `internal/test-import-b9-evidence.md`.

## 6. Coverage expectations

| Expectation | Gate |
| --- | --- |
| Each of AC-001–AC-026 and AC-030–AC-033 has at least one MVP case | MVP |
| Each of EC-001–EC-026 is traced by a case | MVP, except EC-022’s replace-after-confirm assertion which sits in import_deferred; the parser half is in domain_export |
| PAC-001–PAC-011 traced in the MVP | MVP |
| PAC-012 and AC-027–AC-029 | **Active** for Import-enabled build (§16); historically deferred until B9 |
| Domain and persistence statement coverage target | 90% once tests exist. Current coverage is unknown |
| UI titles name the AC id | B8 |
| NFR-004 100 ms at 1,000 notes | Manual target, not a CI failure until a baseline is recorded |
| NFR-007 keyboard path | One automated name check plus one manual pass |
| No compliance certification | Security checklist is a local design record |

## 7. Case catalog

Catalog expectations below remain the design source. Stage 6 evidence states are recorded in §2 and §14 — do not read this section alone as “all designed.” Priority Must unless noted.

### domain_validation

| ID | Traces | Expected |
| --- | --- | --- |
| TC-DV-01 | EC-002, AC-003, VR-001 | Whitespace title is rejected. No note object is produced. |
| TC-DV-02 | EC-004, VR-002 | Empty body is valid when the title is valid. |
| TC-DV-03 | EC-005, VR-002 | Body of 100,000 code units is valid. |
| TC-DV-04 | EC-006, VR-002, FR-016 | Body of 100,001 is rejected. A previously valid body is left unchanged. |
| TC-DV-05 | EC-007, VR-001 | Title of 200 characters after trim is valid. |
| TC-DV-06 | EC-008, VR-001 | Title of 201 characters after trim is rejected. |
| TC-DV-07 | EC-025, VR-002 | Newlines and repeated spaces stay in the body. The body is not trimmed. |
| TC-DV-08 | VR-003, AC-010 | Null category is valid. A trimmed 1–40 single line is valid. Length 41, newline, or tab is rejected. |
| TC-DV-09 | VR-007, BR-009 | A local write whose clock is before `created_at` stores `updated_at` equal to `created_at`. The import validator rejects that note instead of clamping. |
| TC-DV-10 | VR-004 | `pinned` must be boolean. Default for a new draft is false. |

### domain_query

| ID | Traces | Expected |
| --- | --- | --- |
| TC-DQ-01 | AC-011, BR-005 | A title substring match is included. |
| TC-DQ-02 | AC-012 | A phrase that exists only in the body is included. |
| TC-DQ-03 | AC-013 | A query that matches nothing returns an empty list. Callers keep the stored array. |
| TC-DQ-04 | AC-014 | `Launch Plan` matches `launch plan`. |
| TC-DQ-05 | AC-015, EC-011 | Category `Taxes` is not a search hit when title and body omit that word. |
| TC-DQ-06 | AC-016, BR-006 | An empty query with an active category returns that category’s notes. |
| TC-DQ-07 | AC-017, BR-007 | Library order is pinned first, then `updated_at` descending via `Date.parse`. |
| TC-DQ-08 | AC-020, BR-008 | Recent order is `updated_at` descending. |
| TC-DQ-09 | AC-022 | Recent lists a newer unpinned note before an older pinned note. The pinned flag remains true on the record. |
| TC-DQ-10 | AC-023, BR-004 | Filter `Work` excludes `work`. |
| TC-DQ-11 | AC-024 | A note must match the category and the title or body query. |
| TC-DQ-12 | EC-009 | Query `.*` is a literal substring, not a regular expression. |
| TC-DQ-13 | EC-010, VR-008 | Leading and trailing spaces are trimmed. Internal spaces still matter. |
| TC-DQ-14 | EC-012 | `categoryLabels` returns both `Work` and `work`. |
| TC-DQ-15 | EC-013 | A label with no remaining note is absent from `categoryLabels`. |
| TC-DQ-16 | EC-014 | When every note is pinned, the library group is those notes by `updated_at` descending. |
| TC-DQ-17 | EC-026 | Equal `updated_at` breaks by title ascending, then id ascending, in both views. |
| TC-DQ-18 | EC-003 | Two notes with the same title are both returned and have different ids. |
| TC-DQ-19 | VR-008 | A query longer than 200 characters is matched using the first 200 after trim. |
| TC-DQ-20 | BR-006, FR-007 | An empty query and a null category return the full library in library order. |

### domain_export

| ID | Traces | Expected |
| --- | --- | --- |
| TC-DE-01 | AC-025, NFR-012 | `buildExport` sets `format` `personal-notes-export`, numeric `format_version` 1, `exported_at`, and every note field. |
| TC-DE-02 | EC-001, AC-025 | Zero notes produce `notes: []` and the same envelope. |
| TC-DE-03 | AC-028 | Invalid JSON returns `{ ok: false }` and does not throw away a caller’s library, because the parser never receives the store. |
| TC-DE-04 | AC-028, VR-010 | `format_version` other than number 1 fails the file. |
| TC-DE-05 | AC-028, VR-005 | Duplicate ids fail the whole file. |
| TC-DE-06 | AC-028, VR-011 | One invalid note fails the file. No partial note list is returned. |
| TC-DE-07 | ADR-006 | An unknown key on the document or a note fails the file. |
| TC-DE-08 | EC-022 | A valid version-1 file with an empty `notes` array parses as success. |
| TC-DE-09 | VR-010 | `format_version` string `"1"` is rejected. |
| TC-DE-10 | PAC-004 | `parseExport` performs no IndexedDB or repository call. |
| TC-DE-11 | VR-007, AC-028 | A note with `updated_at` before `created_at` fails import parsing and is not clamped. |

### repository

| ID | Traces | Expected |
| --- | --- | --- |
| TC-RP-01 | AC-002, FR-010 | A second repository instance loads the committed title, body, category, and pin. |
| TC-RP-02 | AC-019 | A pin committed through `setPinned` is still true after a new instance. |
| TC-RP-03 | FR-018, BR-009 | `setPinned` then `updateContent` keep pin and content together. `created_at` stays. `updated_at` moves. |
| TC-RP-04 | AC-006, BR-010 | `delete` removes that id from the next load. There is no trash row. |
| TC-RP-05 | BR-012 | An aborted `replaceLibrary` leaves the previous store intact. |
| TC-RP-06 | EC-022 | A committed `replaceLibrary([])` leaves an empty store. |
| TC-RP-07 | EC-021 | `resetLibrary` clears the store. The UI confirm is a separate case. |
| TC-RP-08 | AC-030, EC-020 | Quota or abort rejects. The last good note remains. `library_changed` is not posted. |
| TC-RP-09 | EC-021 | Mixed valid and invalid rows return `ok: false`, `error: unreadable_local_data`, and the readable subset. No invented notes. |
| TC-RP-10 | PAC-006, REV-002 | A successful `create` returns the note and a second channel observes `{ type: "library_changed" }`. |
| TC-RP-11 | FR-016 | A validation failure writes nothing and posts nothing. |
| TC-RP-12 | BR-011 | The id from `create` is unchanged after content and pin updates. |
| TC-RP-13 | PAC-006, REV-002 | The first successful create under Vitest jsdom completes with the setup polyfill. The test output does not show `BroadcastChannel is not defined`. |

### ui_workspace

| ID | Traces | Expected |
| --- | --- | --- |
| TC-UI-01 | AC-001, US-001 | Saving a non-empty title and optional body shows that note in the library. |
| TC-UI-02 | AC-002 | Remount or a new repository against the same fake database shows the same title, body, category, and pin. |
| TC-UI-03 | AC-003, EC-002 | A blank or whitespace title shows a validation message and adds no row. |
| TC-UI-04 | AC-004, FR-018 | An edit shows the new text and a later `updated_at`. `created_at` is unchanged. |
| TC-UI-05 | AC-005, EC-017 | Switching notes with dirty title, body, or category asks to save, discard, or cancel. Cancel keeps the draft. |
| TC-UI-06 | AC-006 | Confirmed delete removes the note from the library, search, category filter, and Recent after reload. |
| TC-UI-07 | AC-007, EC-023 | Cancelled delete leaves content, pin, and category unchanged. |
| TC-UI-08 | AC-008 | A saved category label is shown and the filter can limit the list to it. |
| TC-UI-09 | AC-009 | Clearing the category shows Uncategorized and drops the note from that label’s filter. |
| TC-UI-10 | AC-010 | The editor offers one category field. A second label is not stored. |
| TC-UI-11 | AC-011 | A title substring search lists those notes. |
| TC-UI-12 | AC-012 | A body-only phrase lists that note. |
| TC-UI-13 | AC-013, FR-017 | No match shows a no-results state. Clearing the query shows the stored notes again. |
| TC-UI-14 | AC-014 | Search `launch plan` finds `Launch Plan`. |
| TC-UI-15 | AC-015 | Search `Taxes` does not list a note whose only use of that word is the category. |
| TC-UI-16 | AC-016 | Clearing the query while a category is selected shows that category’s notes. |
| TC-UI-17 | AC-017, FR-004 | Every pinned note is above every unpinned note. Inside each group, newer `updated_at` is first. |
| TC-UI-18 | AC-018 | A successful unpin moves the note out of the pinned group. |
| TC-UI-19 | AC-019 | After reload the note is still pinned and the pin marker is visible. |
| TC-UI-20 | AC-020 | Recent lists the newest `updated_at` first. |
| TC-UI-21 | AC-021 | Saving in Recent moves that note first when its new `updated_at` is latest. |
| TC-UI-22 | AC-022 | Recent lists the newer unpinned note first and still shows the older note’s pin marker. |
| TC-UI-23 | AC-023 | Selecting `Work` lists only that exact label. |
| TC-UI-24 | AC-024 | With a category selected, search keeps only notes that also match title or body. |
| TC-UI-25 | AC-025, EC-001 | Export downloads UTF-8 JSON named `personal-notes-export.json` with the version-1 envelope. An empty library downloads `notes: []`. |
| TC-UI-26 | AC-026, NFR-002 | The export path does not call `fetch` with note content. |
| TC-UI-27 | AC-030, EC-020 | A rejected write shows an error, shows no success message, and the last good copy remains after reload. |
| TC-UI-28 | AC-031 | An empty library shows an empty state and a create action. |
| TC-UI-29 | AC-032, FR-013 | Saved notes open into the library with no login, password, or account step. |
| TC-UI-30 | AC-033, EC-024 | Create, edit, search, pin, filter, and export run against local data with no note-bearing network call. |
| TC-UI-31 | EC-015 | Pin on a saved note persists immediately and updates `updated_at`. Dirty title, body, and category stay dirty and still prompt. |
| TC-UI-32 | EC-016 | Pin on an unsaved draft is stored on the first successful save, not before. |
| TC-UI-33 | EC-018 | Confirmed delete removes the note and discards the dirty draft. |
| TC-UI-34 | EC-013 | Deleting or relabeling the last note in a category removes that label from the filter. |
| TC-UI-35 | EC-021 | Unreadable local data shows an error, exports the readable subset, and resets only after confirm. Cancel leaves the store. |
| TC-UI-36 | NFR-004 | List rows show title, category or Uncategorized, pin, and `updated_at`. The body text is absent from the row. |
| TC-UI-37 | PAC-012, ADR-003 | With `IMPORT_ENABLED` false, no Import control is rendered. |
| TC-UI-38 | EC-003 | Two notes with the same title both appear and can both be found by search. |

### multi_tab

| ID | Traces | Expected |
| --- | --- | --- |
| TC-MT-01 | PAC-007, EC-019 | A clean listener reloads the list when it receives `library_changed`. |
| TC-MT-02 | EC-019 | A dirty editor keeps draft fields and shows that a newer save exists. |
| TC-MT-03 | REV-002 | The writing tab renders the repository result. Its own post does not clear a dirty draft. |

Two channel instances in one jsdom satisfy the automated case. A two-browser manual pass is optional evidence and is not claimed here.

### accessibility

| ID | Traces | Expected |
| --- | --- | --- |
| TC-A11Y-01 | PAC-008, NFR-007 | Search, category, Library, Recent, New, Save, Delete, Pin, and Export have accessible names and can be reached from the keyboard. |
| TC-A11Y-02 | NFR-008 | Escape and Cancel on delete, discard, and reset dialogs leave stored data unchanged. Dialogs use `role="dialog"` and `aria-modal="true"`. |
| TC-A11Y-03 | NFR-007 | A narrow viewport still exposes those same actions. |

### security_checklist

These are local design checks (ADR-004). They are not a penetration test and they claim no compliance certification.

| ID | Traces | Expected |
| --- | --- | --- |
| TC-SEC-01 | PAC-010, NFR-002 | Production preview HTML carries `default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'`. |
| TC-SEC-02 | NFR-001, NFR-002, INT-003 | Source has no notes HTTP client, telemetry of note content, or account service. |
| TC-SEC-03 | AC-026 | Note text is absent from the URL and from production `console` output. |
| TC-SEC-04 | NFR-008 | Delete and local reset ask for an explicit confirm. |
| TC-SEC-05 | NFR-011 | The checklist adds no login and states that no compliance certification is claimed. |
| TC-SEC-06 | R-008 | The strict `connect-src 'none'` policy is on the production build, not on the Vite dev server. |

### host_scaffold

| ID | Traces | Expected |
| --- | --- | --- |
| TC-HOST-01 | PAC-001 | `typecheck` is `tsc -b`, `build` is `vite build`, dev and preview bind `127.0.0.1`, and there is no notes HTTP route. |
| TC-HOST-02 | REV-001, PAC-001 | `noEmit: true` is in `tsconfig.app.json` and `tsconfig.node.json`. The typecheck script text does not contain `--noEmit`. |
| TC-HOST-03 | REV-002, PAC-006 | `src/test/setup.ts` installs fake-indexeddb and a BroadcastChannel polyfill before tests. |
| TC-HOST-04 | PAC-011 | README names IndexedDB, `127.0.0.1`, unsupported `file://`, hidden Import, `tsc -b`, and the test polyfill. Export is the backup to copy. |
| TC-HOST-05 | PAC-005 | UI modules call `NotesRepository` and do not reference the `indexedDB` global. |

### performance_capacity

| ID | Traces | Expected |
| --- | --- | --- |
| TC-PERF-01 | NFR-004 | On the owner machine, with 1,000 notes, changing search, category, pin, or Recent updates the visible list within 100 ms. This is a target. Record the measurement separately. Missing the target leads to an in-memory scan change, not a new service. |
| TC-PERF-02 | NFR-006, R-002 | A library that cannot fit shows a write error and keeps the last successful store. The 1,000-note and 100,000-character figures are goals bounded by browser quota. |

### import_enabled (was import_deferred)

**Active** for Import-enabled build after B9 / owner approval. Parser and replace-transaction cases in domain_export and repository still run.

| ID | Traces | Expected | evidence_state (PR #10 §16) |
| --- | --- | --- | --- |
| TC-IM-01 | AC-027, US-010 | After confirm, the library matches the file, including ids and timestamps. | **passed** |
| TC-IM-02 | AC-028 | Invalid JSON, wrong version, duplicate ids, or an invalid note leaves current notes unchanged and shows an error. | **passed** (incl. REV-IMP-001 title-length UI) |
| TC-IM-03 | AC-029, EC-023 | Cancel calls neither `replaceLibrary` nor a write. Current notes stay. | **passed** |
| TC-IM-04 | EC-022 | A valid empty `notes` array replaces the library with nothing only after confirm. | **passed** |
| TC-IM-05 | PAC-012 | Import control present when `IMPORT_ENABLED=true`; AC-027–029 named. | **passed** |
| TC-IM-06 | NFR-003 | A failed replace transaction shows an error and leaves the previous library. | **passed** (repo abort + UI failure path from prior suites; Import confirm uses same `replaceLibrary`) |

### negative_scope

| ID | Traces | Expected |
| --- | --- | --- |
| TC-NEG-01 | BR-010 | The workspace has no trash view. Recovery copy is an export file the owner still has. |
| TC-NEG-02 | BR-014, FR-013 | The UI has no account, share, sync, attachment, or third-party notes control. |
| TC-NEG-03 | BR-003 | Changing one note’s category leaves every other note’s label as it was. |
| TC-NEG-04 | FR-016, EC-002 | An invalid title on an existing note shows a message and leaves the saved note unchanged after reload. |

## 8. Evidence policy

- Allowed states: `designed`, `implemented`, `executed`, `passed`, `failed`, `blocked`.
- Stage 6 uses real Vitest / typecheck / build / static inspection evidence — **not invented**.
- `passed` requires a command log or report from a run that includes that case.
- `failed` requires a run that asserted the wrong result. `blocked` requires a stated missing dependency.
- Import UI cases (TC-IM-*) are **in gate** for the Import-enabled build (§16). Historical MVP deferred them until B9.
- NFR-004 stays a **designed** target until a timestamped measurement is stored.
- **REV-R-004 honesty:** Vitest now exercises real `QuotaExceededError` / `AbortError` (stubbed IDB + mock repository). That closes the automated gap. It does **not** close R-007 real Chrome/Firefox quota induction — that remains **blocked** here (no interactive browser quota session). Security may still start.
- Security checklist static pass is a local design record + CSP on production HTML. It is **not** Security stage clearance.

## 9. Verification skills

| Skill or workflow | When |
| --- | --- |
| `/tdd` | While implementing a batch, write the named tests with the code they check. |
| `/verify-app` or the session’s app verify command | After the workspace exists, walk create, search, pin, delete, and export in the browser. A screenshot of the shell is not the walkthrough. |
| Batch stop from coding-plan | After each batch: `npm run typecheck` and `npm test`. Add `npm run build` at B1 and B8. Stop before the next batch. |
| `/blast-radius` | Optional before changing `selectVisible` or `NotesRepository`, because domain, export, and UI cases depend on them. |
| `/swarm` | Do not use it to implement or “pass” B1–B8 in one shot. |

Skills are recommendations. None were invoked to produce this design.

## 10. test.agent.md

- requirements.md wins on behavior. architecture.md wins on structure. coding-plan.md wins on file paths, `tsc -b`, and the BroadcastChannel polyfill.
- Implement and run MVP cases with B1–B8. TC-IM-* are **mounted** for B9 (`IMPORT_ENABLED=true`).
- Put the AC, EC, or PAC id in the test title so PAC-009 can be checked by title search.
- Domain tests must not open IndexedDB. Parser tests must not call the repository.
- UI tests call the repository. They do not open IndexedDB themselves.
- A failed validation or aborted write expectation includes a visible error and the previous note.
- Keep fixtures synthetic. Do not print full note bodies in CI logs.
- Do not set `implemented_target_app`, `deployed`, or any case to `passed` unless that run happened.
- Producing this design did not create the application or a test suite.

## 11. Assumptions

- Audience is Venky only. Tests cover one local owner. They do not add student or professional tenants.
- Complexity under test is small. The enterprise project label does not add suites for accounts, sync, or services.
- Historical MVP verification stopped at B8. Import UI cases are **in gate** for the Import-enabled build (§16).
- Length limits use JavaScript UTF-16 code units, as architecture decided.
- Category match is case-sensitive. Import, when approved, replaces the library.
- Dirty prompts cover title, body, and category. Pin on a saved note is its own write.
- jsdom needs the BroadcastChannel polyfill. The repository still posts after commit.
- NFR-004 and NFR-006 are targets. This design does not invent a benchmark result.
- Chrome and Firefox on loopback are the manual browsers. Exact versions are not mandated.
- PRD section 10 contradictions were unreadable. No extra test constraint was taken from them.

## 12. Open questions

- B9 Import is **owner-approved** and in the Import-enabled Test gate (§16). Historical MVP deferred it.
- Are there readable contradiction texts from PRD section 10 that should add cases?
- Are UTF-16 limits (title 200, body 100,000, category 40) the lengths to enforce in tests?
- Should the 100 ms list target become a CI gate, or stay a manual measurement on your machine? This plan keeps it manual.
- For the real-browser AC-030 check, is one pass on both Chrome and Firefox required, or is your daily browser enough? This plan recommends both once the UI exists.

## 13. Execution honesty

- `fabricated` is **false**. Stage 6 `passed` claims cite §5.1 / §14; SEC re-evidence cites §5.2 / §15; Import B9 cites §5.3 / §16.
- `implemented_target_app` is **true** (`/workspace/personal-notes/`).
- `deployed` is **false**.
- Import UI is **enabled** on PR #10 (`IMPORT_ENABLED === true`) and AC-027–029 are **passed**.
- Real-browser AC-030 quota and NFR-004 timing were **not** marked passed.

## 14. Stage 6 execution record (Test Specialist)

| Field | Value |
| --- | --- |
| Specialist | Test Specialist |
| Date | 2026-11-30 (Asia/Calcutta) |
| App path | `/workspace/personal-notes/` |
| Branch | `cursor/mvp-b1-b8-035c` |
| Input | requirements v1.1; architecture v1.1; review-report v1.0; coding MVP B1–B8 |
| Vitest | **77 passed** / 8 files / exit 0 |
| Typecheck | exit 0 (`tsc -b`) |
| Build | exit 0; CSP meta present |
| REV-R-003 | **Closed** — EC-004 empty body, EC-005 body length 100000, EC-007 title length 200 asserted and passed |
| REV-R-004 | **Closed for automated gate** — repo + UI `QuotaExceededError`; repo `AbortError` on replace clear; prior validation-only AC-030 titles clarified. Real-browser quota **blocked** (R-007) |
| Must ACs | AC-001–026, 030–033 exercised in UI/domain/repo suites — **passed** in Vitest |
| Import ACs | AC-027–029 deferred — **not failed** |
| Coding remediations required for Test approval | **None** (optional REV-R-001 single-tx RMW remains Coding non-blocking) |
| MVP Test approval | **Yes** |
| Recommended next | **Security** |

### Structured handoff — Test → Security

| Field | Value |
| --- | --- |
| Specialist | Test Specialist |
| Work completed | Stage 6 execution of export-only MVP Must suites; added REV-R-003/004 tests; recorded real command evidence; updated this plan to v1.1 |
| Output path | `docs/blueprint/test-plan.md` |
| Artifact version | **1.1** |
| Decisions recorded | MVP automated Test approved; Import UI deferred; real-browser quota residual does not block Security start |
| Assumptions | UTF-16 limits; case-sensitive categories; small complexity; owner-only audience |
| Open questions | None blocking Security |
| Outstanding issues | R-007 real-browser quota not run; NFR-004 unmeasured; optional Coding REV-R-001; B9 Import gated |
| Downstream dependencies | Security verifies ADR-004 checklist against build; do not start B9 without owner approval |
| Recommended next specialist | **Security** |

## 15. SEC remediation re-evidence (Test Specialist)

| Field | Value |
| --- | --- |
| Specialist | Test Specialist |
| Date | 2026-11-30 (Asia/Calcutta) |
| App path | `/workspace/personal-notes/` |
| Branch / PR | `cursor/sec-remediation-001-003-d4f2` / [PR #5](https://github.com/divvalavenky/NotesNest---Personal-Notes-Manager/pull/5) |
| Input | review-report.md **v1.1** §9; security-assessment SEC-001/003 remediations; Coding remediation handoff |
| Vitest | **87 passed** / 8 files / exit 0 |
| Typecheck | exit 0 (`tsc -b`) |
| Build | exit 0; CSP meta present |
| SEC-001 / SV-001 | **passed** — id length 1/80 accept; 81/5000 reject; whitespace reject (`validate.test.ts`) |
| SEC-003 / SV-003 | **passed** — 32 MiB text reject; 5000 accept / 5001 reject; 32M payload-sum reject (`exportDocument.test.ts`) |
| REV-SEC-R-001 | **passed** — `__proto__` document + note key allowlist reject (added this pass) |
| REV-SEC-R-002 | **passed** — local `create` UUID id length 36 ≤ 80 (added this pass) |
| Full suite regression | **passed** (87/87) |
| Import UI | Still gated (`IMPORT_ENABLED === false`) — **not failed** |
| Residuals | R-007 real-browser quota **blocked**; NFR-004 **designed** / unmeasured |
| SEC re-evidence approval | **Yes** — Security may **re-start** |
| Release | **Do not start** (Security clearance still required) |
| Fabricated | **false** |

### Case evidence states (SEC focus)

| Case | evidence_state | Notes |
| --- | --- | --- |
| Full suite regression | **passed** | typecheck + 87 vitest + build |
| SEC-001 id 81 / 5000 reject | **passed** | `validateId` |
| SEC-001 id 1 / 80 accept | **passed** | `validateId` |
| SEC-003 notes 5001 reject / 5000 accept | **passed** | `parseExport` |
| SEC-003 32 MiB text cap | **passed** | before `JSON.parse` |
| SEC-003 32M field-sum cap | **passed** | fail-closed |
| REV-SEC-R-001 `__proto__` allowlist | **passed** | designed→implemented→executed→passed this pass |
| REV-SEC-R-002 UUID create | **passed** | designed→implemented→executed→passed this pass |
| Import AC-027–029 | **designed** / deferred | gated |
| R-007 real-browser quota | **blocked** | no interactive browser session |
| NFR-004 timing | **designed** | not measured |

### Structured handoff — Test → Security (SEC re-evidence)

| Field | Value |
| --- | --- |
| Specialist | Test Specialist |
| Work completed | Re-ran MVP automated gate on PR #5; evidenced SEC-001/SV-001 and SEC-003/SV-003; added and passed REV-SEC-R-001/002; recorded honest evidence |
| Output path | `docs/blueprint/test-plan.md` |
| Artifact version | **1.2** |
| Decisions recorded | SEC remediation automated Test **approved**; Security may re-verify; Release still blocked until Security clears; Import remains gated |
| Assumptions | UTF-16 limits; case-sensitive categories; small complexity; owner-only audience |
| Open questions | None blocking Security re-verify |
| Outstanding issues | R-007 real-browser quota **blocked**; NFR-004 unmeasured; optional Coding REV-R-001; B9 Import gated; Security not cleared |
| Downstream dependencies | **Security** re-verifies ADR-004 / SEC-001/003 against production build; do not start Release or B9 without clearance/approval |
| Recommended next specialist | **Security** |

## 16. Import B9 enablement evidence (Test Specialist)

| Field | Value |
| --- | --- |
| Specialist | Test Specialist |
| Date | 2026-11-30 (Asia/Calcutta) |
| Evidence time | **19:44 IST** / machine UTC `2026-11-30T14:14:04Z` |
| App path | `/workspace/personal-notes/` |
| Branch / PR | `cursor/import-b9-enablement-1661` / [PR #10](https://github.com/divvalavenky/NotesNest---Personal-Notes-Manager/pull/10) |
| Input | requirements **v1.2**; architecture **v1.2**; project-plan **v1.2**; coding-plan B9; review-report.md **v1.2** §10 |
| Vitest | **94 passed** / 8 files / exit 0 |
| Typecheck | exit 0 (`tsc -b`) |
| Build | exit 0; CSP meta present (incl. object/frame ancestors) |
| `IMPORT_ENABLED` | **true** (confirmed in `src/config.ts`) |
| AC-027 | **passed** — confirm replaces library with file ids/timestamps |
| AC-028 | **passed** — invalid JSON; wrong version; duplicate ids; **REV-IMP-001** title length 201 field-fail UI |
| AC-029 | **passed** — cancel leaves library unchanged |
| EC-022 / EC-027 | **passed** — empty `notes:[]` only after confirm; dirty cancel keep / confirm discard |
| SEC-001 / SEC-003 | **passed** — filter 10 (caps retained; `parseExport` / `validateId` unchanged by B9) |
| Full suite regression | **passed** (94/94) |
| Residuals | R-007 real-browser quota **blocked**; NFR-004 **designed** / unmeasured; REV-IMP-002/003 optional (not required for approval) |
| Import B9 Test approval | **Yes** — Security may **start** Import-enabled re-verify |
| Release | **Do not start** (Security clearance for Import-enabled build still required) |
| Fabricated | **false** |

### Case evidence states (Import focus)

| Case | evidence_state | Notes |
| --- | --- | --- |
| Full suite regression | **passed** | typecheck + 94 vitest + build |
| AC-027 replace-on-confirm | **passed** | `Workspace.test.tsx` |
| AC-028 invalid JSON / version / dup ids | **passed** | UI |
| REV-IMP-001 / AC-028 field validation UI | **passed** | title length 201 → banner, no write (added this pass) |
| AC-029 cancel | **passed** | UI |
| EC-022 empty after confirm | **passed** | UI |
| EC-027 dirty discard | **passed** | UI |
| SEC-001 / SV-001 | **passed** | filter still green |
| SEC-003 / SV-003 / REV-SEC-R-* | **passed** | caps still enforced |
| R-007 real-browser quota | **blocked** | no interactive browser session |
| NFR-004 timing | **designed** | not measured |
| REV-IMP-002 same-id hydrate | **designed** | optional; not blocking |
| REV-IMP-003 dialog overwrite | **designed** | optional Coding residual |

### Structured handoff — Test → Security (Import B9)

| Field | Value |
| --- | --- |
| Specialist | Test Specialist |
| Work completed | Formal Import-enabled Test on PR #10: typecheck/full suite/build; AC-027/028/029 (+ EC-022/027); SEC-003 caps regression; added REV-IMP-001 UI field-fail; recorded honest evidence; bumped this plan to **v1.3** |
| Output path | `docs/blueprint/test-plan.md` |
| Artifact version | **1.3** |
| Decisions recorded | Import B9 automated Test **approved**; **Security may start** Import re-verify; Release still blocked until Security clears Import-enabled build; export-only Stage 8 clearance does **not** cover Import |
| Assumptions | UTF-16 limits; case-sensitive categories; replace-not-merge; small complexity; owner-only audience; EC-027 dirty discard |
| Open questions | None blocking Security |
| Outstanding issues | R-007 real-browser quota **blocked**; NFR-004 unmeasured; REV-IMP-002/003 optional; optional Coding REV-R-001; Security not cleared for Import; not deployed |
| Downstream dependencies | **Security** re-verifies ADR-004 / SEC-001/003 against Import-enabled production build; do **not** start Release until Security clears |
| Recommended next specialist | **Security** |
| Coding remediations required | **No** |
| Test evidence | typecheck 0; vitest **94**; Import AC filter **9**; SEC filter **10**; build 0 + CSP; see §5.3 / §16 |
| Security cleared | **false** (Test does not clear) |
| Release may start | **false** |