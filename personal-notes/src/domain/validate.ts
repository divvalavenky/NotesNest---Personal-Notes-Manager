import type { Note, NoteDraft } from "./note";

export class ValidationError extends Error {
  readonly field: string;
  readonly code: string;

  constructor(field: string, code: string, message: string) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.code = code;
  }
}

const TITLE_MAX = 200;
const BODY_MAX = 100_000;
const CATEGORY_MAX = 40;
/** SEC-001: note id length after trim (VR-005). */
export const ID_MAX = 80;
/** SEC-001: strict UTC instant string length bound (VR-006 / VR-007). */
export const TIMESTAMP_MAX = 30;

/** Strict UTC instant: YYYY-MM-DDTHH:mm:ss[.sss]Z, length ≤ 30. */
const STRICT_UTC_INSTANT =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

function isStrictUtcInstant(value: string): boolean {
  if (typeof value !== "string" || value.length === 0) return false;
  if (value.length > TIMESTAMP_MAX) return false;
  if (!STRICT_UTC_INSTANT.test(value)) return false;
  const parsed = Date.parse(value);
  return !Number.isNaN(parsed);
}

/** Normalize title for storage: trim, require 1–200 UTF-16 code units (VR-001). */
export function normalizeTitle(title: string): string {
  if (typeof title !== "string") {
    throw new ValidationError("title", "VR-001", "Title is required.");
  }
  const trimmed = title.trim();
  if (trimmed.length === 0) {
    throw new ValidationError(
      "title",
      "VR-001",
      "Title is required after trim; whitespace-only is invalid."
    );
  }
  if (trimmed.length > TITLE_MAX) {
    throw new ValidationError(
      "title",
      "VR-001",
      `Title must be at most ${TITLE_MAX} characters.`
    );
  }
  return trimmed;
}

/** Body is optional; do not trim; length 0–100,000 (VR-002). */
export function normalizeBody(body: string): string {
  if (typeof body !== "string") {
    throw new ValidationError("body", "VR-002", "Body must be a string.");
  }
  if (body.length > BODY_MAX) {
    throw new ValidationError(
      "body",
      "VR-002",
      `Body must be at most ${BODY_MAX} characters.`
    );
  }
  return body;
}

/**
 * Category null when cleared. When set, trim to 1–40, one line, no newline/tab (VR-003).
 */
export function normalizeCategory(category: string | null): string | null {
  if (category === null || category === undefined) return null;
  if (typeof category !== "string") {
    throw new ValidationError(
      "category",
      "VR-003",
      "Category must be a string or null."
    );
  }
  const trimmed = category.trim();
  if (trimmed.length === 0) return null;
  if (/[\n\r\t]/.test(trimmed)) {
    throw new ValidationError(
      "category",
      "VR-003",
      "Category must be a single line without tabs."
    );
  }
  if (trimmed.length > CATEGORY_MAX) {
    throw new ValidationError(
      "category",
      "VR-003",
      `Category must be at most ${CATEGORY_MAX} characters.`
    );
  }
  return trimmed;
}

export function normalizePinned(pinned: unknown, defaultValue = false): boolean {
  if (pinned === undefined || pinned === null) return defaultValue;
  if (typeof pinned !== "boolean") {
    throw new ValidationError("pinned", "VR-004", "Pinned must be a boolean.");
  }
  return pinned;
}

export function validateId(id: string): string {
  if (typeof id !== "string") {
    throw new ValidationError("id", "VR-005", "Id is required and non-empty.");
  }
  const trimmed = id.trim();
  if (trimmed.length === 0) {
    throw new ValidationError(
      "id",
      "VR-005",
      "Id is required and non-empty after trim."
    );
  }
  if (trimmed.length > ID_MAX) {
    throw new ValidationError(
      "id",
      "VR-005",
      `Id must be at most ${ID_MAX} characters.`
    );
  }
  return trimmed;
}

export function validateCreatedAt(createdAt: string): string {
  if (!isStrictUtcInstant(createdAt)) {
    throw new ValidationError(
      "created_at",
      "VR-006",
      "created_at must be a strict UTC instant (length ≤ 30)."
    );
  }
  return createdAt;
}

/**
 * VR-007: updated_at ISO-8601 and >= created_at.
 * Local writes may clamp a backwards clock to created_at.
 * Import / stored validation rejects when updated_at < created_at.
 */
export function resolveUpdatedAtForLocalWrite(
  createdAt: string,
  candidate: string
): string {
  validateCreatedAt(createdAt);
  if (!isStrictUtcInstant(candidate)) {
    throw new ValidationError(
      "updated_at",
      "VR-007",
      "updated_at must be a strict UTC instant (length ≤ 30)."
    );
  }
  if (Date.parse(candidate) < Date.parse(createdAt)) {
    return createdAt;
  }
  return candidate;
}

export function validateUpdatedAtStrict(
  createdAt: string,
  updatedAt: string
): string {
  validateCreatedAt(createdAt);
  if (!isStrictUtcInstant(updatedAt)) {
    throw new ValidationError(
      "updated_at",
      "VR-007",
      "updated_at must be a strict UTC instant (length ≤ 30)."
    );
  }
  if (Date.parse(updatedAt) < Date.parse(createdAt)) {
    throw new ValidationError(
      "updated_at",
      "VR-007",
      "updated_at must be greater than or equal to created_at."
    );
  }
  return updatedAt;
}

export function validateDraft(draft: NoteDraft): {
  title: string;
  body: string;
  category: string | null;
  pinned: boolean;
} {
  return {
    title: normalizeTitle(draft.title),
    body: normalizeBody(draft.body),
    category: normalizeCategory(draft.category),
    pinned: normalizePinned(draft.pinned, false),
  };
}

export function validateNote(note: unknown): Note {
  if (note === null || typeof note !== "object") {
    throw new ValidationError("note", "VR-005", "Note must be an object.");
  }
  const record = note as Record<string, unknown>;
  const id = validateId(record.id as string);
  const title = normalizeTitle(record.title as string);
  const body = normalizeBody(record.body as string);
  const category = normalizeCategory(
    (record.category ?? null) as string | null
  );
  const pinned = normalizePinned(record.pinned, false);
  const created_at = validateCreatedAt(record.created_at as string);
  const updated_at = validateUpdatedAtStrict(
    created_at,
    record.updated_at as string
  );
  return { id, title, body, category, pinned, created_at, updated_at };
}

export function validateContentFields(fields: {
  title: string;
  body: string;
  category: string | null;
}): { title: string; body: string; category: string | null } {
  return {
    title: normalizeTitle(fields.title),
    body: normalizeBody(fields.body),
    category: normalizeCategory(fields.category),
  };
}
