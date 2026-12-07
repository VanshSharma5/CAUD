# CAUD — Project Specification

Status: **prototype delivered**. This document records the approved
requirements and the architectural decisions made while implementing them.
It supersedes the running requirements-collection notes that preceded it.

## 1. Purpose

A professional knowledge and services platform for frontend/backend
developers, UI/UX experts, cloud/DevOps engineers, mentors, and technical
learners.

## 2. Core modules (all implemented in this prototype)

| Module | Status | Where |
| --- | --- | --- |
| People / professional profiles | ✅ | `src/data/people.ts`, `/people`, `/people/[slug]` |
| Services and client inquiries | ✅ | `src/data/services.ts`, `/services`, `/services/[slug]`, `/contact` |
| Markdown notes | ✅ | `src/content/notes/`, `/notes` |
| Documentation | ✅ | `src/content/docs/`, `/docs` |
| Blogs, essays, posts, tutorials | ✅ | `src/content/{blogs,essays,posts,tutorials}/` |
| Projects | ✅ | `src/content/projects/`, `/projects` |
| PDF resources and downloads | ✅ | `pdfRefs` frontmatter field, `public/downloads/` |
| Workshops and learning resources | ✅ | `src/data/workshops.ts`, optional curriculum in `src/content/workshops/`, `/workshops` |
| Search | ✅ | `/search-index.json` (build-time) + `/search` (client-side) |
| SEO metadata + sitemap | ✅ | `src/components/SEOHead.astro`, `@astrojs/sitemap` |
| RSS | ✅ | `/rss.xml` (blogs, essays, posts, tutorials) |
| Light/dark theme | ✅ | `src/components/ThemeToggle.astro`, class-based Tailwind dark mode |
| Contact / inquiry interface | ✅ | `src/components/ContactForm.astro`, `src/pages/api/contact.ts` |

## 3. Non-negotiable architecture rules — how each was satisfied

- **Modular, strict separation of concerns.** Four layers: `schemas` (shape)
  → `data`/`content` (records) → `lib/repositories` (the only data-access
  surface pages use) → `pages`/`components` (presentation). See
  `src/content/docs/writing-a-centralized-config.md`.
- **Strict TypeScript.** `tsconfig.json` extends `astro/tsconfigs/strict`
  plus `noUncheckedIndexedAccess`, `noImplicitOverride`,
  `verbatimModuleSyntax`.
- **Data separate from UI.** No component or page imports from `src/data/`
  directly except through `src/lib/repositories/*`; no page defines a
  record inline.
- **Centralized, validated configuration as source of truth.** `src/config/*`
  (site, nav, theme, features, seo, social) and `src/data/*`
  (people/services/workshops/skills), every one parsed through a Zod schema
  at module-load time — a bad record fails the build immediately, not
  silently.
- **Automatic generation from config.** Every listing and detail page
  (`/people/[slug]`, `/services/[slug]`, `/workshops/[slug]`, and all seven
  content-type `[slug]` routes) uses `getStaticPaths()` driven entirely by
  config/content — adding a record never requires touching a template.
- **Never duplicate person details.** A person's name/avatar/bio/skills
  exist once, in `src/data/people.ts`; every other module references them by
  `id` and resolves through `people.repository.ts`.
- **Markdown/MDX for Git-managed publishing.** `src/content/**`, validated
  both by Astro's content-collections schema at build time and by
  `scripts/validate-content.mjs` in CI before the build even starts.
- **Separated asset folders.** `public/images/{avatars,covers,logos,content}`
  and `public/downloads/`, enforced by `localImagePathSchema`'s regex (an
  avatar path outside `/images/avatars/` fails validation).
- **Dummy data for every module**, each record marked `isDummy: true` at the
  schema level (a `literal(true)` — omitting it is a type error, not just a
  style choice).
- **Future admin dashboard / DB without rewriting presentation.** See §4.
- **Optional features configurable.** `src/config/features.ts` flags:
  `search`, `rss`, `workshops`, `services`, `contactForm`, `turnstile`,
  `darkMode`.
- **No unnecessary dependencies/infrastructure.** No database, no auth
  system, no CMS — static generation plus one server route. Every
  dependency in `package.json` is used by name somewhere in `src/` (no
  speculative additions).
- **No hardcoded content/routes/URLs/business rules in reusable
  components.** `Header.astro`/`Footer.astro` render from
  `src/config/nav.ts`; `SEOHead.astro` reads defaults from
  `src/config/seo.ts`; pricing/category labels are local `Record` lookups
  keyed off the schema's own enum, not scattered string literals.

## 4. Future admin dashboard — what's prepared, what's deferred

**Prepared now:**
- `src/lib/data-access/types.ts` defines `ReadRepository<T>` /
  `SlugLookup<T>` — the interface every repository implements.
- Every repository (`people.repository.ts`, `services.repository.ts`,
  `workshops.repository.ts`) is a thin wrapper satisfying that interface
  over static data today.
- Stable, validated `id`/`slug` fields throughout, suitable as primary keys.
- `src/env.d.ts` already declares the `Env` binding shape a D1 binding would
  extend.

**Deferred (not built, per explicit instruction not to build an unnecessary
dashboard now):** authentication, RBAC, an admin UI, and any database
binding. Migrating one entity to D1 means writing one new class satisfying
its repository interface and swapping the export in that one file — no
page or component changes, per the architecture's whole point.

## 5. Content architecture

Seven collections (`notes`, `docs`, `blogs`, `essays`, `posts`, `tutorials`,
`projects`) share one frontmatter schema
(`src/schemas/content.schema.ts#createContentFrontmatterSchema`), consumed
both by Astro's content collections (`src/content/config.ts`) and by the
standalone CI validator (`scripts/validate-content.mjs`) so the two can't
drift. Workshops are a config-driven eighth "collection" with *optional*
long-form Markdown (matched by slug), reflecting that not every workshop
needs a full write-up.

Frontmatter supports: authors (`authorId` → Person), category, tags, slugs,
publication status (`draft`/`published`/`archived`, plus a separate
`draft` boolean for an extra belt-and-suspenders check), `publishedAt`/
`updatedAt`, `cover` images, `relatedSlugs`, and `pdfRefs`.

## 6. Deployment architecture decision

**Chosen: Astro hybrid output (`output: "hybrid"`) + the official
`@astrojs/cloudflare` adapter, deployed to Cloudflare Pages. Pages serves
prerendered static assets and runs only the contact API and generated feed/
search-index endpoints as Pages Functions.**

Hybrid output is required by Astro 4's Cloudflare adapter; pages are still
prerendered by default, while the endpoints that opt out of prerendering
run as Pages Functions. Tailwind, MDX, and sitemap integrations are enabled in
`astro.config.mjs`. The sitemap integration is pinned to 3.2.1 because
newer 3.x releases expect a different Astro build-hook shape than this
Astro 4 project provides.

Rejected alternatives and why:
- **Full SSR on Workers for every route** — rejected. ~95% of this site's
  routes (every profile, service, workshop, and content page) have no
  per-request logic; serving them statically from Cloudflare's edge is
  strictly faster and cheaper, and removes an entire class of
  request-time failure modes for pages that don't need them.
- **Cloudflare Workers with static assets instead of Pages** — also
  suitable for this workload, but this repository is being configured for
  Pages because the deployment environment is a Pages project. The Pages
  adapter output is deployed with `wrangler pages deploy`, not
  `wrangler deploy`.
- **D1 from day one** — rejected per explicit instruction; no query pattern
  exists yet to design a schema against, and the repository layer makes
  adding it later a contained change.

## 7. Out of scope (this prototype)

- Real authentication, sessions, or an admin dashboard UI.
- Payment processing for services (pricing is display-only).
- Workshop registration handling beyond linking out to
  `registrationUrl`.
- A full-text/fuzzy search engine (the current search is a client-side
  substring match over a build-time JSON index — adequate at this content
  volume, explicitly not a scalability claim beyond it).
- Internationalization (locale is a config value, but no translated content
  or routing exists).

## 8. Conflicts/decisions resolved during implementation

- `relatedSlugs` in content frontmatter was specified as a general
  "related content" field; implemented as **content-collection-only**
  (it cannot reference a Service or Workshop record, which live outside
  the content-collections system). Cross-linking a note to a related
  service/workshop is done via a normal Markdown link in the body instead,
  not the structured field. This keeps `resolveRelated`'s return type
  honest (`CollectionEntry<ContentType>[]`) rather than a loosely-typed
  union.
- The deployment target was changed from Workers to Pages to match the
  configured Cloudflare project; both use the official
  `@astrojs/cloudflare` adapter, but require distinct Wrangler config and
  deploy commands.
