/**
 * Fixed-window rate limiter, in-memory per Worker isolate.
 *
 * KNOWN LIMITATION (documented, not hidden — see SECURITY.md): Cloudflare
 * Workers can spin up multiple isolates behind the same route, each with
 * its own copy of this Map, so this is a best-effort per-isolate limit, not
 * a globally consistent one. For production-grade enforcement, pair this
 * with Cloudflare's own edge-level Rate Limiting Rules (configured in the
 * dashboard or via Terraform/API, outside this repo's code) which apply
 * before a request ever reaches the Worker. This in-app limiter still adds
 * value: it rate-limits per-isolate regardless of Cloudflare plan tier, and
 * gives the API a dependency-free fallback.
 */
interface WindowState {
  count: number;
  windowStartMs: number;
}

const buckets = new Map<string, WindowState>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  options: { windowSeconds: number; maxRequests: number }
): RateLimitResult {
  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;
  const existing = buckets.get(key);

  if (!existing || now - existing.windowStartMs >= windowMs) {
    buckets.set(key, { count: 1, windowStartMs: now });
    return {
      allowed: true,
      remaining: options.maxRequests - 1,
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= options.maxRequests) {
    const retryAfterSeconds = Math.ceil(
      (existing.windowStartMs + windowMs - now) / 1000
    );
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: options.maxRequests - existing.count,
    retryAfterSeconds: 0,
  };
}

/** Periodically called from the request handler on a cheap probabilistic
 * basis to avoid the Map growing unbounded across a long-lived isolate. */
export function pruneExpired(windowSeconds: number): void {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  for (const [key, state] of buckets.entries()) {
    if (now - state.windowStartMs >= windowMs) buckets.delete(key);
  }
}
