/**
 * Shared primitives used by every other schema. Centralizing these means a
 * rule like "slugs are lowercase kebab-case" only has to change here once.
 */
import { z } from "zod";

/** Stable identifier used to reference records across config files without
 * duplicating their data (e.g. `service.ownerId` points at a `Person.id`). */
export const idSchema = z
  .string()
  .min(1, "id is required")
  .regex(/^[a-z0-9][a-z0-9-]*$/, "id must be lowercase kebab-case");

/** URL-safe path segment used for route generation. */
export const slugSchema = z
  .string()
  .min(1, "slug is required")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug must be lowercase kebab-case");

export const urlSchema = z.string().url();

/** An external link, always required to declare whether it opens a new tab
 * for clarity (and to keep `rel="noopener noreferrer"` enforcement in one
 * place, see src/components/ExternalLink pattern used across cards). */
export const externalLinkSchema = z.object({
  label: z.string().min(1),
  url: urlSchema,
});

export const socialPlatformSchema = z.enum([
  "github",
  "gitlab",
  "linkedin",
  "mastodon",
  "bluesky",
  "x",
  "youtube",
  "website",
  "rss",
]);

export const socialLinkSchema = z.object({
  platform: socialPlatformSchema,
  url: urlSchema,
  handle: z.string().optional(),
});

/** Local, repo-managed image path (never a remote/user-supplied URL — see
 * SECURITY.md "asset handling"). Must live under /public/images/<kind>/. */
export const localImagePathSchema = z
  .string()
  .regex(
    /^\/images\/(avatars|covers|logos|content)\/[a-zA-Z0-9/_-]+\.(png|jpe?g|webp|avif|svg)$/,
    "image path must be a local file under /images/{avatars,covers,logos,content}/"
  );

export const publicationStatusSchema = z.enum([
  "draft",
  "published",
  "archived",
]);

export const isoDateSchema = z.coerce.date();

export type Id = z.infer<typeof idSchema>;
export type Slug = z.infer<typeof slugSchema>;
export type ExternalLink = z.infer<typeof externalLinkSchema>;
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type PublicationStatus = z.infer<typeof publicationStatusSchema>;
