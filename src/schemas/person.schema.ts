import { z } from "zod";
import {
  idSchema,
  slugSchema,
  localImagePathSchema,
  socialLinkSchema,
} from "./common.schema";

export const roleSchema = z.enum([
  "frontend-developer",
  "backend-developer",
  "fullstack-developer",
  "ui-ux-designer",
  "cloud-engineer",
  "devops-engineer",
  "mentor",
  "student",
  "other",
]);

/**
 * The single record that powers every appearance of a person on the site:
 * the directory grid, their profile page, service "delivered by" bylines,
 * workshop "hosted by" bylines, and content collection author bylines.
 * Content frontmatter and service/workshop config reference people only by
 * `id` (see `authorId` / `ownerId` / `hostId`) — never by re-typing a name,
 * title, or avatar path. See src/lib/repositories/people.repository.ts for
 * how that resolution happens at build time.
 */
export const personSchema = z.object({
  id: idSchema,
  slug: slugSchema,
  name: z.string().min(1),
  roles: z.array(roleSchema).min(1),
  headline: z.string().min(1).max(160),
  bio: z.string().min(1),
  avatar: localImagePathSchema,
  skillIds: z.array(idSchema).default([]),
  social: z.array(socialLinkSchema).default([]),
  location: z.string().optional(),
  /** Whether this person appears in the public directory. A mentor who has
   * stepped back, for example, can be set to `false` without deleting their
   * record (their past content/service bylines keep resolving). */
  listed: z.boolean().default(true),
  /** Fictional dummy data only — see DATA_DISCLOSURE in src/data/people.ts. */
  isDummy: z.literal(true),
});

export type Person = z.infer<typeof personSchema>;
export type Role = z.infer<typeof roleSchema>;
