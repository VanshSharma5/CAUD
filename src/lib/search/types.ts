/** One row in the static search index generated at build time (see
 * src/pages/search-index.json.ts) and consumed client-side by
 * public/scripts/search.js. Kept intentionally small — this is a simple
 * substring/keyword index appropriate for a prototype's content volume,
 * not a replacement for a real search service if content grows large. */
export interface SearchIndexEntry {
  title: string;
  description: string;
  url: string;
  /** Used for both display (a badge) and lightweight filtering. */
  kind: "person" | "service" | "workshop" | string; // string = content type
  tags: string[];
}
