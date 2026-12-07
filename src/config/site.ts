import { z } from "zod";

const siteConfigSchema = z.object({
  name: z.string().min(1),
  shortName: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1).max(300),
  /** Canonical production URL, no trailing slash. Drives astro.config.mjs
   * `site`, sitemap, RSS, and absolute SEO/OG URLs. */
  url: z.string().url(),
  locale: z.string().default("en"),
  themeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export const siteConfig = siteConfigSchema.parse({
  name: "CAUD",
  shortName: "CAUD",
  tagline: "Where builders, designers, and mentors level each other up",
  description:
    "CAUD is a professional knowledge and services platform for frontend and backend developers, UI/UX experts, cloud and DevOps engineers, mentors, and technical learners — profiles, services, notes, docs, blogs, tutorials, and workshops in one place.",
  url: "https://03102005.xyz",
  locale: "en",
  themeColor: "#3366ff",
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;
