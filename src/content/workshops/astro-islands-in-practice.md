---
title: "Astro Islands in Practice — curriculum"
slug: "astro-islands-in-practice"
summary: "Full session outline for Jonah's Astro islands workshop."
authorId: "jonah-kessler"
category: "workshop-curriculum"
tags: ["astro", "workshops"]
status: "published"
publishedAt: 2026-12-02
draft: false
---

**Prerequisites:** basic React or similar component-model experience; no
prior Astro experience assumed.

**Session outline (120 minutes):**

1. *(15 min)* Islands architecture in one sentence, and why "ship zero JS by
   default" is a default you can still override per-component.
2. *(40 min)* Building a small interactive dashboard live, deciding
   component-by-component whether it needs `client:load`, `client:idle`,
   `client:visible`, or no hydration directive at all.
3. *(30 min)* Content collections as a second, equally valid way to avoid
   shipping a client-side data layer for content that doesn't need one.
4. *(25 min)* Where islands fall short — genuinely app-like sections that
   are better served by a dedicated SPA mounted as one big island.
5. *(10 min)* Q&A.
