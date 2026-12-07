import { defineCollection, z } from "astro:content";
import { createContentFrontmatterSchema, CONTENT_TYPES } from "@schemas/content.schema";

// One schema definition (src/schemas/content.schema.ts) shared by every
// content type — this is what "never duplicate the shape across eight
// collections" looks like in Astro's content-collections API.
const frontmatterSchema = createContentFrontmatterSchema(z, { includeSlug: false });

const contentCollections = Object.fromEntries(
  CONTENT_TYPES.map((type) => [
    type,
    defineCollection({ type: "content", schema: frontmatterSchema }),
  ])
) as Record<(typeof CONTENT_TYPES)[number], ReturnType<typeof defineCollection>>;

const collections = {
  ...contentCollections,
  workshops: defineCollection({ type: "content", schema: frontmatterSchema }),
};

export { collections };
