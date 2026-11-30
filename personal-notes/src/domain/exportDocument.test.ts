import { describe, expect, it } from "vitest";
import type { Note } from "./note";
import {
  buildExport,
  MAX_EXPORT_NOTES,
  MAX_EXPORT_TEXT_LENGTH,
  parseExport,
} from "./exportDocument";

const sample: Note = {
  id: "n1",
  title: "Title",
  body: "Body",
  category: "Work",
  pinned: true,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-02T00:00:00.000Z",
};

function noteAt(index: number): Note {
  return {
    ...sample,
    id: `id-${String(index).padStart(4, "0")}`,
    title: `T${index}`,
  };
}

describe("buildExport / parseExport", () => {
  it("AC-025 builds format personal-notes-export version 1 with all note fields", () => {
    const doc = buildExport([sample], "2024-06-01T00:00:00.000Z");
    expect(doc).toEqual({
      format: "personal-notes-export",
      format_version: 1,
      exported_at: "2024-06-01T00:00:00.000Z",
      notes: [sample],
    });
  });

  it("EC-001 / AC-025 valid empty notes array succeeds", () => {
    const doc = buildExport([], "2024-06-01T00:00:00.000Z");
    expect(doc.notes).toEqual([]);
    const parsed = parseExport(JSON.stringify(doc));
    expect(parsed).toEqual({ ok: true, notes: [] });
  });

  it("AC-028 rejects invalid version-1 content at the parser level without touching storage", () => {
    const bad = parseExport(
      JSON.stringify({
        format: "personal-notes-export",
        format_version: 1,
        exported_at: "2024-06-01T00:00:00.000Z",
        notes: [{ ...sample, title: "   " }],
      })
    );
    expect(bad.ok).toBe(false);
  });

  it("EC-022 rejects invalid JSON, wrong version, duplicate ids, and unknown keys", () => {
    expect(parseExport("{").ok).toBe(false);
    expect(
      parseExport(
        JSON.stringify({
          format: "personal-notes-export",
          format_version: 2,
          exported_at: "2024-06-01T00:00:00.000Z",
          notes: [],
        })
      ).ok
    ).toBe(false);
    expect(
      parseExport(
        JSON.stringify({
          format: "personal-notes-export",
          format_version: 1,
          exported_at: "2024-06-01T00:00:00.000Z",
          notes: [sample, { ...sample, id: "n1", title: "Other" }],
        })
      ).ok
    ).toBe(false);
    expect(
      parseExport(
        JSON.stringify({
          format: "personal-notes-export",
          format_version: 1,
          exported_at: "2024-06-01T00:00:00.000Z",
          notes: [],
          extra: true,
        })
      ).ok
    ).toBe(false);
    expect(
      parseExport(
        JSON.stringify({
          format: "personal-notes-export",
          format_version: 1,
          exported_at: "2024-06-01T00:00:00.000Z",
          notes: [{ ...sample, mystery: 1 }],
        })
      ).ok
    ).toBe(false);
  });

  it("round-trips original timestamp strings", () => {
    const doc = buildExport([sample], "2024-06-01T00:00:00.000Z");
    const parsed = parseExport(JSON.stringify(doc));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.notes[0].created_at).toBe(sample.created_at);
      expect(parsed.notes[0].updated_at).toBe(sample.updated_at);
    }
  });

  it("SEC-003 / SV-003 rejects text longer than 32 MiB before JSON.parse", () => {
    const huge = " ".repeat(MAX_EXPORT_TEXT_LENGTH + 1);
    const result = parseExport(huge);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/32 MiB/);
    }
  });

  it("SEC-003 / SV-003 accepts exactly 5000 notes and rejects 5001", () => {
    const exportedAt = "2024-06-01T00:00:00.000Z";
    const atCap = buildExport(
      Array.from({ length: MAX_EXPORT_NOTES }, (_, i) => noteAt(i)),
      exportedAt
    );
    const ok = parseExport(JSON.stringify(atCap));
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.notes).toHaveLength(MAX_EXPORT_NOTES);
    }

    const over = buildExport(
      Array.from({ length: MAX_EXPORT_NOTES + 1 }, (_, i) => noteAt(i)),
      exportedAt
    );
    const bad = parseExport(JSON.stringify(over));
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.error).toMatch(/5000/);
    }
  });

  it("SEC-003 / SV-003 rejects when id+title+body+category sum exceeds 32 million", () => {
    // Per-note body cap is 100_000; 320 notes at that cap → body sum alone = 32_000_000;
    // ids/titles push the payload sum over MAX_EXPORT_PAYLOAD_SUM.
    const body = "b".repeat(100_000);
    const notes = Array.from({ length: 320 }, (_, i) => ({
      id: `i${i}`,
      title: "T",
      body,
      category: null as string | null,
      pinned: false,
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-01T00:00:00.000Z",
    }));
    const text = JSON.stringify({
      format: "personal-notes-export",
      format_version: 1,
      exported_at: "2024-06-01T00:00:00.000Z",
      notes,
    });
    const result = parseExport(text);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/32 million/);
    }
  });

  it("REV-SEC-R-001 / SV-003 rejects __proto__ on document and note via key allowlist", () => {
    // Raw JSON strings: object-literal __proto__ is not an own key; JSON.parse yields one.
    const docText =
      '{"format":"personal-notes-export","format_version":1,"exported_at":"2024-06-01T00:00:00.000Z","notes":[],"__proto__":{"x":1}}';
    const docResult = parseExport(docText);
    expect(docResult.ok).toBe(false);
    if (!docResult.ok) {
      expect(docResult.error).toMatch(/Unknown keys/);
    }

    const noteText =
      '{"format":"personal-notes-export","format_version":1,"exported_at":"2024-06-01T00:00:00.000Z","notes":[{"id":"n1","title":"Title","body":"Body","category":"Work","pinned":true,"created_at":"2024-01-01T00:00:00.000Z","updated_at":"2024-01-02T00:00:00.000Z","__proto__":{"x":1}}]}';
    const noteResult = parseExport(noteText);
    expect(noteResult.ok).toBe(false);
    if (!noteResult.ok) {
      expect(noteResult.error).toMatch(/Unknown keys/);
    }
  });
});
