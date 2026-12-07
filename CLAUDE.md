# CAUD — Instructions for AI coding agents working in this repo

Read `PROJECT_SPEC.md`, `PROGRESS.md`, and `SECURITY.md` before making
changes. This file is the condensed, durable ruleset; those three are the
living record of what's built, what's left, and what's known-risky.

## Non-negotiable rules (carried over from the original master instructions)

- Modular architecture, strict separation of concerns. Pages/components
  never import `src/data/*` directly — always through
  `src/lib/repositories/*`.
- TypeScript strict mode stays on. Don't loosen `tsconfig.json`.
- Every config/content record is Zod-validated. Don't add an `as any` or a
  schema bypass to make a build pass — fix the data or the schema.
- A person's (or service's, or workshop's) details live in exactly one
  place (`src/data/*.ts`). If you find yourself typing a name or avatar
  path into a second file, stop — that's a duplication bug.
- Never hardcode a route, URL, or business rule into a reusable component;
  it goes in `src/config/*`.
- Don't add a new dependency without a one-line justification in your
  commit message or `PROJECT_SPEC.md`.
- Don't introduce a database, auth system, or admin UI without updating
  `PROJECT_SPEC.md` §4 first — that section explains why they're deferred
  and what the migration path through `src/lib/data-access/types.ts` looks
  like.
- Security is mandatory, not a prototype-only nicety: keep
  `src/lib/security/headers.ts` and `public/_headers` in sync (the
  validator checks this), keep rate limiting and Turnstile verification on
  the contact endpoint, never render user-supplied Markdown without
  `src/lib/markdown/render.ts`.
- Never claim a build, test run, or deployment succeeded without having
  actually run it and seen the result. `PROGRESS.md` → "Verification
  status" documents exactly what has and hasn't been executed so far —
  update it honestly as you run things, don't just mark items complete.

## Process for every change

1. Inspect the relevant existing code first — don't guess at structure.
2. Make the targeted edit; don't rewrite a working module to fix an
   unrelated issue.
3. Run `npm run validate:content`, `npm run typecheck`, `npm test`, and
   `npm run build`, in that order (cheapest/fastest checks first).
4. Fix regressions before moving to the next change.
5. Update `PROGRESS.md` (and `PROJECT_SPEC.md` if the architecture
   changed) in the same commit as the code change, not as an afterthought.

## If you're resuming after a usage-limit stop

Check `PROGRESS.md` → "Resume instructions" first. Don't re-do a completed
module; don't leave a file half-edited — if you must stop mid-change,
finish the current file to a working state (even if minimal) before
stopping, and record what's left in `PROGRESS.md`.
