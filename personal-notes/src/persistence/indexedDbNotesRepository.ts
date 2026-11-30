import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Note, NoteDraft } from "../domain/note";
import {
  resolveUpdatedAtForLocalWrite,
  validateContentFields,
  validateDraft,
  validateNote,
} from "../domain/validate";
import type { LoadResult, NotesRepository } from "./NotesRepository";
import { notifyLibraryChanged } from "./notifyLibraryChanged";

const DB_NAME = "personal-notes";
const DB_VERSION = 1;
const STORE = "notes";

interface PersonalNotesDb extends DBSchema {
  notes: {
    key: string;
    value: Note;
  };
}

async function openNotesDb(): Promise<IDBPDatabase<PersonalNotesDb>> {
  return openDB<PersonalNotesDb>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    },
  });
}

function nowIso(): string {
  return new Date().toISOString();
}

export function createIndexedDbNotesRepository(): NotesRepository {
  let dbPromise: Promise<IDBPDatabase<PersonalNotesDb>> | null = null;

  const getDb = async (): Promise<IDBPDatabase<PersonalNotesDb>> => {
    if (!dbPromise) dbPromise = openNotesDb();
    return dbPromise;
  };

  return {
    async loadLibrary(): Promise<LoadResult> {
      try {
        const db = await getDb();
        const rows = await db.getAll(STORE);
        const readable: Note[] = [];
        let anyInvalid = false;
        for (const row of rows) {
          try {
            readable.push(validateNote(row));
          } catch {
            anyInvalid = true;
          }
        }
        if (anyInvalid) {
          return { ok: false, readable, error: "unreadable_local_data" };
        }
        return { ok: true, notes: readable };
      } catch {
        return { ok: false, readable: [], error: "unreadable_local_data" };
      }
    },

    async create(draft: NoteDraft): Promise<Note> {
      const fields = validateDraft(draft);
      const created_at = nowIso();
      const updated_at = resolveUpdatedAtForLocalWrite(created_at, created_at);
      const note: Note = {
        id: crypto.randomUUID(),
        title: fields.title,
        body: fields.body,
        category: fields.category,
        pinned: fields.pinned,
        created_at,
        updated_at,
      };
      const db = await getDb();
      await db.add(STORE, note);
      notifyLibraryChanged();
      return note;
    },

    async updateContent(
      id: string,
      fields: { title: string; body: string; category: string | null }
    ): Promise<Note> {
      const normalized = validateContentFields(fields);
      const db = await getDb();
      const existing = await db.get(STORE, id);
      if (!existing) {
        throw new Error(`Note not found: ${id}`);
      }
      const updated_at = resolveUpdatedAtForLocalWrite(
        existing.created_at,
        nowIso()
      );
      const next: Note = {
        ...existing,
        title: normalized.title,
        body: normalized.body,
        category: normalized.category,
        updated_at,
      };
      await db.put(STORE, next);
      notifyLibraryChanged();
      return next;
    },

    async setPinned(id: string, pinned: boolean): Promise<Note> {
      const db = await getDb();
      const existing = await db.get(STORE, id);
      if (!existing) {
        throw new Error(`Note not found: ${id}`);
      }
      const updated_at = resolveUpdatedAtForLocalWrite(
        existing.created_at,
        nowIso()
      );
      const next: Note = {
        ...existing,
        pinned,
        updated_at,
      };
      await db.put(STORE, next);
      notifyLibraryChanged();
      return next;
    },

    async delete(id: string): Promise<void> {
      const db = await getDb();
      await db.delete(STORE, id);
      notifyLibraryChanged();
    },

    async replaceLibrary(notes: Note[]): Promise<void> {
      const validated = notes.map((n) => validateNote(n));
      const db = await getDb();
      const tx = db.transaction(STORE, "readwrite");
      await tx.store.clear();
      for (const note of validated) {
        await tx.store.put(note);
      }
      await tx.done;
      notifyLibraryChanged();
    },

    async resetLibrary(): Promise<void> {
      const db = await getDb();
      const tx = db.transaction(STORE, "readwrite");
      await tx.store.clear();
      await tx.done;
      notifyLibraryChanged();
    },
  };
}

export const PERSONAL_NOTES_DB_NAME = DB_NAME;
