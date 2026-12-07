# CAUD

A professional knowledge and services platform for frontend/backend
developers, UI/UX experts, cloud/DevOps engineers, mentors, and technical
learners — professional profiles, services, Markdown notes/docs/blogs,
tutorials, project write-ups, and workshops, all generated from centralized,
validated configuration and Git-managed Markdown content.

**Status:** prototype. All people, services, and workshops shown are
fictional placeholder data (`isDummy: true` throughout). See `PROJECT_SPEC.md`
for the full architecture, `PROGRESS.md` for what's done vs. pending, and
`SECURITY.md` for the security model and known limitations.

> **Build verification:** the content validator, strict typecheck, unit
> tests, and production build have been run successfully in the current
> environment. See `PROGRESS.md` → "Verification status" for the exact
> results and remaining deployment checks.

## Stack

Astro (hybrid output; static pages by default) · TypeScript (strict) · Tailwind CSS · Markdown/MDX
content collections · Zod validation · Cloudflare Pages (via
`@astrojs/cloudflare`) · GitHub Actions.

## Getting started

```bash
npm install
npm run dev          # http://localhost:4321
```

### Environment variables

Copy `.env.example` to `.env` and fill in values for local development. See
`SECURITY.md` for what each one does and how it's handled in production
(Cloudflare secrets vs. plain vars).

```bash
cp .env.example .env
```

### Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Astro dev server |
| `npm run build` | Typecheck (`astro check`) + production build |
| `npm run typecheck` | `tsc --noEmit` only |
| `npm run validate:content` | Validate all Markdown frontmatter, asset references, and that `public/_headers` matches the CSP in code |
| `npm test` | Run the Vitest unit test suite |
| `npm run preview` | Preview the production build locally |
| `npm run cf:deploy` | Deploy via Wrangler (see below) |

## Project structure

```
src/
  config/        Centralized site/nav/theme/feature/SEO/social config
  schemas/       Zod schemas — the single source of truth for every shape
  data/          Dummy config records (people, services, workshops, skills)
  content/       Markdown/MDX content collections (notes, docs, blogs, …)
  lib/
    data-access/   Repository interfaces (today: static; future: D1-backed)
    repositories/  The ONLY modules pages/components import data through
    security/      CSP/headers, rate limiting, Turnstile verification
    markdown/      Safe-rendering module for any future untrusted Markdown
    search/        Search index types
  layouts/       BaseLayout, ContentLayout
  components/    Reusable, config-driven UI components
  pages/         Routes — generated listing/detail pages per content type
scripts/
  validate-content.mjs   CI-time frontmatter/asset/header validation
tests/
  unit/          Vitest unit tests for schemas, repositories, security
```

See `PROJECT_SPEC.md` for the architectural reasoning behind this layout,
and `src/content/docs/writing-a-centralized-config.md` for an in-platform
write-up of the same.

## Adding content

- **A new person:** edit `src/data/people.ts` only — see
  `src/content/tutorials/adding-a-new-person-to-caud.md` for the full
  walkthrough. Nothing else needs editing.
- **A new service/workshop:** same pattern, in `src/data/services.ts` /
  `src/data/workshops.ts`, referencing an existing person's `id`.
- **New Markdown content:** add a file under `src/content/<type>/`, matching
  the frontmatter schema in `src/schemas/content.schema.ts`. Run `npm run
  validate:content` before pushing.

## Deployment (Cloudflare Pages)

Building and deployment are handled outside this repository's GitHub Actions
workflow, for example by Cloudflare Pages' own build pipeline or an external
CI/CD service.

1. Create a Cloudflare Pages project named `caud` with `main` as its
   production branch. Set the build command to `npm run build` and the
   output directory to `dist`. The checked-in `wrangler.toml` configures
   the same output directory and Pages Functions compatibility settings.
2. Set `TURNSTILE_SECRET_KEY` and optional `CONTACT_WEBHOOK_URL` as Pages
   Function secrets in the Cloudflare dashboard, separately for Production
   and Preview as appropriate.
3. Set the public Turnstile site key as a build-time environment variable
   (`PUBLIC_TURNSTILE_SITE_KEY`) in the external build/deploy system.
4. Configure production and preview access controls in that external deployment
   system. This repository's GitHub Actions workflow only validates content,
   runs the strict TypeScript check, and executes unit tests.

Manual deploy (after `npm run build`):

```bash
npx wrangler pages deploy ./dist --project-name=caud --branch=main
# Use --branch=<your-branch> to create a preview deployment.
```

## Known limitations

See `SECURITY.md` → "Known limitations" and `PROGRESS.md` → "Pending /
out of scope" for the authoritative list. Headline items: no real
authentication/admin dashboard yet (by design, see
`src/content/essays/the-cost-of-a-dashboard-you-dont-need-yet.md`), the
Pages Function rate limiter is per-isolate rather than globally consistent,
and production deployment still requires Cloudflare account configuration.
