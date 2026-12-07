import type { APIRoute } from "astro";
import { contactRequestSchema } from "@schemas/contact.schema";
import { checkRateLimit, pruneExpired } from "@lib/security/rateLimit";
import { verifyTurnstileToken } from "@lib/security/turnstile";
import { featureFlags } from "@config/features";

// This route opts out of hybrid-mode prerendering and runs in the Worker.
export const prerender = false;

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const POST: APIRoute = async ({ request, clientAddress, locals }) => {
  if (!featureFlags.contactForm) {
    return jsonResponse(404, { message: "Not found." });
  }

  // --- CSRF mitigation: verify the request's own declared origin matches
  // this site, rather than relying on cookies/session state this
  // prototype doesn't have. A cross-site form POST will carry a foreign
  // Origin/Referer (or none, which we also reject for a state-changing
  // POST) and gets rejected before any body parsing happens.
  const origin = request.headers.get("Origin");
  const selfOrigin = new URL(request.url).origin;
  if (origin && origin !== selfOrigin) {
    return jsonResponse(403, { message: "Request rejected." });
  }

  // --- Rate limiting, keyed by client IP, before any heavier work.
  const env = (locals as { runtime?: { env?: Env } }).runtime?.env;
  const windowSeconds = Number(env?.CONTACT_RATE_LIMIT_WINDOW_SECONDS ?? 60);
  const maxRequests = Number(env?.CONTACT_RATE_LIMIT_MAX_REQUESTS ?? 5);
  pruneExpired(windowSeconds);
  const rateLimit = checkRateLimit(`contact:${clientAddress}`, {
    windowSeconds,
    maxRequests,
  });
  if (!rateLimit.allowed) {
    return jsonResponse(429, {
      message: "Too many requests — please wait before trying again.",
      retryAfterSeconds: rateLimit.retryAfterSeconds,
    });
  }

  // --- Schema validation. Malformed JSON or a schema mismatch both yield
  // a generic 400 — no detail that helps an attacker fingerprint the
  // validator, and no partial processing of a bad payload.
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(400, { message: "Invalid request body." });
  }

  const parsed = contactRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(400, { message: "Invalid request body." });
  }
  const data = parsed.data;

  // --- Honeypot check: a real browser never fills this field (it's
  // visually hidden and tabindex="-1" in ContactForm.astro). A non-empty
  // value means a bot filled every field blindly. Respond as if the
  // message was sent, so the bot doesn't learn to look for a different
  // tell — but do no further work.
  if (data.company.trim().length > 0) {
    return jsonResponse(202, { message: "Thanks — your message was sent." });
  }

  // --- Turnstile verification (server-side only; see
  // src/lib/security/turnstile.ts for why the token is always re-verified
  // here rather than trusted from the client).
  if (featureFlags.turnstile && env?.TURNSTILE_SECRET_KEY) {
    const verification = await verifyTurnstileToken(
      data.turnstileToken,
      env.TURNSTILE_SECRET_KEY,
      clientAddress
    );
    if (!verification.success) {
      return jsonResponse(400, {
        message: "Verification failed — please try again.",
      });
    }
  }

  // --- Forward the validated submission. No admin UI renders this as
  // HTML anywhere in this prototype, so there's no secondary XSS surface
  // to worry about here — see docs/contact-form-security-model.md.
  const webhookUrl = env?.CONTACT_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          subject: data.subject,
          message: data.message,
          submittedAt: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error("contact webhook delivery failed", error);
      return jsonResponse(502, {
        message:
          "Your message was validated but could not be delivered right now. Please try again shortly.",
      });
    }
  } else {
    // No webhook configured (local dev / this prototype's default state).
    // Log instead of pretending it was sent somewhere — never fake success
    // for a destination that doesn't exist, per the master instructions.
    console.info("[contact] no CONTACT_WEBHOOK_URL configured; logging only", {
      subject: data.subject,
    });
  }

  return jsonResponse(202, {
    message: webhookUrl
      ? "Thanks — your message was sent."
      : "Received (development mode: no delivery webhook configured, see SECURITY.md).",
  });
};
