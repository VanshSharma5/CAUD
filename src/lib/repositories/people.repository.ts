import {
  people,
  getPersonById,
  getPersonBySlug,
  getListedPeople,
} from "@data/people";
import { getSkillById } from "@data/skills";
import type { Person } from "@schemas/person.schema";
import type { Skill } from "@schemas/skill.schema";
import type { ReadRepository, SlugLookup } from "@lib/data-access/types";

/**
 * All read access to Person data goes through this module. Today it's a
 * thin wrapper over src/data/people.ts; swapping to Cloudflare D1 later
 * means rewriting the four functions below against a DB client while
 * keeping their signatures — see src/lib/data-access/types.ts.
 */
export const peopleRepository: ReadRepository<Person> & SlugLookup<Person> = {
  findAll: () => people,
  findById: (id: string) => getPersonById(id),
  findBySlug: (slug: string) => getPersonBySlug(slug),
};

export function listPublicProfiles(): Person[] {
  return getListedPeople();
}

/** Resolves a person's `skillIds` into full Skill records, dropping any
 * stale id rather than throwing — a missing skill shouldn't break a
 * profile page build. */
export function resolvePersonSkills(person: Person): Skill[] {
  return person.skillIds
    .map((id) => getSkillById(id))
    .filter((s): s is Skill => Boolean(s));
}
