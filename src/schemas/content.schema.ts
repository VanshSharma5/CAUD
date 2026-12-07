/**
 * Shared frontmatter shape for every Markdown/MDX content type (notes,
 * docs, blogs, essays, posts, tutorials, projects). Astro's content
 * collections (src/content/config.ts) need their schema built with the `z`
 * re-exported from "astro:content" rather than a plain "zod" import, so
 * this file exports a *factory* that takes a zod-compatible namespace and
 * returns the schema — letting src/content/config.ts and any plain-TS
 * validation script (scripts/validate-content.mjs) share one definition
 * instead of two schemas drifting apart.
 */
import { z } from "zod";

export const CONTENT_TYPES = [
  "notes",
  "docs",
  "blogs",
  "essays",
  "posts",
  "tutorials",
  "projects",
] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const IMAGE_RE =
  /^\/images\/(avatars|covers|logos|content)\/[a-zA-Z0-9/_-]+\.(png|jpe?g|webp|avif|svg)$/;

/**
 * `zLike` accepts either the plain "zod" import or the `z` re-exported from
 * "astro:content" — both expose the same object/string/array/etc. API, so
 * the schema shape is written once and used from both.
 */
export function createContentFrontmatterSchema(
  zLike: typeof z = z,
  options: { includeSlug?: boolean } = {}
) {
  return zLike.object({
    ...(options.includeSlug === false
      ? {}
      : { slug: zLike.string().regex(SLUG_RE, "slug must be lowercase kebab-case") }),
    title: zLike.string().min(1).max(160),
    summary: zLike.string().min(1).max(280),
    /** References a Person.id — resolved at render time, never a free-text
     * author name (see src/lib/repositories/content.repository.ts). */
    authorId: zLike.string().regex(ID_RE),
    category: zLike.string().min(1),
    tags: zLike.array(zLike.string().min(1)).default([]),
    status: zLike.enum(["draft", "published", "archived"]).default("draft"),
    publishedAt: zLike.coerce.date(),
    updatedAt: zLike.coerce.date().optional(),
    cover: zLike.string().regex(IMAGE_RE).optional(),
    /** Slugs of related content, same or different collection, resolved by
     * src/lib/repositories/content.repository.ts#getRelated. */
    relatedSlugs: zLike.array(zLike.string()).default([]),
    /** Local PDF paths under /public/downloads/ — validated to exist by
     * scripts/validate-content.mjs since Astro cannot check arbitrary
     * public/ files at the schema level. */
    pdfRefs: zLike
      .array(zLike.string().regex(/^\/downloads\/[\w/-]+\.pdf$/))
      .default([]),
    draft: zLike.boolean().default(false),
  });
}

export type ContentFrontmatter = z.infer<
  ReturnType<typeof createContentFrontmatterSchema>
>;
