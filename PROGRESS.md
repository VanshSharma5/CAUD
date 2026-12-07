# CAUD Development Progress

## Completed
- [x] Project foundation (package.json, astro.config.mjs, tailwind.config.mjs, tsconfig.json, wrangler.toml, .gitignore, .env.example)
- [x] Configuration schemas (common, skill, person, service, workshop, content, contact)
- [x] Centralized config (site, nav, theme, features, seo, social)
- [x] Dummy data (6 people, 5 services, 4 workshops, 16 skills) + repository layer with data-access interfaces
- [x] Content collections (7 types) + 12 sample Markdown files + 2 optional workshop curricula + 1 sample PDF
- [x] Design system / reusable components (Header, Footer, cards, Tag, Pagination, ThemeToggle, ContactForm, SEOHead)
- [x] All routes: home, about, people (+detail), services (+detail), workshops (+detail), notes/docs/blog/essays/posts/tutorials/projects (each index +detail), contact, search, 404
- [x] Search (build-time JSON index + client-side filter)
- [x] SEO metadata, robots directives, sitemap (via @astrojs/sitemap), RSS feed, Open Graph/Twitter metadata, canonical URLs, and JSON-LD structured data
- [x] Light/dark theme (class-based, no-flash inline bootstrap, CSP-safe external scripts)
- [x] Security hardening: CSP + security headers (middleware for dynamic routes, `public/_headers` for static, kept in sync and cross-checked by the validator), rate limiting, Turnstile server-side verification, CSRF origin-check, honeypot field, Zod validation on the one write endpoint, safe-Markdown-rendering module for future use
- [x] Tests: Vitest unit tests for schemas, repositories, rate limiter, CSP, Markdown sanitization
- [x] Content/config validation script (`scripts/validate-content.mjs`) — catches invalid frontmatter, duplicate slugs, broken asset refs, dangling relatedSlugs, and CSP drift between the two header sources
- [x] CI/CD: GitHub Actions workflow (validate → test → build → deploy-preview/production) targeting Cloudflare Pages; Wrangler config points at `dist`
- [x] Documentation: README, PROJECT_SPEC, SECURITY, this file

## In progress
(none — initial prototype scope complete)

## Pending / explicitly out of scope for this prototype
- [x] Real npm install + `astro check` + `astro build` + `npm test` execution (completed on 2026-12-07 in the current environment)
- [ ] Admin dashboard, authentication, RBAC (deliberately deferred — see PROJECT_SPEC.md §4)
- [ ] Cloudflare D1/R2 integration (deliberately deferred — no justified need yet)
- [ ] Automated accessibility audit (axe-core or similar) — only manual WCAG-basics review done
- [ ] Real Cloudflare account configuration (API tokens, GitHub Environment protection, Turnstile keys) — documented as setup steps in README/SECURITY, not something this session can perform

## Verification status (read this before trusting "done")

Verified on 2026-12-07 in the current environment:

- SEO and typecheck verification: `npm run validate:content` passed; `npm run typecheck` passed after updating it to run `astro sync && tsc --noEmit`; `npm test` passed all 34 tests; `npm run build` passed and generated the sitemap, robots.txt, RSS/search endpoints, and SEO-enhanced static pages.

- `npm run validate:content` — passed.
- `npm run typecheck` — passed.
- `npm test` — 4 test files and 34 tests passed.
- `npm run build` — passed with 41 pages, RSS/search endpoints, sitemap, and the contact API route generated.
- Restored Astro integrations that had been disabled in `astro.config.mjs`, including Tailwind CSS, MDX, and sitemap.
- Enabled hybrid output for the Cloudflare adapter; pages remain prerendered by default and dynamic endpoints run in the Worker.
- Allowed the development hostname `dev.03102005.xyz` in Vite's host allowlist.
- Pinned `@astrojs/sitemap` to 3.2.1 because newer 3.x releases are incompatible with this Astro 4 build-hook API.
- Fixed workshop date values to use `Date` objects, matching the Zod-coercing workshop schema.
- Fixed RSS feed collection typing and build-time collection typing.
- Added the `path` prop to `BaseLayout` and corrected Astro content collection slugs to use the reserved `entry.slug` field instead of `entry.data.slug`.
- Added the optional `workshops` content collection and kept the standalone schema validation of frontmatter `slug` fields.

**Still not executed:** a live Cloudflare/Turnstile environment and the Cloudflare production deployment. Automated accessibility tooling remains pending.

The Cloudflare deployment target is Pages. GitHub Actions uses
`wrangler pages deploy`; a Pages project named `caud` with `main` as its
production branch must exist before CI deployments can succeed.

Pages migration checks on 2026-12-07:
- `npx wrangler pages deploy --help` — confirmed Pages deploy command and flags.
- `npm run typecheck` — passed after Astro regenerated collection types during
  the build.
- `npm run build` — passed.
- `npm run validate:content` — failed on the existing uppercase slug in
  `src/content/notes/kubernetes.md`.
- `npm test` — 33/34 passed; the existing service repository test expects a
  slug that is not present in the service data.
- No live Cloudflare deployment was attempted; project/account configuration
  is required to verify it.

## Last successful build
- Status: **Passed**
- Last validated step: `npm run build` → 41 pages and adapter output built
- Earlier full sequence: `npm run validate:content && npm run typecheck && npm test && npm run build`
  (see the Pages migration checks above for the latest results)

## Resume instructions

1. Start local development with `npm run dev`.
2. Configure real Turnstile/Contact webhook secrets only outside dummy/local use.
3. Follow README.md → "Deployment" for Cloudflare setup.
4. Run automated accessibility checks and perform a manual accessibility pass before public launch.
