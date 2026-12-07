/**
 * Centralized security headers for every server-rendered response (see
 * src/middleware.ts for scope — prerendered pages instead ship the
 * identical policy via `public/_headers`, Cloudflare's static-asset
 * headers convention, because middleware doesn't run for static files).
 * Keep both in sync; `npm run validate:content` checks the CSP in
 * `public/_headers` matches `getCspHeader()`'s output so they can't drift.
 *
 * Policy notes (read before loosening anything here):
 * - No inline or 'unsafe-inline' script sources, ever. Every script on the
 *   site ships as an external module under /src/components or a static
 *   file in /public (see components/ThemeToggle.astro and
 *   SearchBox.astro) specifically so `script-src 'self'` holds without
 *   needing a nonce — one less moving part for a static-first site where
 *   most pages never execute server code at all.
 * - `object-src 'none'` and `base-uri 'self'` close two classic CSP bypass
 *   vectors (plugins, <base> tag injection).
 * - `frame-ancestors 'none'` is the modern replacement for
 *   X-Frame-Options and stops the whole site being framed for clickjacking.
 * - Cloudflare's Turnstile widget needs its own script/frame/connect
 *   origins explicitly allow-listed below rather than broadening to a
 *   wildcard.
 */
const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

export const CSP_DIRECTIVES: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": ["'self'", TURNSTILE_ORIGIN],
  "style-src": ["'self'", "'unsafe-inline'"], // Astro emits component
  // <style> blocks as scoped, build-time-generated inline styles with no
  // user input in them — not a user-input injection vector, unlike script.
  "img-src": ["'self'", "data:"],
  "font-src": ["'self'"],
  "connect-src": ["'self'", TURNSTILE_ORIGIN],
  "frame-src": [TURNSTILE_ORIGIN],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "frame-ancestors": ["'none'"],
  "form-action": ["'self'"],
  "upgrade-insecure-requests": [],
};

export function getCspHeader(): string {
  return Object.entries(CSP_DIRECTIVES)
    .map(([key, values]) =>
      values.length > 0 ? `${key} ${values.join(" ")}` : key
    )
    .join("; ");
}

export const securityHeaders: Record<string, string> = {
  "Content-Security-Policy": getCspHeader(),
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
};
