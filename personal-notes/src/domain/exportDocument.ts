import type { Note } from "./note";
import { validateNote, ValidationError } from "./validate";

export type ExportDocument = {
  format: "personal-notes-export";
  format_version: 1;
  exported_at: string;
  notes: Note[];
};

/** SEC-003: refuse export text over 32 MiB (UTF-16 code units) before JSON.parse. */
export const MAX_EXPORT_TEXT_LENGTH = 32 * 1024 * 1024;
/** SEC-003: max notes in one export document. */
export const MAX_EXPORT_NOTES = 5000;
/** SEC-003: max sum of id+title+body+category lengths across notes. */
export const MAX_EXPORT_PAYLOAD_SUM = 32_000_000;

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

function notePayloadLength(note: Note): number {
  return (
    note.id.length +
    note.title.length +
    note.body.length +
    (note.category?.length ?? 0)
  );
}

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
  if (typeof text !== "string") {
    return { ok: false, error: "Export text must be a string." };
  }
  if (text.length > MAX_EXPORT_TEXT_LENGTH) {
    return { ok: false, error: "Export text exceeds 32 MiB." };
  }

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
  if (doc.notes.length > MAX_EXPORT_NOTES) {
    return { ok: false, error: `notes length exceeds ${MAX_EXPORT_NOTES}.` };
  }

  const notes: Note[] = [];
  const seen = new Set<string>();
  let payloadSum = 0;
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
      payloadSum += notePayloadLength(note);
      if (payloadSum > MAX_EXPORT_PAYLOAD_SUM) {
        return {
          ok: false,
          error: "Sum of note field lengths exceeds 32 million.",
        };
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
