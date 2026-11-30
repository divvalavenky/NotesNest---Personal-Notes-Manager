export const NOTES_CHANNEL = "personal-notes";

export type LibraryChangedMessage = { type: "library_changed" };

export function notifyLibraryChanged(): void {
  const channel = new BroadcastChannel(NOTES_CHANNEL);
  const message: LibraryChangedMessage = { type: "library_changed" };
  channel.postMessage(message);
  channel.close();
}
