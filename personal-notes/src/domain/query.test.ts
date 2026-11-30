import { describe, expect, it } from "vitest";
import type { Note } from "./note";
import { categoryLabels, selectVisible } from "./query";

function note(partial: Partial<Note> & Pick<Note, "id" | "title">): Note {
  return {
    body: "",
    category: null,
    pinned: false,
    created_at: "2024-01-01T00:00:00.000Z",
    updated_at: "2024-01-01T00:00:00.000Z",
    ...partial,
  };
}

describe("selectVisible search", () => {
  it("AC-011 matches notes whose titles contain the query substring", () => {
    const notes = [
      note({ id: "1", title: "Weekly standup notes" }),
      note({ id: "2", title: "Groceries" }),
    ];
    expect(selectVisible(notes, "standup", null, "library").map((n) => n.id)).toEqual([
      "1",
    ]);
  });

  it("AC-012 matches a phrase that exists only in the body", () => {
    const notes = [
      note({ id: "1", title: "Alpha", body: "contains uniquephrase here" }),
      note({ id: "2", title: "Beta", body: "other" }),
    ];
    expect(selectVisible(notes, "uniquephrase", null, "library").map((n) => n.id)).toEqual([
      "1",
    ]);
  });

  it("AC-013 returns empty when nothing matches (no-results); clearing query restores notes", () => {
    const notes = [note({ id: "1", title: "Alpha" })];
    expect(selectVisible(notes, "zzzz", null, "library")).toEqual([]);
    expect(selectVisible(notes, "", null, "library").map((n) => n.id)).toEqual([
      "1",
    ]);
  });

  it("AC-014 matches case-insensitively for title Launch Plan vs launch plan", () => {
    const notes = [note({ id: "1", title: "Launch Plan" })];
    expect(selectVisible(notes, "launch plan", null, "library")).toHaveLength(1);
  });

  it("AC-015 / EC-011 does not search the category label", () => {
    const notes = [
      note({ id: "1", title: "Filing", body: "numbers", category: "Taxes" }),
    ];
    expect(selectVisible(notes, "Taxes", null, "library")).toEqual([]);
  });

  it("AC-016 clears query while keeping category filter", () => {
    const notes = [
      note({ id: "1", title: "A", category: "Work", body: "matchme" }),
      note({ id: "2", title: "B", category: "Work", body: "other" }),
      note({ id: "3", title: "C", category: "Home", body: "matchme" }),
    ];
    expect(
      selectVisible(notes, "matchme", "Work", "library").map((n) => n.id)
    ).toEqual(["1"]);
    expect(
      selectVisible(notes, "", "Work", "library").map((n) => n.id)
    ).toEqual(["1", "2"]);
  });

  it("EC-009 treats regex-looking query as a literal substring", () => {
    const notes = [
      note({ id: "1", title: "a+b" }),
      note({ id: "2", title: "ab" }),
    ];
    expect(selectVisible(notes, "a+", null, "library").map((n) => n.id)).toEqual([
      "1",
    ]);
  });

  it("EC-010 trims leading and trailing spaces on the query", () => {
    const notes = [note({ id: "1", title: "Hello world" })];
    expect(selectVisible(notes, "  Hello  ", null, "library")).toHaveLength(1);
  });
});

describe("selectVisible library and recent sort", () => {
  it("AC-017 pins first then updated_at descending in library", () => {
    const notes = [
      note({
        id: "u1",
        title: "Old unpinned",
        pinned: false,
        updated_at: "2024-01-01T00:00:00.000Z",
      }),
      note({
        id: "p1",
        title: "Old pinned",
        pinned: true,
        updated_at: "2024-01-01T00:00:00.000Z",
      }),
      note({
        id: "u2",
        title: "New unpinned",
        pinned: false,
        updated_at: "2024-02-01T00:00:00.000Z",
      }),
      note({
        id: "p2",
        title: "New pinned",
        pinned: true,
        updated_at: "2024-02-01T00:00:00.000Z",
      }),
    ];
    expect(selectVisible(notes, "", null, "library").map((n) => n.id)).toEqual([
      "p2",
      "p1",
      "u2",
      "u1",
    ]);
  });

  it("AC-018 unpinned note leaves the pinned group in library sort", () => {
    const before = [
      note({ id: "p", title: "P", pinned: true, updated_at: "2024-02-01T00:00:00.000Z" }),
      note({ id: "u", title: "U", pinned: false, updated_at: "2024-03-01T00:00:00.000Z" }),
    ];
    expect(selectVisible(before, "", null, "library")[0].id).toBe("p");
    const after = before.map((n) =>
      n.id === "p" ? { ...n, pinned: false } : n
    );
    expect(selectVisible(after, "", null, "library").map((n) => n.id)).toEqual([
      "u",
      "p",
    ]);
  });

  it("AC-019 pinned flag is preserved on the note record used for sort", () => {
    const notes = [
      note({ id: "1", title: "A", pinned: true, updated_at: "2024-01-01T00:00:00.000Z" }),
    ];
    expect(selectVisible(notes, "", null, "library")[0].pinned).toBe(true);
  });

  it("AC-020 Recent orders by updated_at descending", () => {
    const notes = [
      note({ id: "1", title: "A", updated_at: "2024-01-01T00:00:00.000Z" }),
      note({ id: "2", title: "B", updated_at: "2024-03-01T00:00:00.000Z" }),
      note({ id: "3", title: "C", updated_at: "2024-02-01T00:00:00.000Z" }),
    ];
    expect(selectVisible(notes, "", null, "recent").map((n) => n.id)).toEqual([
      "2",
      "3",
      "1",
    ]);
  });

  it("AC-021 newest updated_at becomes first in Recent", () => {
    const notes = [
      note({ id: "1", title: "A", updated_at: "2024-01-01T00:00:00.000Z" }),
      note({ id: "2", title: "B", updated_at: "2024-05-01T00:00:00.000Z" }),
    ];
    expect(selectVisible(notes, "", null, "recent")[0].id).toBe("2");
  });

  it("AC-022 Recent ignores pin for order but keeps pin marker on record", () => {
    const notes = [
      note({
        id: "old-pin",
        title: "Old",
        pinned: true,
        updated_at: "2024-01-01T00:00:00.000Z",
      }),
      note({
        id: "new-unpinned",
        title: "New",
        pinned: false,
        updated_at: "2024-06-01T00:00:00.000Z",
      }),
    ];
    const visible = selectVisible(notes, "", null, "recent");
    expect(visible.map((n) => n.id)).toEqual(["new-unpinned", "old-pin"]);
    expect(visible[1].pinned).toBe(true);
  });

  it("EC-014 all-pinned library sorts by updated_at descending", () => {
    const notes = [
      note({ id: "1", title: "A", pinned: true, updated_at: "2024-01-01T00:00:00.000Z" }),
      note({ id: "2", title: "B", pinned: true, updated_at: "2024-03-01T00:00:00.000Z" }),
    ];
    expect(selectVisible(notes, "", null, "library").map((n) => n.id)).toEqual([
      "2",
      "1",
    ]);
  });

  it("EC-026 breaks updated_at ties by title then id", () => {
    const ts = "2024-01-01T00:00:00.000Z";
    const notes = [
      note({ id: "b", title: "Same", updated_at: ts }),
      note({ id: "a", title: "Same", updated_at: ts }),
      note({ id: "c", title: "Earlier", updated_at: ts }),
    ];
    expect(selectVisible(notes, "", null, "recent").map((n) => n.id)).toEqual([
      "c",
      "a",
      "b",
    ]);
  });
});

describe("selectVisible category filter and labels", () => {
  it("AC-023 filters by exact category label", () => {
    const notes = [
      note({ id: "1", title: "A", category: "Work" }),
      note({ id: "2", title: "B", category: "Home" }),
    ];
    expect(selectVisible(notes, "", "Work", "library").map((n) => n.id)).toEqual([
      "1",
    ]);
  });

  it("AC-024 requires both category and query match", () => {
    const notes = [
      note({ id: "1", title: "Match", category: "Work" }),
      note({ id: "2", title: "Match", category: "Home" }),
      note({ id: "3", title: "Other", category: "Work" }),
    ];
    expect(
      selectVisible(notes, "Match", "Work", "library").map((n) => n.id)
    ).toEqual(["1"]);
  });

  it("EC-012 treats Work and work as distinct labels", () => {
    const notes = [
      note({ id: "1", title: "A", category: "Work" }),
      note({ id: "2", title: "B", category: "work" }),
    ];
    expect(categoryLabels(notes)).toEqual(["Work", "work"]);
    expect(selectVisible(notes, "", "Work", "library").map((n) => n.id)).toEqual([
      "1",
    ]);
  });

  it("categoryLabels returns distinct labels in ascending code-unit order", () => {
    const notes = [
      note({ id: "1", title: "A", category: "Zebra" }),
      note({ id: "2", title: "B", category: "Alpha" }),
      note({ id: "3", title: "C", category: "Alpha" }),
      note({ id: "4", title: "D", category: null }),
    ];
    expect(categoryLabels(notes)).toEqual(["Alpha", "Zebra"]);
  });
});
