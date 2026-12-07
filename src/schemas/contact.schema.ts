import { z } from "zod";

/**
 * Validated first, before anything else touches the request body (see
 * src/pages/api/contact.ts). Deliberately strict: a contact form has no
 * legitimate reason to accept HTML, scripts, or oversized payloads.
 */
export const contactRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(1).max(160),
  message: z.string().trim().min(1).max(4000),
  /** Honeypot field — must arrive empty from a real browser. A non-empty
   * value is treated as a bot and silently rejected (see contact.ts). */
  company: z.string().max(200).optional().default(""),
  /** Present only when Turnstile is enabled (see ContactForm.astro). */
  turnstileToken: z.string().max(2048).optional().default(""),
});

export type ContactRequest = z.infer<typeof contactRequestSchema>;
