import { getCollection, type CollectionEntry } from "astro:content";
import { getPersonById } from "@data/people";
import type { Person } from "@schemas/person.schema";
import type { ContentType } from "@schemas/content.schema";

/**
 * All read access to Markdown/MDX content (notes, docs, blogs, essays,
 * posts, tutorials, projects) goes through this module rather than pages
 * calling `getCollection` directly — so "published, non-draft, sorted by
 * date" logic lives in one place instead of being copy-pasted into eight
 * near-identical `[...slug].astro` listing pages.
 */

type AnyEntry = CollectionEntry<ContentType>;

export async function listPublished<T extends ContentType>(
  type: T
): Promise<CollectionEntry<T>[]> {
  const entries = await getCollection(type, ({ data }) => {
    return data.status === "published" && !data.draft;
  });
  return entries.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );
}

export async function getEntryBySlug<T extends ContentType>(
  type: T,
  slug: string
): Promise<CollectionEntry<T> | undefined> {
  const entries = await getCollection(type);
  return entries.find((e) => e.slug === slug);
}

/** Resolves `authorId` to the single Person record that powers that
 * author's name/avatar everywhere — content frontmatter never repeats a
 * display name. Falls back to a visible placeholder rather than throwing,
 * since a typo'd authorId in Markdown is a content bug CI should catch
 * (scripts/validate-content.mjs) but shouldn't crash a build already in
 * progress. */
export function resolveContentAuthor(entry: AnyEntry): Person | undefined {
  return getPersonById(entry.data.authorId);
}

export function listTags(entries: AnyEntry[]): string[] {
  const set = new Set<string>();
  for (const entry of entries) {
    for (const tag of entry.data.tags) set.add(tag);
  }
  return Array.from(set).sort();
}

export function filterByTag(entries: AnyEntry[], tag: string): AnyEntry[] {
  return entries.filter((e) => e.data.tags.includes(tag));
}

/** Resolves `relatedSlugs` against an already-fetched entry list (pass the
 * full collection, not a filtered one, so a related link to a draft still
 * resolves during local preview). */
export function resolveRelated(
  entry: AnyEntry,
  allEntries: AnyEntry[]
): AnyEntry[] {
  const slugs = new Set(entry.data.relatedSlugs);
  if (slugs.size === 0) return [];
  return allEntries.filter((e) => slugs.has(e.slug));
}
