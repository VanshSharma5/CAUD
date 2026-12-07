# Security

This document is the honest account required by the project's own rule:
*"Do not claim the application is secure without verifiable tests and
documented limitations."* Read the limitations section before relying on
any of this in production.

## Defense-in-depth measures implemented

| Measure | Where | Verified how |
| --- | --- | --- |
| Strict TypeScript | `tsconfig.json` | `npm run typecheck` (not run in this environment — see note below; schema logic spot-verified with `tsx`, see `PROGRESS.md`) |
| Runtime validation (Zod) on every config/content record | `src/schemas/*`, parsed at module load / build time | `tests/unit/schemas.test.ts`; underlying logic executed directly with `tsx` during development |
| Safe Markdown rendering for any future untrusted input | `src/lib/markdown/render.ts` (marked + DOMPurify, allow-listed tags/attrs) | `tests/unit/markdown-render.test.ts` (not executed in this environment — `jsdom` unavailable; logic follows DOMPurify's documented allow-list behavior) |
| XSS prevention | Astro's build-time Markdown escaping (Git-reviewed content) + the above for any future runtime input; CSP `script-src` with no `'unsafe-inline'`/`'unsafe-eval'` | `tests/unit/security.test.ts`, executed directly during development |
| Input validation + output encoding | `src/schemas/contact.schema.ts`; API responses are JSON, never raw user input reflected as HTML | `tests/unit/schemas.test.ts` |
| CSRF mitigation on the contact endpoint | `src/pages/api/contact.ts` — Origin header check against the request's own origin | Code review; see limitation below (no session/cookie, so classic CSRF token not applicable) |
| Rate limiting | `src/lib/security/rateLimit.ts`, applied in `src/pages/api/contact.ts` | `tests/unit/security.test.ts`, executed directly |
| Turnstile (bot mitigation) on the contact form | `src/components/ContactForm.astro` (client widget) + `src/lib/security/turnstile.ts` (server-side re-verification) | Code review — requires real Cloudflare Turnstile keys to test live; not executable in this environment |
| Secure headers + restrictive CSP | `src/lib/security/headers.ts`, applied via `src/middleware.ts` (dynamic routes) and `public/_headers` (static routes) | `tests/unit/security.test.ts`; cross-check between the two sources enforced by `scripts/validate-content.mjs` |
| No secrets in frontend code or Git | `.env.example` only; `.gitignore` excludes `.env*`; Pages Function secrets configured in Cloudflare | Manual review of `.gitignore` and every `import.meta.env.PUBLIC_*` usage |
| Secure environment variable management | Secret vs. public vars split in `.env.example` comments and `src/env.d.ts` | Manual review |
| Dependency / supply-chain auditing | `npm audit` step in `.github/workflows/deploy.yml` | Not executed in this environment (no registry access) — runs in CI on first push |
| Protected deployment branches / CI permissions | `.github/workflows/deploy.yml` — `permissions: contents: read` by default, production deploy gated behind a GitHub Environment (requires manual setup — see README "Deployment") | Not independently verifiable until the GitHub Environment is configured by the repo owner |
| Safe file upload validation | N/A — this prototype has no file upload feature. If one is added, it must validate MIME type by content sniffing (not just extension), enforce a size limit, and store uploads outside any path that could be served as a script. | N/A |
| Auth/RBAC boundaries for future admin functionality | Deliberately not built (see `PROJECT_SPEC.md` §4) — `src/lib/data-access/types.ts` exists so a future auth layer wraps repositories rather than threading through every page | N/A |
| Security-relevant tests | `tests/unit/security.test.ts`, `tests/unit/markdown-render.test.ts`, `tests/unit/schemas.test.ts` (contact-request validation) | See verification notes above, and `PROGRESS.md` |

## Markdown rendering — current and future

Content Markdown (`src/content/**`) is Git-reviewed, trusted-at-authoring
input compiled at **build time** by Astro's own pipeline — not a live XSS
vector. `src/lib/markdown/render.ts` is a **separate, additional** module
for the day a feature accepts Markdown from a site visitor at **request**
time (a comment, a Q&A submission); no such feature exists in this
prototype, but the sanitizer is written, tested, and ready precisely so
that feature doesn't get built without it.

## Known limitations (documented, not hidden)

1. **Rate limiting is per-Pages-Function isolate, not globally consistent.**
   Cloudflare can run multiple isolates behind one route; this in-app
   limiter's in-memory Map is per-isolate. For real production traffic,
   pair it with Cloudflare's own edge-level Rate Limiting Rules (configured
   in the dashboard/API, outside this repo). See the comment at the top of
   `src/lib/security/rateLimit.ts`.
2. **No CSRF token, only Origin-header checking.** The contact endpoint has
   no session/cookie state to attach a CSRF token to; Origin-header
   verification is the appropriate mitigation for a stateless, unauth'd
   POST endpoint, but note this is weaker than token-based CSRF protection
   for any future endpoint that *does* have session state — that endpoint
   would need real CSRF tokens, not just this check.
3. **No build or test execution against a real npm registry in the
   environment this prototype was authored in.** `npm install`, `astro
   check`, `astro build`, and `npm test` (vitest) have not been run
   end-to-end. What *was* verified: every schema, repository function,
   rate-limiter behavior, and CSP directive was executed directly via
   `tsx` against the real source files (not mocked), and
   `scripts/validate-content.mjs` was run directly against the real
   content files and caught two real content bugs (bad `relatedSlugs`
   references), which were then fixed and re-verified. See `PROGRESS.md`
   → "Verification status" for the complete list. Treat `npm run build`
   failing on first real run as expected-until-proven-otherwise, not a
   surprise — Astro/Tailwind/MDX version compatibility has not been
   compiler-checked.
4. **No real authentication exists.** There is nothing to authenticate
   against yet (no admin surface) — this is a deliberate scope decision,
   not an oversight, but it means **this prototype must not be extended
   with any data-mutating feature before an auth/RBAC layer is designed.**
5. **Turnstile requires real keys to function.** Without
   `PUBLIC_TURNSTILE_SITE_KEY`/`TURNSTILE_SECRET_KEY` configured, the
   contact form works but skips bot verification (acceptable for local
   dev; `featureFlags.turnstile` should not be relied on alone in
   production without real keys set).
6. **The in-app Markdown sanitizer (`renderUntrustedMarkdown`) is unused
   dead code today.** It exists for a feature that doesn't exist yet. Dead
   code is itself a minor maintenance liability — if no visitor-Markdown
   feature materializes within a reasonable time, consider removing it
   rather than letting it silently rot un-exercised.
7. **No automated accessibility testing tool was run** (e.g. axe-core).
   Accessibility basics (skip link, focus-visible rings, alt text,
   aria-labels, semantic headings) were applied by hand-review against
   WCAG basics, not verified by an automated audit.

## Security checklist for whoever deploys this

- [ ] Set `TURNSTILE_SECRET_KEY`, `PUBLIC_TURNSTILE_SITE_KEY`,
      `CONTACT_WEBHOOK_URL` as real values (Cloudflare secrets / CI vars).
- [ ] Configure a GitHub Environment named `production` with required
      reviewers before the first production deploy.
- [ ] Run `npm audit` locally and resolve any high/critical findings before
      the first deploy (CI runs it too, but `continue-on-error: true` for
      now — tighten this once a baseline is established).
- [ ] Configure Cloudflare edge Rate Limiting Rules for `/api/contact` in
      addition to the in-app limiter.
- [ ] Replace every dummy person/service/workshop record before any public
      launch — see `PROJECT_SPEC.md` and the `isDummy: true` marker.
- [ ] Run `npm run build` and `npm test` for the first time in an
      environment with registry access, and fix whatever that first real
      run surfaces, before treating this as more than a prototype.
