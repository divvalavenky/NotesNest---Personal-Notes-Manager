import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Note } from "../domain/note";
import { ValidationError } from "../domain/validate";
import {
  createIndexedDbNotesRepository,
  PERSONAL_NOTES_DB_NAME,
} from "./indexedDbNotesRepository";
import { NOTES_CHANNEL } from "./notifyLibraryChanged";

function resetIndexedDb(): void {
  (
    globalThis as unknown as { indexedDB: IDBFactory }
  ).indexedDB = new IDBFactory();
}

async function seedRaw(note: Note): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const open = indexedDB.open(PERSONAL_NOTES_DB_NAME, 1);
    open.onupgradeneeded = () => {
      const db = open.result;
      if (!db.objectStoreNames.contains("notes")) {
        db.createObjectStore("notes", { keyPath: "id" });
      }
    };
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("notes", "readwrite");
      tx.objectStore("notes").put(note);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error ?? new Error("seed failed"));
    };
    open.onerror = () => reject(open.error ?? new Error("open failed"));
  });
}

describe("indexedDbNotesRepository", () => {
  beforeEach(() => {
    resetIndexedDb();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("AC-002 create then reload via a new repository instance keeps the note", async () => {
    const repo = createIndexedDbNotesRepository();
    const created = await repo.create({
      title: "Persist me",
      body: "body",
      category: null,
      pinned: false,
    });
    const reloaded = createIndexedDbNotesRepository();
    const result = await reloaded.loadLibrary();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.notes).toHaveLength(1);
      expect(result.notes[0].id).toBe(created.id);
      expect(result.notes[0].title).toBe("Persist me");
    }
  });

  it("REV-SEC-R-002 / SV-001 local create uses UUID id within SEC-001 length bound", async () => {
    const repo = createIndexedDbNotesRepository();
    const created = await repo.create({
      title: "UUID create",
      body: "",
      category: null,
      pinned: false,
    });
    // crypto.randomUUID() → 36 chars; SEC-001 ID_MAX = 80
    expect(created.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(created.id.length).toBe(36);
    expect(created.id.length).toBeLessThanOrEqual(80);
  });

  it("AC-019 pin survives reload; content update preserves created_at", async () => {
    const repo = createIndexedDbNotesRepository();
    const created = await repo.create({
      title: "Pinned",
      body: "",
      category: null,
      pinned: false,
    });
    const pinned = await repo.setPinned(created.id, true);
    expect(pinned.pinned).toBe(true);
    const updated = await repo.updateContent(created.id, {
      title: "Pinned edited",
      body: "x",
      category: "Work",
    });
    expect(updated.created_at).toBe(created.created_at);
    expect(updated.pinned).toBe(true);
    expect(Date.parse(updated.updated_at)).toBeGreaterThanOrEqual(
      Date.parse(created.created_at)
    );

    const again = createIndexedDbNotesRepository();
    const load = await again.loadLibrary();
    expect(load.ok).toBe(true);
    if (load.ok) {
      expect(load.notes[0].pinned).toBe(true);
      expect(load.notes[0].title).toBe("Pinned edited");
      expect(load.notes[0].created_at).toBe(created.created_at);
    }
  });

  it("deletes a note and replaceLibrary empty then reset clear the store", async () => {
    const repo = createIndexedDbNotesRepository();
    const a = await repo.create({
      title: "A",
      body: "",
      category: null,
      pinned: false,
    });
    await repo.create({
      title: "B",
      body: "",
      category: null,
      pinned: false,
    });
    await repo.delete(a.id);
    let load = await repo.loadLibrary();
    expect(load.ok && load.notes.map((n) => n.title)).toEqual(["B"]);

    await repo.replaceLibrary([]);
    load = await repo.loadLibrary();
    expect(load.ok && load.notes).toEqual([]);

    const c = await repo.create({
      title: "C",
      body: "",
      category: null,
      pinned: false,
    });
    await repo.resetLibrary();
    load = await repo.loadLibrary();
    expect(load.ok && load.notes).toEqual([]);
    expect(c.id).toBeTruthy();
  });

  it("replaceLibrary abort keeps the previous store when validation fails before write", async () => {
    const repo = createIndexedDbNotesRepository();
    const kept = await repo.create({
      title: "Keep",
      body: "",
      category: null,
      pinned: false,
    });
    await expect(
      repo.replaceLibrary([
        {
          id: "bad",
          title: "   ",
          body: "",
          category: null,
          pinned: false,
          created_at: "2024-01-01T00:00:00.000Z",
          updated_at: "2024-01-01T00:00:00.000Z",
        },
      ])
    ).rejects.toBeInstanceOf(ValidationError);
    const load = await repo.loadLibrary();
    expect(load.ok && load.notes.map((n) => n.id)).toEqual([kept.id]);
  });

  it("AC-030 / EC-020 validation rejected write does not report success and posts no library_changed", async () => {
    const repo = createIndexedDbNotesRepository();
    const listener = new BroadcastChannel(NOTES_CHANNEL);
    const messages: unknown[] = [];
    listener.onmessage = (event) => {
      messages.push(event.data);
    };

    await expect(
      repo.create({
        title: "   ",
        body: "",
        category: null,
        pinned: false,
      })
    ).rejects.toBeInstanceOf(ValidationError);
    expect(messages).toEqual([]);

    const created = await repo.create({
      title: "Ok",
      body: "",
      category: null,
      pinned: false,
    });
    expect(messages).toEqual([{ type: "library_changed" }]);
    messages.length = 0;

    await expect(
      repo.updateContent(created.id, {
        title: "   ",
        body: "x",
        category: null,
      })
    ).rejects.toBeInstanceOf(ValidationError);
    expect(messages).toEqual([]);

    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes[0].title).toBe("Ok");
    listener.close();
  });

  it("AC-030 / EC-020 / TC-RP-08 QuotaExceededError on create leaves last good note and posts no library_changed", async () => {
    const repo = createIndexedDbNotesRepository();
    const kept = await repo.create({
      title: "Kept",
      body: "good",
      category: null,
      pinned: false,
    });

    const listener = new BroadcastChannel(NOTES_CHANNEL);
    const messages: unknown[] = [];
    listener.onmessage = (event) => {
      messages.push(event.data);
    };

    const quota = new DOMException(
      "The quota has been exceeded.",
      "QuotaExceededError"
    );
    vi.spyOn(IDBObjectStore.prototype, "add").mockImplementation(() => {
      throw quota;
    });

    await expect(
      repo.create({
        title: "Too large",
        body: "x",
        category: null,
        pinned: false,
      })
    ).rejects.toBe(quota);
    expect(messages).toEqual([]);

    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes.map((n) => n.id)).toEqual([kept.id]);
    expect(load.ok && load.notes[0]?.title).toBe("Kept");
    listener.close();
  });

  it("AC-030 / EC-020 / TC-RP-08 QuotaExceededError on updateContent leaves previous note and posts no library_changed", async () => {
    const repo = createIndexedDbNotesRepository();
    const kept = await repo.create({
      title: "Stable",
      body: "original",
      category: null,
      pinned: false,
    });

    const listener = new BroadcastChannel(NOTES_CHANNEL);
    const messages: unknown[] = [];
    listener.onmessage = (event) => {
      messages.push(event.data);
    };

    const quota = new DOMException(
      "The quota has been exceeded.",
      "QuotaExceededError"
    );
    vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(() => {
      throw quota;
    });

    await expect(
      repo.updateContent(kept.id, {
        title: "Stable",
        body: "replacement that cannot fit",
        category: null,
      })
    ).rejects.toBe(quota);
    expect(messages).toEqual([]);

    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes[0]?.title).toBe("Stable");
    expect(load.ok && load.notes[0]?.body).toBe("original");
    listener.close();
  });

  it("TC-RP-05 AbortError during replaceLibrary clear leaves the previous store intact", async () => {
    const repo = createIndexedDbNotesRepository();
    const kept = await repo.create({
      title: "Pre-replace",
      body: "",
      category: null,
      pinned: false,
    });

    const abortError = new DOMException(
      "The transaction was aborted.",
      "AbortError"
    );
    vi.spyOn(IDBObjectStore.prototype, "clear").mockImplementation(() => {
      throw abortError;
    });

    await expect(
      repo.replaceLibrary([
        {
          id: "n-new",
          title: "Replacement",
          body: "",
          category: null,
          pinned: false,
          created_at: "2024-01-01T00:00:00.000Z",
          updated_at: "2024-01-01T00:00:00.000Z",
        },
      ])
    ).rejects.toBe(abortError);

    const load = await createIndexedDbNotesRepository().loadLibrary();
    expect(load.ok && load.notes.map((n) => n.id)).toEqual([kept.id]);
    expect(load.ok && load.notes[0]?.title).toBe("Pre-replace");
  });

  it("EC-021 loadLibrary returns unreadable_local_data with readable subset when mixed records", async () => {
    const good: Note = {
      id: "good",
      title: "Good",
      body: "",
      category: null,
      pinned: false,
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-01T00:00:00.000Z",
    };
    const bad = {
      id: "bad",
      title: "   ",
      body: "",
      category: null,
      pinned: false,
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-01T00:00:00.000Z",
    } as Note;
    await seedRaw(good);
    await seedRaw(bad);

    const repo = createIndexedDbNotesRepository();
    const result = await repo.loadLibrary();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("unreadable_local_data");
      expect(result.readable.map((n) => n.id)).toEqual(["good"]);
    }
  });

  it("posts library_changed after a successful create and returns the created note", async () => {
    const listener = new BroadcastChannel(NOTES_CHANNEL);
    const messages: unknown[] = [];
    listener.onmessage = (event) => {
      messages.push(event.data);
    };
    const repo = createIndexedDbNotesRepository();
    const created = await repo.create({
      title: "Broadcast",
      body: "",
      category: null,
      pinned: false,
    });
    expect(created.title).toBe("Broadcast");
    expect(messages).toEqual([{ type: "library_changed" }]);
    listener.close();
  });
});
