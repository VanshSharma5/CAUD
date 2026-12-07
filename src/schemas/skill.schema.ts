import { z } from "zod";
import { idSchema } from "./common.schema";

export const skillCategorySchema = z.enum([
  "language",
  "frontend",
  "backend",
  "cloud",
  "devops",
  "design",
  "data",
  "mentoring",
  "security",
  "other",
]);

/** A single source of truth for every skill/technology badge shown across
 * person profiles, services, and workshops. Referenced by `Person.skillIds`
 * etc. rather than re-typed as free text in each config, so renaming or
 * re-categorizing a skill updates every appearance automatically. */
export const skillSchema = z.object({
  id: idSchema,
  label: z.string().min(1),
  category: skillCategorySchema,
});

export type Skill = z.infer<typeof skillSchema>;
export type SkillCategory = z.infer<typeof skillCategorySchema>;
