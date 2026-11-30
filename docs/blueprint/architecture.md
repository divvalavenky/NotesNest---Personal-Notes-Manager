# architecture.md

## Personal Notes Manager — technical architecture

| Field | Value |
| --- | --- |
| Artifact | architecture.md |
| Artifact version | 1.2 (Import enablement delta) |
| Companion notes | Section “Implementer notes” (architecture.agent.md) |
| Requirements | requirements.md **v1.2** (Import enablement delta), PRD version 1 |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Architecture style | Local single-page modular monolith |
| Complexity used | small (approved PRD, requirements, and owner 2026-11-30) |
| Project-card label | enterprise (metadata only; owner confirmed — do not expand scope) |
| First usable build | Export-only MVP shipped / Stage 8 cleared. **Import UI approved** for B9 / FEAT-020 / T-016 (ADR-003 gate lifted). |
| Target app status | Export-only MVP implemented on `main`. This document does **not** claim Import UI is implemented, tested, security-cleared, or deployed. |
| Stage 2 validation | 2026-11-30 — Architecture Specialist; see Version history |
| Import delta | 2026-11-30 — Architecture Specialist; ADR-003 gate lift for B9 against requirements v1.2 |

This document decides structure, stack, storage, and in-process contracts. Behavioral rules, acceptance criteria, and the version-1 export schema stay in requirements.md. Where a structural choice could change behavior, requirements win.

This Import delta is a design update only. No application code was changed in this session.

### Version history

| Version | Date (UTC) | Change |
| --- | --- | --- |
| 1.0 | (pack) | Approved architecture embedded in enablement pack. |
| 1.1 | 2026-11-30 | Stage 2 validation against requirements v1.1 and owner decisions: export-only MVP (ADR-003), ignore PRD §10 `[object Object]`, complexity small as metadata correction only; closed resolved open questions; confirmed stack, modules, IndexedDB, ADRs, and diagrams. No stack or module redesign. |
| 1.2 | 2026-11-30 | Import enablement delta vs requirements v1.2: lift ADR-003 Import UI gate for B9 / FEAT-020 / T-016; confirm file-picker → `parseExport` → confirm → `replaceLibrary` (replace-not-merge); retain SEC-003 parse caps; record EC-027 dirty-discard; **no** stack or module redesign. |

## 1. Decision

Ship one local web application that opens straight into a notes workspace. The browser holds the UI, the domain rules, and the note library. IndexedDB in that browser profile is the system of record. A JSON file the owner downloads or picks is the backup. There is no application server, no account service, and no remote notes API.

## 2. Why this shape

| Driver | Architectural consequence |
| --- | --- |
| FR-013, BR-001 | The app opens into the workspace. There is no login module and no session token. |
| FR-014, NFR-001, NFR-002, INT-003 | Note content stays in local persistence and in export files the owner writes. The running app does not call a notes service. |
| FR-010, NFR-003 | A successful write survives reload. A failed write leaves the previous library in place and surfaces an error. |
| NFR-006 | About 1,000 notes, with bodies up to 100,000 characters, must fit or fail visibly. That rules out `localStorage` as the store. |
| FR-011, FR-012, NFR-012 | Backup is a UTF-8 JSON document, `format` `personal-notes-export`, `format_version` 1. Import is a full replace after confirm, and it is the only Should feature. Export-only MVP shipped; owner approved enabling Import UI for B9 (ADR-003 gate lifted). |
| NFR-004 | Search, filter, pin, and Recent recompute a visible list from memory. List rows show titles, not bodies. |
| NFR-005 | Availability is “the local app is open.” There is no hosted SLO. |
| NFR-009 | Current desktop Chrome or Firefox. File download and `<input type="file">` cover export and import in both. |
| NFR-010 | Modules isolate the Note contract so a later UI library can replace React without changing export or validation. |

Preferred stack on the project card is empty. The stack below is a build choice. It is not a scope change.

## 3. System context

The owner uses one desktop browser on their machine. The static app is loaded from a loopback origin so the IndexedDB database is stable across reloads. Export writes a file the owner can copy. Import reads such a file only after an explicit confirm.

```mermaid
flowchart LR
  owner[Owner]
  app[Notes SPA]
  idb[(IndexedDB)]
  file[Local JSON file]
  owner --> app
  app --> idb
  app -->|export| file
  file -->|import| app
```

Loopback is enough for offline use (AC-033). The page and the database are already on the machine. A closed app serves nothing, and that matches NFR-005.

## 4. Logical modules

One codebase, four modules. The UI is the only writer of session state. The domain module is pure. The repository is the only IndexedDB writer. Export parse and build are pure and share the domain validators.

| Module | Responsibility |
| --- | --- |
| Workspace UI | Library, Recent, editor, search, category filter, confirmations, empty and error states, keyboard access |
| Session state | Open draft, dirty flag, query, category filter, library vs Recent. Lost on reload by design |
| Domain | Note shape, VR-001–VR-011, sort (BR-007, BR-008), literal search (BR-005), export document |
| NotesRepository | Load, create, update content, set pin, delete, replace library, reset. Transactions and write errors |

```mermaid
flowchart TB
  subgraph origin [Browser origin on 127.0.0.1]
    ui[Workspace UI]
    session[Session state]
    domain[Domain rules]
    repo[NotesRepository]
    idb[(IndexedDB store notes)]
    ui --> session
    ui --> domain
    ui --> repo
    domain --> repo
    repo --> idb
  end
  disk[Owner JSON file]
  ui --> disk
```

Suggested source layout for the later build (these paths are a plan, not existing files):

```text
src/domain/note.ts
src/domain/validate.ts
src/domain/query.ts
src/domain/exportDocument.ts
src/persistence/NotesRepository.ts
src/persistence/indexedDbNotesRepository.ts
src/ui/Workspace.tsx
src/main.tsx
```

## 5. Technology stack

| Layer | Choice | Reason |
| --- | --- |
| Language | TypeScript | The Note and export contracts are easy to break if fields are informal. |
| UI | React 18 | Dirty editor, confirm dialogs, and accessible controls are local component state. |
| Bundler | Vite | Static assets, fast local preview, no application server. |
| Persistence | IndexedDB, database `personal-notes`, object store `notes`, key `id` | Survives reload and can hold the NFR-006 volume. |
| IDB helper | A thin typed wrapper, or the small `idb` package | The repository interface matters more than the helper. |
| Export / import IO | Anchor download and a file input | Works in current Chrome and Firefox. |
| Tests | Vitest, Testing Library, `fake-indexeddb` | Domain and repository tests map to AC ids before any UI polish. |
| Application server | None | Matches NFR-002. |
| Agent or model SDK | None in the product | Capture and search are local functions. |

Styling is plain CSS in the app origin. No component CDN and no font request are required for v1.

## 6. Frontend

One screen. No router and no account gate.

| Region | Contents |
| --- | --- |
| Toolbar | Search box, category select, Library / Recent switch, New, Export, **Import** (B9: set `IMPORT_ENABLED = true`; wire `<input type="file" accept="application/json,.json">`) |
| List | Title, category or the label Uncategorized, pin marker, `updated_at`. Bodies stay out of the row |
| Editor | Title, plain-text body, one category field, Pin, Save, Delete for a saved note |
| Dialogs | Delete, discard unsaved title/body/category, **import replace** (reuse ConfirmDialog), reset local library |
| Banners | Validation, write failure, unreadable local data, no-results, **import parse/replace error** |

Session state that reload may drop: selected note, draft text, search text, category filter, Library vs Recent. The library itself reloads from IndexedDB (FR-010). After a successful import, session chrome (search, category filter, Library vs Recent) may remain; a selected note id absent from the imported library must clear (requirements v1.2).

### Editor rules

- A new note is a draft with no id until the first successful create (BR-011).
- Title, body, and category share one Save. They mark the draft dirty.
- Pin on a saved note calls `setPinned` immediately and bumps `updated_at`. Unsaved title, body, and category stay dirty (EC-015).
- Pin on an unsaved draft stays on the draft until the first successful save (EC-016).
- Switching notes or starting another draft while title, body, or category is dirty asks to save, discard, or cancel (FR-015, AC-005). Category is included so a label edit is not dropped on the way out.
- Confirmed delete removes the stored note and discards the dirty draft (EC-018). Cancel leaves the note unchanged (AC-007).
- Confirmed import replaces the library and discards any unsaved title/body/category draft (EC-027). Cancelled import leaves the dirty draft and library unchanged.
- Delete is offered for saved notes. An unsaved pristine draft closes without a write. An unsaved dirty draft uses the discard confirm.
- Empty library: empty state plus a create action (AC-031). Export still produces a valid file with `"notes": []` (EC-001).
- A non-empty library with no search or filter matches shows a no-results state and does not delete stored notes (AC-013).

### Query behavior

`selectVisible(notes, query, category, view)` is a pure function.

1. If a category is selected, keep notes whose stored label equals that string (case-sensitive, already trimmed).
2. Trim the query and keep at most 200 characters (VR-008). Empty query does not filter text (BR-006).
3. Otherwise keep a note when `title` or `body` contains the query as a case-insensitive literal substring. Do not compile a regular expression (EC-009). Do not match the category label (AC-015).
4. Library view sorts pinned first, then `updated_at` descending, then title ascending, then id ascending (BR-007, EC-026).
5. Recent view sorts by `updated_at` descending only, with the same ties. Pin stays visible and does not change order (BR-008, AC-022).

Compare timestamps with `Date.parse`, not raw string order, so imported ISO forms still sort. Store and export the original timestamp strings.

### Multi-tab

After each committed write, post on `BroadcastChannel("personal-notes")`. Another tab reloads the list when its editor is clean. When the editor is dirty, show that a newer save exists and leave the draft fields alone (EC-019). Last successful transaction wins inside IndexedDB. There is no merge UI.

### Accessibility

Native controls with accessible names: search, category, Library, Recent, New, Save, Delete, Pin, Export, and Import (enabled for B9). Confirmations use a modal dialog. Escape and the cancel control leave data unchanged. The same actions work in a narrow window (NFR-007), including Import when the control is shown.

## 7. Backend

There is no application backend.

Domain rules run in the browser. A local static file server delivers HTML, CSS, and JavaScript only. It does not accept note payloads, and the UI must not POST notes to it.

| Concern | v1 decision |
| --- | --- |
| Identity | Absent |
| Notes API | Absent |
| Telemetry | Absent |
| Jobs, queues, caches | Absent |
| Service worker | Absent, so a second cache cannot drift from IndexedDB |

Offline means the loopback page and IndexedDB are used while the machine has no external network (AC-033).

## 8. Database

IndexedDB database `personal-notes`, version 1, object store `notes`, `keyPath: "id"`.

Stored value is the Note record itself, so export does not translate fields:

| Field | Rule |
| --- | --- |
| id | Non-empty string. New notes use `crypto.randomUUID()`. Import keeps the file’s id |
| title | Trimmed, 1–200 characters |
| body | Untrimmed plain text, 0–100,000 JavaScript UTF-16 code units. Newlines and spaces stay |
| category | `null`, or one trimmed single line, 1–40 characters, no newline or tab |
| pinned | Boolean. Default false on create |
| created_at | ISO-8601 instant. Set once on create. Immutable on content and pin writes. Import preserves it |
| updated_at | ISO-8601 instant. Set on every successful content or pin persist. Greater than or equal to `created_at` |

Limits use JavaScript string length (UTF-16 code units) so validation matches the runtime.

There is no category table. The filter list is the distinct `category` values still present on notes, displayed in ascending code-unit order, plus an All choice. A label disappears when the last note using it is deleted or cleared (EC-013). `Work` and `work` both remain (EC-012).

There is no persisted search index. The visible list is derived from stored title and body so the index cannot disagree with the note.

### Transactions

| Operation | Transaction |
| --- | --- |
| load | readonly `getAll` |
| create | readwrite `add` |
| updateContent | readwrite: read the row, write title, body, category, and a new `updated_at`; copy `pinned` and `created_at` from the row |
| setPinned | readwrite: read the row, write `pinned` and a new `updated_at`; copy title, body, category, and `created_at` |
| delete | readwrite `delete` |
| replaceLibrary | one readwrite transaction: `clear`, then `put` each note. Abort leaves the previous store intact |
| resetLibrary | one readwrite `clear`, only after confirm |

Field-level read-modify-write lets a pin commit and a later content save share one row without dropping the other field.

On a new local write, if the client clock would make `updated_at` earlier than `created_at`, store `created_at` as `updated_at` (VR-007). On import, do not clamp. A note that fails VR-007 rejects the whole file (AC-028).

`QuotaExceededError` and any aborted transaction become a visible write failure. The UI does not announce success (AC-030, EC-020).

### Unreadable data

On load, validate every record. If the database cannot be opened, or any record fails the note rules, show an error, do not invent notes, and keep the readable subset available for export. Offer reset only with confirm (EC-021).

### Capacity

The design goal is at least 1,000 notes and 100,000 characters per body, subject to the browser quota (NFR-006). Crossing the quota is an error, not a partial save. This document does not record a quota measurement.

## 9. Entity relationships

Category is an attribute. The export document is a file snapshot, not a second database.

| From | To | Cardinality |
| --- | --- | --- |
| Library | Note | One library contains zero or many notes |
| Note | Category label | Zero or one label stored on the note |
| ExportDocument | Note | One file snapshots zero or many notes |

```mermaid
erDiagram
  LIBRARY ||--o{ NOTE : contains
  EXPORT_DOCUMENT ||--o{ NOTE : snapshots
  NOTE {
    string id
    string title
    string body
    string category
    boolean pinned
    string created_at
    string updated_at
  }
  EXPORT_DOCUMENT {
    string format
    int format_version
    string exported_at
  }
```

## 10. API contracts

These contracts are in-process. They are the coding source of truth for behavior inside the app. They are not HTTP routes. Do not add a notes REST API to satisfy them.

### NotesRepository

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

Validation failures throw before a write, with a field message the UI can show (FR-016). The previous stored note stays as it was. `create` assigns `id`, `created_at`, and `updated_at`. `updateContent` and `setPinned` preserve `id` and `created_at`.

### Export document

Pure functions, no storage side effects:

```ts
type ExportDocument = {
  format: "personal-notes-export"
  format_version: 1
  exported_at: string
  notes: Note[]
}

function buildExport(notes: Note[], exportedAt: string): ExportDocument
function parseExport(text: string): { ok: true; notes: Note[] } | { ok: false; error: string }
```

`parseExport` accepts only `format === "personal-notes-export"` and `format_version === 1` (number). It validates every note before returning success. Duplicate ids fail the file. Unknown keys on the document or on a note fail the file, so a misspelled field cannot drop data silently. A valid file with an empty `notes` array is success and, after confirm, replaces the library with nothing (EC-022).

**SEC-003 bounds (closed on export-only MVP; still required for B9 Import UI):** refuse text longer than 32 MiB (UTF-16 code units) before `JSON.parse`; cap `notes.length` at 5,000; refuse when the sum of id+title+body+category lengths exceeds 32 million code units. Fail closed with an error string; do not touch the store. SEC-001 id (1–80) and UTC timestamp (≤30) caps continue to apply through `validateNote` on every parsed note.

### Import UI flow (B9)

Already present on `main` and unchanged by this delta: `parseExport`, `replaceLibrary`, ConfirmDialog, Toolbar Import stub behind `IMPORT_ENABLED`.

B9 structural work (no new modules, no stack change):

1. Set `IMPORT_ENABLED = true` (local constant; no remote flag service).
2. Owner picks a local JSON file via `<input type="file">` (accept JSON).
3. Read as UTF-8 text → `parseExport`. On failure: show error banner; library unchanged (AC-028).
4. On success: open the existing ConfirmDialog for **full library replace** (NFR-008, BR-012). Cancel calls nothing (AC-029). Confirm calls `replaceLibrary(notes)` once.
5. On committed replace: refresh in-memory library; discard dirty draft (EC-027); clear selection if the prior id is absent. On abort/quota: error banner; previous store intact (AC-028 family).

The UI calls `replaceLibrary` only after `parseExport` succeeds and the owner confirms. Cancel calls nothing (AC-029). Do **not** merge note-by-note.

### Operation index

| Method | Path | Purpose |
| --- | --- | --- |
| CALL | NotesRepository.loadLibrary | Read the store. Return valid notes, or readable notes plus an unreadable-data error. Never invent notes. |
| CALL | NotesRepository.create | Validate and insert one new note. |
| CALL | NotesRepository.updateContent | Persist title, body, and category. Keep id, created_at, and the stored pin. Bump updated_at. |
| CALL | NotesRepository.setPinned | Persist pin on a saved note and bump updated_at. Do not write draft title or body. |
| CALL | NotesRepository.delete | Remove one id after the UI has confirmed. |
| CALL | NotesRepository.replaceLibrary | Replace the store in one transaction after a valid import confirm. |
| CALL | NotesRepository.resetLibrary | Clear the store after confirm when local data is unreadable. |
| CALL | Export.buildExport | Build the version-1 JSON document from the current notes. |
| CALL | Export.parseExport | Validate a file. On failure, do not touch the store. |
| NONE | https://* and any app HTTP route | No remote notes API and no note-bearing route on the static server. |

Save sequence:

```mermaid
sequenceDiagram
  actor Owner
  participant UI as Workspace UI
  participant Domain as Domain rules
  participant Repo as NotesRepository
  participant IDB as IndexedDB
  Owner->>UI: Save
  UI->>Domain: validate draft
  alt invalid
    Domain-->>UI: field errors
    UI-->>Owner: message, stored note unchanged
  else valid
    UI->>Repo: create or updateContent
    Repo->>IDB: readwrite transaction
    alt aborted or quota
      IDB-->>Repo: failure
      Repo-->>UI: write_failed
      UI-->>Owner: error, last good library remains
    else committed
      IDB-->>Repo: note
      Repo-->>UI: note
      UI-->>Owner: library shows the saved note
    end
  end
```

Import sequence (B9 — ADR-003 gate lifted):

```mermaid
sequenceDiagram
  actor Owner
  participant UI as Workspace UI
  participant Domain as parseExport
  participant Repo as NotesRepository
  participant IDB as IndexedDB
  Owner->>UI: Choose a JSON file
  UI->>Domain: parseExport (SEC-003 caps)
  alt invalid
    Domain-->>UI: error
    UI-->>Owner: message, library and draft unchanged
  else valid
    UI-->>Owner: Confirm full replace
    alt cancel
      Owner->>UI: Cancel
      UI-->>Owner: library and draft unchanged
    else confirm
      Owner->>UI: Confirm
      UI->>Repo: replaceLibrary
      Repo->>IDB: clear and put in one transaction
      alt abort or quota
        IDB-->>Repo: failure
        Repo-->>UI: write_failed
        UI-->>Owner: error, previous library and draft remain
      else committed
        IDB-->>Repo: ok
        Repo-->>UI: committed library
        UI-->>Owner: library matches file; dirty draft discarded
      end
    end
  end
```

## 11. Authentication and authorization

| Topic | Decision |
| --- | --- |
| Role | ROLE-OWNER only. The person at the machine. |
| Authentication | None. No password, cookie, token, or identity provider (FR-013, BR-001). |
| Authorization | The repository reads and writes the single local library. There is no second user to isolate. |
| Threat boundary | Whoever can use the owner’s browser profile, or whoever can copy the export file (NFR-011). |

Encryption-at-rest with a passphrase would be a login step. v1 does not add one. Notes sit in the browser profile’s IndexedDB. That matches the local threat model and does not claim compliance.

## 12. Integrations

| ID | System | Direction | Mechanism |
| --- | --- | --- | --- |
| INT-001 | Owner-chosen export file | Outbound | `buildExport`, then a UTF-8 download named `personal-notes-export.json`. No upload. |
| INT-002 | Owner-chosen import file | Inbound | File input, `parseExport` (SEC-003 caps), confirm, `replaceLibrary`. Should; **in scope for B9** after ADR-003 gate lift. |
| INT-003 | Third-party APIs, identity providers, cloud drives | None | No client, no key, no fallback sync. |

## 13. Deployment

| Topic | Decision |
| --- | --- |
| Where it runs | The owner’s machine |
| Origin | `http://127.0.0.1:<port>` during development (`vite`) and for ordinary use (`vite preview` or another static file server) |
| Why loopback | IndexedDB is tied to the origin. A stable loopback origin keeps the library across reloads. Opening a random `file://` URL is a poor fit for Firefox and for a stable database |
| What is served | Static HTML, CSS, and JS |
| Production CSP | `default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'` |
| Dev exception | Vite HMR may use a local websocket. Apply the strict connect policy on the production build |
| Cloud, containers, CI deploy | Not part of v1 |
| Status | This document does not deploy the app |

```mermaid
flowchart TB
  subgraph machine [Owner machine]
    browser[Chrome or Firefox]
    staticSrv[Static files on 127.0.0.1]
    idb[(IndexedDB for that origin)]
    backup[JSON backup the owner copies]
  end
  browser --> staticSrv
  browser --> idb
  browser --> backup
```

## 14. Scalability

- One owner and one library. Scale target is NFR-006, not concurrent users.
- Load notes once into memory. Recompute the visible list in the domain function when the query, filter, pin, or view changes.
- Render titles in the list. Keep large bodies out of the row DOM so painting stays cheap while search still reads body text.
- No persisted index in v1. A second index could drift from the note (requirements data section).
- The 100 ms list update is a target for up to 1,000 notes (NFR-004). This architecture does not claim that target has been measured. If a later measurement misses it, optimize the in-memory scan before introducing a service or a stored index.
- Past this capacity, raise the local quota story in a later version. Do not split the app into services for the enterprise label.

## 15. Reliability

- The durable copy is the last committed IndexedDB transaction (NFR-003).
- Validate before write. Abort the transaction on failure so the previous store remains.
- Import and replace run in one transaction.
- Surface quota, abort, and unreadable-data errors. Do not report success when the promise rejects (US-011).
- Multi-tab: last commit wins; a dirty editor is left in place.
- Recovery from a wiped profile is an export file the owner still has (BR-010). There is no trash view and no remote replica.
- No on-call rotation, status page, or uptime SLO (NFR-005).

## 16. Security

- Store note text only in IndexedDB and in files the owner exports (NFR-001).
- Do not send note content on the network, into analytics, into query strings, or into production logs (NFR-002, AC-026).
- Do not add accounts in order to look more secure. The requirements define the threat boundary as machine access plus file copies (NFR-011).
- Production CSP blocks outbound connections from the app.
- Destructive paths require a confirm: delete, import replace, and local reset (NFR-008).
- No compliance certification is claimed.
- Security review for this product is the checklist in ADR-004. It is a local design check, not a hosted penetration test, and it has not been executed.

## 17. Architecture decisions

### ADR-001 — Single local application

- Status: accepted
- Decision: One browser application with a domain module and a repository. No microservices, no API gateway, no separate worker service.
- Context: The project card says enterprise. The approved PRD, requirements, and owner (2026-11-30) say small, one owner, local data, no accounts, no sync. The enterprise label is metadata only.
- Trade-off: A later multi-user product would be a new design. v1 stays one deployable static app and one database in the browser profile.

### ADR-002 — No agent SDK in the product

- Status: accepted
- Decision: The notes app does not depend on an agent SDK, a model API, or a tool-calling runtime. Factory tooling that helps write the code is not a runtime dependency.
- Context: Features are CRUD, local search, and a JSON file. None of them need a model.
- Trade-off: Summaries, smart tagging, and cloud transcription stay out of v1. The app still runs offline with a predictable Note contract.

### ADR-003 — Gate Must work ahead of import

- Status: accepted; **Import UI gate lifted for B9** (owner-approved 2026-11-30; requirements v1.2)
- Decision: Build and check every Must story, including export, before treating import as required. Import (FR-012, US-010) remains the only Should feature. There is no remote feature-flag service. A local constant (`IMPORT_ENABLED`) hid the Import control through export-only MVP / Stage 8. **Owner has now approved B9 / FEAT-020 / T-016:** set `IMPORT_ENABLED = true` and wire file-picker → `parseExport` → confirm → `replaceLibrary`. Export-only MVP stays the cleared Stage 8 baseline; Import is the follow-up release scope.
- Context: Requirements section 13 allowed a first usable workspace before import. That MVP shipped. Requirements v1.2 stages FR-012 / AC-027–AC-029 as the next build without inventing merge, rich text, or accounts.
- Trade-off: Enabling Import restores the in-app backup path. Domain `parseExport` / `replaceLibrary` already exist and stay unchanged in contract; B9 is UI enablement plus AC-mapped tests, not a stack redesign. SEC-003 parse caps remain mandatory on the Import path.

### ADR-004 — Tests, then the security checklist

- Status: accepted
- Decision: Order the build as (1) pure domain tests for validation, sort, search, and export, (2) repository tests for commit, abort, and replace, (3) UI tests mapped to AC ids, including reload, empty library, failed write, and offline loopback, (4) a security checklist: no note-bearing network call, production CSP, no note text in logs or URLs, confirms on destructive actions. The checklist does not add login and does not certify compliance.
- Context: The factory asks for test-then-security sequencing. NFR-011 limits the threat model to the machine and the export file.
- Trade-off: Security work does not proceed as a parallel auth platform. Behavioral gaps show up in AC tests first.

### ADR-005 — IndexedDB is the system of record

- Status: accepted
- Decision: Persist notes in IndexedDB. Reject `localStorage` as the primary store because a full library can exceed its typical quota. Reject a local SQLite server because it adds a second process the requirements do not need. Reject the File System Access API as the primary store because Firefox support is uneven and a re-picked file is a weak match for “reload shows the library.”
- Context: FR-010, NFR-003, NFR-006, NFR-009.
- Trade-off: The library is bound to one browser profile and origin. Another browser on the same machine does not see it. The JSON export is the portable copy. Quota behavior is browser-specific and must surface as an error.

### ADR-006 — In-process repository, closed export schema

- Status: accepted
- Decision: `NotesRepository` plus `buildExport` / `parseExport` are the contracts coding implements. Version-1 import rejects unknown keys and any note that fails VR rules. The whole file is accepted or rejected before `replaceLibrary`. SEC-003 hard caps (32 MiB text / 5,000 notes / 32M field-sum) stay part of `parseExport` for B9.
- Context: NFR-002 forbids a remote notes API. AC-027 requires ids and timestamps from the file to round-trip. AC-028 requires an invalid file to leave the library unchanged. Security assessment v2.1 closed SEC-003 on the MVP parser; Import UI must keep those bounds.
- Trade-off: A file with an extra field will not import until the format version changes. That is safer than silently dropping a misspelled title. Oversized files fail closed before `JSON.parse` / replace.

### ADR-007 — Loopback static hosting

- Status: accepted
- Decision: Serve the built files from `127.0.0.1`. Do not plan a cloud deploy, a container platform, or a service worker for v1.
- Context: NFR-005 and AC-033. The owner runs the app when they want it.
- Trade-off: The owner starts a local static server, or uses the dev server. A double-clicked HTML file is not the supported origin.

## 18. Trade-offs

- A single local app matches one owner and one library. It will not host students and professionals as separate tenants. That audience line is superseded by PRD §9.
- IndexedDB meets capacity and reload. It is profile-specific, so export is the backup path.
- In-memory search stays consistent with stored text. The 100 ms target is unverified at the maximum body size.
- Plain text keeps line breaks and avoids a rich-text model. Markdown rendering is out of scope until requested.
- No passphrase keeps the app free of a login step. Anyone who can open the browser profile can read the notes.
- Closed version-1 JSON rejects unknown keys. Slightly newer files fail until a new `format_version` is specified.
- Import after Must work meant the first usable build shipped export alone (owner-approved). **B9 now enables Import UI** on that same architecture (ADR-003 gate lifted).
- React and Vite are a maintainable default, not a product requirement. A later UI library must keep the repository and export contracts (NFR-010).
- No merge-import, no stack change, and no new modules for B9 — only the gated control and confirm path.

## 19. UML

### Use cases

```plantuml
@startuml
left to right direction
actor Owner
rectangle "Personal Notes Manager" {
  usecase "Create and edit a note" as UC1
  usecase "Delete a note" as UC2
  usecase "Set one category" as UC3
  usecase "Search and filter" as UC4
  usecase "Pin a note" as UC5
  usecase "View recent notes" as UC6
  usecase "Export JSON" as UC7
  usecase "Import JSON" as UC8
}
Owner --> UC1
Owner --> UC2
Owner --> UC3
Owner --> UC4
Owner --> UC5
Owner --> UC6
Owner --> UC7
Owner --> UC8
@enduml
```

### Components

```plantuml
@startuml
package "Browser origin" {
  [Workspace UI]
  [Domain]
  [NotesRepository]
  database "IndexedDB notes" as IDB
}
[Workspace UI] --> [Domain]
[Workspace UI] --> [NotesRepository]
[NotesRepository] --> IDB
[Local JSON file] <-- [Workspace UI]
@enduml
```

### Class model

```plantuml
@startuml
class Note {
  id: string
  title: string
  body: string
  category: string or null
  pinned: boolean
  created_at: string
  updated_at: string
}
class ExportDocument {
  format: personal-notes-export
  format_version: 1
  exported_at: string
  notes: Note[]
}
class Library {
  notes: Note[]
}
interface NotesRepository {
  loadLibrary()
  create()
  updateContent()
  setPinned()
  delete()
  replaceLibrary()
  resetLibrary()
}
Library "1" o-- "0..*" Note
ExportDocument "1" o-- "0..*" Note
NotesRepository ..> Note
@enduml
```

### Save sequence

```plantuml
@startuml
actor Owner
participant "Workspace UI" as UI
participant "Domain" as Domain
participant "NotesRepository" as Repo
database "IndexedDB" as IDB
Owner -> UI: Save
UI -> Domain: validate
alt invalid
  Domain --> UI: errors
  UI --> Owner: show message
else valid
  UI -> Repo: create or updateContent
  Repo -> IDB: transaction
  alt write fails
    IDB --> UI: error
    UI --> Owner: last good copy remains
  else committed
    IDB --> UI: note
    UI --> Owner: library updated
  end
end
@enduml
```

## 20. Build order

1. Domain types, validators, sort, search, export parse and build, with unit tests. **Done (MVP).**
2. IndexedDB repository and failure tests (quota or abort leaves the previous store). **Done (MVP).**
3. Workspace for every Must story, including export download. **Done (MVP).**
4. UI tests mapped to AC ids. **Done for Must (MVP).**
5. Security checklist from ADR-004. **Done for export-only MVP (Stage 7 cleared).**
6. **Import UI and replace flow (Should) — B9 / FEAT-020 / T-016 — owner-approved now.** Enable `IMPORT_ENABLED`, wire file-picker + confirm → `replaceLibrary`, keep SEC-003 caps, map UI tests to AC-027 / AC-028 / AC-029 (+ EC-022 / EC-027). Then Review → Test → Security → Release for the Import-enabled build.

Map tests to AC ids from requirements.md. A story is done when its acceptance criteria are observable. This architecture does not mark Import tests as passed.

## 21. Assumptions

- Audience is the owner only. The project-card audience of students and professionals is superseded for v1.
- Complexity is **small**. The enterprise project-card label is metadata only (owner-confirmed 2026-11-30); it does not expand scope.
- The app is a local SPA. Framework details can change if the repository contract, validation rules, and export schema stay. Confirmed stack for Planning/Coding: React 18 + TypeScript + Vite + plain CSS; Vitest / Testing Library / `fake-indexeddb`; IndexedDB database `personal-notes`, object store `notes`, `keyPath: "id"`.
- Note body is plain text (owner-approved). Length limits use JavaScript UTF-16 code units (owner-approved assumption).
- Category is one optional label on the note. Filter match is case-sensitive after trim (owner-approved).
- Dirty state for the leave prompt includes title, body, and category (requirements v1.1 FR-015 / AC-005). Pin on a saved note is a separate write.
- Import replaces the whole library after confirm (owner-approved; **not merge**). Export-only MVP shipped; **Import UI approved for B9** (ADR-003 gate lifted). Export stays in.
- Confirmed import discards a dirty editor draft (EC-027). Cancelled import leaves draft and library unchanged.
- SEC-003 parse caps (32 MiB / 5,000 notes / 32M field-sum) and SEC-001 id/timestamp caps remain on the Import path.
- PRD §10 `[object Object]` contradiction records are ignored; no extra constraints (owner-confirmed).
- The supported origin is loopback, in current desktop Chrome or Firefox (no exact version mandated).
- Session UI state does not survive reload. After import, chrome may remain; missing selected id must clear.
- No market, budget, SLA, or compliance claim is added here.
- This document is a design delta. It is not Import execution evidence.

## 22. Open questions

### Resolved (owner / requirements v1.1 + v1.2 — 2026-11-30)

- First usable build was export-only MVP (shipped / Stage 8 cleared). **Import UI gate lifted for B9 / FEAT-020 / T-016** (ADR-003; requirements v1.2).
- PRD §10 `[object Object]` records: ignore; no extra constraints.
- Complexity = small; enterprise card label is metadata only.
- Plain text bodies; case-sensitive categories; replace-on-import (**not merge**); UTF-16 length units; dirty guard includes category; EC-027 dirty+import.

### Remaining (non-blocking for Planning)

- Exact desktop Chrome/Firefox version: none required beyond “current” on the owner’s machine (requirements NFR-009). Escalate only if the owner later mandates a pin.

No architecture blockers. Owner questions for this stage: **none**. No stack redesign. No merge-import. Planning may schedule T-016 / B9.

## 23. Implementer notes

These are the notes for architecture.agent.md.

- requirements.md **v1.2** is the behavioral source of truth: FR, AC, VR, BR, EC-027, and the export example.
- architecture.md **v1.2** is the structural source of truth: modules, IndexedDB, `NotesRepository`, `buildExport`, `parseExport` (incl. SEC-003), hosting, ADRs, and Import UI enablement for B9.
- If they conflict, follow the requirements behavior and adjust the structure. Do not add login, sync, sharing, attachments, rich text, telemetry, merge-import, or a notes HTTP API.
- The enterprise label does not authorize extra services.
- Must + export MVP is done. **B9 enables Import:** `IMPORT_ENABLED = true`; file picker; `parseExport`; ConfirmDialog; `replaceLibrary`. Do not redesign stack or modules.
- Keep SEC-003 / SEC-001 caps on parse and validate. Do not loosen them for Import.
- UI code talks to `NotesRepository`. It does not issue IndexedDB requests on its own.
- Do not report a successful save or import when validation fails or the transaction aborts.
- Do not mark Import implemented, security-cleared, or deployed unless that work was actually run.
- Diagrams under `diagrams/` match the mermaid/PlantUML fences in this document (system context, modules, ER, save/import sequences, UML). Import sequence is normative for B9.

## 24. Execution honesty

Architecture v1.2 was validated against requirements v1.2 and owner Import approval recorded 2026-11-30. This session updated design docs only; no Import UI code, tests, security re-verify, or deploy was executed here. Export-only MVP on `main` remains the cleared Stage 8 baseline. Performance numbers in the requirements remain targets, not measurements. No diagram or ADR claims that Import AC-027–AC-029 tests or an Import security review were run.