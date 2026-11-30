# Personal Notes Manager

Local single-page workspace for personal notes. Notes live in **IndexedDB** for the page origin (`personal-notes` database, `notes` object store). There is no account and no notes HTTP API.

## Plaintext warning

IndexedDB on `http://127.0.0.1` and the export JSON file are **plaintext** copies of your notes. Anyone who can open this browser profile, or anyone who receives `personal-notes-export.json`, can read them. v1 has **no passphrase** and **no compliance certification**.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. Dev and preview bind to **127.0.0.1** only.

```bash
npm run preview
```

Preview serves the production build at `http://127.0.0.1:4173`.

### Daily notes vs coding (SEC-008)

- Use **`npm run preview`** (`http://127.0.0.1:4173`) for ordinary note-taking. That origin gets the production CSP (meta + response headers) and `X-Frame-Options: DENY`.
- Use **`npm run dev`** only while coding. Dev intentionally omits the strict CSP so HMR works. The **dev library is disposable** — it is a different IndexedDB origin from preview and does not share notes with it.

`file://` is **not** supported — use the loopback origin so IndexedDB stays stable.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run typecheck` | `tsc -b` (project references). `noEmit` is set in `tsconfig.app.json` / `tsconfig.node.json`. Do not pass `--noEmit` with `-b`. |
| `npm test` | `vitest run` in jsdom. `src/test/setup.ts` loads `fake-indexeddb/auto` and a sync `BroadcastChannel` polyfill. |
| `npm run build` | `vite build` — emits static assets (and production CSP meta). |

## Backup

Use **Export** to download `personal-notes-export.json` (`format` `personal-notes-export`, `format_version` 1). That file is the backup to copy. It is plaintext JSON.

**Import is hidden** in the MVP (`IMPORT_ENABLED = false`). `parseExport` and `replaceLibrary` exist and are unit-tested; the Import control waits for an explicit B9 / FEAT-020 / T-016 approval.

## Stack

React 18, TypeScript, Vite, plain CSS, Vitest, Testing Library, fake-indexeddb, `idb`.
