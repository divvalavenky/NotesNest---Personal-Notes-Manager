# requirements.md

## Personal Notes Manager — engineering requirements

| Field | Value |
| --- | --- |
| Artifact | requirements.md |
| Companion | requirements.agent.md (section 14) |
| Artifact version | 1.2 (Import enablement delta) |
| PRD version | 1 (approved) |
| Product scope | Small, local, single-user v1 |
| Complexity used for this spec | small (approved PRD and discovery) |
| Project-card complexity label | enterprise (metadata only; does not expand scope) |
| Owner | Venky |
| Status of the target app | Export-only MVP shipped and Stage 8 cleared on `main`. Import UI still gated (`IMPORT_ENABLED = false`) until B9 lands. This document does not claim Import is implemented, tested, or security-cleared. |
| Stage 1 validation | 2026-11-30 — Requirements Specialist; see Version history |
| Import delta | 2026-11-30 — Requirements Specialist; FR-012 / B9 / FEAT-020 / T-016 enablement staging |

This document turns the approved PRD into behavior that can be built and checked. It does not fabricate test, security, or deployment evidence.

### Version history

| Version | Date (UTC) | Change |
| --- | --- | --- |
| 1.0 | (pack) | Approved PRD v1 engineering requirements embedded in enablement pack. |
| 1.1 | 2026-11-30 | Stage 1 validation: classified open questions vs low-risk assumptions; aligned FR-015/AC-005 dirty guard with category edits; clarified length units, Uncategorized filter, and EC-021 local reset as recovery UX. No scope expansion. |
| 1.2 | 2026-11-30 | Import enablement delta: owner approved B9 / FEAT-020 / T-016 after export-only MVP; confirmed AC-027–AC-029 and locked replace/plain-text/case-sensitive assumptions; gap vs MVP recorded; NFR-007 / AC-033 / EC-027 clarified for Import-enabled build. No new product features beyond FR-012. |

## Scope

v1 is a local web workspace for one owner. The owner can create, edit, delete, categorize, search, pin, and review notes, and can copy them out through a local backup file.

In v1 the product is:

- One owner, opening straight into the library
- Notes kept in local persistence on that machine
- One category label on a note
- Search over title and body
- Pinning and a recently updated view
- A local export file, plus a restore path from that file

Out of scope for v1: accounts, passwords, multi-user access, cloud sync, sharing, a native mobile app, attachments, rich text or collaboration, billing, analytics, and any third-party service. The project card names students and professionals; the approved PRD locks the audience to the owner alone. These requirements follow the approved PRD.

## Assumptions

Documented low-risk assumptions (Stage 1 + Import delta v1.2). Rationale is recorded; these are not invented product expansions. Owner approved the Import-related locks with requirements v1.1 / 2026-11-30 decisions.

- Audience is the owner (Venky) only. Project-card “students / professionals” is superseded for v1 by approved PRD §9.
- The app runs on the owner’s machine. Note content stays on that machine except when the owner copies an export file.
- Framework and storage engine are build choices. They must meet the behavioral rules below. (Downstream architecture may name an engine; that is not a requirements scope change.)
- A note body is plain text. Line breaks are kept. Markdown or rich text is out of v1 until the owner requests a requirements change.
- A category is one optional single-line label stored on the note. There is no separate category directory, bulk rename, or multi-label tagging.
- Category match is case-sensitive after trim. `Work` and `work` are different labels. Case-insensitive grouping was not requested.
- The category filter list is the distinct non-null stored labels only. There is no dedicated “Uncategorized” filter value; uncategorized notes appear when the filter is All.
- Duplicate titles are allowed.
- Pin and other persisted edits update `updated_at`.
- Import of a valid export replaces the whole library after an explicit confirm. Merge import was not requested and remains out of scope for B9.
- Default library order is pinned notes first, then most recently updated. The Recent view orders only by `updated_at`.
- Search is a trimmed, case-insensitive substring over title and body, and treats the query as literal text.
- Field length limits in VR-001–VR-003 and VR-008 use JavaScript string length (UTF-16 code units), so validation matches the runtime the build is expected to use.
- Primary use is a desktop browser window. A narrow window still allows the same actions. There is no native mobile client. Current Chrome or Firefox on the owner’s machine is sufficient; no exact version is mandated.
- Local reset after confirm (EC-021) is recovery UX when stored data is unreadable, not a primary library feature. It requires explicit confirm, same as other destructive paths.
- Confirmed import discards any unsaved title/body/category draft in the editor (same family as EC-018 for confirmed delete). Cancelled import leaves the dirty draft and library unchanged (EC-027).
- After a successful import, session chrome (search text, category filter, Library vs Recent) may remain; a selected note id that is absent from the imported library must clear. Session chrome is still not required to survive a full page reload.
- No support organization and no uptime commitment. The owner runs the app when they want it.
- Security means local storage plus an export the owner can copy. This spec certifies neither compliance nor resistance to someone who can use the machine.
- Delivery timing in the PRD is an estimate, not a date in this spec.
- Market demand was not researched and is not a requirement.
- Build complexity for this product is **small** per approved PRD and discovery. The project-card `enterprise` label does not expand scope.

## Open questions

### Resolved by owner (2026-11-30)

1. **Import timing:** First usable build was export-only MVP (ADR-003). Owner has now approved enabling Import as the next product work (B9 / FEAT-020 / T-016 / FR-012). Export-only MVP remains the cleared Stage 8 baseline; Import is the follow-up release scope.
2. **PRD §10 contradictions:** Ignore unreadable `[object Object]` records; no extra constraints.
3. **Complexity card label:** Build follows **small**; `enterprise` is metadata only.
4. **Plain text** bodies for v1 (no Markdown/rich text in B9).
5. **Case-sensitive** category labels after trim.
6. **Replace-on-import** (not merge) after explicit confirm.
7. **UTF-16 code-unit** length limits for title (200), body (100,000), and category (40).

### Remaining (non-blocking)

8. Any required desktop browser version beyond current Chrome/Firefox? None required unless the owner later mandates one.

### Must pause for owner — Import delta

**None.** Behavioral contract for FR-012 / AC-027–AC-029 was already approved in requirements v1.1. This delta does not invent merge, rich text, multi-label categories, or accounts. If the owner wants to reopen replace-vs-merge or plain-text, Coordinator must surface that before Architecture redesigns; until then the locks above stand.

## Import enablement delta (v1.2)

### Comparison — approved requirements vs current MVP

| Area | Approved requirements | Current MVP (export-only, Stage 8 cleared) | Delta for B9 |
| --- | --- | --- | --- |
| FR-011 Export | Must; AC-025, AC-026 | Shipped | None |
| FR-012 Import | Should; AC-027, AC-028, AC-029 | Control hidden (`IMPORT_ENABLED = false`) | Enable Import UI + confirm + replace path |
| Domain parse | Version-1 `parseExport`; reject invalid / duplicate ids before replace | `parseExport` implemented and unit-tested (AC-028 at parser level) | Wire UI to parser; keep fail-closed rules |
| Persistence replace | `replaceLibrary` after confirm; invalid/failed write leaves library unchanged | `replaceLibrary` implemented and unit-tested | Call only after confirm; surface errors |
| Confirm dialog | Explicit confirm before replace (NFR-008, AC-029) | ConfirmDialog exists for delete / discard / reset | Reuse for import replace |
| UI control | Import available to owner (US-010, UJ-006) | Toolbar stub behind flag; no file flow | Set flag true; file input + confirm + error banner |
| AC coverage | AC-027–AC-029 observable | AC-027 / AC-029 not UI-tested; AC-028 partial (parser) | B9 tests named AC-027, AC-028, AC-029 |

### Confirmed acceptance criteria (unchanged text; now in-scope for B9)

- **AC-027** Given a valid version-1 export and a library that differs from it, when the owner confirms import, then the library matches the file, including ids and timestamps.
- **AC-028** Given a file that is not valid version-1 JSON, or that contains a duplicate id, or a note that fails field validation, when import is attempted, then current notes are unchanged and an error is shown.
- **AC-029** Given the import confirmation, when the owner cancels, then current notes are unchanged.

Supporting rules (already normative; restated for handoff): BR-012 replace-not-merge; EC-022 valid empty `notes` replaces with nothing only after confirm; invalid/wrong version/duplicate ids leave library unchanged; VR-009–VR-011; INT-002; all notes validated before any note is replaced.

### Out of scope for this delta

Accounts, sync, sharing, attachments, Markdown/rich text, merge-import, category directory, cloud deploy, and any change to the version-1 export envelope.

## 1. Functional requirements

| ID | Priority | Statement | Source | Verified by |
| --- | --- | --- | --- | --- |
| FR-001 | Must | The owner can create a note with a title and an optional plain-text body. A successful save shows the note in the library. | PRD §4 create; §9 local tool | AC-001, AC-003 |
| FR-002 | Must | The owner can open a saved note, change its title and body, and save. The library shows the saved content. | PRD §4 edit | AC-004, AC-005 |
| FR-003 | Must | The owner can delete a note only after an explicit confirm. Cancel leaves the note unchanged. A confirmed delete removes that note from library, search, filters, and Recent, including after reload. | PRD §4 delete | AC-006, AC-007 |
| FR-004 | Must | The app shows a library of saved notes with title, category (or Uncategorized), pin state, and last-updated time. Default order is pinned notes first, then `updated_at` descending. Ties break by title, then id. | PRD §4 workspace | AC-017, AC-032 |
| FR-005 | Must | Each note has at most one category label. The owner can set or clear it. Clearing stores no category. | PRD §4 categories; §9 single label | AC-008, AC-009, AC-010 |
| FR-006 | Must | The owner can filter the library to one category or to all notes. The filter list is the distinct stored labels. A label with no remaining notes disappears from the filter list. | PRD §4 organize | AC-023, AC-024 |
| FR-007 | Must | The owner can search by a substring of title or body. Search combines with the active category filter. An empty query does not hide notes. The query is not sent anywhere. | PRD §4 search | AC-011, AC-012, AC-013, AC-014, AC-015, AC-016 |
| FR-008 | Must | The owner can pin and unpin a saved note. Pinned notes sort above unpinned notes in the default library and keep a visible pin marker in every view. | PRD §4 pin | AC-017, AC-018, AC-019 |
| FR-009 | Must | The owner can switch to a Recent view that lists the current result set by `updated_at` descending, including after an edit. | PRD §4 recently updated | AC-020, AC-021, AC-022 |
| FR-010 | Must | Saved notes survive a normal reload of the app. A failed write does not report success and does not drop the previous saved copy. | PRD §9 on-device notes | AC-002, AC-019, AC-030 |
| FR-011 | Must | The owner can export the full library to one local UTF-8 JSON file that contains every note field and `format_version` 1. | PRD §9 backup path; discovery risk | AC-025, AC-026 |
| FR-012 | Should | The owner can import a format-version-1 export. A valid file replaces the library only after confirm. An invalid file leaves current notes unchanged. | Derived from backup so a copy can be restored | AC-027, AC-028, AC-029 |
| FR-013 | Must | The app opens into the notes workspace with no account, password, or network identity step. | PRD §9; §11 out of scope | AC-032, AC-033 |
| FR-014 | Must | Note features work from local data while the machine is offline. The app does not sync, share, attach files, or call a third-party notes service. | PRD §11 out of scope | AC-026, AC-033 |
| FR-015 | Must | Leaving a note or switching selection while title, body, or category edits are unsaved asks the owner to save or discard before those edits are dropped. Pin on an already-saved note is a separate immediate persist (EC-015) and does not by itself clear dirty title/body/category. | Edit safety for FR-002, FR-005 | AC-005 |
| FR-016 | Must | Invalid fields are rejected with a visible message. The previous saved note stays as it was. | Supports FR-001, FR-002 | AC-003 |
| FR-017 | Must | An empty library offers a clear way to create the first note. A search or filter with no matches shows a no-results state and keeps stored notes intact. | Workspace usability | AC-013, AC-031 |
| FR-018 | Must | The system stores `created_at` once at creation and sets `updated_at` on every successful persist of title, body, category, or pin. | Supports Recent and library order | AC-004, AC-021 |

Normative export document:

```json
{
  "format": "personal-notes-export",
  "format_version": 1,
  "exported_at": "<ISO-8601>",
  "notes": [
    {
      "id": "<string>",
      "title": "<string>",
      "body": "<string>",
      "category": "<string or null>",
      "pinned": false,
      "created_at": "<ISO-8601>",
      "updated_at": "<ISO-8601>"
    }
  ]
}
```

Import accepts only `format` equal to `personal-notes-export` and `format_version` equal to 1. All notes are validated before any note is replaced. Duplicate ids inside one file fail the whole import.

## 2. Non-functional requirements

| ID | Category | Statement |
| --- | --- | --- |
| NFR-001 | Privacy | Note content is stored only in local persistence and in files the owner explicitly exports. |
| NFR-002 | Privacy | The application has no remote notes API, telemetry payload of note content, or account service. |
| NFR-003 | Integrity | A reload shows the last successfully saved library. A failed save leaves that library in place and shows an error. |
| NFR-004 | Performance | With up to 1,000 notes, changing search text, category, pin, or Recent updates the visible list within 100 ms on the owner’s machine. This is a target, not a measured result. |
| NFR-005 | Availability | The workspace is available when the local app is running. There is no hosted uptime SLO, on-call rotation, or status page. |
| NFR-006 | Capacity | The design goal is at least 1,000 notes, each with a body up to 100,000 characters, bounded by the storage medium’s real quota. Crossing the quota surfaces an error. |
| NFR-007 | Accessibility | Create, edit, save, delete, search, filter, pin, Recent, export, and import (when the Import control is enabled) can be completed from the keyboard. Controls have accessible names. |
| NFR-008 | Usability | One successful save is enough for a new note to appear in the library. Destructive delete, import replace, and local reset (EC-021) ask for confirmation. |
| NFR-009 | Compatibility | v1 targets a current desktop Chrome or Firefox used by the owner. The exact version is not mandated. |
| NFR-010 | Maintainability | A later framework choice must preserve these behaviors and the export format. Stack choice is not a scope change. |
| NFR-011 | Security | The threat boundary is whoever can use the owner’s machine or copy the export file. No compliance certification is claimed. |
| NFR-012 | Portability | Export files are UTF-8 JSON with `format_version` 1 so the owner can copy them as a backup. |

## 3. User roles and permissions

| ID | Name | Portal | Responsibilities |
| --- | --- | --- | --- |
| ROLE-OWNER | Owner (Venky) | Local web workspace | Capture, revise, organize, find, pin, review, delete, export, and restore personal notes. Operate the app locally. |

There is no guest, admin, or second user role in v1.

| Role | Can | Cannot |
| --- | --- | --- |
| ROLE-OWNER | Create, read, update, and delete own notes; set or clear one category; filter by category; search title and body; pin and unpin; open Recent; export the library; import a valid export after confirm | Sign in, create other users, share notes, sync to a cloud, add attachments, call third-party note services, or see anyone else’s notes |

## 4. User stories

| ID | Story | Traces to |
| --- | --- | --- |
| US-001 | As the owner, I want to create a note with a title and body so I can capture something quickly and see it in my library. | FR-001, FR-010, FR-016, FR-017 |
| US-002 | As the owner, I want to edit a saved note so the stored text matches what I meant. | FR-002, FR-015, FR-018 |
| US-003 | As the owner, I want to delete a note on purpose so my library stays free of notes I no longer want. | FR-003 |
| US-004 | As the owner, I want to give a note one category so I can group related notes. | FR-005 |
| US-005 | As the owner, I want to search titles and note text so I can retrieve a note without scanning everything. | FR-007 |
| US-006 | As the owner, I want to pin a note so important notes stay at the top of my library. | FR-004, FR-008 |
| US-007 | As the owner, I want a recently updated view so I can return to what I just changed. | FR-009, FR-018 |
| US-008 | As the owner, I want to filter by category, including together with search, so I can narrow a large pile of notes. | FR-006, FR-007 |
| US-009 | As the owner, I want to export every note to a local file so I can copy a backup. | FR-011, FR-014 |
| US-010 | As the owner, I want to restore from that file so a backup is usable after local data is lost. | FR-012 |
| US-011 | As the owner, I want a failed save to be obvious so I do not believe a note was stored when it was not. | FR-010, FR-016 |
| US-012 | As the owner, I want the app to open straight into my notes so I can work offline without an account. | FR-013, FR-014, FR-017 |

## 5. Acceptance criteria

### US-001 Create a note

- **AC-001** Given a new note, when the owner enters a non-empty title, an optional body, and saves, then the note appears in the library with that title and body.
- **AC-002** Given a note just saved, when the owner reloads the app, then that note is still present with the same title, body, category, and pin state.
- **AC-003** Given a title that is empty or only whitespace, when the owner saves, then no note is created and a validation message is visible.

### US-002 Edit a note

- **AC-004** Given a saved note, when the owner changes the title or body and saves, then the library shows the new text and a later `updated_at`. `created_at` stays the same.
- **AC-005** Given unsaved title, body, or category changes, when the owner switches notes or leaves that editor, then the app asks before discarding those changes.

### US-003 Delete a note

- **AC-006** Given a saved note, when the owner confirms delete and then reloads, then that note is absent from the library, search, category filters, and Recent.
- **AC-007** Given the delete confirmation, when the owner cancels, then the note content, pin, and category are unchanged.

### US-004 Categorize

- **AC-008** Given a saved note, when the owner sets one category label and saves, then the note shows that label and the category filter can limit the library to it.
- **AC-009** Given a categorized note, when the owner clears the category and saves, then the note is Uncategorized and no longer appears under that label’s filter.
- **AC-010** Given any note, the editor accepts at most one category label. A second label cannot be stored on that note.

### US-005 Search

- **AC-011** Given notes whose titles contain a phrase, when the owner searches that substring, then those notes appear.
- **AC-012** Given a phrase that exists only in a body, when the owner searches that substring, then that note appears.
- **AC-013** Given a query that matches no title and no body, when the search is applied, then the list shows a no-results state and stored notes remain after the query is cleared.
- **AC-014** Given a title `Launch Plan`, when the owner searches `launch plan`, then that note matches.
- **AC-015** Given a note whose category is `Taxes` and whose title and body do not contain that word, when the owner searches `Taxes`, then the note is not a search hit. The category filter is the way to select that label.
- **AC-016** Given an active category filter and a search query, when the owner clears the query, then the list shows that category’s notes again.

### US-006 Pin

- **AC-017** Given both pinned and unpinned notes, when the owner views the default library, then every pinned note appears above every unpinned note. Within each group, newer `updated_at` comes first.
- **AC-018** Given a pinned note, when the owner unpins it and the write succeeds, then it leaves the pinned group.
- **AC-019** Given a pinned note, when the owner reloads, then it is still pinned.

### US-007 Recent

- **AC-020** Given several notes with different `updated_at` values, when the owner opens Recent, then the newest update is first.
- **AC-021** Given Recent is open, when the owner edits and saves a note, then that note becomes the first item if its new `updated_at` is the latest.
- **AC-022** Given a pinned note that was updated earlier than an unpinned note, when the owner opens Recent, then the newer unpinned note is listed first and the older note still shows its pin marker.

### US-008 Filter

- **AC-023** Given notes in two categories, when the owner selects one category, then only notes with that exact label are listed.
- **AC-024** Given a category filter, when the owner also searches, then a note must match both the label and the title or body query.

### US-009 Export

- **AC-025** Given one or more notes, when the owner exports, then the local file is UTF-8 JSON with `format` `personal-notes-export`, `format_version` 1, `exported_at`, and every note’s id, title, body, category, pinned, created_at, and updated_at. Zero notes exports an empty `notes` array and the same envelope.
- **AC-026** Given an export, the file is produced for the owner to keep locally. The app does not upload note content as part of export.

### US-010 Import

- **AC-027** Given a valid version-1 export and a library that differs from it, when the owner confirms import, then the library matches the file, including ids and timestamps.
- **AC-028** Given a file that is not valid version-1 JSON, or that contains a duplicate id, or a note that fails field validation, when import is attempted, then current notes are unchanged and an error is shown.
- **AC-029** Given the import confirmation, when the owner cancels, then current notes are unchanged.

### US-011 Failed save

- **AC-030** Given local persistence rejects a write, when the owner saves, then an error is visible, the UI does not claim success, and the last good copy of that note remains after reload.

### US-012 Open the workspace

- **AC-031** Given no saved notes, when the owner opens the app, then an empty state and a create action are shown.
- **AC-032** Given saved notes, when the owner opens the app, then the library is shown with no login step.
- **AC-033** Given a machine with no network, when the owner creates, edits, searches, pins, filters, exports, and (when Import is enabled) imports a local file, then those actions complete against local data.

## 6. User journeys

| ID | Name | Actor | Steps |
| --- | --- | --- | --- |
| UJ-001 | Capture a note | ROLE-OWNER | Open the app; start a new note; enter title and optional body; optionally set one category; save; see the note in the default library. |
| UJ-002 | Find and revise | ROLE-OWNER | Type a search substring; open a match; change the text; save; see the new text and a newer updated time. |
| UJ-003 | Organize | ROLE-OWNER | Open a note; set a category; pin it; return to the library; see it in the pinned group; filter to that category. |
| UJ-004 | Review recent work | ROLE-OWNER | Switch to Recent; confirm the latest saved change is first; open that note. |
| UJ-005 | Remove a note | ROLE-OWNER | Open a note; choose delete; cancel once and see the note remain; choose delete again and confirm; see it gone after reload. |
| UJ-006 | Back up and restore | ROLE-OWNER | Export a JSON file and copy it aside; later choose import; cancel once and see data unchanged; import again and confirm; see the library match the file. |

## 7. Edge cases

| ID | Case | Expected |
| --- | --- | --- |
| EC-001 | Library has no notes | Empty state and a create action. Export writes a valid file with an empty notes array. |
| EC-002 | Title is whitespace | Save is rejected. No new note. No change to an existing note. |
| EC-003 | Two notes share the same title | Both are kept. Search returns both. Ids differ. |
| EC-004 | Body is empty | Save is allowed when the title is valid. |
| EC-005 | Body is exactly 100,000 characters | Save is allowed. |
| EC-006 | Body is 100,001 characters | Save is rejected. Previous saved body remains. |
| EC-007 | Title is exactly 200 characters | Save is allowed. |
| EC-008 | Title is 201 characters after trim | Save is rejected. |
| EC-009 | Search text looks like a regular expression | The query is a literal substring, not a pattern. |
| EC-010 | Search has leading or trailing spaces | Those spaces are trimmed before matching. Internal spaces stay significant. |
| EC-011 | Query matches only the category label | The note is not returned by search. |
| EC-012 | `Work` and `work` both exist | They remain two filters. |
| EC-013 | The last note in a category is deleted or relabeled | That label drops off the filter list. |
| EC-014 | Every visible note is pinned | The pinned group lists them by `updated_at` descending. The unpinned group is empty. |
| EC-015 | Pin is toggled on a saved note | The pin write persists immediately and updates `updated_at`. Unsaved title or body in that editor stays dirty and still follows AC-005. |
| EC-016 | Pin is set on a note that has never been saved | Pin stays in the draft until the first successful save. |
| EC-017 | Owner switches notes with a dirty editor (unsaved title, body, or category) | The app asks to save or discard before the other note replaces the draft. |
| EC-018 | Delete is confirmed while the editor is dirty | The note is removed and the unsaved draft is discarded. |
| EC-019 | Two tabs edit the same note | Last successful save of that id wins. v1 has no merge. A dirty editor is not overwritten silently by the other tab. Reloading the list picks up saves from the other tab. |
| EC-020 | Storage quota or a disabled store blocks the write | Error is shown. Success is not claimed. Last good data remains when the store still has it. |
| EC-021 | Local data is unreadable | The app shows an error, does not invent notes, and still lets the owner export any notes it can read or reset the local library after confirm. |
| EC-022 | Import file is empty JSON, wrong version, or has duplicate ids | Library unchanged and an error is shown, except a valid version-1 file whose notes array is empty, which replaces the library with nothing only after confirm. |
| EC-023 | Owner cancels import or delete | Data unchanged. |
| EC-024 | Network is unavailable | Local create, edit, search, pin, filter, Recent, and export still work. |
| EC-025 | Body contains multiple lines and repeated spaces | Stored and shown with those characters preserved. |
| EC-026 | `updated_at` ties | Order uses title ascending, then id ascending, after the primary sort. |
| EC-027 | Import while the editor has unsaved title, body, or category edits | Cancel import: library and dirty draft unchanged. Confirm import after a valid parse: library is replaced and the unsaved draft is discarded (same family as EC-018). |

## 8. Business rules

| ID | Rule |
| --- | --- |
| BR-001 | v1 has a single owner and no identity check. |
| BR-002 | A note has zero or one category label. |
| BR-003 | Relabeling one note does not change the label on any other note. |
| BR-004 | Category filters use exact, case-sensitive text after trim. |
| BR-005 | Search applies to title and body only, as a case-insensitive literal substring, AND the active category filter. |
| BR-006 | An empty search query leaves category filtering in effect and otherwise shows the full library. |
| BR-007 | Default library order is pinned first, then `updated_at` descending. |
| BR-008 | Recent order is `updated_at` descending only. Pin state stays visible and does not change that order. |
| BR-009 | `created_at` is set once. `updated_at` changes when a persist succeeds for title, body, category, or pin. |
| BR-010 | Delete is permanent inside the app. Recovery is by importing an earlier export the owner still has. There is no trash view in v1. |
| BR-011 | A new id is assigned at create and kept stable across edit, pin, export, and import. |
| BR-012 | Import of a valid file replaces the entire library after confirm. It does not merge note by note. |
| BR-013 | Export and import are owner-triggered local file actions. |
| BR-014 | The app does not add accounts, sharing, sync, attachments, or external integrations in order to satisfy these requirements. |
| BR-015 | Timestamps are stored as ISO-8601 instants from the client clock. |

## 9. Validation rules

| ID | Field | Rule |
| --- | --- | --- |
| VR-001 | note.title | Required after trim. Length 1 to 200 characters (JavaScript UTF-16 code units). Whitespace-only is invalid. |
| VR-002 | note.body | Optional. Length 0 to 100,000 characters (JavaScript UTF-16 code units). Newlines and spaces are kept. |
| VR-003 | note.category | Optional. Null when cleared. When set, trim to 1–40 characters (JavaScript UTF-16 code units), a single line, with no newline or tab. |
| VR-004 | note.pinned | Boolean. Default false on create. |
| VR-005 | note.id | Required, non-empty, unique in the library and inside an import file. |
| VR-006 | note.created_at | Required ISO-8601 instant. Immutable after create. |
| VR-007 | note.updated_at | Required ISO-8601 instant. Greater than or equal to `created_at` on write. |
| VR-008 | search.query | Trimmed. May be empty. Matched literally. Maximum entry length 200 characters (JavaScript UTF-16 code units); longer input is truncated for matching. |
| VR-009 | export.format | Must equal `personal-notes-export` on import. |
| VR-010 | export.format_version | Must equal 1 on import. Other versions are rejected. |
| VR-011 | import.notes | Every element must pass note field rules before the library is replaced. |

## 10. Data requirements

| Entity | Fields |
| --- | --- |
| Note | `id` string, required, unique; `title` string, required, 1–200; `body` string, required as a value, may be empty, max 100,000; `category` string or null, max 40; `pinned` boolean, default false; `created_at` ISO-8601, immutable; `updated_at` ISO-8601 |
| ExportDocument | `format` literal `personal-notes-export`; `format_version` integer 1; `exported_at` ISO-8601; `notes` array of Note |
| Library | Ordered collection of Note records in local persistence. Session-only UI state (open note, search text, selected filter, Recent vs library) is not required to survive reload. |

Category is not a separate stored entity. The filter list is derived from current note labels.

The search index, if any, is derived from title and body and must not disagree with the saved note.

## 11. Integration requirements

| ID | System | Direction | Notes |
| --- | --- | --- | --- |
| INT-001 | Owner-chosen local export file | Outbound | User action writes the version-1 JSON document. No network endpoint. |
| INT-002 | Owner-chosen local import file | Inbound | User action reads a version-1 JSON document and, after confirm, replaces the library. |
| INT-003 | Third-party APIs, identity providers, and cloud drives | None | Not part of v1. Note content is not sent to them. |

## 12. Performance and availability requirements

These are the performance and availability subset of the NFRs.

| ID | Category | Statement |
| --- | --- | --- |
| NFR-004 | Performance | Search, filter, pin, and Recent refresh the visible list within 100 ms for libraries up to 1,000 notes on the owner’s machine. Target only; this document does not record a benchmark. |
| NFR-005 | Availability | Usable while the local app process is running. No remote availability SLO. |
| NFR-006 | Capacity | Goal of at least 1,000 notes and 100,000 characters per body, subject to the storage quota, with a visible error when a write cannot fit. |
| NFR-003 | Integrity | Availability of data means the last successful local save, not a replica in another region. |

Offline use is required by AC-033. A closed or unlaunched app has nothing to serve, and that is acceptable.

## 13. Requirement dependencies and traceability

### Dependencies

| From | To | Type |
| --- | --- | --- |
| FR-001 | FR-010 | depends_on |
| FR-001 | FR-016 | depends_on |
| FR-002 | FR-001 | depends_on |
| FR-002 | FR-015 | depends_on |
| FR-002 | FR-018 | depends_on |
| FR-003 | FR-004 | depends_on |
| FR-004 | FR-010 | depends_on |
| FR-006 | FR-005 | depends_on |
| FR-007 | FR-004 | depends_on |
| FR-008 | FR-010 | depends_on |
| FR-008 | FR-004 | depends_on |
| FR-009 | FR-018 | depends_on |
| FR-009 | FR-007 | depends_on |
| FR-011 | FR-010 | depends_on |
| FR-012 | FR-011 | depends_on |
| FR-014 | FR-013 | depends_on |
| FR-017 | FR-004 | depends_on |
| US-010 | FR-011 | depends_on |
| INT-002 | INT-001 | depends_on |

Build Must stories US-001 through US-009, US-011, and US-012 before treating US-010 import as required for a first usable workspace. Export (US-009) is Must because the PRD backup path depends on it. Export-only MVP is shipped and Stage 8 cleared; owner has now approved US-010 / FR-012 as the next build (B9 / FEAT-020 / T-016).

### Traceability

| Requirement | PRD ref | Stories |
| --- | --- | --- |
| FR-001 | PRD §4 Create and edit notes | US-001 |
| FR-002 | PRD §4 Create and edit notes | US-002 |
| FR-003 | PRD §4 Delete notes | US-003 |
| FR-004 | PRD §4 main features; §1 workspace | US-006, US-012 |
| FR-005 | PRD §4 categories; §9 single label | US-004 |
| FR-006 | PRD §4 organize notes using categories | US-008 |
| FR-007 | PRD §4 search by title and content | US-005, US-008 |
| FR-008 | PRD §4 pin important notes | US-006 |
| FR-009 | PRD §4 view recently updated notes | US-007 |
| FR-010 | PRD §9 notes stay on device | US-001, US-011 |
| FR-011 | PRD §9 local backup/export; discovery data-loss risk | US-009 |
| FR-012 | PRD §9 backup path (restore is a Should derived from that risk) | US-010 |
| FR-013 | PRD §9 no accounts; §11 out of scope | US-012 |
| FR-014 | PRD §11 out of scope (sync, sharing, integrations) | US-009, US-012 |
| FR-015 | PRD §4 edit | US-002 |
| FR-016 | PRD §4 create and edit | US-001, US-011 |
| FR-017 | PRD §1 simple workspace | US-001, US-005, US-012 |
| FR-018 | PRD §4 recently updated | US-002, US-007 |
| NFR-001 | PRD §9 local storage | US-009, US-012 |
| NFR-004 | PRD §2 quickly retrieve | US-005, US-007 |
| NFR-005 | PRD §9 no SLA; owner operates locally | US-012 |
| NFR-011 | PRD §8 regulatory assumption; discovery privacy risk | US-009 |

Project-card `target_users` (students, professionals, and individual users) is superseded for v1 by PRD §9: the audience is the owner only.

### requirements.agent.md

Coding and test agents use this artifact as the behavioral contract for Personal Notes Manager v1.

- Implement Must items before Should. US-010 / FR-012 import is the only Should feature. Export-only MVP is already shipped; owner approved B9 Import enablement. Do not invent merge-import, rich text, or accounts while enabling Import.
- Keep the product small and local. Do not add login, multi-user roles, sync, sharing, attachments, rich text, or network services because the project card says enterprise or because the original audience line mentioned students and professionals.
- The approved PRD complexity is small. The project field `enterprise` is metadata only, not permission to widen scope.
- Choose any stack that satisfies the FRs, NFRs, validation rules, and the version-1 export schema. Record the storage engine in code comments or the build README, not by editing these requirements in place.
- Treat section 5 acceptance criteria as the test list. Map tests to AC ids. For Import, AC-027, AC-028, and AC-029 must be observable (confirm replace, invalid file leaves library unchanged, cancel leaves library unchanged), including EC-022 and EC-027.
- Preserve plain-text bodies, stable note ids, immutable `created_at`, and the sort rules in BR-007 and BR-008.
- Length limits are JavaScript UTF-16 code units (owner-approved).
- Search must stay literal and limited to title and body. Category selection is a filter over stored labels (no Uncategorized filter bucket). Category match stays case-sensitive after trim.
- Dirty leave/switch prompts cover title, body, and category (FR-015 / AC-005). Pin on a saved note remains an immediate separate write (EC-015). Confirmed import discards a dirty draft (EC-027).
- On destructive actions (delete, import replace, local reset), require an explicit confirm. Replace the whole library; do not merge note by note (BR-012).
- Surface storage errors. Do not swallow quota failures. A failed `replaceLibrary` must leave the previous library in place and show an error (AC-028 family).
- Do not mark Import implemented, security-cleared, or deployed inside requirements unless that work was actually run.