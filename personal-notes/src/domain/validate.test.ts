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

  it("EC-007 / TC-DV-05 title of exactly 200 UTF-16 code units after trim is valid", () => {
    const title = "t".repeat(200);
    expect(normalizeTitle(title)).toBe(title);
    expect(
      validateDraft({ title, body: "", category: null, pinned: false }).title
    ).toBe(title);
  });

  it("EC-008 / TC-DV-06 rejects title longer than 200 UTF-16 code units", () => {
    expect(() => normalizeTitle("x".repeat(201))).toThrow(ValidationError);
  });
});

describe("VR-002 body validation", () => {
  it("EC-004 / TC-DV-02 empty body is valid when the title is valid", () => {
    expect(normalizeBody("")).toBe("");
    const draft = validateDraft({
      title: "Ok",
      body: "",
      category: null,
      pinned: false,
    });
    expect(draft.body).toBe("");
  });

  it("EC-025 keeps newlines and spaces and does not trim body", () => {
    const body = "  line1\nline2  ";
    expect(normalizeBody(body)).toBe(body);
  });

  it("EC-005 / TC-DV-03 body of exactly 100000 UTF-16 code units is valid", () => {
    const body = "a".repeat(100_000);
    expect(normalizeBody(body)).toBe(body);
    expect(
      validateDraft({ title: "Ok", body, category: null, pinned: false }).body
        .length
    ).toBe(100_000);
  });

  it("EC-006 / TC-DV-04 rejects body longer than 100000 UTF-16 code units", () => {
    expect(() => normalizeBody("a".repeat(100_001))).toThrow(ValidationError);
  });
});

describe("VR-003 category validation", () => {
  it("VR-003 blank category clears to null", () => {
    expect(normalizeCategory("   ")).toBeNull();
    expect(normalizeCategory(null)).toBeNull();
  });

  it("TC-DV-08 rejects category with newline or tab", () => {
    expect(() => normalizeCategory("Work\nHome")).toThrow(ValidationError);
    expect(() => normalizeCategory("Work\tHome")).toThrow(ValidationError);
  });

  it("TC-DV-08 trims and accepts a single-line category up to 40 characters", () => {
    expect(normalizeCategory("  Work  ")).toBe("Work");
    expect(() => normalizeCategory("c".repeat(41))).toThrow(ValidationError);
  });
});

describe("VR-005 id validation", () => {
  it("VR-005 rejects empty id", () => {
    expect(() => validateId("")).toThrow(ValidationError);
  });

  it("SEC-001 / SV-001 rejects whitespace-only id", () => {
    expect(() => validateId("   ")).toThrow(ValidationError);
  });

  it("SEC-001 / SV-001 accepts id of length 1 and 80 after trim", () => {
    expect(validateId("a")).toBe("a");
    expect(validateId("x".repeat(80))).toBe("x".repeat(80));
    expect(validateId("  " + "y".repeat(80) + "  ")).toBe("y".repeat(80));
  });

  it("SEC-001 / SV-001 rejects id of length 81 and 5000", () => {
    expect(() => validateId("a".repeat(81))).toThrow(ValidationError);
    expect(() => validateId("x".repeat(5000))).toThrow(ValidationError);
  });
});

describe("VR-006 / VR-007 timestamps", () => {
  it("VR-006 rejects non ISO-8601 created_at", () => {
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
    ).toThrow(/strict UTC instant/);
  });

  it("SEC-001 rejects timestamp longer than 30 characters", () => {
    const overlong = "2024-01-01T00:00:00.000Z" + "0".repeat(10);
    expect(overlong.length).toBeGreaterThan(30);
    expect(() =>
      validateNote({
        id: "n1",
        title: "T",
        body: "",
        category: null,
        pinned: false,
        created_at: overlong,
        updated_at: "2024-01-01T00:00:00.000Z",
      })
    ).toThrow(ValidationError);
  });

  it("SEC-001 accepts strict UTC instant at length 24", () => {
    const instant = "2024-01-01T00:00:00.000Z";
    expect(instant.length).toBe(24);
    expect(
      validateNote({
        id: "n1",
        title: "T",
        body: "",
        category: null,
        pinned: false,
        created_at: instant,
        updated_at: instant,
      }).created_at
    ).toBe(instant);
  });

  it("TC-DV-09 local write clamps updated_at backwards to created_at; import rejects", () => {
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
