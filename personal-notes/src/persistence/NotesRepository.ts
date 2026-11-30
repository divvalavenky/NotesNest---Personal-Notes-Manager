import type { LoadResult, Note, NoteDraft } from "../domain/note";

export type { LoadResult, Note, NoteDraft };

export interface NotesRepository {
  loadLibrary(): Promise<LoadResult>;
  create(draft: NoteDraft): Promise<Note>;
  updateContent(
    id: string,
    fields: { title: string; body: string; category: string | null }
  ): Promise<Note>;
  setPinned(id: string, pinned: boolean): Promise<Note>;
  delete(id: string): Promise<void>;
  replaceLibrary(notes: Note[]): Promise<void>;
  resetLibrary(): Promise<void>;
}
