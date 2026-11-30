# Personal Notes Manager

Local single-page workspace for personal notes. Notes live in **IndexedDB** for the page origin (`personal-notes` database, `notes` object store). There is no account and no notes HTTP API.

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

`file://` is **not** supported — use the loopback origin so IndexedDB stays stable.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run typecheck` | `tsc -b` (project references). `noEmit` is set in `tsconfig.app.json` / `tsconfig.node.json`. Do not pass `--noEmit` with `-b`. |
| `npm test` | `vitest run` in jsdom. `src/test/setup.ts` loads `fake-indexeddb/auto` and a sync `BroadcastChannel` polyfill. |
| `npm run build` | `vite build` — emits static assets (and production CSP meta). |

## Backup

Use **Export** to download `personal-notes-export.json` (`format` `personal-notes-export`, `format_version` 1). That file is the backup to copy.

**Import is hidden** in the MVP (`IMPORT_ENABLED = false`). `parseExport` and `replaceLibrary` exist and are unit-tested; the Import control waits for an explicit B9 / FEAT-020 / T-016 approval.

## Stack

React 18, TypeScript, Vite, plain CSS, Vitest, Testing Library, fake-indexeddb, `idb`.
