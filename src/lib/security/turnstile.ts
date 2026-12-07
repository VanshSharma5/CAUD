/**
 * Server-side verification of a Cloudflare Turnstile token. Never trusts
 * the client-submitted token itself as proof — always re-verifies against
 * Cloudflare's siteverify endpoint with the secret key, server-side only
 * (see .env.example / wrangler.toml comments: TURNSTILE_SECRET_KEY is
 * never exposed to the frontend, only PUBLIC_TURNSTILE_SITE_KEY is).
 */
const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export interface TurnstileVerification {
  success: boolean;
  errorCodes?: string[];
}

export async function verifyTurnstileToken(
  token: string,
  secretKey: string,
  remoteIp?: string
): Promise<TurnstileVerification> {
  if (!token) {
    return { success: false, errorCodes: ["missing-input-response"] };
  }

  const body = new URLSearchParams({ secret: secretKey, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = (await response.json()) as {
      success: boolean;
      "error-codes"?: string[];
    };
    return { success: data.success, errorCodes: data["error-codes"] };
  } catch {
    // Network failure talking to Cloudflare's own verification endpoint —
    // fail closed (treat as not verified) rather than letting an
    // unreachable upstream silently disable bot protection.
    return { success: false, errorCodes: ["internal-verification-error"] };
  }
}
