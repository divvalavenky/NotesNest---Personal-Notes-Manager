import { IMPORT_ENABLED } from "../config";
import type { LibraryView } from "../domain/query";

type ToolbarProps = {
  query: string;
  categoryFilter: string | null;
  categoryOptions: string[];
  view: LibraryView;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string | null) => void;
  onViewChange: (view: LibraryView) => void;
  onNew: () => void;
  onExport: () => void;
};

export function Toolbar({
  query,
  categoryFilter,
  categoryOptions,
  view,
  onQueryChange,
  onCategoryChange,
  onViewChange,
  onNew,
  onExport,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <div className="brand">
        <h1>Personal Notes Manager</h1>
      </div>
      <div className="toolbar-controls">
        <label className="field">
          <span className="sr-only">Search</span>
          <input
            type="search"
            name="search"
            aria-label="Search"
            placeholder="Search title or body"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="sr-only">Category</span>
          <select
            aria-label="Category"
            value={categoryFilter ?? ""}
            onChange={(event) =>
              onCategoryChange(
                event.target.value === "" ? null : event.target.value
              )
            }
          >
            <option value="">All</option>
            {categoryOptions.map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="view-toggle" role="group" aria-label="Library view">
          <button
            type="button"
            aria-label="Library"
            aria-pressed={view === "library"}
            className={view === "library" ? "active" : undefined}
            onClick={() => onViewChange("library")}
          >
            Library
          </button>
          <button
            type="button"
            aria-label="Recent"
            aria-pressed={view === "recent"}
            className={view === "recent" ? "active" : undefined}
            onClick={() => onViewChange("recent")}
          >
            Recent
          </button>
        </div>
        <button type="button" aria-label="New" onClick={onNew}>
          New
        </button>
        <button type="button" aria-label="Export" onClick={onExport}>
          Export
        </button>
        {IMPORT_ENABLED ? (
          <button type="button" aria-label="Import">
            Import
          </button>
        ) : null}
      </div>
    </header>
  );
}
