---
title: "Why CAUD is built on Astro instead of Next.js"
slug: "why-we-chose-astro"
summary: "A short case for Astro's islands architecture for a content-heavy, mostly-static platform like this one."
authorId: "jonah-kessler"
category: "architecture"
tags: ["astro", "frontend", "architecture"]
status: "published"
publishedAt: 2026-10-15
draft: false
---

Most of CAUD is read, not interacted with: profiles, service descriptions,
notes, docs, blog posts. That's a static-site workload, and shipping a full
client-side framework's runtime to render it would be pure waste.

Astro's islands model lets each page ship zero JavaScript by default, and
opt individual components (the theme toggle, the search box, the contact
form) into hydration one at a time. The content side of the site stays as
fast as a plain HTML file because, mostly, it is one — generated at build
time from Markdown and config, not assembled client-side from an API.

The tradeoff is real: Astro's content collections are less flexible than a
general-purpose framework's data layer, and the contact form's one
server-rendered route needed its own adapter (`@astrojs/cloudflare`) and a
bit of care to keep it isolated from the static pages around it. For a
platform that's 95% content and 5% interactivity, that tradeoff was worth
making deliberately rather than defaulting to the heavier tool.
