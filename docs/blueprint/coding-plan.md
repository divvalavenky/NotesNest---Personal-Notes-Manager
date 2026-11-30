# coding-plan.md

## Personal Notes Manager — Cursor execution specification

| Field | Value |
| --- | --- |
| Artifact | coding-plan.md |
| Companion | coding-plan.agent.md (section 16) |
| Upstream | PRD v1, requirements.md, architecture.md, project-plan.md |
| Owner | Venky |
| Product | Personal Notes Manager v1 |
| Execution kind | Cursor specification |
| Complexity used | small (approved PRD, requirements, architecture, and plan) |
| Project-card label | enterprise (metadata mismatch; do not widen scope) |
| Stack | TypeScript, React 18, Vite, IndexedDB, Vitest, Testing Library, fake-indexeddb, plain CSS |
| MVP stop | End of batch B8 (tasks T-001 through T-015). B9 Import approved and implemented on Coding branch. |
| Target app status | MVP B1–B8 on `main`. B9 / T-016 Import UI implemented (`IMPORT_ENABLED = true`) under `personal-notes/`. Local Coding evidence only; **not** Test/Security/Release clearance for the Import-enabled build. |

### Implementation notes (Coding)

| Batch | Status | Evidence (local commands) |
| --- | --- | --- |
| B1 | Implemented | `npm run typecheck` / `npm test` / `npm run build` — scaffold + BroadcastChannel polyfill |
| B2 | Implemented | validators + EC-002, EC-004–EC-008, EC-025 tests |
| B3 | Implemented | query + exportDocument tests (AC-011–AC-025, AC-028, EC ids) |
| B4 | Implemented | IndexedDB repository + AC-002/019/030, EC-020/021, `library_changed` |
| B5 | Implemented | Workspace create/edit + AC-031/032 |
| B6 | Implemented | delete/category/search/pin/Recent/export/failure UI |
| B7 | Implemented | multi-tab notice + named controls / dialog Escape |
| B8 | Implemented | Must AC UI tests, `SECURITY.md`, `README.md`, production CSP meta |
| B9 | Implemented (Coding) | `IMPORT_ENABLED = true`; file picker → `parseExport` (SEC-003 retained) → ConfirmDialog → `replaceLibrary`; UI tests AC-027/028/029 + EC-022/027. Local: typecheck 0; vitest **93**; build 0. **Not** Test/Security clearance. |
| SEC rem | Implemented (Coding) | SEC-001 id 1–80 + UTC ≤30; SEC-003 32 MiB/5000/32M; SEC-005 preview CSP+XFO; SEC-006–008 docs/audit. MVP Security cleared Stage 7 v2.1; Import-enabled build needs re-verify. |

Revision applied to the previously approved coding specification:

- **REV-001.** Typecheck is `tsc -b`. `noEmit` lives in `tsconfig.app.json` and `tsconfig.node.json`. Do not pass `--noEmit` on the same command as `-b` / `--build` (TS5094). `vite build` is the only step that emits assets.
- **REV-002.** After every committed repository write, still post `{ type: "library_changed" }` on `BroadcastChannel("personal-notes")`. Vitest uses jsdom, which has no `BroadcastChannel`. `src/test/setup.ts` polyfills it before repository tests run, so the first successful commit does not throw. The writing tab updates from the repository return value, not from its own broadcast.

Nothing in this specification was built, run, hosted, or measured.

## 1. Outcome

Cursor builds a local single-page workspace Venky opens at `http://127.0.0.1`. IndexedDB database `personal-notes` is the system of record. The owner can create, edit, delete, categorize, search, pin, and review recent notes, and can download `personal-notes-export.json` (`format_version` 1). There is no account, no notes HTTP API, no telemetry, and no cloud sync.

`parseExport` and `replaceLibrary` exist and are unit-tested in the MVP so the schema and the replace transaction are real. Batch B9 enables the Import control (`IMPORT_ENABLED = true`) after owner approval.

Do not build rich text, Markdown, accounts, sync, sharing, attachments, merge-import, or a second service.

## 2. Repository structure

Create this tree. Paths are planned, not existing files.

```text
personal-notes/
  index.html
  package.json
  tsconfig.json
  tsconfig.app.json
  tsconfig.node.json
  vite.config.ts
  vitest.config.ts
  README.md
  SECURITY.md
  public/
  src/
    main.tsx
    vite-env.d.ts
    styles.css
    config.ts
    domain/
      note.ts
      validate.ts
      query.ts
      exportDocument.ts
      validate.test.ts
      query.test.ts
      exportDocument.test.ts
    persistence/
      NotesRepository.ts
      indexedDbNotesRepository.ts
      notifyLibraryChanged.ts
      indexedDbNotesRepository.test.ts
    session/
      sessionState.ts
    ui/
      Workspace.tsx
      Toolbar.tsx
      NoteList.tsx
      Editor.tsx
      ConfirmDialog.tsx
      Banners.tsx
      Workspace.test.tsx
    test/
      setup.ts
```

UI modules import `NotesRepository` only. They do not call `indexedDB` themselves. Domain modules do not import React or IndexedDB.

## 3. Commands and dependencies

### 3.1 Dependencies

Runtime:

- `react` and `react-dom` at 18.x
- `idb` (small IndexedDB helper) behind `NotesRepository`

Dev:

- `typescript`
- `vite` and `@vitejs/plugin-react`
- `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`
- `fake-indexeddb`

No application server, no React Router, no notes HTTP client, no analytics SDK, no agent or model SDK in the product.

### 3.2 package.json scripts

```json
{
  "scripts": {
    "dev": "vite --host 127.0.0.1 --port 5173 --strictPort",
    "preview": "vite preview --host 127.0.0.1 --port 4173 --strictPort",
    "build": "vite build",
    "typecheck": "tsc -b",
    "test": "vitest run"
  }
}
```

**REV-001 — typecheck and emit**

- `npm run typecheck` is `tsc -b` with no extra flags.
- Do not use `tsc -b --noEmit`. TypeScript rejects `--noEmit` together with `--build` (TS5094). Every batch stop runs `npm run typecheck`, so that combination fails the gate before product tests.
- Set `"noEmit": true` in `tsconfig.app.json` and `tsconfig.node.json`. `tsc -b` then typechecks the project references and does not write `.js` or `.d.ts`.
- `npm run build` is `vite build` only. Vite emits the static assets. Do not point `build` at `tsc -b --noEmit`.
- Optional local check, not the script: `tsc --noEmit -p tsconfig.app.json` and `tsc --noEmit -p tsconfig.node.json` (no `-b`). Use that form only if a TypeScript version also rejects `noEmit` inside a `-b` project. The committed script stays `tsc -b` with `noEmit` in the configs.
- `tsconfig.json` is a solution file: `"files": []` and `references` to `tsconfig.app.json` and `tsconfig.node.json`. Do not set `noEmit` on the solution file in a way that is passed as a CLI flag.

Dev server and preview bind to `127.0.0.1`. `file://` is not a supported origin.

Production CSP is applied to the preview/build HTML, not to the Vite dev server (HMR uses a local websocket). Policy string:

`default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'`

### 3.3 Vitest

`vitest.config.ts`:

- `environment: "jsdom"`
- `setupFiles: ["src/test/setup.ts"]`
- one project, not a separate node environment for the repository

`src/test/setup.ts` runs before every test file:

1. Install `fake-indexeddb/auto` so IndexedDB exists.
2. **REV-002.** If `globalThis.BroadcastChannel` is missing, install an in-memory polyfill (constructor, `postMessage`, `close`, `onmessage`, `addEventListener` / `removeEventListener` / `dispatchEvent`). Same-name channels deliver `MessageEvent`s to other instances and not to the sender. Reset channel membership between tests if the polyfill keeps static subscribers, so tests do not leak listeners.
3. Do not delete or stub out the repository’s post. The post must succeed under jsdom.

### 3.4 Gate used at every batch stop

```text
npm run typecheck
npm test
```

`npm run build` is required at the B1 stop (scaffold emits) and at the B8 stop (production assets and CSP). It is optional on intermediate batches.

These commands are the evidence Cursor should run. This specification does not record them as passed.

## 4. Domain contracts

### 4.1 Note

```ts
type Note = {
  id: string
  title: string
  body: string
  category: string | null
  pinned: boolean
  created_at: string
  updated_at: string
}

type NoteDraft = {
  title: string
  body: string
  category: string | null
  pinned: boolean
}

type LoadResult =
  | { ok: true; notes: Note[] }
  | { ok: false; readable: Note[]; error: "unreadable_local_data" }

interface NotesRepository {
  loadLibrary(): Promise<LoadResult>
  create(draft: NoteDraft): Promise<Note>
  updateContent(
    id: string,
    fields: { title: string; body: string; category: string | null }
  ): Promise<Note>
  setPinned(id: string, pinned: boolean): Promise<Note>
  delete(id: string): Promise<void>
  replaceLibrary(notes: Note[]): Promise<void>
  resetLibrary(): Promise<void>
}
```

Validation throws a field error before any write (FR-016). `create` assigns `crypto.randomUUID()`, `created_at`, and `updated_at`. `updateContent` and `setPinned` keep `id` and `created_at`. Lengths are JavaScript UTF-16 code units.

| Rule | Behavior |
| --- | --- |
| VR-001 | Title required after trim, length 1–200. Whitespace-only is invalid. |
| VR-002 | Body optional, length 0–100,000. Newlines and spaces stay. Do not trim the body. |
| VR-003 | Category null when cleared. When set, trim to 1–40, one line, no newline or tab. |
| VR-004 | `pinned` boolean, default false on create. |
| VR-005 | `id` required, non-empty after trim, length 1–80 (SEC-001), unique in the library and in an import file. |
| VR-006 | `created_at` required strict UTC instant (`YYYY-MM-DDTHH:mm:ss[.sss]Z`), length ≤ 30 (SEC-001). Immutable after create. |
| VR-007 | `updated_at` required strict UTC instant (same shape/length as VR-006) and `>= created_at`. On a local write, if the clock would go backwards, store `created_at` as `updated_at`. Import does not clamp; a failing note rejects the file. |
| VR-008 | Search query trimmed, max 200 characters for matching, literal. |
| VR-009 | Import `format` must be `personal-notes-export`. |
| VR-010 | Import `format_version` must be the number 1. |
| VR-011 | Every note validates before the library is replaced. |

### 4.2 Query

```ts
type LibraryView = "library" | "recent"

function selectVisible(
  notes: Note[],
  query: string,
  category: string | null,
  view: LibraryView
): Note[]

function categoryLabels(notes: Note[]): string[]
```

1. If `category` is non-null, keep notes whose stored label equals that string (case-sensitive, already trimmed).
2. Trim the query and keep at most 200 characters. An empty query does not filter text.
3. Otherwise keep a note when `title` or `body` contains the query as a case-insensitive literal substring. Do not compile a `RegExp`. Do not search the category label.
4. Library sort: pinned first, then `updated_at` descending via `Date.parse`, then title ascending, then id ascending.
5. Recent sort: `updated_at` descending, then the same ties. Pin stays on the record and does not change order.

`categoryLabels` returns distinct non-null labels in ascending code-unit order. The All choice is a UI concern, not a stored label.

### 4.3 Export document

```ts
type ExportDocument = {
  format: "personal-notes-export"
  format_version: 1
  exported_at: string
  notes: Note[]
}

function buildExport(notes: Note[], exportedAt: string): ExportDocument
function parseExport(
  text: string
): { ok: true; notes: Note[] } | { ok: false; error: string }
```

`parseExport` has no storage side effect. Refuse text over 32 MiB before `JSON.parse`; cap `notes.length` at 5,000; refuse when the sum of id+title+body+category lengths exceeds 32 million code units (SEC-003). Unknown keys on the document or on a note fail the file. Duplicate ids fail the file. A valid empty `notes` array succeeds. Store and export the original timestamp strings.

### 4.4 Library-changed notice

```ts
const NOTES_CHANNEL = "personal-notes"

type LibraryChangedMessage = { type: "library_changed" }

function notifyLibraryChanged(): void
```

`indexedDbNotesRepository` calls `notifyLibraryChanged()` only after a committed `create`, `updateContent`, `setPinned`, `delete`, `replaceLibrary`, or `resetLibrary`. A thrown validation error, an aborted transaction, or `QuotaExceededError` does not post. `notifyLibraryChanged` must not throw when `BroadcastChannel` exists (native or the test polyfill). The caller still returns the repository result to the writing tab. That tab applies the returned note or the reloaded list from the promise. It does not depend on receiving its own broadcast.

## 5. Persistence

IndexedDB database `personal-notes`, version 1, object store `notes`, `keyPath: "id"`. Stored value is the Note record.

| Operation | Transaction |
| --- | --- |
| loadLibrary | readonly `getAll`. Validate each record. If the database cannot open, or any record fails note rules, return `{ ok: false, readable, error: "unreadable_local_data" }`. Never invent notes. |
| create | readwrite `add` after validation. |
| updateContent | readwrite: read the row; write title, body, category, and a new `updated_at`; copy `pinned` and `created_at`. |
| setPinned | readwrite: read the row; write `pinned` and a new `updated_at`; copy title, body, category, and `created_at`. |
| delete | readwrite `delete`. |
| replaceLibrary | one readwrite transaction: `clear`, then `put` each note. Abort leaves the previous store. |
| resetLibrary | one readwrite `clear`. The UI has already confirmed. |

After each successful commit, call `notifyLibraryChanged()`. `QuotaExceededError` and aborted transactions reject. Callers must not treat rejection as success.

## 6. UI behavior

One screen. No router. No login. `src/config.ts` exports `IMPORT_ENABLED = true` for B9. When false, render no Import control.

| Region | Contents |
| --- | --- |
| Toolbar | Search, category select (All plus distinct labels), Library / Recent, New, Export, Import (file picker when `IMPORT_ENABLED` is true). |
| List | Title, category or the text Uncategorized, pin marker, `updated_at`. Bodies stay out of the row. |
| Editor | Title, plain-text body (`textarea`), one category field, Pin, Save. Delete only for a saved note. |
| Dialogs | Delete confirm, discard unsaved title/body/category, reset local library, import replace confirm. |
| Banners | Validation, write failure, unreadable local data, no-results, import parse/replace error, and “a newer save exists in another tab.” |

Session state (open draft, dirty flag, query, category filter, Library vs Recent) may reset on reload. The library reloads from IndexedDB.

Editor rules:

- A new note has no id until the first successful `create`.
- Title, body, and category share Save and mark the draft dirty.
- Pin on a saved note calls `setPinned` immediately and bumps `updated_at`. Unsaved title, body, and category stay dirty.
- Pin on an unsaved draft stays on the draft until the first successful save.
- Switching notes or starting another draft while title, body, or category is dirty asks to save, discard, or cancel.
- Confirmed delete removes the stored note and discards the dirty draft. Cancel leaves the note unchanged.
- Empty library: empty state plus a create action. Export still downloads a valid file with `"notes": []`.
- No search or filter matches: no-results state. Stored notes stay.

Multi-tab (UI, batch B7):

- Subscribe to `BroadcastChannel("personal-notes")`.
- Ignore the writing tab’s own update path; apply the repository result there.
- A clean editor reloads the list when it receives `library_changed`.
- A dirty editor shows that a newer save exists and leaves draft fields unchanged.
- Last successful transaction wins. No merge UI.

Accessible names on search, category, Library, Recent, New, Save, Delete, Pin, and Export. Confirms are `role="dialog"` with `aria-modal="true"`. Escape and Cancel leave data unchanged. The same actions work in a narrow window.

Export builds the document, then triggers a UTF-8 download named `personal-notes-export.json`. No `fetch` of note content. No note text in the URL or in `console` output that ships in the production build.

## 7. Implementation batches

Execute one batch, run its stop condition, then stop for review before the next batch. Do not implement the whole app in one pass. Do not start a batch whose dependencies are unfinished.

Parallel work inside a batch is allowed only where noted. T-003, T-004, and T-005 touch different folders and may be split across people after T-002, but a single Cursor session should still finish them as B2 then B3 then B4 so each stop stays reviewable.

### B1 — Scaffold (T-001)

Depends on: none.

Files: `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/main.tsx`, `src/vite-env.d.ts`, `src/styles.css`, `src/test/setup.ts`, `README.md` stub.

Do:

- Vite + React 18 + TypeScript SPA. Strict TypeScript.
- Scripts exactly as section 3.2. `noEmit: true` on the app and node configs. Solution `tsconfig.json` uses project references only.
- Dev and preview host `127.0.0.1`.
- Vitest jsdom, setup file installs `fake-indexeddb/auto` and the BroadcastChannel polyfill from section 3.3 even though no repository exists yet.
- `src/main.tsx` renders a placeholder workspace title. No router, no service worker, no notes HTTP client.
- Plain CSS from the app origin.

Stop when:

- `npm run typecheck` completes. The script text is `tsc -b` and does not contain `--noEmit`.
- `npm test` completes (an empty or smoke test is enough).
- `npm run build` emits static assets via Vite.
- A search of `src/` shows no `fetch(` used to send notes and no HTTP notes route.

Out of this batch: domain rules, IndexedDB schema, editor.

### B2 — Note model and validators (T-002)

Depends on: B1.

Files: `src/domain/note.ts`, `src/domain/validate.ts`, `src/domain/validate.test.ts`.

Do:

- Export `Note`, `NoteDraft`, and validators for VR-001 through VR-007.
- A failed validation throws (or returns a typed error the repository will throw) before any persistence call. Tests must not open IndexedDB.
- Cover EC-002, EC-004, EC-005, EC-006, EC-007, EC-008, EC-025. Name those ids in test titles.
- Local-write clock clamp versus import reject for VR-007 is a pure function here. Import rejection is asserted again in B3.

Stop when: `npm run typecheck` and `npm test` complete, and the new tests name EC-002, EC-004, EC-005, EC-006, EC-007, EC-008, and EC-025.

### B3 — Query, sort, and export document (T-003, T-004)

Depends on: B2.

Files: `src/domain/query.ts`, `src/domain/query.test.ts`, `src/domain/exportDocument.ts`, `src/domain/exportDocument.test.ts`.

Do:

- `selectVisible` and `categoryLabels` as in section 4.2.
- Function tests for AC-011 through AC-024 behavior, plus EC-009, EC-010, EC-011, EC-012, EC-014, EC-026. Name the AC and EC ids.
- `buildExport` and `parseExport` as in section 4.3. Parser tests cover AC-025 at the document level, AC-028 at the parser level, and EC-001 / EC-022 (valid empty `notes` versus invalid JSON, wrong version, duplicate ids, unknown keys). Parser tests must not touch IndexedDB.

Stop when: `npm run typecheck` and `npm test` complete, and those ids appear in test titles. Do not add a download button in this batch.

### B4 — IndexedDB repository (T-005, T-006)

Depends on: B2. Uses validators from B2. Does not require the UI.

Files: `src/persistence/NotesRepository.ts`, `src/persistence/indexedDbNotesRepository.ts`, `src/persistence/notifyLibraryChanged.ts`, `src/persistence/indexedDbNotesRepository.test.ts`. The BroadcastChannel polyfill is already in `src/test/setup.ts` from B1; extend it here if the first commit still throws.

Do:

- Implement section 5. UI code is not written here and must not call IndexedDB later.
- **REV-002.** After every committed write, `notifyLibraryChanged()` posts `{ type: "library_changed" }` on `BroadcastChannel("personal-notes")`. Do not wrap that post in a try/catch that swallows a missing global and then pretends the design has no channel. The setup polyfill is what makes jsdom safe.
- Repository tests use `fake-indexeddb` through the shared setup. They assert a committed note survives a new repository instance (reload), pin versus content read-modify-write, delete, replace abort keeping the previous store, empty replace, reset, quota or aborted write (AC-030, EC-020), and a store that mixes valid and invalid records (EC-021, AC-002, AC-019).
- One test subscribes a second `BroadcastChannel("personal-notes")` and expects `library_changed` after a successful create. The writing call still returns the created note. A failed validation or aborted write posts nothing.

Stop when:

- `npm run typecheck` is `tsc -b` and completes.
- `npm test` completes in the jsdom project, including the first successful `create`, without `BroadcastChannel is not defined`.
- Test titles name AC-002, AC-019, AC-030, EC-020, and EC-021.

Out of this batch: React screens, Import button.

### B5 — Workspace shell, session, create, and edit (T-007, T-008)

Depends on: B3 (`selectVisible`) and B4 (repository).

Files: `src/session/sessionState.ts`, `src/config.ts`, `src/ui/Workspace.tsx`, `src/ui/Toolbar.tsx`, `src/ui/NoteList.tsx`, `src/ui/Editor.tsx`, `src/ui/ConfirmDialog.tsx`, `src/ui/Banners.tsx`, `src/styles.css`, `src/main.tsx`.

Do:

- One screen, no login. Load through `loadLibrary`.
- Session state as specified. It may reset on reload.
- Create and edit: AC-001 through AC-005. Invalid title shows a message and does not write. `created_at` stays fixed. `updated_at` moves on a successful content save.
- Dirty title, body, or category prompts save, discard, or cancel before the draft is replaced.
- Empty library shows a create action (AC-031). A seeded library shows the list with no login (AC-032).
- `IMPORT_ENABLED = false`.
- Wire the writing tab to the promise result. Subscribing to `library_changed` for other tabs can wait until B7. Do not let the writer’s own broadcast clear a dirty draft.

Stop when: `npm run typecheck` and `npm test` complete. Add component tests only for AC-031 and AC-032 if the shell is testable now; the full AC map is B8. Manual notes in the batch summary are not a claim that the app was tested by this specification.

### B6 — Organize, find, export, and failure UI (T-009, T-010)

Depends on: B5. Also uses `buildExport` (B3) and repository failure behavior (B4).

Files: the UI modules from B5, plus any small helpers those files need. Do not add a second page.

Do:

- Delete confirm and cancel (AC-006, AC-007, EC-018).
- One category field, clear to null, exact filter, `Work` versus `work`, label drops off when unused (AC-008, AC-009, AC-010, AC-023, AC-024, EC-012, EC-013).
- Search via `selectVisible` (AC-011 through AC-016, AC-013 no-results).
- Pin and unpin (AC-017, AC-018, AC-019, EC-015, EC-016). Recent view (AC-020, AC-021, AC-022).
- Export download (AC-025, AC-026, EC-001). No upload.
- Rejected write banner (AC-030, EC-020). Unreadable data banner, export of the readable subset, reset only after confirm (EC-021).

Stop when: `npm run typecheck` and `npm test` complete. Do not start multi-tab UI or the security checklist in this batch.

### B7 — Multi-tab notice and keyboard layout (T-011, T-012)

Depends on: B4 and B6.

Files: `src/ui/Workspace.tsx` and the toolbar, dialog, and CSS files it needs.

Do:

- On `library_changed` from another channel instance: clean editor reloads; dirty editor shows the newer-save banner and keeps draft fields (EC-019, PAC-007).
- The tab that just wrote still renders the repository result and does not treat its own post as a remote overwrite. With the polyfill, `postMessage` does not echo to the sender; still guard so a native browser that echoes, or a second listener in the same tab, cannot clobber a dirty draft.
- Keyboard names and modal confirms (PAC-008, NFR-007). Narrow layout keeps the same actions.

Stop when: `npm run typecheck` and `npm test` complete. A UI test may open two channel instances in one jsdom if two real browser tabs are not available. Do not claim a two-browser manual pass unless Cursor actually did one.

### B8 — Must UI tests, security checklist, run notes (T-013, T-014, T-015)

Depends on: B7. This batch ends the MVP. Stop after it.

Files: `src/ui/Workspace.test.tsx`, `SECURITY.md`, `README.md`. Production CSP hook in `index.html` or the Vite config used by `vite build` / `vite preview` only.

Do:

- Testing Library tests whose titles include AC-001 through AC-026 and AC-030 through AC-033. Include reload (new repository or remount against the same fake database), empty library, failed write, no-results, and no note-bearing network call (AC-033).
- Leave AC-027, AC-028, and AC-029 untested here.
- `SECURITY.md` records the ADR-004 checklist: production CSP string, no notes API, no note text in URLs or production logs, delete and reset confirm, no login added, no compliance claim. State that the checklist is a local design record.
- `README.md` tells the owner to use `npm run dev` and `npm run preview` on `127.0.0.1`, that IndexedDB for that origin is the library, that `file://` is unsupported, that Import is hidden, and that the JSON download is the backup to copy. Mention `npm run typecheck` (`tsc -b`, `noEmit` in tsconfig) and `npm test` (jsdom plus BroadcastChannel polyfill).

Stop when:

- `npm run typecheck`, `npm test`, and `npm run build` complete.
- Test titles contain each Must AC id listed above.
- `SECURITY.md` and `README.md` exist with the statements above.
- `IMPORT_ENABLED` is still false.

**MVP stop.** Do not continue into B9 unless the owner explicitly approves FEAT-020 / T-016.

### B9 — Import and replace (T-016) — owner-approved

Depends on: B3, B4, and explicit approval after B8 (met).

Files: `src/config.ts`, `src/ui/Toolbar.tsx`, `src/ui/ConfirmDialog.tsx`, `src/ui/Workspace.tsx`, `src/ui/Workspace.test.tsx`, `README.md`.

Do (implemented by Coding):

- Set `IMPORT_ENABLED` true.
- File input, `parseExport` (keep SEC-003 caps), confirm, then `replaceLibrary`. Cancel calls nothing. Invalid file or failed transaction leaves current notes and shows an error. A valid empty `notes` array replaces the library with nothing only after confirm. Confirmed import discards dirty draft (EC-027); clear missing selection.
- Tests named AC-027, AC-028, AC-029 (+ EC-022 / EC-027).
- Update run notes: Import available.

Stop when those tests are in the suite and `npm run typecheck` and `npm test` complete. Coding local evidence is **not** Test/Security/Release clearance.

Do not schedule FEAT-021 or FEAT-022.

## 8. Implementation order

1. B1 (T-001)
2. B2 (T-002)
3. B3 (T-003, T-004)
4. B4 (T-005, T-006)
5. B5 (T-007, T-008)
6. B6 (T-009, T-010)
7. B7 (T-011, T-012)
8. B8 (T-013, T-014, T-015) — stop
9. B9 (T-016) only after explicit approval

## 9. Module interfaces

| Module | May import | Must not |
| --- | --- | --- |
| `src/domain/*` | Other domain files | React, IndexedDB, `fetch`, DOM download |
| `src/persistence/*` | Domain validators, `idb`, `notifyLibraryChanged` | React components |
| `src/session/*` | Domain types | IndexedDB |
| `src/ui/*` | Domain query/export, `NotesRepository`, session, config | `indexedDB` global, notes HTTP |
| `src/test/setup.ts` | `fake-indexeddb/auto` | Product features |

`NotesRepository` is the only IndexedDB writer. `buildExport` / `parseExport` are the only export-schema writers. There is no HTTP API.

## 10. Business logic map

| Rule | Where it lives |
| --- | --- |
| BR-001, BR-014 | No auth module. `IMPORT_ENABLED` does not add accounts. |
| BR-002, BR-003, BR-004 | One category field. `categoryLabels` and exact match in `selectVisible`. |
| BR-005, BR-006 | `selectVisible` literal title/body search AND category. |
| BR-007, BR-008 | `selectVisible` library versus recent sort. |
| BR-009, BR-011, BR-015 | `create` / `updateContent` / `setPinned` timestamps and stable id. |
| BR-010 | Delete is permanent. No trash view. |
| BR-012, BR-013 | `replaceLibrary` only after confirm in B9. Export is a local download in B6. |
| EC-019 | Channel post in B4. UI reaction in B7. |

## 11. Auth, validation, integrations

Auth: none. ROLE-OWNER is the person at the machine. No password, cookie, token, or identity provider.

Validation: section 4.1. Surface the field message. Leave the previous stored note in place.

Integrations:

| ID | MVP behavior |
| --- | --- |
| INT-001 | Local download `personal-notes-export.json`. No upload. |
| INT-002 | Parser and `replaceLibrary` exist. Control hidden until B9. |
| INT-003 | No client and no credential. |

## 12. Acceptance criteria for evidence

Cursor maps tests to these ids. A listed test title is the evidence to write. This specification does not mark any test passed.

| ID | Batch | Evidence to produce |
| --- | --- | --- |
| PAC-001 | B1 | Loopback Vite app, `typecheck` script is `tsc -b`, `noEmit` in app and node tsconfigs, `build` is `vite build`, Vitest setup polyfills BroadcastChannel, no notes HTTP route. |
| PAC-002 | B2 | VR-001–VR-007 tests named with EC-002, EC-004–EC-008, EC-025. |
| PAC-003 | B3 | `selectVisible` tests named AC-011–AC-024, EC-009–EC-012, EC-014, EC-026. |
| PAC-004 | B3 | `parseExport` tests named AC-025, AC-028, EC-001, EC-022. No storage call. |
| PAC-005 | B4 | Repository transactions match section 5. UI does not reference `indexedDB`. |
| PAC-006 | B4 | Repository tests named AC-002, AC-019, AC-030, EC-020, EC-021, and a `library_changed` post after commit. jsdom run does not throw on `BroadcastChannel`. |
| AC-031, AC-032 | B5 | Empty state with create. Library opens with no login. |
| AC-001–AC-005 | B5, rechecked in B8 | Create, reload, blank title, edit timestamps, unsaved prompt. |
| AC-006–AC-024 | B6, rechecked in B8 | Delete, category, search, pin, Recent. |
| AC-025, AC-026, AC-030 | B6, rechecked in B8 | Local export, no upload, failed write. |
| PAC-007 | B7 | Clean listener reloads. Dirty draft stays and shows a newer-save message. |
| PAC-008 | B7 | Named controls and modal confirms, including a narrow layout. |
| PAC-009, AC-033 | B8 | UI tests name AC-001–AC-026 and AC-030–AC-033. |
| PAC-010 | B8 | `SECURITY.md` records CSP, no note-bearing network, no note text in URLs or logs, destructive confirms. No compliance claim. |
| PAC-011 | B8 | `README.md` names IndexedDB, `127.0.0.1`, hidden Import, `tsc -b`, and the test polyfill. |
| AC-027–AC-029, PAC-012 | B9 only | Import stays off until this batch is approved. |

## 13. Cursor workflows

- Work batch by batch. After each stop condition, stop. Do not open the next batch in the same unreviewed pass.
- If a batch mixes a safe fix and a scope expansion, do the safe fix only.
- Blast radius: domain changes affect query, export, and repository tests. Repository transaction changes affect B4 tests and later UI. Do not retune validation rules to make a test pass.
- `tsc -b` is the type gate. If it reports TS5094, the command line still contains `--noEmit`, or `noEmit` was forced as a CLI flag. Remove the flag. Keep `noEmit` in the tsconfig files. Do not switch `build` to `tsc`.
- If a repository test throws `BroadcastChannel is not defined`, fix `src/test/setup.ts`. Do not remove `notifyLibraryChanged()` from the success path.
- Optional skills, only if that Cursor command exists in the session: `/architect` before B1 if the tree is unclear, `/blast-radius` before editing `NotesRepository` or `selectVisible`. Do not invoke `/swarm` to implement B1–B8 in one shot.

## 14. Assumptions

- Audience is Venky only. The project-card audience of students and professionals is superseded for v1.
- Complexity is small. The enterprise label does not add services.
- The MVP hides import (ADR-003). B9 waits for an explicit approval.
- Stack follows architecture: TypeScript, React 18, Vite, IndexedDB, Vitest, Testing Library, fake-indexeddb, plain CSS.
- Length limits use JavaScript UTF-16 code units.
- Category match stays case-sensitive. Import, when approved, replaces the library.
- Dirty prompts cover title, body, and category. Pin on a saved note is its own write.
- Session UI state does not need to survive reload.
- `tsc -b` with `noEmit: true` in the referenced tsconfigs typechecks without emitting. `vite build` emits the site.
- jsdom has no `BroadcastChannel`. The Vitest setup polyfill is required because repository tests and UI tests share that environment.
- The writing tab updates from the repository result. Other tabs update from `library_changed`.
- Hours in the project plan stay estimates. This specification adds no dates.
- This document is not execution evidence.

## 15. Open questions

- Should the first usable build include import? B9 stays unscheduled until you approve it.
- PRD section 10 contradictions rendered as `[object Object]`. No extra constraint was applied. Supply the missing text if one exists.
- Are UTF-16 code-unit limits the lengths you want for title (200), body (100,000), and category (40)?

## 16. Implementer notes (coding-plan.agent.md)

- You are Cursor, implementing from this specification. The application does not exist yet.
- requirements.md wins on behavior. architecture.md wins on structure. project-plan.md wins on task order. This file wins on file paths, scripts, batches, and stop conditions.
- REV-001: `"typecheck": "tsc -b"` and `"build": "vite build"`. `noEmit: true` in `tsconfig.app.json` and `tsconfig.node.json`. Never `tsc -b --noEmit`.
- REV-002: keep the post-commit `library_changed` message. Polyfill `BroadcastChannel` in `src/test/setup.ts`. The writing tab still applies the repository result.
- Execute B1 through B8, then stop. Do not start B9, FEAT-021, or FEAT-022 unless the owner approves that batch in a later instruction.
- UI code calls `NotesRepository`. It does not open IndexedDB.
- A failed validation or an aborted transaction shows an error and does not report success.
- Map tests to AC ids. Do not mark the target app implemented, deployed, or tested in status fields unless that work was actually run.
- Producing this specification did not create the application.

## 17. Execution honesty

This specification was revised from the approved coding plan using reviewer findings REV-001 and REV-002, and from the approved PRD, requirements, architecture, and project plan.

**Coding update:** MVP B1–B8 exists under `personal-notes/` (merged). B9 / T-016 Import UI is implemented on the Coding branch (`IMPORT_ENABLED = true`; AC-027–029 UI tests). Local typecheck/test/build evidence is Coding-only — **not** formal Test, Security, or Release clearance for the Import-enabled build. No merge-import. `implemented_target_app` for Import UI = true (local Coding); Import Test/Security/Release = false.