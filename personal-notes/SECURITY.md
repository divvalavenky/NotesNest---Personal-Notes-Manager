# Security checklist — Personal Notes Manager (ADR-004)

This file is a **local design record** for the MVP production build. It is not a compliance certification, penetration-test report, or third-party audit.

## Checklist

| Item | Record |
| --- | --- |
| Production CSP | `default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'` applied to build/preview HTML (not the Vite HMR dev server). |
| No notes API | The app does not call a remote notes service. There is no application server for note CRUD. |
| No note text in URLs | Note title/body/category are not placed in the URL query or path. |
| No note text in production logs | The production bundle does not `console.log` note content. |
| Destructive confirms | Delete and reset local library require an explicit confirm dialog. Escape/Cancel leave data unchanged. |
| No login | No accounts, passwords, cookies, or identity provider were added. |
| Compliance claim | **None.** This checklist does not claim GDPR/SOC2/HIPAA or similar compliance. |

## Scope reminder

IndexedDB for the loopback origin is the system of record. The owner’s machine and browser profile bound the trust boundary. Export JSON is a local file the owner can copy.
