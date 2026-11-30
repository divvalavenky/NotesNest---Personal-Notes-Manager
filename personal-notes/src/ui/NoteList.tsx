import type { Note } from "../domain/note";

type NoteListProps = {
  notes: Note[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  empty: boolean;
  onCreate: () => void;
};

export function NoteList({
  notes,
  selectedId,
  onSelect,
  empty,
  onCreate,
}: NoteListProps) {
  if (empty) {
    return (
      <section className="note-list empty-state" aria-label="Notes">
        <p>No notes yet.</p>
        <button type="button" onClick={onCreate}>
          Create your first note
        </button>
      </section>
    );
  }

  return (
    <section className="note-list" aria-label="Notes">
      <ul>
        {notes.map((note) => {
          const selected = note.id === selectedId;
          return (
            <li key={note.id}>
              <button
                type="button"
                className={selected ? "note-row selected" : "note-row"}
                onClick={() => onSelect(note.id)}
                aria-current={selected ? "true" : undefined}
              >
                <span className="note-row-title">
                  {note.pinned ? (
                    <span className="pin-marker" aria-label="Pinned">
                      ★
                    </span>
                  ) : null}
                  {note.title}
                </span>
                <span className="note-row-meta">
                  <span>{note.category ?? "Uncategorized"}</span>
                  <time dateTime={note.updated_at}>
                    {new Date(note.updated_at).toLocaleString()}
                  </time>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
