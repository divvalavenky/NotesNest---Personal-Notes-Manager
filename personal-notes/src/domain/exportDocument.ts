import type { Note } from "./note";
import { validateNote, ValidationError } from "./validate";

export type ExportDocument = {
  format: "personal-notes-export";
  format_version: 1;
  exported_at: string;
  notes: Note[];
};

const DOCUMENT_KEYS = new Set([
  "format",
  "format_version",
  "exported_at",
  "notes",
]);

const NOTE_KEYS = new Set([
  "id",
  "title",
  "body",
  "category",
  "pinned",
  "created_at",
  "updated_at",
]);

export function buildExport(
  notes: Note[],
  exportedAt: string
): ExportDocument {
  return {
    format: "personal-notes-export",
    format_version: 1,
    exported_at: exportedAt,
    notes: notes.map((note) => ({ ...note })),
  };
}

function hasUnknownKeys(
  record: Record<string, unknown>,
  allowed: Set<string>
): boolean {
  return Object.keys(record).some((key) => !allowed.has(key));
}

export function parseExport(
  text: string
): { ok: true; notes: Note[] } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "Invalid JSON." };
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Export document must be an object." };
  }

  const doc = parsed as Record<string, unknown>;
  if (hasUnknownKeys(doc, DOCUMENT_KEYS)) {
    return { ok: false, error: "Unknown keys on export document." };
  }
  if (doc.format !== "personal-notes-export") {
    return { ok: false, error: "format must be personal-notes-export." };
  }
  if (doc.format_version !== 1) {
    return { ok: false, error: "format_version must be 1." };
  }
  if (typeof doc.exported_at !== "string" || doc.exported_at.length === 0) {
    return { ok: false, error: "exported_at is required." };
  }
  if (!Array.isArray(doc.notes)) {
    return { ok: false, error: "notes must be an array." };
  }

  const notes: Note[] = [];
  const seen = new Set<string>();
  for (const item of doc.notes) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) {
      return { ok: false, error: "Each note must be an object." };
    }
    const record = item as Record<string, unknown>;
    if (hasUnknownKeys(record, NOTE_KEYS)) {
      return { ok: false, error: "Unknown keys on note." };
    }
    try {
      const note = validateNote(record);
      if (seen.has(note.id)) {
        return { ok: false, error: "Duplicate note id." };
      }
      seen.add(note.id);
      notes.push(note);
    } catch (error) {
      const message =
        error instanceof ValidationError
          ? error.message
          : "Note failed validation.";
      return { ok: false, error: message };
    }
  }

  return { ok: true, notes };
}
