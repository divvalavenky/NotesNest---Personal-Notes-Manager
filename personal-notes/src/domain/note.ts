export type Note = {
  id: string;
  title: string;
  body: string;
  category: string | null;
  pinned: boolean;
  created_at: string;
  updated_at: string;
};

export type NoteDraft = {
  title: string;
  body: string;
  category: string | null;
  pinned: boolean;
};

export type LoadResult =
  | { ok: true; notes: Note[] }
  | { ok: false; readable: Note[]; error: "unreadable_local_data" };
