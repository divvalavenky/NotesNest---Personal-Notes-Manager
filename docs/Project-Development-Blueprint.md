# Project Development Blueprint — Personal Notes Manager

## Product summary

Build a lightweight web application that allows users to create, edit, organize and search personal notes in one place.

## Objectives

Provide a simple and organized digital workspace where users can securely maintain and quickly retrieve their personal notes.

## Users

Students, professionals and individual users.

## Scope

- Create and edit notes
- Delete notes
- Organize notes using categories
- Search notes by title and content
- Pin important notes
- View recently updated notes

## Preferred technology

_See architecture output._

## Requirements

# requirements.md

## Personal Notes Manager — engineering requirements

| Field | Value |
| --- | --- |
| Artifact | requirements.md |
| Companion | requirements.agent.md (section 14) |
| PRD version | 1 (approved) |
| Product scope | Small, local, single-user v1 |
| Complexity used for this spec | small (approved PRD and discovery) |
| Project-card complexity label | enterprise (mismatch; see open questions) |
| Owner | Venky |
| Status of the target app | Not implemented, not deployed, and not tested by this document |

This document turns the approved PRD into behavior that can be built and checked. It does not claim that any screen, store, or test run exists.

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

- Audience is the owner (Venky) only.
- The app runs on the owner’s machine. Note content stays on that machine except when the owner copies an export file.
- Framework and storage engine (for example browser storage or a local file) are build choices. They must meet the behavioral rules below.
- A note body is plain text. Line breaks are kept. Markdown rendering is not required.
- A category is one optional single-line label stored on the note. There is no separate category directory, bulk rename, or multi-label tagging.
- Category match is case-sensitive after trim. `Work` and `work` are different labels.
- Duplicate titles are allowed.
- Pin and other persisted edits update `updated_at`.
- Import of a valid export replaces the whole library after an explicit confirm.
- Default library order is pinned notes first, then most recently updated. The Recent view orders only by `updated_at`.
- Search is a trimmed, case-insensitive substring over title and body, and treats the query as literal text.
- Primary use is a desktop browser window. A narrow window still allows the same actions. There is no native mobile client.
- No support organization and no uptime commitment. The owner runs the app when they want it.
- Security means local storage plus an export the owner can copy. This spec certifies neither compliance nor resistance to someone who can use the machine.
- Delivery timing in the PRD is an estimate, not a date in this spec.
- Market demand was not researched and is not a requirement.

## Open questions

- PRD section 10 prints `[object Object]` twice, so those contradiction records are unreadable. No extra constraint was taken from them.
- Storage engine is unspecified. Behavior is specified; the engine is not.
- Plain text is assumed. Rich text or Markdown is undecided and excluded until the owner asks for it.
- Category case-sensitivity is assumed. Case-insensitive grouping was not requested.
- Restore replaces all notes. A merge import was not requested.
- Import is specified as Should so backup can be restored. Confirm if v1 must ship import with the first usable build or may follow after export.
- Desktop browser family is not named. Current Chrome or Firefox on the owner’s machine is assumed sufficient.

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
| FR-015 | Must | Leaving a note or switching selection while title or body edits are unsaved asks the owner to save or discard before those edits are dropped. | Edit safety for FR-002 | AC-005 |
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
| NFR-007 | Accessibility | Create, edit, save, delete, search, filter, pin, Recent, and export can be completed from the keyboard. Controls have accessible names. |
| NFR-008 | Usability | One successful save is enough for a new note to appear in the library. Destructive delete and import ask for confirmation. |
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
- **AC-005** Given unsaved title or body changes, when the owner switches notes or leaves that editor, then the app asks before discarding those changes.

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
- **AC-033** Given a machine with no network, when the owner creates, edits, searches, pins, filters, and exports, then those actions complete against local data.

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
| EC-017 | Owner switches notes with a dirty editor | The app asks to save or discard before the other note replaces the draft. |
| EC-018 | Delete is confirmed while the editor is dirty | The note is removed and the unsaved draft is discarded. |
| EC-019 | Two tabs edit the same note | Last successful save of that id wins. v1 has no merge. A dirty editor is not overwritten silently by the other tab. Reloading the list picks up saves from the other tab. |
| EC-020 | Storage quota or a disabled store blocks the write | Error is shown. Success is not claimed. Last good data remains when the store still has it. |
| EC-021 | Local data is unreadable | The app shows an error, does not invent notes, and still lets the owner export any notes it can read or reset the local library after confirm. |
| EC-022 | Import file is empty JSON, wrong version, or has duplicate ids | Library unchanged and an error is shown, except a valid version-1 file whose notes array is empty, which replaces the library with nothing only after confirm. |
| EC-023 | Owner cancels import or delete | Data unchanged. |
| EC-024 | Network is unavailable | Local create, edit, search, pin, filter, Recent, and export still work. |
| EC-025 | Body contains multiple lines and repeated spaces | Stored and shown with those characters preserved. |
| EC-026 | `updated_at` ties | Order uses title ascending, then id ascending, after the primary sort. |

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
| VR-001 | note.title | Required after trim. Length 1 to 200 characters. Whitespace-only is invalid. |
| VR-002 | note.body | Optional. Length 0 to 100,000 characters. Newlines and spaces are kept. |
| VR-003 | note.category | Optional. Null when cleared. When set, trim to 1–40 characters, a single line, with no newline or tab. |
| VR-004 | note.pinned | Boolean. Default false on create. |
| VR-005 | note.id | Required, non-empty, unique in the library and inside an import file. |
| VR-006 | note.created_at | Required ISO-8601 instant. Immutable after create. |
| VR-007 | note.updated_at | Required ISO-8601 instant. Greater than or equal to `created_at` on write. |
| VR-008 | search.query | Trimmed. May be empty. Matched literally. Maximum entry length 200 characters; longer input is truncated for matching. |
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

Build Must stories US-001 through US-009, US-011, and US-012 before treating US-010 import as required for a first usable workspace. Export (US-009) is Must because the PRD backup path depends on it.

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

- Implement Must items before Should. US-010 / FR-012 import is the only Should feature. Ship export even if import waits.
- Keep the product small and local. Do not add login, multi-user roles, sync, sharing, attachments, rich text, or network services because the project card says enterprise or because the original audience line mentioned students and professionals.
- The approved PRD complexity is small. The project field `enterprise` is an open mismatch, not permission to widen scope.
- Choose any stack that satisfies the FRs, NFRs, validation rules, and the version-1 export schema. Record the storage engine in code comments or the build README, not by editing these requirements in place.
- Treat section 5 acceptance criteria as the test list. Map tests to AC ids. A requirement is done when its ACs are observable, including reload, failed write, empty library, and offline use.
- Preserve plain-text bodies, stable note ids, immutable `created_at`, and the sort rules in BR-007 and BR-008.
- Search must stay literal and limited to title and body. Category selection is a filter.
- On destructive actions (delete, import replace, local reset), require an explicit confirm.
- Surface storage errors. Do not swallow quota failures.
- Do not mark the target application implemented, deployed, or tested inside requirements or status fields unless that work was actually run.

## Architecture

# architecture.md

## Personal Notes Manager — technical architecture

| Field | Value |
| --- | --- |
| Artifact | architecture.md |
| Companion notes | Section “Implementer notes” (architecture.agent.md) |
| Requirements | requirements.md (approved), PRD version 1 |
| Product | Personal Notes Manager v1 |
| Owner | Venky |
| Architecture style | Local single-page modular monolith |
| Complexity used | small (approved PRD and requirements) |
| Project-card label | enterprise (metadata mismatch; scope stays small) |
| Target app status | Not implemented, not deployed, and not tested by this document |

This document decides structure, stack, storage, and in-process contracts. Behavioral rules, acceptance criteria, and the version-1 export schema stay in requirements.md. Where a structural choice could change behavior, requirements win.

Nothing in this artifact was built, run, hosted, or measured.

## 1. Decision

Ship one local web application that opens straight into a notes workspace. The browser holds the UI, the domain rules, and the note library. IndexedDB in that browser profile is the system of record. A JSON file the owner downloads or picks is the backup. There is no application server, no account service, and no remote notes API.

## 2. Why this shape

| Driver | Architectural consequence |
| --- | --- |
| FR-013, BR-001 | The app opens into the workspace. There is no login module and no session token. |
| FR-014, NFR-001, NFR-002, INT-003 | Note content stays in local persistence and in export files the owner writes. The running app does not call a notes service. |
| FR-010, NFR-003 | A successful write survives reload. A failed write leaves the previous library in place and surfaces an error. |
| NFR-006 | About 1,000 notes, with bodies up to 100,000 characters, must fit or fail visibly. That rules out `localStorage` as the store. |
| FR-011, FR-012, NFR-012 | Backup is a UTF-8 JSON document, `format` `personal-notes-export`, `format_version` 1. Import is a full replace after confirm, and it is the only Should feature. |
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
| Toolbar | Search box, category select, Library / Recent switch, New, Export, Import |
| List | Title, category or the label Uncategorized, pin marker, `updated_at`. Bodies stay out of the row |
| Editor | Title, plain-text body, one category field, Pin, Save, Delete for a saved note |
| Dialogs | Delete, discard unsaved title/body/category, import replace, reset local library |
| Banners | Validation, write failure, unreadable local data, no-results |

Session state that reload may drop: selected note, draft text, search text, category filter, Library vs Recent. The library itself reloads from IndexedDB (FR-010).

### Editor rules

- A new note is a draft with no id until the first successful create (BR-011).
- Title, body, and category share one Save. They mark the draft dirty.
- Pin on a saved note calls `setPinned` immediately and bumps `updated_at`. Unsaved title, body, and category stay dirty (EC-015).
- Pin on an unsaved draft stays on the draft until the first successful save (EC-016).
- Switching notes or starting another draft while title, body, or category is dirty asks to save, discard, or cancel (FR-015, AC-005). Category is included so a label edit is not dropped on the way out.
- Confirmed delete removes the stored note and discards the dirty draft (EC-018). Cancel leaves the note unchanged (AC-007).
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

Native controls with accessible names: search, category, Library, Recent, New, Save, Delete, Pin, Export, Import. Confirmations use a modal dialog. Escape and the cancel control leave data unchanged. The same actions work in a narrow window (NFR-007).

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

The UI calls `replaceLibrary` only after `parseExport` succeeds and the owner confirms. Cancel calls nothing (AC-029).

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

Import sequence:

```mermaid
sequenceDiagram
  actor Owner
  participant UI as Workspace UI
  participant Domain as parseExport
  participant Repo as NotesRepository
  participant IDB as IndexedDB
  Owner->>UI: Choose a JSON file
  UI->>Domain: parseExport
  alt invalid
    Domain-->>UI: error
    UI-->>Owner: message, library unchanged
  else valid
    UI-->>Owner: Confirm full replace
    alt cancel
      Owner->>UI: Cancel
      UI-->>Owner: library unchanged
    else confirm
      Owner->>UI: Confirm
      UI->>Repo: replaceLibrary
      Repo->>IDB: clear and put in one transaction
      IDB-->>UI: committed library or abort error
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
| INT-002 | Owner-chosen import file | Inbound | File input, `parseExport`, confirm, `replaceLibrary`. Should, after the Must path. |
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
- Context: The project card says enterprise. The approved PRD and requirements say small, one owner, local data, no accounts, no sync.
- Trade-off: A later multi-user product would be a new design. v1 stays one deployable static app and one database in the browser profile.

### ADR-002 — No agent SDK in the product

- Status: accepted
- Decision: The notes app does not depend on an agent SDK, a model API, or a tool-calling runtime. Factory tooling that helps write the code is not a runtime dependency.
- Context: Features are CRUD, local search, and a JSON file. None of them need a model.
- Trade-off: Summaries, smart tagging, and cloud transcription stay out of v1. The app still runs offline with a predictable Note contract.

### ADR-003 — Gate Must work ahead of import

- Status: accepted
- Decision: Build and check every Must story, including export, before treating import as required. Import (FR-012, US-010) is the only Should feature. There is no remote feature-flag service. A local constant may hide the Import control until that story is included.
- Context: Requirements section 13 says the first usable workspace can exist before import. Export is Must because backup depends on it.
- Trade-off: Until import ships, a backup file cannot restore the library from inside the app. The owner can still copy the file aside.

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
- Decision: `NotesRepository` plus `buildExport` / `parseExport` are the contracts coding implements. Version-1 import rejects unknown keys and any note that fails VR rules. The whole file is accepted or rejected before `replaceLibrary`.
- Context: NFR-002 forbids a remote notes API. AC-027 requires ids and timestamps from the file to round-trip. AC-028 requires an invalid file to leave the library unchanged.
- Trade-off: A file with an extra field will not import until the format version changes. That is safer than silently dropping a misspelled title.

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
- Import after Must work means the first usable build can ship export alone.
- React and Vite are a maintainable default, not a product requirement. A later UI library must keep the repository and export contracts (NFR-010).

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

1. Domain types, validators, sort, search, export parse and build, with unit tests.
2. IndexedDB repository and failure tests (quota or abort leaves the previous store).
3. Workspace for every Must story, including export download.
4. UI tests mapped to AC ids.
5. Security checklist from ADR-004.
6. Import UI and replace flow (Should), unless the first usable build stops after export.

Map tests to AC ids from requirements.md. A story is done when its acceptance criteria are observable. This architecture does not mark any test as passed.

## 21. Assumptions

- Audience is the owner only. The project-card audience of students and professionals is superseded for v1.
- Complexity is small. The enterprise label is a project-metadata mismatch.
- The app is a local SPA. Framework details can change if the repository contract, validation rules, and export schema stay.
- Note body is plain text. Length is JavaScript string length.
- Category is one optional label on the note. Filter match is case-sensitive after trim.
- Dirty state for the leave prompt includes title, body, and category. Pin on a saved note is a separate write.
- Import replaces the whole library after confirm. The first usable build may ship without the Import control. Export stays in.
- The supported origin is loopback, in current desktop Chrome or Firefox.
- Session UI state does not survive reload.
- No market, budget, SLA, or compliance claim is added here.
- This document is a design. It is not execution evidence.

## 22. Open questions

- Must the first usable build include import, or is export-only acceptable until the Should story?
- PRD section 10 rendered contradictions as `[object Object]`. This design adds no constraint from those records. Are there hidden contradictions to apply?
- Is UTF-16 code-unit length the limit the owner wants for title, body, and category?

## 23. Implementer notes

These are the notes for architecture.agent.md.

- requirements.md is the behavioral source of truth: FR, AC, VR, BR, and the export example.
- architecture.md is the structural source of truth: modules, IndexedDB, `NotesRepository`, `buildExport`, `parseExport`, hosting, and ADRs.
- If they conflict, follow the requirements behavior and adjust the structure. Do not add login, sync, sharing, attachments, rich text, telemetry, or a notes HTTP API.
- The enterprise label does not authorize extra services.
- Implement Must stories before import. Keep export in the first usable build.
- UI code talks to `NotesRepository`. It does not issue IndexedDB requests on its own.
- Do not report a successful save when validation fails or the transaction aborts.
- Do not mark the target app implemented, deployed, or tested unless that work was actually run.

## 24. Execution honesty

This architecture was written from the approved PRD and requirements. The Personal Notes Manager application has not been implemented, deployed, or tested in this session. Performance numbers in the requirements remain targets, not measurements.

## Project Planning

# project-plan.md

## Personal Notes Manager — development plan

| Field | Value |
| --- | --- |
| Artifact | project-plan.md |
| Companion | Implementer notes at the end (project-plan.agent.md) |
| Upstream | PRD v1, requirements.md, architecture.md |
| Owner | Venky |
| Product | Personal Notes Manager v1 |
| Complexity used | small (approved PRD, requirements, and architecture) |
| Project-card label | enterprise (metadata mismatch; this plan does not widen scope) |
| Architecture | Local single-page modular monolith |
| Stack | TypeScript, React 18, Vite, IndexedDB, Vitest, Testing Library, fake-indexeddb, plain CSS |
| MVP | Must workspace on loopback, including export, tests, and the local security checklist |
| After MVP | Import / full replace (FR-012, US-010) only after approval |
| Target app status | Not implemented, not deployed, and not tested. This plan has not been executed. |

Effort figures are **estimates** in person-hours for one engineer. They are not dates and not a commitment.

## 1. Outcome

Build a local web workspace Venky opens directly in a desktop browser. Notes stay in IndexedDB for `http://127.0.0.1`. The owner can create, edit, delete, categorize, search, pin, and review recent notes, and can download a version-1 JSON backup. There is no account, no notes API, and no cloud sync.

The first usable build is the Must set. Import stays behind a later release so a backup file can be copied before the app can restore from it.

## 2. MVP

**Goal:** One owner can capture and retrieve personal notes on their machine, including a local export file, with behavior checked against the Must acceptance criteria.

Included: FEAT-001 through FEAT-019 and tasks T-001 through T-015.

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

`parseExport` and `replaceLibrary` are built and unit-tested in the MVP so the schema and the transaction exist. The Import control stays hidden until FEAT-020 is approved.

## 3. Future releases

| Feature | Title | Note |
| --- | --- | --- |
| FEAT-020 | Import and replace | Should (FR-012, US-010). Task T-016. Start only after MVP approval. A valid file replaces the whole library after confirm. |
| FEAT-021 | Rich text or Markdown | Out of the approved PRD. Plain text stays until a new requirements change. |
| FEAT-022 | Accounts, sync, sharing, attachments | Out of v1 (BR-014). A multi-user or hosted product needs a new architecture. The enterprise label does not authorize this work. |

## 4. Modules

| ID | Name | Responsibility |
| --- | --- | --- |
| MOD-HOST | App host | Vite + React + TypeScript scaffold, loopback scripts, production CSP, run notes |
| MOD-DOMAIN | Domain | Note shape, VR-001–VR-011, `selectVisible`, sort, `buildExport`, `parseExport` |
| MOD-REPO | Notes repository | Only IndexedDB writer. Load, create, update content, set pin, delete, replace, reset |
| MOD-SESSION | Session state | Draft, dirty flag, query, category filter, Library vs Recent. Dropped on reload |
| MOD-UI | Workspace UI | Single screen: toolbar, list, editor, confirms, banners, keyboard access |

Suggested layout (a plan, not existing files):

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
| FEAT-020 | Import and replace | MOD-UI | no | FR-012, US-010, INT-002 |
| FEAT-021 | Rich text or Markdown | MOD-UI | no | Deferred. Plain text is the v1 body. |
| FEAT-022 | Accounts, sync, sharing | MOD-HOST | no | BR-014, INT-003. Out of v1. |

## 6. Milestones

| ID | Title | Goal |
| --- | --- | --- |
| M1 | Scaffold and domain | The app project boots on loopback. Pure validation, query, and export functions exist with unit tests written beside them. |
| M2 | Repository | IndexedDB is the system of record. Commit, abort, replace, and unreadable-load tests are written. |
| M3 | Must workspace | The owner can capture, organize, find, pin, review, and export notes in one screen. |
| M4 | Verification | UI tests map to Must AC ids. The ADR-004 checklist is filled in. MVP is the usable slice. |
| M5 | Import | Restore from a version-1 file. Outside the MVP until approved. |

M1 through M4 are the MVP. M5 is FEAT-020.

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
| T-016 | M5 | Import control, confirm, and replace | T-004, T-006, T-015 | should | medium | 6 | no | MOD-UI, MOD-DOMAIN, MOD-REPO |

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

### T-016 — Import (not in the MVP)

Show Import only when this task is approved. Read a local file, run `parseExport`, and on success ask to replace the whole library. Cancel calls nothing. Confirm calls `replaceLibrary`. An invalid file or a failed transaction leaves current notes in place and shows an error. A valid empty `notes` array replaces the library with nothing only after confirm.

Done when AC-027, AC-028, and AC-029 are observable and covered by tests.

## 8. Implementation order

Execute in this order when one person is building:

1. T-001
2. T-002
3. T-003
4. T-004
5. T-005
6. T-006
7. T-007
8. T-008
9. T-009
10. T-010
11. T-011
12. T-012
13. T-013
14. T-014
15. T-015
16. T-016 only after the MVP is approved for import

`from` depends on `to` in the dependency list. The graph has no cycles.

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
| R-006 | Import replace can wipe the current library. | Keep Import out of the MVP. When approved, validate the whole file, then confirm, then one transaction. |
| R-007 | `fake-indexeddb` can disagree with Chrome or Firefox quota and abort behavior. | Repository tests use the fake. AC-030 and EC-020 also need one check in the owner’s browser during T-013. |
| R-008 | A strict production CSP blocks Vite HMR if it is applied to the dev server. | Use the strict `connect-src 'none'` policy on the production build only. |
| R-009 | PRD section 10 contradictions rendered as `[object Object]` and were not applied. | Build to requirements.md and architecture.md. Add a constraint only if the owner supplies the missing text. |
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
| PAC-011 | T-015 | Run notes name IndexedDB, loopback, and a hidden Import control. |
| PAC-012 | T-016 | Import stays unavailable until this task is approved, then meets AC-027–AC-029. |

## 13. Assumptions

- Audience is Venky only. The project-card line about students and professionals is superseded for v1.
- Complexity for planning is small. The enterprise field is a metadata mismatch.
- The first usable build ships export and hides import (ADR-003). That default stands until the owner says otherwise.
- Stack is the architecture choice: TypeScript, React 18, Vite, IndexedDB. It is not a scope change.
- Length limits use JavaScript UTF-16 code units, as architecture decided.
- Category match stays case-sensitive. Import, when built, replaces the library and does not merge.
- Dirty state includes title, body, and category. Pin on a saved note is its own write.
- Session UI state does not need to survive reload.
- One engineer. Hours are estimates.
- No market, budget, SLA, or compliance claim is added.
- Nothing in this plan was implemented, deployed, or tested.

## 14. Open questions

- Should the first usable build include import? This plan leaves T-016 out of the MVP until you approve it.
- PRD section 10 rendered contradictions as `[object Object]`. Are there hidden constraints to add?
- Are UTF-16 code-unit limits the lengths you want for title (200), body (100,000), and category (40)?

## 15. Implementer notes (project-plan.agent.md)

- You are implementing Personal Notes Manager from this plan. Execute `implementation_order`.
- Stop after T-015 unless FEAT-020 / T-016 is explicitly approved. Do not build FEAT-021 or FEAT-022.
- requirements.md wins on behavior. architecture.md wins on structure. If they conflict, keep the required behavior and adjust the structure.
- Parallelize only T-003, T-004, T-005, T-006, T-007, and T-010, and only after each task’s `depends_on` list is complete.
- UI code calls `NotesRepository`. It does not issue IndexedDB requests.
- Map tests to AC ids. Leave Import tests on T-016.
- A failed validation or an aborted transaction must show an error and must not report success.
- Keep the product local: one owner, IndexedDB, JSON file, loopback static files.
- Do not mark the target app implemented, deployed, or tested unless that work was actually run.
- This planning artifact is a roadmap. Producing it did not create the application.

## 16. Execution honesty

This roadmap was written from the approved PRD, requirements, and architecture. The Personal Notes Manager application has not been implemented, deployed, or tested in this session. Estimate totals are planning figures, not tracked time.

## Coding / Implementation Specification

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
| MVP stop | End of batch B8 (tasks T-001 through T-015). Do not start B9. |
| Target app status | Not implemented, not deployed, and not tested. This document is a build specification only. |

Revision applied to the previously approved coding specification:

- **REV-001.** Typecheck is `tsc -b`. `noEmit` lives in `tsconfig.app.json` and `tsconfig.node.json`. Do not pass `--noEmit` on the same command as `-b` / `--build` (TS5094). `vite build` is the only step that emits assets.
- **REV-002.** After every committed repository write, still post `{ type: "library_changed" }` on `BroadcastChannel("personal-notes")`. Vitest uses jsdom, which has no `BroadcastChannel`. `src/test/setup.ts` polyfills it before repository tests run, so the first successful commit does not throw. The writing tab updates from the repository return value, not from its own broadcast.

Nothing in this specification was built, run, hosted, or measured.

## 1. Outcome

Cursor builds a local single-page workspace Venky opens at `http://127.0.0.1`. IndexedDB database `personal-notes` is the system of record. The owner can create, edit, delete, categorize, search, pin, and review recent notes, and can download `personal-notes-export.json` (`format_version` 1). There is no account, no notes HTTP API, no telemetry, and no cloud sync.

`parseExport` and `replaceLibrary` exist and are unit-tested in the MVP so the schema and the replace transaction are real. The Import control stays hidden (`IMPORT_ENABLED = false`) until batch B9 is explicitly approved.

Stop after B8. Do not build rich text, Markdown, accounts, sync, sharing, attachments, or a second service.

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
| VR-005 | `id` required, non-empty, unique in the library and in an import file. |
| VR-006 | `created_at` required ISO-8601. Immutable after create. |
| VR-007 | `updated_at` required ISO-8601 and `>= created_at`. On a local write, if the clock would go backwards, store `created_at` as `updated_at`. Import does not clamp; a failing note rejects the file. |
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

`parseExport` has no storage side effect. Unknown keys on the document or on a note fail the file. Duplicate ids fail the file. A valid empty `notes` array succeeds. Store and export the original timestamp strings.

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

One screen. No router. No login. `src/config.ts` exports `IMPORT_ENABLED = false` for the MVP. When false, render no Import control.

| Region | Contents |
| --- | --- |
| Toolbar | Search, category select (All plus distinct labels), Library / Recent, New, Export. Import omitted while `IMPORT_ENABLED` is false. |
| List | Title, category or the text Uncategorized, pin marker, `updated_at`. Bodies stay out of the row. |
| Editor | Title, plain-text body (`textarea`), one category field, Pin, Save. Delete only for a saved note. |
| Dialogs | Delete confirm, discard unsaved title/body/category, reset local library. Import replace dialog is not mounted in the MVP. |
| Banners | Validation, write failure, unreadable local data, no-results, and “a newer save exists in another tab.” |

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

### B9 — Import and replace (T-016) — not in the MVP

Depends on: B3, B4, and an explicit approval after B8.

Files: `src/config.ts`, `src/ui/Toolbar.tsx`, `src/ui/ConfirmDialog.tsx`, `src/ui/Workspace.tsx`, `src/ui/Workspace.test.tsx`.

Do only after approval:

- Set `IMPORT_ENABLED` true.
- File input, `parseExport`, confirm, then `replaceLibrary`. Cancel calls nothing. Invalid file or failed transaction leaves current notes and shows an error. A valid empty `notes` array replaces the library with nothing only after confirm.
- Tests named AC-027, AC-028, AC-029.

Stop when those tests are in the suite and `npm run typecheck` and `npm test` complete.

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

This specification was revised from the approved coding plan using reviewer findings REV-001 and REV-002, and from the approved PRD, requirements, architecture, and project plan. The Personal Notes Manager application has not been implemented, deployed, or tested in this session. `implemented_target_app` is false.

## Review

_No approved reviewer output._

## Test

# test-plan.md

## Personal Notes Manager — verification design

| Field | Value |
| --- | --- |
| Artifact | test-plan.md (with test-cases, test-data strategy, commands, and test.agent notes) |
| Upstream | PRD v1, requirements.md, architecture.md, project-plan.md, coding-plan.md |
| Owner | Venky |
| Product | Personal Notes Manager v1 |
| Complexity used | small (approved PRD, requirements, architecture, plan, coding spec) |
| Project-card label | enterprise (metadata mismatch; tests do not add enterprise scope) |
| Stack under test | TypeScript, React 18, Vite, IndexedDB `personal-notes`, Vitest, Testing Library, fake-indexeddb, plain CSS |
| Design status | `designed` |
| Target app | Not implemented, not deployed, and not tested by this document |
| Fabricated execution | false |

This document designs how to check the local notes workspace. It does not record a Vitest run, a browser session, a build, or a measurement. Every case below has `evidence_state: designed`.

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
5. `IMPORT_ENABLED` remains false. AC-027, AC-028, and AC-029 stay in the deferred import suite.

A story is done only when its acceptance criteria are observable in a real run. Writing this plan does not finish any story.

Risk focus from the plan: profile-bound IndexedDB (R-001), quota (R-002), unverified 100 ms target (R-003), no merge across tabs (R-005), import replace wiping data (R-006), fake-indexeddb differing from Chrome or Firefox (R-007), CSP versus Vite HMR (R-008), clock skew (R-010). REV-001 and REV-002 are test constraints: typecheck must be `tsc -b`, and the first successful repository commit must post `library_changed` under the jsdom polyfill.

Journey mapping (designed, not executed): UJ-001 capture uses create plus optional category. UJ-002 find and revise uses search plus edit. UJ-003 organize uses category, pin, and filter. UJ-004 recent uses the Recent view. UJ-005 remove uses cancel then confirm delete and reload. UJ-006 backup uses export in the MVP; restore waits for the import suite.

## 2. Suites

| Suite | Level | MVP gate | Cases | evidence_state |
| --- | --- | --- | --- | --- |
| domain_validation | unit | yes | 10 | designed 10 |
| domain_query | unit | yes | 20 | designed 20 |
| domain_export | unit | yes | 11 | designed 11 |
| repository | integration | yes | 13 | designed 13 |
| ui_workspace | ui | yes | 38 | designed 38 |
| multi_tab | ui | yes | 3 | designed 3 |
| accessibility | ui + manual | yes | 3 | designed 3 |
| security_checklist | static | yes | 6 | designed 6 |
| host_scaffold | static | yes | 5 | designed 5 |
| performance_capacity | manual target | yes, as a target record | 2 | designed 2 |
| import_deferred | ui + unit already partly in domain_export and repository | no, until B9 approval | 6 | designed 6 |
| negative_scope | unit + ui | yes | 4 | designed 4 |
| **Total** | | | **121** | **designed 121; implemented 0; executed 0; passed 0; failed 0; blocked 0** |

Performance cases are designed targets. A later measurement may pass or fail them. This document records neither.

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

Planned commands from coding-plan.md. None of these were run for this design.

```text
npm run typecheck
npm test
npm run build
```

Scripts, when the app is scaffolded:

- `typecheck`: `tsc -b`
- `test`: `vitest run`
- `build`: `vite build`
- `dev`: `vite --host 127.0.0.1 --port 5173 --strictPort`
- `preview`: `vite preview --host 127.0.0.1 --port 4173 --strictPort`

Batch stops B1–B8 run typecheck and test. B1 and B8 also run build. Optional focused runs later: `npx vitest run src/domain`, `npx vitest run src/persistence`, `npx vitest run src/ui`. If typecheck reports TS5094, the command line still includes `--noEmit`; the fix is to keep `noEmit: true` inside `tsconfig.app.json` and `tsconfig.node.json` and leave the script as `tsc -b`.

Evidence to attach after a real run: the command transcript, the Vitest summary, and for B8 the build output plus the CSP on the preview HTML. A green transcript is what would move a case from `designed` to `executed` or `passed`. This file does not do that.

## 6. Coverage expectations

| Expectation | Gate |
| --- | --- |
| Each of AC-001–AC-026 and AC-030–AC-033 has at least one MVP case | MVP |
| Each of EC-001–EC-026 is traced by a case | MVP, except EC-022’s replace-after-confirm assertion which sits in import_deferred; the parser half is in domain_export |
| PAC-001–PAC-011 traced in the MVP | MVP |
| PAC-012 and AC-027–AC-029 | Deferred suite |
| Domain and persistence statement coverage target | 90% once tests exist. Current coverage is unknown |
| UI titles name the AC id | B8 |
| NFR-004 100 ms at 1,000 notes | Manual target, not a CI failure until a baseline is recorded |
| NFR-007 keyboard path | One automated name check plus one manual pass |
| No compliance certification | Security checklist is a local design record |

## 7. Case catalog

`evidence_state` for every row is **designed**. Priority Must unless noted.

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

### import_deferred

Out of the MVP gate until B9 is approved. Parser and replace-transaction cases in domain_export and repository still run in the MVP.

| ID | Traces | Expected |
| --- | --- | --- |
| TC-IM-01 | AC-027, US-010 | After confirm, the library matches the file, including ids and timestamps. |
| TC-IM-02 | AC-028 | Invalid JSON, wrong version, duplicate ids, or an invalid note leaves current notes unchanged and shows an error. |
| TC-IM-03 | AC-029, EC-023 | Cancel calls neither `replaceLibrary` nor a write. Current notes stay. |
| TC-IM-04 | EC-022 | A valid empty `notes` array replaces the library with nothing only after confirm. |
| TC-IM-05 | PAC-012 | The Import control stays absent until this batch is approved, then the three AC tests are named. |
| TC-IM-06 | NFR-003 | A failed replace transaction shows an error and leaves the previous library. |

### negative_scope

| ID | Traces | Expected |
| --- | --- | --- |
| TC-NEG-01 | BR-010 | The workspace has no trash view. Recovery copy is an export file the owner still has. |
| TC-NEG-02 | BR-014, FR-013 | The UI has no account, share, sync, attachment, or third-party notes control. |
| TC-NEG-03 | BR-003 | Changing one note’s category leaves every other note’s label as it was. |
| TC-NEG-04 | FR-016, EC-002 | An invalid title on an existing note shows a message and leaves the saved note unchanged after reload. |

## 8. Evidence policy

- Allowed states: `designed`, `implemented`, `executed`, `passed`, `failed`, `blocked`.
- This artifact uses only `designed`.
- `passed` requires a command log or report from a run that includes that case. A test file existing on disk would support `implemented` only after the file is actually written. Neither has happened here.
- `failed` requires a run that asserted the wrong result. `blocked` requires a stated missing dependency. Import cases are scheduled later; they are designed, not blocked.
- NFR-004 stays a target until a timestamped measurement is stored with the case.
- fake-indexeddb evidence does not by itself close AC-030 on Chrome or Firefox. TC-UI-27 needs one real-browser check when the UI exists (R-007).
- Security checklist evidence is a filled `SECURITY.md` plus the CSP on the production HTML. That record still claims no certification.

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
- Implement and run MVP cases with B1–B8. Leave TC-IM-* unmounted in the UI until B9 is approved.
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
- MVP verification stops at B8. Import UI cases are specified and excluded from that gate.
- Length limits use JavaScript UTF-16 code units, as architecture decided.
- Category match is case-sensitive. Import, when approved, replaces the library.
- Dirty prompts cover title, body, and category. Pin on a saved note is its own write.
- jsdom needs the BroadcastChannel polyfill. The repository still posts after commit.
- NFR-004 and NFR-006 are targets. This design does not invent a benchmark result.
- Chrome and Firefox on loopback are the manual browsers. Exact versions are not mandated.
- PRD section 10 contradictions were unreadable. No extra test constraint was taken from them.

## 12. Open questions

- Should B9 import enter the first usable build? Until you approve it, TC-IM-* stay out of the MVP gate.
- Are there readable contradiction texts from PRD section 10 that should add cases?
- Are UTF-16 limits (title 200, body 100,000, category 40) the lengths to enforce in tests?
- Should the 100 ms list target become a CI gate, or stay a manual measurement on your machine? This plan keeps it manual.
- For the real-browser AC-030 check, is one pass on both Chrome and Firefox required, or is your daily browser enough? This plan recommends both once the UI exists.

## 13. Execution honesty

The Personal Notes Manager application has not been implemented, deployed, or tested in this session. No case is `passed`. `fabricated` is false. `implemented_target_app` is false. `deployed` is false.

## Security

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

## Release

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

- Should FEAT-020 import enter the first usable build? This release leaves it out until you approve B9.
- Are there readable PRD section 10 contradiction texts that change backup or hosting?
- Are UTF-16 caps (title 200, body 100,000, category 40), plus SEC-001 id and timestamp caps, the limits to enforce?
- Should the 100 ms list target become a ship blocker, or stay a manual note? This plan leaves it as REL-022, non-blocking.
- For AC-030, this plan asks for one Chrome pass and one Firefox pass. Say if a single daily browser is enough.
- Where on disk should the previous `dist/` and the copied JSON backups live? The path is yours to choose.

## 18. Execution honesty

This blueprint was written from the approved PRD and the architecture, planning, coding, test, and security artifacts. The Personal Notes Manager application has not been implemented, deployed, or tested in this session. No preview process was started. No header was captured. `deployment_claimed` is false. `deployed` is false. `implemented_target_app` is false. Test status is `not_run`.