type EditorProps = {
  active: boolean;
  isNew: boolean;
  title: string;
  body: string;
  category: string;
  pinned: boolean;
  onTitleChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onPinnedChange: (value: boolean) => void;
  onSave: () => void;
  onDelete: () => void;
};

export function Editor({
  active,
  isNew,
  title,
  body,
  category,
  pinned,
  onTitleChange,
  onBodyChange,
  onCategoryChange,
  onPinnedChange,
  onSave,
  onDelete,
}: EditorProps) {
  if (!active) {
    return (
      <section className="editor empty-editor" aria-label="Editor">
        <p>Select a note or create a new one.</p>
      </section>
    );
  }

  return (
    <section className="editor" aria-label="Editor">
      <label className="field">
        <span>Title</span>
        <input
          type="text"
          aria-label="Title"
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </label>
      <label className="field">
        <span>Body</span>
        <textarea
          aria-label="Body"
          rows={12}
          value={body}
          onChange={(event) => onBodyChange(event.target.value)}
        />
      </label>
      <label className="field">
        <span>Category</span>
        <input
          type="text"
          aria-label="Category field"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
        />
      </label>
      <label className="field inline">
        <input
          type="checkbox"
          aria-label="Pin"
          checked={pinned}
          onChange={(event) => onPinnedChange(event.target.checked)}
        />
        <span>Pin</span>
      </label>
      <div className="editor-actions">
        <button type="button" className="primary" aria-label="Save" onClick={onSave}>
          Save
        </button>
        {!isNew ? (
          <button type="button" aria-label="Delete" onClick={onDelete}>
            Delete
          </button>
        ) : null}
      </div>
    </section>
  );
}
