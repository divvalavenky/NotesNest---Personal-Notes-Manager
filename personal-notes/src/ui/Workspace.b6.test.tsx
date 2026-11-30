import { IDBFactory } from "fake-indexeddb";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createIndexedDbNotesRepository } from "../persistence/indexedDbNotesRepository";
import { IMPORT_ENABLED } from "../config";
import { Workspace } from "./Workspace";

function resetIndexedDb(): void {
  (globalThis as unknown as { indexedDB: IDBFactory }).indexedDB =
    new IDBFactory();
}

describe("Workspace B6 organize find export", () => {
  beforeEach(() => {
    resetIndexedDb();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("shows Import when IMPORT_ENABLED is true (B9)", async () => {
    expect(IMPORT_ENABLED).toBe(true);
    const repository = createIndexedDbNotesRepository();
    render(<Workspace repository={repository} />);
    await screen.findByRole("button", { name: /^Export$/i });
    expect(
      screen.getByRole("button", { name: /^Import$/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Import file$/i)).toBeInTheDocument();
  });

  it("AC-006 / AC-007 delete confirm removes; cancel leaves note", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Keep or delete",
      body: "",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Keep or delete"));
    await user.click(screen.getByRole("button", { name: /^Delete$/i }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /^Cancel$/i }));
    expect(screen.getByText("Keep or delete")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Delete$/i }));
    const dialog2 = await screen.findByRole("dialog");
    await user.click(within(dialog2).getByRole("button", { name: /^Delete$/i }));
    await waitFor(() => {
      expect(screen.queryByText("Keep or delete")).not.toBeInTheDocument();
    });
  });

  it("AC-008 / AC-023 category field filters exactly and AC-013 shows no-results", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Office",
      body: "desk",
      category: "Work",
      pinned: false,
    });
    await repository.create({
      title: "Garden",
      body: "plants",
      category: "Home",
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await screen.findByText("Office");
    await user.selectOptions(screen.getByLabelText(/^Category$/i), "Work");
    expect(screen.getByText("Office")).toBeInTheDocument();
    expect(screen.queryByText("Garden")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Search$/i));
    await user.type(screen.getByLabelText(/^Search$/i), "zzzz-no-match");
    expect(
      await screen.findByText(/No notes match the current search or filter/i)
    ).toBeInTheDocument();
  });

  it("AC-017 / AC-020 pin and Recent view reorder", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    const older = await repository.create({
      title: "Older",
      body: "",
      category: null,
      pinned: false,
    });
    await repository.setPinned(older.id, true);
    await repository.create({
      title: "Newer",
      body: "",
      category: null,
      pinned: false,
    });

    render(<Workspace repository={repository} />);
    const list = await screen.findByLabelText(/^Notes$/i);
    const rows = within(list).getAllByRole("button");
    expect(rows[0]).toHaveTextContent("Older");

    await user.click(screen.getByRole("button", { name: /^Recent$/i }));
    const recentRows = within(list).getAllByRole("button");
    expect(recentRows[0]).toHaveTextContent("Newer");
  });

  it("AC-025 / AC-026 export triggers local download without fetch of notes", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Export me",
      body: "secret",
      category: null,
      pinned: false,
    });
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const createObjectURL = vi.fn(() => "blob:export");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", {
      createObjectURL,
      revokeObjectURL,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    render(<Workspace repository={repository} />);
    await screen.findByText("Export me");
    await user.click(screen.getByRole("button", { name: /^Export$/i }));
    expect(createObjectURL).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("AC-030 validation rejected write shows banner and leaves previous note", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Solid",
      body: "kept",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Solid"));
    await user.clear(screen.getByLabelText(/^Title$/i));
    await user.type(screen.getByLabelText(/^Title$/i), "   ");
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes[0]?.title).toBe("Solid");
  });
});
