import type { Note } from "../domain/note";
import type { LibraryView } from "../domain/query";

export type EditorMode =
  | { kind: "none" }
  | { kind: "new" }
  | { kind: "edit"; noteId: string };

export type SessionState = {
  notes: Note[];
  loadError: "unreadable_local_data" | null;
  readableSubset: Note[];
  query: string;
  categoryFilter: string | null;
  view: LibraryView;
  editor: EditorMode;
  draftTitle: string;
  draftBody: string;
  draftCategory: string;
  draftPinned: boolean;
  dirty: boolean;
  validationMessage: string | null;
  writeError: string | null;
  newerSaveNotice: boolean;
  noResults: boolean;
};

export function createInitialSession(): SessionState {
  return {
    notes: [],
    loadError: null,
    readableSubset: [],
    query: "",
    categoryFilter: null,
    view: "library",
    editor: { kind: "none" },
    draftTitle: "",
    draftBody: "",
    draftCategory: "",
    draftPinned: false,
    dirty: false,
    validationMessage: null,
    writeError: null,
    newerSaveNotice: false,
    noResults: false,
  };
}

export function isDraftDirty(
  editor: EditorMode,
  draftTitle: string,
  draftBody: string,
  draftCategory: string,
  notes: Note[]
): boolean {
  if (editor.kind === "none") return false;
  if (editor.kind === "new") {
    return (
      draftTitle.trim().length > 0 ||
      draftBody.length > 0 ||
      draftCategory.trim().length > 0
    );
  }
  const note = notes.find((n) => n.id === editor.noteId);
  if (!note) return true;
  const categoryNormalized =
    draftCategory.trim().length === 0 ? null : draftCategory.trim();
  return (
    draftTitle !== note.title ||
    draftBody !== note.body ||
    categoryNormalized !== note.category
  );
}
