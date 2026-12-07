/**
 * Repository abstraction every data-access module implements. Pages and
 * components depend on these interfaces (via the repository modules in
 * src/lib/repositories/), never on src/data/* directly. Today every
 * implementation is backed by the static config/dummy-data files; migrating
 * a module to Cloudflare D1 later means writing a new class that satisfies
 * the same interface and swapping the export in one repository file — no
 * page or component changes. See PROJECT_SPEC.md "Future admin dashboard".
 */
export interface ReadRepository<T, Id extends string = string> {
  findAll(): Promise<T[]> | T[];
  findById(id: Id): Promise<T | undefined> | T | undefined;
}

export interface SlugLookup<T> {
  findBySlug(slug: string): Promise<T | undefined> | T | undefined;
}

/**
 * Marker for data sources: `static` resolves at build time from config/
 * Markdown (today, for everything); `database` would resolve at request
 * time from D1/R2 behind the same repository interface (future).
 */
export type DataSourceKind = "static" | "database";
