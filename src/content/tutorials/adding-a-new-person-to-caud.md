---
title: "Adding a new person to CAUD without touching a single page"
slug: "adding-a-new-person-to-caud"
summary: "A step-by-step tutorial on the only file you need to edit to add a professional profile."
authorId: "vansh-sharma"
category: "architecture"
tags: ["architecture", "onboarding"]
status: "published"
publishedAt: 2026-09-25
draft: false
relatedSlugs: ["writing-a-centralized-config"]
---

1. Add an avatar image under `/public/images/avatars/<slug>.svg` (or `.png`/`.webp`).
2. Add one object to the array in `src/data/people.ts`, matching the
   `Person` shape from `src/schemas/person.schema.ts`. The `id` and `slug`
   are both required and usually the same kebab-case string.
3. Run `npm run typecheck` — Zod's `.parse()` call at the bottom of
   `people.ts` will throw immediately if a required field is missing or
   malformed, with a message naming the exact field.
4. That's it. The directory listing (`/people`), the profile page
   (`/people/<slug>`), and any service or workshop that references this
   person by `ownerId`/`hostId` all resolve automatically through
   `src/lib/repositories/people.repository.ts` — nothing else to edit.

If step 4 feels too easy, that's the point: duplicating a person's name,
title, and avatar path across five templates is exactly what the
repository layer exists to prevent.
