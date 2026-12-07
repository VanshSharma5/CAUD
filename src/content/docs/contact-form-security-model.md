---
title: "The contact form's security model"
slug: "contact-form-security-model"
summary: "What the contact/inquiry API validates, rate-limits, and refuses to trust, and why."
authorId: "sofia-lindqvist"
category: "security"
tags: ["security", "forms"]
status: "published"
publishedAt: 2026-11-20
draft: false
relatedSlugs: []
---

The contact endpoint (`src/pages/api/contact.ts`) is the only place this
prototype accepts arbitrary user input that goes anywhere, so it gets the
most scrutiny:

- **Schema validation first.** Every field is parsed through a Zod schema
  before anything else touches it; an invalid shape is rejected with a
  generic 400, no partial processing.
- **Output encoding, not trust.** The message body is never rendered as
  HTML anywhere — it's forwarded as plain text/JSON to the configured
  webhook. There is no admin view in this prototype that would need to
  render it, which is itself a deliberate scope decision.
- **Rate limiting.** A fixed window limiter (`src/lib/security/rateLimit.ts`)
  keyed by IP, backed by in-memory storage per Worker isolate — adequate for
  a prototype, explicitly documented as *not* a substitute for Cloudflare's
  own edge rate limiting rules in production (see SECURITY.md).
- **Turnstile.** When `PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`
  are configured, the server verifies the token with Cloudflare before
  accepting the submission at all. Without them, the endpoint still works
  for local development, just without the bot check.
- **No fake success.** If the webhook isn't configured, the endpoint logs
  and returns a 202 that says so in the response body — it never pretends a
  message was sent somewhere it wasn't.
