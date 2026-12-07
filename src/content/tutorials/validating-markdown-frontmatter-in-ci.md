---
title: "Validating Markdown frontmatter in CI before it reaches production"
slug: "validating-markdown-frontmatter-in-ci"
summary: "A walkthrough of the frontmatter validation script that runs on every push, and why it runs outside of Astro's own build."
authorId: "sofia-lindqvist"
category: "devops"
tags: ["ci-cd", "markdown", "validation"]
status: "published"
publishedAt: 2026-11-05
draft: false
---

Astro's content collections already validate frontmatter against a Zod
schema at build time — so why does CAUD also run
`scripts/validate-content.mjs` as a separate CI step?

Two reasons:

1. **Fail fast, before the build.** Astro's own validation error surfaces
   deep inside `astro build` output, after Vite has already started
   compiling. A dedicated script runs in under a second and gives a plain
   "file X, field Y, reason Z" report before anything else in CI spins up.
2. **Checks the schema can't express.** Things like "`cover` path actually
   exists under `/public/images/`" or "`slug` is unique within its
   collection" aren't expressible as a pure Zod rule on a single record —
   they need to see the whole file system or the whole collection at once.

### The script, in outline

```js
// scripts/validate-content.mjs (excerpt — see the real file for the rest)
import { readdirSync, readFileSync, existsSync } from "node:fs";
import matter from "gray-matter";
import { createContentFrontmatterSchema, CONTENT_TYPES } from "../src/schemas/content.schema.ts";

let failed = false;
for (const type of CONTENT_TYPES) {
  const seenSlugs = new Set();
  for (const file of listMarkdownFiles(type)) {
    const { data } = matter(readFileSync(file, "utf8"));
    const result = createContentFrontmatterSchema().safeParse(data);
    if (!result.success) {
      report(file, result.error);
      failed = true;
      continue;
    }
    if (seenSlugs.has(result.data.slug)) {
      report(file, `duplicate slug "${result.data.slug}" in ${type}`);
      failed = true;
    }
    seenSlugs.add(result.data.slug);
  }
}
process.exit(failed ? 1 : 0);
```

CI (`.github/workflows/deploy.yml`) runs this before `astro build`, so a bad
frontmatter field fails the pipeline in seconds rather than minutes.
