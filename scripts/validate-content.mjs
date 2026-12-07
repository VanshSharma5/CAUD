#!/usr/bin/env node
/**
 * CI-time Markdown frontmatter validator. Runs BEFORE `astro build` (see
 * .github/workflows/deploy.yml) so a bad frontmatter field fails fast, in
 * plain text, before Vite/Astro's own (slower, noisier) validation would
 * catch the same thing. Also checks things no single-record Zod schema can
 * express: unique slugs within a collection, and that referenced local
 * assets (`cover`, `pdfRefs`) actually exist under `public/`.
 *
 * Deliberately a plain Node script (no ts-node/tsx dependency at runtime
 * beyond what's already installed) so it can run as the very first CI
 * step, before `npm run build` has even warmed up Astro's toolchain.
 */
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CONTENT_ROOT = path.join(ROOT, "src", "content");
const PUBLIC_ROOT = path.join(ROOT, "public");

const CONTENT_TYPES = [
  "notes",
  "docs",
  "blogs",
  "essays",
  "posts",
  "tutorials",
  "projects",
];

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const IMAGE_RE =
  /^\/images\/(avatars|covers|logos|content)\/[a-zA-Z0-9/_-]+\.(png|jpe?g|webp|avif|svg)$/;

const frontmatterSchema = z.object({
  title: z.string().min(1).max(160),
  slug: z.string().regex(SLUG_RE, "slug must be lowercase kebab-case"),
  summary: z.string().min(1).max(280),
  authorId: z.string().regex(ID_RE),
  category: z.string().min(1),
  tags: z.array(z.string().min(1)).default([]),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  cover: z.string().regex(IMAGE_RE).optional(),
  relatedSlugs: z.array(z.string()).default([]),
  pdfRefs: z.array(z.string().regex(/^\/downloads\/[\w/-]+\.pdf$/)).default([]),
  draft: z.boolean().default(false),
});

let failed = false;
const allSlugsByType = {};

function reportError(file, message) {
  failed = true;
  console.error(`✗ ${path.relative(ROOT, file)}: ${message}`);
}

function listMarkdownFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
    .map((f) => path.join(dir, f));
}

for (const type of CONTENT_TYPES) {
  const dir = path.join(CONTENT_ROOT, type);
  const seenSlugs = new Set();
  allSlugsByType[type] = seenSlugs;

  for (const file of listMarkdownFiles(dir)) {
    const raw = readFileSync(file, "utf8");
    const { data } = matter(raw);
    const result = frontmatterSchema.safeParse(data);

    if (!result.success) {
      for (const issue of result.error.issues) {
        reportError(file, `${issue.path.join(".")}: ${issue.message}`);
      }
      continue;
    }

    const { slug, cover, pdfRefs } = result.data;

    if (seenSlugs.has(slug)) {
      reportError(file, `duplicate slug "${slug}" within collection "${type}"`);
    }
    seenSlugs.add(slug);

    if (cover && !existsSync(path.join(PUBLIC_ROOT, cover))) {
      reportError(file, `cover image not found: public${cover}`);
    }

    for (const pdf of pdfRefs) {
      if (!existsSync(path.join(PUBLIC_ROOT, pdf))) {
        reportError(file, `pdfRefs entry not found: public${pdf}`);
      }
    }
  }
}

// Cross-check relatedSlugs point at a slug that actually exists somewhere
// in the corpus (any collection — a related link can cross collections).
const allKnownSlugs = new Set(
  Object.values(allSlugsByType).flatMap((set) => Array.from(set))
);
for (const type of CONTENT_TYPES) {
  const dir = path.join(CONTENT_ROOT, type);
  for (const file of listMarkdownFiles(dir)) {
    const { data } = matter(readFileSync(file, "utf8"));
    const result = frontmatterSchema.safeParse(data);
    if (!result.success) continue;
    for (const related of result.data.relatedSlugs) {
      if (!allKnownSlugs.has(related)) {
        reportError(file, `relatedSlugs references unknown slug "${related}"`);
      }
    }
  }
}

// Sanity-check public/_headers' CSP matches src/lib/security/headers.ts so
// the two documented-identical policies (static vs. middleware-applied)
// can't silently drift — see src/middleware.ts's scope note.
const headersFile = path.join(PUBLIC_ROOT, "_headers");
const securityHeadersFile = path.join(
  ROOT,
  "src",
  "lib",
  "security",
  "headers.ts"
);
if (existsSync(headersFile) && existsSync(securityHeadersFile)) {
  const headersContent = readFileSync(headersFile, "utf8");
  const headersTs = readFileSync(securityHeadersFile, "utf8");
  const directiveNames = [
    "default-src",
    "script-src",
    "frame-ancestors",
    "object-src",
  ];
  for (const name of directiveNames) {
    if (!headersContent.includes(name) || !headersTs.includes(name)) {
      reportError(
        headersFile,
        `CSP directive "${name}" missing from one of public/_headers or src/lib/security/headers.ts — keep both in sync`
      );
    }
  }
}

if (failed) {
  console.error("\nContent/config validation failed.");
  process.exit(1);
} else {
  console.log("✓ All content frontmatter, assets, and security headers validated.");
}
