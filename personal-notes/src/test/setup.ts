import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

type ChannelListener = (event: MessageEvent) => void;

const channels = new Map<string, Set<PolyfillBroadcastChannel>>();

class PolyfillBroadcastChannel {
  readonly name: string;
  onmessage: ChannelListener | null = null;
  private closed = false;
  private readonly listeners = new Set<ChannelListener>();

  constructor(name: string) {
    this.name = name;
    let set = channels.get(name);
    if (!set) {
      set = new Set();
      channels.set(name, set);
    }
    set.add(this);
  }

  postMessage(message: unknown): void {
    if (this.closed) return;
    const peers = channels.get(this.name);
    if (!peers) return;
    const event = { data: message } as MessageEvent;
    for (const peer of peers) {
      if (peer === this || peer.closed) continue;
      if (peer.onmessage) peer.onmessage(event);
      for (const listener of peer.listeners) listener(event);
    }
  }

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject
  ): void {
    if (type !== "message") return;
    const fn =
      typeof listener === "function"
        ? (listener as ChannelListener)
        : (event: MessageEvent) =>
            listener.handleEvent(event as unknown as Event);
    this.listeners.add(fn);
  }

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject
  ): void {
    if (type !== "message") return;
    const fn =
      typeof listener === "function"
        ? (listener as ChannelListener)
        : (event: MessageEvent) =>
            listener.handleEvent(event as unknown as Event);
    this.listeners.delete(fn);
  }

  dispatchEvent(event: Event): boolean {
    if (event.type !== "message") return false;
    const messageEvent = event as MessageEvent;
    if (this.onmessage) this.onmessage(messageEvent);
    for (const listener of this.listeners) listener(messageEvent);
    return true;
  }

  close(): void {
    this.closed = true;
    const set = channels.get(this.name);
    if (!set) return;
    set.delete(this);
    if (set.size === 0) channels.delete(this.name);
  }
}

export function resetBroadcastChannelPolyfill(): void {
  for (const set of [...channels.values()]) {
    for (const channel of [...set]) channel.close();
  }
  channels.clear();
}

// Always install the sync in-memory polyfill for Vitest. Node/jsdom may
// already expose BroadcastChannel, but delivery can be async or incomplete;
// repository and UI tests need same-name peers to receive posts synchronously
// and not to the sender (REV-002).
(
  globalThis as unknown as {
    BroadcastChannel: typeof PolyfillBroadcastChannel;
  }
).BroadcastChannel = PolyfillBroadcastChannel;

afterEach(() => {
  resetBroadcastChannelPolyfill();
});
