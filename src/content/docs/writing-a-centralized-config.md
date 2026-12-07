---
title: "How CAUD's centralized configuration works"
slug: "writing-a-centralized-config"
summary: "An internal doc explaining the config/schema/data-access split that every other module in CAUD builds on."
authorId: "vansh-sharma"
category: "architecture"
tags: ["architecture", "configuration"]
status: "published"
publishedAt: 2026-09-18
updatedAt: 2026-11-01
draft: false
---

CAUD's content and config architecture has three layers, and keeping them
separate is the whole point:

1. **Schemas** (`src/schemas/*.schema.ts`) — the Zod shape of a record.
   These never contain data, only validation rules.
2. **Data** (`src/data/*.ts`, `src/content/**/*.md`) — the actual records,
   validated against a schema at either module-load time (config/dummy
   data) or build time (Markdown, via Astro's content collections).
3. **Repositories** (`src/lib/repositories/*.ts`) — the only code pages and
   components are allowed to import data through. A repository resolves
   cross-references (a service's `ownerId` into a full `Person`) and hides
   *where* the data physically lives.

The reason layer 3 exists at all: when a future admin dashboard moves
people/services/workshops into Cloudflare D1, only the repository
implementations change. Every `.astro` page keeps calling
`peopleRepository.findBySlug(...)` exactly as before.
