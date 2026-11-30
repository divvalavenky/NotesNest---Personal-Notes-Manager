import { describe, expect, it } from "vitest";
import {
  normalizeBody,
  normalizeCategory,
  normalizeTitle,
  resolveUpdatedAtForLocalWrite,
  validateDraft,
  validateId,
  validateNote,
  validateUpdatedAtStrict,
  ValidationError,
} from "./validate";

describe("VR-001 title validation", () => {
  it("EC-002 rejects whitespace-only title", () => {
    expect(() => normalizeTitle("   ")).toThrow(ValidationError);
    expect(() => validateDraft({ title: "\t\n", body: "", category: null, pinned: false })).toThrow(
      /Title/
    );
  });

  it("accepts trimmed title within 200 characters", () => {
    expect(normalizeTitle("  Hello  ")).toBe("Hello");
  });

  it("rejects title longer than 200 UTF-16 code units", () => {
    expect(() => normalizeTitle("x".repeat(201))).toThrow(ValidationError);
  });
});

describe("VR-002 body validation", () => {
  it("EC-004 keeps newlines and spaces and does not trim body", () => {
    const body = "  line1\nline2  ";
    expect(normalizeBody(body)).toBe(body);
  });

  it("rejects body longer than 100000 UTF-16 code units", () => {
    expect(() => normalizeBody("a".repeat(100_001))).toThrow(ValidationError);
  });
});

describe("VR-003 category validation", () => {
  it("EC-005 clears blank category to null", () => {
    expect(normalizeCategory("   ")).toBeNull();
    expect(normalizeCategory(null)).toBeNull();
  });

  it("EC-006 rejects category with newline or tab", () => {
    expect(() => normalizeCategory("Work\nHome")).toThrow(ValidationError);
    expect(() => normalizeCategory("Work\tHome")).toThrow(ValidationError);
  });

  it("trims and accepts a single-line category up to 40 characters", () => {
    expect(normalizeCategory("  Work  ")).toBe("Work");
  });
});

describe("VR-005 id validation", () => {
  it("EC-007 rejects empty id", () => {
    expect(() => validateId("")).toThrow(ValidationError);
  });
});

describe("VR-006 / VR-007 timestamps", () => {
  it("EC-008 rejects non ISO-8601 created_at", () => {
    expect(() =>
      validateNote({
        id: "n1",
        title: "T",
        body: "",
        category: null,
        pinned: false,
        created_at: "not-a-date",
        updated_at: "2024-01-01T00:00:00.000Z",
      })
    ).toThrow(/ISO-8601/);
  });

  it("EC-025 local write clamps updated_at backwards to created_at; import rejects", () => {
    const created = "2024-06-01T12:00:00.000Z";
    const earlier = "2024-05-01T12:00:00.000Z";
    expect(resolveUpdatedAtForLocalWrite(created, earlier)).toBe(created);
    expect(() => validateUpdatedAtStrict(created, earlier)).toThrow(
      ValidationError
    );
  });
});

describe("validateNote full record", () => {
  it("returns a normalized Note for a valid record", () => {
    const note = validateNote({
      id: "abc",
      title: "  Title  ",
      body: " body ",
      category: " Work ",
      pinned: true,
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-02T00:00:00.000Z",
    });
    expect(note).toEqual({
      id: "abc",
      title: "Title",
      body: " body ",
      category: "Work",
      pinned: true,
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-02T00:00:00.000Z",
    });
  });
});
