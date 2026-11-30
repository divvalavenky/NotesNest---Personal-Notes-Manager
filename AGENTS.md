# AGENTS.md — Personal Notes Manager

## Product

Build a lightweight web application that allows users to create, edit, organize and search personal notes in one place.

## Objectives

Provide a simple and organized digital workspace where users can securely maintain and quickly retrieve their personal notes.

## Users

Students, professionals and individual users.

## Scope

- Create and edit notes
- Delete notes
- Organize notes using categories
- Search notes by title and content
- Pin important notes
- View recently updated notes

## Preferred technology

_See architecture output._

## How Cursor should work this project

1. Read `CURSOR_MASTER_EXECUTION_PROMPT.md` — you are the **Coordinator**, not the Coding agent.
2. Read `specialist-manifest.json` and all eight `agents/*/AGENT.md` + `CURSOR_SPECIALIST_PROMPT.md` files completely.
3. Use `PROJECT_CONTEXT.md` for shared state; use `docs/blueprint/*.md` for specialist project outputs.
4. Use `docs/Project-Development-Blueprint.md` for approved target-project specifications only.
5. Invoke specialists with their project-specific prompts — never substitute generic workers.
6. Never fabricate test/security/deployment evidence.
7. Route new features through Requirements first.
8. Test → Security are sequential; Security only after required Test approval.

## Artifact map

- `CURSOR_MASTER_EXECUTION_PROMPT.md` (**Coordinator** — mandatory)
- `PROJECT_CONTEXT.md`
- `specialist-manifest.json`
- `CURSOR_INSTRUCTION_UNDERSTANDING_REPORT.md`
- `IMPLEMENTATION_TRACKER.md`
- `docs/Project-Development-Blueprint.md`
- `agents/requirements/AGENT.md`
- `agents/requirements/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/requirements.md`
- `agents/architecture/AGENT.md`
- `agents/architecture/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/architecture.md`
- `agents/planning/AGENT.md`
- `agents/planning/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/project-plan.md`
- `agents/coding/AGENT.md`
- `agents/coding/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/coding-plan.md`
- `agents/reviewer/AGENT.md`
- `agents/reviewer/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/review-report.md`
- `agents/test/AGENT.md`
- `agents/test/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/test-plan.md`
- `agents/security/AGENT.md`
- `agents/security/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/security-assessment.md`
- `agents/release/AGENT.md`
- `agents/release/CURSOR_SPECIALIST_PROMPT.md`
- `docs/blueprint/release-plan.md`
- `docs/implementation-order.md`
- `docs/testing-instructions.md`
- `docs/security-guidance.md`
- `docs/release-checklist.md`
- `diagrams/`

## Missing upstream artifacts

- None for export-only MVP. Test v1.2, Security v2.1, and Release v1.1 Stage 8 evaluation are present on `main` (export-only MVP ready for local ship). Import enablement on PR #10: requirements/architecture/planning **v1.2**; Coding B9; Review **v1.2**; Test **v1.3**; Security **v2.2** cleared; Release **v1.2 Ready for local ship (Import-enabled)** — production deploy not claimed.

## Unresolved conflicts

- None detected (still review open questions in specialist docs)

## Optional Cursor workflows

Only use if available in the user's Cursor environment:

- `/architect`, `/blast-radius`, `/tdd`, `/verify-personal-notes-manager`, `/review-security`, `/review`
- PStack / poteto plugins are optional — verify before recommending as required.
