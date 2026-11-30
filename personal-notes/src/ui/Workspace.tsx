import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildExport, parseExport } from "../domain/exportDocument";
import type { Note } from "../domain/note";
import { categoryLabels, selectVisible } from "../domain/query";
import { ValidationError } from "../domain/validate";
import type { NotesRepository } from "../persistence/NotesRepository";
import { NOTES_CHANNEL } from "../persistence/notifyLibraryChanged";
import {
  createInitialSession,
  isDraftDirty,
  type EditorMode,
} from "../session/sessionState";
import { Banners } from "./Banners";
import { ConfirmDialog } from "./ConfirmDialog";
import { Editor } from "./Editor";
import { NoteList } from "./NoteList";
import { Toolbar } from "./Toolbar";

type WorkspaceProps = {
  repository: NotesRepository;
};

type PendingNav =
  | { type: "select"; noteId: string }
  | { type: "new" }
  | null;

type DialogState =
  | { kind: "none" }
  | { kind: "discard"; pending: PendingNav }
  | { kind: "delete"; noteId: string }
  | { kind: "reset" }
  | { kind: "import"; notes: Note[] };

const IMPORT_FAILURE_MESSAGE =
  "Could not import the file. The library was left unchanged.";

/** Read UTF-8 text via FileReader (jsdom has no File.prototype.text). */
function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("Failed to read file"));
    };
    reader.readAsText(file);
  });
}

function categoryInputToValue(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export function Workspace({ repository }: WorkspaceProps) {
  const [session, setSession] = useState(createInitialSession);
  const [dialog, setDialog] = useState<DialogState>({ kind: "none" });
  const [ready, setReady] = useState(false);
  const writingRef = useRef(false);
  const dirtyRef = useRef(false);
  const notesRef = useRef<Note[]>([]);
  const editorRef = useRef<EditorMode>({ kind: "none" });

  dirtyRef.current = session.dirty;
  notesRef.current = session.notes;
  editorRef.current = session.editor;

  const applyLoad = useCallback(async () => {
    const result = await repository.loadLibrary();
    if (result.ok) {
      setSession((prev) => ({
        ...prev,
        notes: result.notes,
        loadError: null,
        readableSubset: [],
      }));
    } else {
      setSession((prev) => ({
        ...prev,
        notes: result.readable,
        loadError: result.error,
        readableSubset: result.readable,
      }));
    }
  }, [repository]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await applyLoad();
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [applyLoad]);

  useEffect(() => {
    const channel = new BroadcastChannel(NOTES_CHANNEL);
    channel.onmessage = (event) => {
      const data = event.data as { type?: string } | null;
      if (!data || data.type !== "library_changed") return;
      if (writingRef.current) return;
      if (dirtyRef.current) {
        setSession((prev) => ({ ...prev, newerSaveNotice: true }));
        return;
      }
      void (async () => {
        const result = await repository.loadLibrary();
        setSession((prev) => {
          if (prev.dirty) {
            return { ...prev, newerSaveNotice: true };
          }
          if (result.ok) {
            return {
              ...prev,
              notes: result.notes,
              loadError: null,
              readableSubset: [],
              newerSaveNotice: false,
            };
          }
          return {
            ...prev,
            notes: result.readable,
            loadError: result.error,
            readableSubset: result.readable,
            newerSaveNotice: false,
          };
        });
      })();
    };
    return () => channel.close();
  }, [repository]);

  const visibleNotes = useMemo(
    () =>
      selectVisible(
        session.notes,
        session.query,
        session.categoryFilter,
        session.view
      ),
    [session.notes, session.query, session.categoryFilter, session.view]
  );

  const labels = useMemo(
    () => categoryLabels(session.notes),
    [session.notes]
  );

  const libraryEmpty = session.notes.length === 0 && !session.loadError;
  const noResults =
    !libraryEmpty &&
    visibleNotes.length === 0 &&
    (session.query.trim().length > 0 || session.categoryFilter !== null);

  const selectedId =
    session.editor.kind === "edit" ? session.editor.noteId : null;

  const openNewDraft = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      editor: { kind: "new" },
      draftTitle: "",
      draftBody: "",
      draftCategory: "",
      draftPinned: false,
      dirty: false,
      validationMessage: null,
      writeError: null,
      newerSaveNotice: false,
    }));
  }, []);

  const openNote = useCallback((note: Note) => {
    setSession((prev) => ({
      ...prev,
      editor: { kind: "edit", noteId: note.id },
      draftTitle: note.title,
      draftBody: note.body,
      draftCategory: note.category ?? "",
      draftPinned: note.pinned,
      dirty: false,
      validationMessage: null,
      writeError: null,
      newerSaveNotice: false,
    }));
  }, []);

  const markDirty = useCallback(
    (patch: Partial<{
      draftTitle: string;
      draftBody: string;
      draftCategory: string;
    }>) => {
      setSession((prev) => {
        const next = { ...prev, ...patch };
        const dirty = isDraftDirty(
          next.editor,
          next.draftTitle,
          next.draftBody,
          next.draftCategory,
          next.notes
        );
        return {
          ...next,
          dirty,
          validationMessage: null,
        };
      });
    },
    []
  );

  const requestNavigate = useCallback(
    (pending: PendingNav) => {
      if (
        isDraftDirty(
          editorRef.current,
          session.draftTitle,
          session.draftBody,
          session.draftCategory,
          notesRef.current
        )
      ) {
        setDialog({ kind: "discard", pending });
        return;
      }
      if (pending?.type === "new") openNewDraft();
      if (pending?.type === "select") {
        const note = notesRef.current.find((n) => n.id === pending.noteId);
        if (note) openNote(note);
      }
    },
    [
      openNewDraft,
      openNote,
      session.draftBody,
      session.draftCategory,
      session.draftTitle,
    ]
  );

  const saveDraft = useCallback(async (): Promise<boolean> => {
    setSession((prev) => ({
      ...prev,
      validationMessage: null,
      writeError: null,
    }));
    const title = session.draftTitle;
    const body = session.draftBody;
    const category = categoryInputToValue(session.draftCategory);
    writingRef.current = true;
    try {
      if (session.editor.kind === "new") {
        const created = await repository.create({
          title,
          body,
          category,
          pinned: session.draftPinned,
        });
        setSession((prev) => ({
          ...prev,
          notes: [...prev.notes.filter((n) => n.id !== created.id), created],
          editor: { kind: "edit", noteId: created.id },
          draftTitle: created.title,
          draftBody: created.body,
          draftCategory: created.category ?? "",
          draftPinned: created.pinned,
          dirty: false,
          validationMessage: null,
          writeError: null,
          newerSaveNotice: false,
        }));
        return true;
      }
      if (session.editor.kind === "edit") {
        const updated = await repository.updateContent(session.editor.noteId, {
          title,
          body,
          category,
        });
        setSession((prev) => ({
          ...prev,
          notes: prev.notes.map((n) => (n.id === updated.id ? updated : n)),
          draftTitle: updated.title,
          draftBody: updated.body,
          draftCategory: updated.category ?? "",
          draftPinned: updated.pinned,
          dirty: false,
          validationMessage: null,
          writeError: null,
          newerSaveNotice: false,
        }));
        return true;
      }
      return false;
    } catch (error) {
      if (error instanceof ValidationError) {
        setSession((prev) => ({
          ...prev,
          validationMessage: error.message,
        }));
      } else {
        setSession((prev) => ({
          ...prev,
          writeError:
            "Could not save the note. The previous saved copy was left unchanged.",
        }));
      }
      return false;
    } finally {
      writingRef.current = false;
    }
  }, [
    repository,
    session.draftBody,
    session.draftCategory,
    session.draftPinned,
    session.draftTitle,
    session.editor,
  ]);

  const handlePinnedChange = useCallback(
    async (pinned: boolean) => {
      if (session.editor.kind === "new") {
        setSession((prev) => ({ ...prev, draftPinned: pinned }));
        return;
      }
      if (session.editor.kind !== "edit") return;
      writingRef.current = true;
      try {
        const updated = await repository.setPinned(
          session.editor.noteId,
          pinned
        );
        setSession((prev) => ({
          ...prev,
          notes: prev.notes.map((n) => (n.id === updated.id ? updated : n)),
          draftPinned: updated.pinned,
          writeError: null,
        }));
      } catch {
        setSession((prev) => ({
          ...prev,
          writeError:
            "Could not update pin. The previous saved copy was left unchanged.",
        }));
      } finally {
        writingRef.current = false;
      }
    },
    [repository, session.editor]
  );

  const confirmDelete = useCallback(async () => {
    if (dialog.kind !== "delete") return;
    const noteId = dialog.noteId;
    setDialog({ kind: "none" });
    writingRef.current = true;
    try {
      await repository.delete(noteId);
      setSession((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== noteId),
        editor: { kind: "none" },
        draftTitle: "",
        draftBody: "",
        draftCategory: "",
        draftPinned: false,
        dirty: false,
        validationMessage: null,
        writeError: null,
      }));
    } catch {
      setSession((prev) => ({
        ...prev,
        writeError: "Could not delete the note.",
      }));
    } finally {
      writingRef.current = false;
    }
  }, [dialog, repository]);

  const confirmReset = useCallback(async () => {
    setDialog({ kind: "none" });
    writingRef.current = true;
    try {
      await repository.resetLibrary();
      setSession((prev) => ({
        ...createInitialSession(),
        query: prev.query,
        categoryFilter: prev.categoryFilter,
        view: prev.view,
      }));
    } catch {
      setSession((prev) => ({
        ...prev,
        writeError: "Could not reset the local library.",
      }));
    } finally {
      writingRef.current = false;
    }
  }, [repository]);

  const handleExport = useCallback(() => {
    const source =
      session.loadError && session.readableSubset.length >= 0
        ? session.notes
        : session.notes;
    const doc = buildExport(source, new Date().toISOString());
    const blob = new Blob([JSON.stringify(doc, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "personal-notes-export.json";
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, [session.loadError, session.notes, session.readableSubset.length]);

  const handleImportFile = useCallback((file: File) => {
    void (async () => {
      try {
        const text = await readFileAsText(file);
        const parsed = parseExport(text);
        if (!parsed.ok) {
          setSession((prev) => ({
            ...prev,
            writeError: parsed.error || IMPORT_FAILURE_MESSAGE,
          }));
          return;
        }
        setSession((prev) => ({ ...prev, writeError: null }));
        setDialog({ kind: "import", notes: parsed.notes });
      } catch {
        setSession((prev) => ({
          ...prev,
          writeError: IMPORT_FAILURE_MESSAGE,
        }));
      }
    })();
  }, []);

  const confirmImport = useCallback(async () => {
    if (dialog.kind !== "import") return;
    const imported = dialog.notes;
    setDialog({ kind: "none" });
    writingRef.current = true;
    try {
      await repository.replaceLibrary(imported);
      setSession((prev) => {
        const priorId =
          prev.editor.kind === "edit" ? prev.editor.noteId : null;
        const stillPresent =
          priorId !== null
            ? imported.find((note) => note.id === priorId)
            : undefined;
        if (stillPresent) {
          return {
            ...prev,
            notes: imported,
            editor: { kind: "edit", noteId: stillPresent.id },
            draftTitle: stillPresent.title,
            draftBody: stillPresent.body,
            draftCategory: stillPresent.category ?? "",
            draftPinned: stillPresent.pinned,
            dirty: false,
            validationMessage: null,
            writeError: null,
            loadError: null,
            readableSubset: [],
            newerSaveNotice: false,
          };
        }
        return {
          ...prev,
          notes: imported,
          editor: { kind: "none" },
          draftTitle: "",
          draftBody: "",
          draftCategory: "",
          draftPinned: false,
          dirty: false,
          validationMessage: null,
          writeError: null,
          loadError: null,
          readableSubset: [],
          newerSaveNotice: false,
        };
      });
    } catch {
      setSession((prev) => ({
        ...prev,
        writeError: IMPORT_FAILURE_MESSAGE,
      }));
    } finally {
      writingRef.current = false;
    }
  }, [dialog, repository]);

  if (!ready) {
    return (
      <div className="workspace loading" aria-busy="true">
        <p>Loading notes…</p>
      </div>
    );
  }

  return (
    <div className="workspace">
      <Toolbar
        query={session.query}
        categoryFilter={session.categoryFilter}
        categoryOptions={labels}
        view={session.view}
        onQueryChange={(query) =>
          setSession((prev) => ({ ...prev, query }))
        }
        onCategoryChange={(categoryFilter) =>
          setSession((prev) => ({ ...prev, categoryFilter }))
        }
        onViewChange={(view) => setSession((prev) => ({ ...prev, view }))}
        onNew={() => requestNavigate({ type: "new" })}
        onExport={handleExport}
        onImportFile={handleImportFile}
      />
      <Banners
        validationMessage={session.validationMessage}
        writeError={session.writeError}
        loadError={session.loadError}
        newerSaveNotice={session.newerSaveNotice}
        noResults={noResults}
        onResetRequest={() => setDialog({ kind: "reset" })}
      />
      <div className="workspace-body">
        <NoteList
          notes={visibleNotes}
          selectedId={selectedId}
          onSelect={(noteId) => requestNavigate({ type: "select", noteId })}
          empty={libraryEmpty}
          onCreate={() => requestNavigate({ type: "new" })}
        />
        <Editor
          active={session.editor.kind !== "none"}
          isNew={session.editor.kind === "new"}
          title={session.draftTitle}
          body={session.draftBody}
          category={session.draftCategory}
          pinned={session.draftPinned}
          onTitleChange={(draftTitle) => markDirty({ draftTitle })}
          onBodyChange={(draftBody) => markDirty({ draftBody })}
          onCategoryChange={(draftCategory) => markDirty({ draftCategory })}
          onPinnedChange={(value) => {
            void handlePinnedChange(value);
          }}
          onSave={() => {
            void saveDraft();
          }}
          onDelete={() => {
            if (session.editor.kind === "edit") {
              setDialog({ kind: "delete", noteId: session.editor.noteId });
            }
          }}
        />
      </div>

      {dialog.kind === "discard" ? (
        <ConfirmDialog
          title="Unsaved changes"
          message="Save, discard, or cancel before leaving this note."
          confirmLabel="Discard"
          secondaryLabel="Save"
          onSecondary={() => {
            void (async () => {
              const ok = await saveDraft();
              if (!ok) return;
              const pending = dialog.pending;
              setDialog({ kind: "none" });
              if (pending?.type === "new") openNewDraft();
              if (pending?.type === "select") {
                const note = notesRef.current.find(
                  (n) => n.id === pending.noteId
                );
                if (note) openNote(note);
                else {
                  const result = await repository.loadLibrary();
                  const list = result.ok ? result.notes : result.readable;
                  const found = list.find((n) => n.id === pending.noteId);
                  if (found) openNote(found);
                }
              }
            })();
          }}
          onConfirm={() => {
            const pending = dialog.pending;
            setDialog({ kind: "none" });
            if (pending?.type === "new") openNewDraft();
            if (pending?.type === "select") {
              const note = notesRef.current.find((n) => n.id === pending.noteId);
              if (note) openNote(note);
            }
          }}
          onCancel={() => setDialog({ kind: "none" })}
        />
      ) : null}

      {dialog.kind === "delete" ? (
        <ConfirmDialog
          title="Delete note"
          message="Delete this note permanently? This cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => {
            void confirmDelete();
          }}
          onCancel={() => setDialog({ kind: "none" })}
        />
      ) : null}

      {dialog.kind === "reset" ? (
        <ConfirmDialog
          title="Reset local library"
          message="Clear all local notes? Export the readable subset first if you need a backup."
          confirmLabel="Reset"
          onConfirm={() => {
            void confirmReset();
          }}
          onCancel={() => setDialog({ kind: "none" })}
        />
      ) : null}

      {dialog.kind === "import" ? (
        <ConfirmDialog
          title="Replace library"
          message={`Import will replace all local notes with ${dialog.notes.length} note(s) from the file. This cannot be undone. Unsaved draft changes will be discarded.`}
          confirmLabel="Replace"
          onConfirm={() => {
            void confirmImport();
          }}
          onCancel={() => setDialog({ kind: "none" })}
        />
      ) : null}
    </div>
  );
}
