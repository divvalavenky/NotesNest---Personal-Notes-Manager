import { describe, expect, it } from "vitest";

describe("PAC-001 scaffold smoke", () => {
  it("runs under jsdom with BroadcastChannel polyfill available", () => {
    expect(typeof BroadcastChannel).toBe("function");
    const a = new BroadcastChannel("personal-notes");
    const b = new BroadcastChannel("personal-notes");
    let received: unknown;
    b.onmessage = (event) => {
      received = event.data;
    };
    a.postMessage({ type: "library_changed" });
    expect(received).toEqual({ type: "library_changed" });
    a.close();
    b.close();
  });
});
