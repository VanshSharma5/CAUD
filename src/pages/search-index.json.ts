import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { CONTENT_TYPES } from "@schemas/content.schema";
import { listPublicProfiles } from "@lib/repositories/people.repository";
import { services } from "@data/services";
import { workshops } from "@data/workshops";
import type { SearchIndexEntry } from "@lib/search/types";

// Built once at build time (prerendered), fetched client-side by
// public/scripts/search.js — see src/pages/search.astro. Keeping this as a
// static generated JSON file (rather than a server endpoint) means search
// costs nothing at request time, consistent with the rest of the
// static-first architecture.
export const prerender = true;

const CONTENT_BASE_PATH: Record<string, string> = {
  notes: "notes",
  docs: "docs",
  blogs: "blog",
  essays: "essays",
  posts: "posts",
  tutorials: "tutorials",
  projects: "projects",
};

export const GET: APIRoute = async () => {
  const entries: SearchIndexEntry[] = [];

  for (const type of CONTENT_TYPES) {
    const collectionEntries = await getCollection(
      type,
      ({ data }) => data.status === "published" && !data.draft
    );
    for (const entry of collectionEntries) {
      entries.push({
        title: entry.data.title,
        description: entry.data.summary,
        url: `/${CONTENT_BASE_PATH[type] ?? type}/${entry.slug}`,
        kind: type,
        tags: entry.data.tags,
      });
    }
  }

  for (const person of listPublicProfiles()) {
    entries.push({
      title: person.name,
      description: person.headline,
      url: `/people/${person.slug}`,
      kind: "person",
      tags: person.roles,
    });
  }

  for (const service of services) {
    entries.push({
      title: service.title,
      description: service.summary,
      url: `/services/${service.slug}`,
      kind: "service",
      tags: [service.category],
    });
  }

  for (const workshop of workshops) {
    entries.push({
      title: workshop.title,
      description: workshop.summary,
      url: `/workshops/${workshop.slug}`,
      kind: "workshop",
      tags: [workshop.level, workshop.format],
    });
  }

  return new Response(JSON.stringify(entries), {
    headers: { "Content-Type": "application/json" },
  });
};
