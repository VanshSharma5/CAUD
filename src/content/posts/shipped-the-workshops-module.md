---
title: "Shipped: the workshops module"
slug: "shipped-the-workshops-module"
summary: "A short post announcing workshop listings, detail pages, and optional long-form curriculum write-ups."
authorId: "priya-nair"
category: "product-update"
tags: ["workshops", "product-update"]
status: "published"
publishedAt: 2026-12-01
draft: false
---

Workshops now have their own directory and detail pages, generated the same
way as everything else in CAUD: a config record in
`src/data/workshops.ts` drives the listing, and an optional Markdown file
under `src/content/workshops/<slug>.md` adds a longer curriculum write-up
when a workshop has one. Short workshops don't need to fake a long-form
page just to exist in the system.
