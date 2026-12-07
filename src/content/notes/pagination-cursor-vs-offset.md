---
title: "Cursor pagination vs. offset pagination"
slug: "pagination-cursor-vs-offset"
summary: "A quick note on why offset pagination breaks under concurrent writes, and when cursor-based pagination is worth the extra complexity."
authorId: "vansh-sharma"
category: "backend"
tags: ["apis", "databases", "pagination"]
status: "published"
publishedAt: 2026-10-02
relatedSlugs: []
pdfRefs: ["/downloads/api-design-checklist.pdf"]
draft: false
---

Offset pagination (`LIMIT 20 OFFSET 40`) is simple and wrong the moment rows
are inserted or deleted between page requests — a row shifts position and a
client either sees a duplicate or skips one entirely.

Cursor pagination avoids this by paging from a stable reference point (an
id or timestamp) instead of a row count: `WHERE id > :last_seen_id ORDER BY
id LIMIT 20`. It costs you the ability to jump to "page 7" directly, but for
most feed-shaped APIs nobody actually wants page 7 — they want "more."

**When offset is still fine:** small, mostly-static tables (admin lists,
reference data) where jump-to-page genuinely matters and the dataset isn't
changing under the reader.
