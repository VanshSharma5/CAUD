import { z } from "zod";
import { idSchema, slugSchema, localImagePathSchema } from "./common.schema";

export const serviceCategorySchema = z.enum([
  "development",
  "design",
  "cloud-devops",
  "mentoring",
  "consulting",
  "audit",
]);

export const pricingModelSchema = z.enum([
  "fixed",
  "hourly",
  "retainer",
  "custom-quote",
]);

export const pricingSchema = z.object({
  model: pricingModelSchema,
  /** Display-only string (e.g. "$1,200" or "Starting at $90/hr"). Real
   * billing integration is out of scope for this prototype — see
   * PROJECT_SPEC.md "Out of scope". */
  display: z.string().min(1),
});

/**
 * A service a person or the platform offers. `ownerId` references a
 * `Person.id` — the byline, avatar, and contact link on the service page
 * are resolved from that single person record, never duplicated here.
 */
export const serviceSchema = z.object({
  id: idSchema,
  slug: slugSchema,
  title: z.string().min(1),
  category: serviceCategorySchema,
  summary: z.string().min(1).max(220),
  description: z.string().min(1),
  ownerId: idSchema,
  skillIds: z.array(idSchema).default([]),
  pricing: pricingSchema,
  cover: localImagePathSchema.optional(),
  featured: z.boolean().default(false),
  isDummy: z.literal(true),
});

export type Service = z.infer<typeof serviceSchema>;
export type ServiceCategory = z.infer<typeof serviceCategorySchema>;
