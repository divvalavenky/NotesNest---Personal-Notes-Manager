import { IDBFactory } from "fake-indexeddb";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createIndexedDbNotesRepository } from "../persistence/indexedDbNotesRepository";
import { NOTES_CHANNEL } from "../persistence/notifyLibraryChanged";
import { Workspace } from "./Workspace";

function resetIndexedDb(): void {
  (globalThis as unknown as { indexedDB: IDBFactory }).indexedDB =
    new IDBFactory();
}

describe("Workspace B7 multi-tab and keyboard", () => {
  beforeEach(() => {
    resetIndexedDb();
  });

  afterEach(() => {
    cleanup();
  });

  it("PAC-007 / EC-019 clean editor reloads on library_changed from another channel", async () => {
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Original",
      body: "",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    expect(await screen.findByText("Original")).toBeInTheDocument();

    const writer = createIndexedDbNotesRepository();
    await writer.create({
      title: "From other tab",
      body: "",
      category: null,
      pinned: false,
    });

    await waitFor(() => {
      expect(screen.getByText("From other tab")).toBeInTheDocument();
    });
  });

  it("PAC-007 dirty editor keeps draft and shows newer-save notice", async () => {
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

  it("PAC-008 named controls and modal confirm with Escape cancel", async () => {
    const user = userEvent.setup();
    const repository = createIndexedDbNotesRepository();
    await repository.create({
      title: "Named",
      body: "",
      category: null,
      pinned: false,
    });
    render(<Workspace repository={repository} />);
    expect(await screen.findByLabelText(/^Search$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Category$/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Library$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Recent$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^New$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Export$/i })).toBeInTheDocument();

    await user.click(screen.getByText("Named"));
    expect(screen.getByRole("button", { name: /^Save$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Delete$/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Pin$/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Delete$/i }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Named")).toBeInTheDocument();
  });
});
