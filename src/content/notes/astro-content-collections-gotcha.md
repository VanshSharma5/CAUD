---
title: "The one Astro content collections gotcha that costs people an hour"
slug: "astro-content-collections-gotcha"
summary: "Astro's content collection slug and your frontmatter slug field are two different things — here's why that matters."
authorId: "jonah-kessler"
category: "frontend"
tags: ["astro", "content-collections"]
status: "published"
publishedAt: 2026-11-10
draft: false
---

Astro generates a collection `entry.slug` from the file path by default
(`notes/my-post.md` → `my-post`). If your frontmatter also declares its own
`slug` field — which CAUD's schema requires, so content can be validated and
referenced before routing even happens — you now have two slugs that can
silently drift apart if a file gets renamed without updating its
frontmatter.

CAUD's content repository (`src/lib/repositories/content.repository.ts`)
resolves everything by the frontmatter `slug`, never `entry.slug`, precisely
so the on-disk filename is free to change without breaking a URL. The
validation script (`scripts/validate-content.mjs`) checks the two don't
*need* to match, but does check the frontmatter slug is unique within its
collection — that's the invariant that actually matters for routing.
