import { z } from "zod";

const featureFlagsSchema = z.object({
  /** Gates src/pages/search.astro and the header search box. Off by
   * default costs nothing since the index is only built when this is on
   * (see src/lib/search/index.ts). */
  search: z.boolean(),
  rss: z.boolean(),
  workshops: z.boolean(),
  services: z.boolean(),
  contactForm: z.boolean(),
  /** Requires PUBLIC_TURNSTILE_SITE_KEY / TURNSTILE_SECRET_KEY to be set;
   * see SECURITY.md. When false the contact form still validates and rate
   * limits, it just skips the bot-check widget — useful for local dev. */
  turnstile: z.boolean(),
  darkMode: z.boolean(),
});

/** Single place to turn optional modules on/off without touching page or
 * component code, per the "keep optional features configurable" rule. */
export const featureFlags = featureFlagsSchema.parse({
  search: true,
  rss: true,
  workshops: true,
  services: true,
  contactForm: true,
  turnstile: true,
  darkMode: true,
});

export type FeatureFlags = z.infer<typeof featureFlagsSchema>;
