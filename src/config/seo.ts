import { z } from "zod";
import { siteConfig } from "./site";

const seoDefaultsSchema = z.object({
  titleTemplate: z.string().min(1),
  defaultTitle: z.string().min(1),
  defaultDescription: z.string().min(1),
  defaultOgImage: z.string().min(1),
  twitterHandle: z.string().optional(),
});

/** Consumed by src/components/SEOHead.astro on every page; a page overrides
 * `title`/`description`/`ogImage` as props, everything else falls back
 * here so metadata is never hand-rolled per page. */
export const seoDefaults = seoDefaultsSchema.parse({
  titleTemplate: `%s · ${siteConfig.name}`,
  defaultTitle: `${siteConfig.name} — ${siteConfig.tagline}`,
  defaultDescription: siteConfig.description,
  defaultOgImage: "/images/content/og-default.svg",
});

export type SeoDefaults = z.infer<typeof seoDefaultsSchema>;
