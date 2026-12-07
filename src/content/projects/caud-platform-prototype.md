---
title: "CAUD: a config-driven platform for developers, designers, and mentors"
slug: "caud-platform-prototype"
summary: "The project write-up for CAUD itself — the architecture decisions behind the platform you're currently reading this on."
authorId: "diego-fernandez"
category: "platform"
tags: ["architecture", "astro", "cloudflare"]
status: "published"
publishedAt: 2026-12-03
draft: false
relatedSlugs: ["why-we-chose-astro", "the-cost-of-a-dashboard-you-dont-need-yet"]
---

CAUD exists to answer a specific question: can a small platform for
developers, designers, cloud engineers, and mentors stay maintainable by one
or two people without either (a) hand-editing HTML for every new person or
service, or (b) reaching for a full CMS and database before there's any
real content operations workflow to justify one?

The answer this prototype commits to: centralized, Zod-validated
configuration and Markdown content, read exclusively through a repository
layer, deployed as a static site on Cloudflare Workers with one
server-rendered route for the contact form. See the "Why CAUD is built on
Astro" post and "The cost of a dashboard you don't need yet" essay for the
two decisions that mattered most in getting here.

**Status:** prototype — dummy data throughout, real content and real people
to follow before any public launch.
