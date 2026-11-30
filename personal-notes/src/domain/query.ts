import type { Note } from "./note";

export type LibraryView = "library" | "recent";

const QUERY_MAX = 200;

function compareTies(a: Note, b: Note): number {
  const titleCmp = a.title < b.title ? -1 : a.title > b.title ? 1 : 0;
  if (titleCmp !== 0) return titleCmp;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function compareUpdatedDesc(a: Note, b: Note): number {
  const aTime = Date.parse(a.updated_at);
  const bTime = Date.parse(b.updated_at);
  if (aTime !== bTime) return bTime - aTime;
  return compareTies(a, b);
}

function normalizeQuery(query: string): string {
  return query.trim().slice(0, QUERY_MAX);
}

function matchesQuery(note: Note, query: string): boolean {
  if (query.length === 0) return true;
  const hayTitle = note.title.toLowerCase();
  const hayBody = note.body.toLowerCase();
  const needle = query.toLowerCase();
  return hayTitle.includes(needle) || hayBody.includes(needle);
}

export function selectVisible(
  notes: Note[],
  query: string,
  category: string | null,
  view: LibraryView
): Note[] {
  const normalizedQuery = normalizeQuery(query);
  const filtered = notes.filter((note) => {
    if (category !== null && note.category !== category) return false;
    return matchesQuery(note, normalizedQuery);
  });

  const sorted = [...filtered];
  if (view === "library") {
    sorted.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return compareUpdatedDesc(a, b);
    });
  } else {
    sorted.sort(compareUpdatedDesc);
  }
  return sorted;
}

export function categoryLabels(notes: Note[]): string[] {
  const labels = new Set<string>();
  for (const note of notes) {
    if (note.category !== null) labels.add(note.category);
  }
  return [...labels].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}
