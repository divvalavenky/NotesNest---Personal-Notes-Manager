import { IDBFactory } from "fake-indexeddb";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IMPORT_ENABLED } from "../config";
import type { NotesRepository } from "../persistence/NotesRepository";
import { createIndexedDbNotesRepository } from "../persistence/indexedDbNotesRepository";
import { NOTES_CHANNEL } from "../persistence/notifyLibraryChanged";
import { Workspace } from "./Workspace";

function resetIndexedDb(): void {
  (globalThis as unknown as { indexedDB: IDBFactory }).indexedDB =
    new IDBFactory();
}

async function seedTwoCategories() {
  const repository = createIndexedDbNotesRepository();
  await repository.create({
    title: "Launch Plan",
    body: "contains uniquephrase for body search",
    category: "Work",
    pinned: false,
  });
  await repository.create({
    title: "Garden",
    body: "plants",
    category: "Home",
    pinned: false,
  });
  await repository.create({
    title: "Filing",
    body: "numbers only",
    category: "Taxes",
    pinned: false,
  });
  return repository;
}

describe("Workspace Must AC map (B8)", () => {
  beforeEach(() => {
    resetIndexedDb();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("AC-031 empty library shows create action", async () => {
    render(<Workspace repository={createIndexedDbNotesRepository()} />);
    expect(await screen.findByText(/No notes yet/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create your first note/i })
    ).toBeInTheDocument();
  });

  it("AC-032 seeded library opens with no login", async () => {
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Seeded note",
      body: "hello",
      category: "Work",
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    expect(await screen.findByText("Seeded note")).toBeInTheDocument();
    expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument();
  });

  it("AC-001 creates a note; AC-002 reload keeps it", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    const { unmount } = render(<Workspace repository={repository} />);
    await screen.findByText(/No notes yet/i);
    await user.click(
      screen.getByRole("button", { name: /Create your first note/i })
    );
    await user.type(screen.getByLabelText(/^Title$/i), "First note");
    await user.type(screen.getByLabelText(/^Body$/i), "Body text");
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    await waitFor(() => expect(screen.getByText("First note")).toBeInTheDocument());
    unmount();

    render(<Workspace repository={createIndexedDbNotesRepository()} />);
    expect(await screen.findByText("First note")).toBeInTheDocument();
  });

  it("AC-003 blank title shows validation and does not write", async () => {
    const user = userEvent.setup();
    render(<Workspace repository={createIndexedDbNotesRepository()} />);
    await user.click(await screen.findByRole("button", { name: /^New$/i }));
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes).toEqual([]);
  });

  it("AC-004 edit keeps created_at and moves updated_at", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    const created = await repository.create({
      title: "Stamp",
      body: "a",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Stamp"));
    await user.type(screen.getByLabelText(/^Body$/i), "b");
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    await waitFor(async () => {
      const load = await createIndexedDbNotesRepository().loadLibrary();
      expect(load.ok && load.notes[0]?.created_at).toBe(created.created_at);
      expect(
        load.ok &&
          Date.parse(load.notes[0]!.updated_at) >=
            Date.parse(created.updated_at)
      ).toBe(true);
    });
  });

  it("AC-005 unsaved title/body/category prompts before switching", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "A",
      body: "",
      category: null,
      pinned: false,
    });
    await repository.create({
      title: "B",
      body: "",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("A"));
    await user.type(screen.getByLabelText(/^Title$/i), " changed");
    await user.click(screen.getByText("B"));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Unsaved changes/i)).toBeInTheDocument();
  });

  it("AC-006 / AC-007 delete confirm removes; cancel leaves note (EC-018)", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Doomed",
      body: "",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Doomed"));
    await user.click(screen.getByRole("button", { name: /^Delete$/i }));
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: /^Cancel$/i,
      })
    );
    expect(screen.getByText("Doomed")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Delete$/i }));
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: /^Delete$/i,
      })
    );
    await waitFor(() =>
      expect(screen.queryByText("Doomed")).not.toBeInTheDocument()
    );
  });

  it("AC-008 / AC-009 / AC-010 category set, clear to null, and filter list", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Cat note",
      body: "",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Cat note"));
    await user.type(screen.getByLabelText(/^Category field$/i), "Work");
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    await waitFor(async () => {
      const load = await createIndexedDbNotesRepository().loadLibrary();
      expect(load.ok && load.notes[0]?.category).toBe("Work");
    });
    expect(
      within(screen.getByLabelText(/^Notes$/i)).getByText("Work")
    ).toBeInTheDocument();
    await user.clear(screen.getByLabelText(/^Category field$/i));
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    await waitFor(async () => {
      const load = await createIndexedDbNotesRepository().loadLibrary();
      expect(load.ok && load.notes[0]?.category).toBeNull();
    });
  });

  it("AC-011 / AC-012 / AC-013 / AC-014 / AC-015 / AC-016 search behaviors", async () => {
    const user = userEvent.setup();
    render(<Workspace repository={await seedTwoCategories()} />);
    await screen.findByText("Launch Plan");
    await user.type(screen.getByLabelText(/^Search$/i), "Launch");
    expect(screen.getByText("Launch Plan")).toBeInTheDocument();
    expect(screen.queryByText("Garden")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Search$/i));
    await user.type(screen.getByLabelText(/^Search$/i), "uniquephrase");
    expect(screen.getByText("Launch Plan")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Search$/i));
    await user.type(screen.getByLabelText(/^Search$/i), "launch plan");
    expect(screen.getByText("Launch Plan")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Search$/i));
    await user.type(screen.getByLabelText(/^Search$/i), "Taxes");
    expect(
      await screen.findByText(/No notes match the current search or filter/i)
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Search$/i));
    await user.selectOptions(screen.getByLabelText(/^Category$/i), "Work");
    await user.type(screen.getByLabelText(/^Search$/i), "Launch");
    expect(screen.getByText("Launch Plan")).toBeInTheDocument();
    await user.clear(screen.getByLabelText(/^Search$/i));
    expect(screen.getByText("Launch Plan")).toBeInTheDocument();
    expect(screen.queryByText("Garden")).not.toBeInTheDocument();
  });

  it("AC-017 / AC-018 / AC-019 pin, unpin, and reload pin", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Pin me",
      body: "",
      category: null,
      pinned: false,
    });
    await repository.create({
      title: "Other",
      body: "",
      category: null,
      pinned: false,
    });
    const { unmount } = render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Pin me"));
    await user.click(screen.getByLabelText(/^Pin$/i));
    await waitFor(() =>
      expect(screen.getByLabelText(/^Pinned$/i)).toBeInTheDocument()
    );
    const list = screen.getByLabelText(/^Notes$/i);
    expect(within(list).getAllByRole("button")[0]).toHaveTextContent("Pin me");
    await user.click(screen.getByLabelText(/^Pin$/i));
    await waitFor(() =>
      expect(screen.queryByLabelText(/^Pinned$/i)).not.toBeInTheDocument()
    );
    await user.click(screen.getByLabelText(/^Pin$/i));
    await waitFor(() =>
      expect(screen.getByLabelText(/^Pinned$/i)).toBeInTheDocument()
    );
    unmount();
    render(<Workspace repository={createIndexedDbNotesRepository()} />);
    expect(await screen.findByLabelText(/^Pinned$/i)).toBeInTheDocument();
  });

  it("AC-020 / AC-021 / AC-022 Recent view ordering with pin marker", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    const older = await repository.create({
      title: "Older pinned",
      body: "",
      category: null,
      pinned: false,
    });
    await repository.setPinned(older.id, true);
    await repository.create({
      title: "Newer unpinned",
      body: "",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    const list = await screen.findByLabelText(/^Notes$/i);
    expect(within(list).getAllByRole("button")[0]).toHaveTextContent(
      "Older pinned"
    );
    await user.click(screen.getByRole("button", { name: /^Recent$/i }));
    expect(within(list).getAllByRole("button")[0]).toHaveTextContent(
      "Newer unpinned"
    );
    expect(within(list).getByLabelText(/^Pinned$/i)).toBeInTheDocument();
  });

  it("AC-023 / AC-024 category filter exact match with search", async () => {
    const user = userEvent.setup();
    render(<Workspace repository={await seedTwoCategories()} />);
    await screen.findByText("Garden");
    await user.selectOptions(screen.getByLabelText(/^Category$/i), "Home");
    expect(screen.getByText("Garden")).toBeInTheDocument();
    expect(screen.queryByText("Launch Plan")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/^Search$/i), "plants");
    expect(screen.getByText("Garden")).toBeInTheDocument();
  });

  it("AC-025 / AC-026 export downloads local JSON and does not fetch notes", async () => {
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
    vi.stubGlobal("URL", {
      createObjectURL,
      revokeObjectURL: vi.fn(),
    });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      () => undefined
    );
    render(<Workspace repository={repository} />);
    await screen.findByText("Export me");
    await user.click(screen.getByRole("button", { name: /^Export$/i }));
    expect(createObjectURL).toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(IMPORT_ENABLED).toBe(false);
  });

  it("AC-030 failed validation write leaves previous note", async () => {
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
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes[0]?.title).toBe("Solid");
  });

  it("AC-030 / TC-UI-27 QuotaExceededError shows writeError and leaves previous note", async () => {
    const user = userEvent.setup();
    const real = createIndexedDbNotesRepository();
    await real.create({
      title: "Solid",
      body: "kept",
      category: null,
      pinned: false,
    });
    const quota = new DOMException(
      "The quota has been exceeded.",
      "QuotaExceededError"
    );
    const repository: NotesRepository = {
      loadLibrary: () => real.loadLibrary(),
      create: (draft) => real.create(draft),
      updateContent: async () => {
        throw quota;
      },
      setPinned: (id, pinned) => real.setPinned(id, pinned),
      delete: (id) => real.delete(id),
      replaceLibrary: (notes) => real.replaceLibrary(notes),
      resetLibrary: () => real.resetLibrary(),
    };
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Solid"));
    await user.type(screen.getByLabelText(/^Body$/i), " more");
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    const banner = await screen.findByRole("alert");
    expect(banner).toHaveTextContent(
      /Could not save the note\. The previous saved copy was left unchanged\./i
    );
    expect(banner).not.toHaveClass("banner-success");
    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes[0]?.title).toBe("Solid");
    expect(load.ok && load.notes[0]?.body).toBe("kept");
  });

  it("AC-033 no note-bearing network call while using the workspace", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn(() => "blob:export"),
      revokeObjectURL: vi.fn(),
    });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      () => undefined
    );
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Offline",
      body: "local",
      category: null,
      pinned: false,
    });
    const user = userEvent.setup();
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Offline"));
    await user.type(screen.getByLabelText(/^Body$/i), " more");
    await user.click(screen.getByRole("button", { name: /^Save$/i }));
    await user.click(screen.getByRole("button", { name: /^Export$/i }));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("EC-019 / PAC-007 dirty draft survives library_changed from another channel", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Editable",
      body: "old",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    await user.click(await screen.findByText("Editable"));
    await user.type(screen.getByLabelText(/^Body$/i), " draft");
    const peer = new BroadcastChannel(NOTES_CHANNEL);
    peer.postMessage({ type: "library_changed" });
    peer.close();
    expect(
      await screen.findByText(/A newer save exists in another tab/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Body$/i)).toHaveValue("old draft");
  });
});
