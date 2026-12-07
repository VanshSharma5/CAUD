/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

type Runtime = import("@astrojs/cloudflare").Runtime<Env>;

declare namespace App {
  interface Locals extends Runtime {}
}

/** Cloudflare Worker bindings/env, as referenced by src/pages/api/contact.ts
 * via `Astro.locals.runtime.env`. Add real bindings here as they're
 * introduced (e.g. a D1 binding for the future admin dashboard). */
interface Env {
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_WEBHOOK_URL?: string;
  CONTACT_RATE_LIMIT_WINDOW_SECONDS?: string;
  CONTACT_RATE_LIMIT_MAX_REQUESTS?: string;
}
