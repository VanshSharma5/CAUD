import { defineMiddleware } from "astro:middleware";
import { securityHeaders } from "@lib/security/headers";

/**
 * In hybrid mode, middleware only runs for routes that opt out of
 * prerendering. Prerendered pages are served as static files by Cloudflare's
 * asset handler and receive their security headers from `public/_headers`.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();

  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(securityHeaders)) {
    headers.set(key, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
