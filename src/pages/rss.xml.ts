import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { siteConfig } from "@config/site";
import { listPublished } from "@lib/repositories/content.repository";

export const prerender = true;

const CONTENT_BASE_PATH = {
  blogs: "blog",
  essays: "essays",
  posts: "posts",
  tutorials: "tutorials",
} as const;

type FeedContentType = keyof typeof CONTENT_BASE_PATH;

export const GET: APIRoute = async (context) => {
  // RSS covers the platform's "published writing" surface — blogs, essays,
  // posts, tutorials — not reference material like notes/docs, which
  // aren't really a feed-shaped content type.
  const feedTypes = Object.keys(CONTENT_BASE_PATH) as FeedContentType[];
  const entries = (
    await Promise.all(feedTypes.map((type) => listPublished(type)))
  ).flat();

  entries.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );

  return rss({
    title: siteConfig.name,
    description: siteConfig.description,
    site: context.site ?? siteConfig.url,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.publishedAt,
      link: `/${CONTENT_BASE_PATH[entry.collection] ?? entry.collection}/${entry.slug}/`,
      categories: entry.data.tags,
    })),
  });
};
