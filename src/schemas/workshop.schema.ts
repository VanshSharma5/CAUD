import { z } from "zod";
import { idSchema, slugSchema, localImagePathSchema } from "./common.schema";

export const workshopFormatSchema = z.enum(["online", "in-person", "hybrid"]);
export const workshopLevelSchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
]);

/**
 * A workshop/learning-resource record. Long-form curriculum content is
 * optional Markdown under src/content/workshops/<slug>.md (resolved by
 * matching slugs — see src/lib/repositories/workshops.repository.ts) so a
 * short workshop can exist as pure config while a longer one gets a full
 * write-up, without changing the schema.
 */
export const workshopSchema = z.object({
  id: idSchema,
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().min(1).max(220),
  hostId: idSchema,
  format: workshopFormatSchema,
  level: workshopLevelSchema,
  skillIds: z.array(idSchema).default([]),
  /** ISO date string; coerced to Date at schema parse time. */
  date: z.coerce.date(),
  durationMinutes: z.number().int().positive(),
  capacity: z.number().int().positive().optional(),
  cover: localImagePathSchema.optional(),
  registrationUrl: z.string().url().optional(),
  isDummy: z.literal(true),
});

export type Workshop = z.infer<typeof workshopSchema>;
export type WorkshopFormat = z.infer<typeof workshopFormatSchema>;
export type WorkshopLevel = z.infer<typeof workshopLevelSchema>;
