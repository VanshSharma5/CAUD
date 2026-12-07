---
title: "The cost of a dashboard you don't need yet"
slug: "the-cost-of-a-dashboard-you-dont-need-yet"
summary: "An essay on why CAUD's architecture prepares for an admin dashboard without building one in the prototype."
authorId: "diego-fernandez"
category: "architecture"
tags: ["architecture", "product-decisions"]
status: "published"
publishedAt: 2026-11-28
draft: false
---

Every platform like this eventually gets an admin dashboard. The temptation
is to build it early, because "we'll need it eventually anyway." The
problem is that an admin dashboard built before you know your real content
operations workflow tends to encode the wrong workflow — and then you're
maintaining two systems: the wrong dashboard, and whatever people actually
do instead because the dashboard doesn't fit.

CAUD's data-access layer (repositories implementing a fixed interface over
static config today) is the cheaper bet: it costs almost nothing now — a
thin wrapper function per entity — and it means that whenever the real
dashboard requirements do show up, from watching how the GitHub-based
workflow actually gets used, the database and dashboard slot in behind an
interface that's already proven itself in production. You're not
retrofitting an abstraction onto code that assumed a config file forever;
the abstraction was there from the first commit.

The discipline this requires is mostly negative: don't let a page reach
past its repository into `src/data/` directly, even once, even for one
quick fix. One exception becomes the rule within a month.
