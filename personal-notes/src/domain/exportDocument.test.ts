import { describe, expect, it } from "vitest";
import type { Note } from "./note";
import { buildExport, parseExport } from "./exportDocument";

const sample: Note = {
  id: "n1",
  title: "Title",
  body: "Body",
  category: "Work",
  pinned: true,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-02T00:00:00.000Z",
};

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
});
