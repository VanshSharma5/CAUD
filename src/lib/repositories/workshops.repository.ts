import {
  workshops,
  getWorkshopBySlug,
  getUpcomingWorkshops,
} from "@data/workshops";
import { getPersonById } from "@data/people";
import { getSkillById } from "@data/skills";
import type { Workshop } from "@schemas/workshop.schema";
import type { Person } from "@schemas/person.schema";
import type { Skill } from "@schemas/skill.schema";
import type { ReadRepository, SlugLookup } from "@lib/data-access/types";

export const workshopsRepository: ReadRepository<Workshop> &
  SlugLookup<Workshop> = {
  findAll: () => workshops,
  findById: (id: string) => workshops.find((w) => w.id === id),
  findBySlug: (slug: string) => getWorkshopBySlug(slug),
};

export function listUpcomingWorkshops(now?: Date): Workshop[] {
  return getUpcomingWorkshops(now);
}

export function resolveWorkshopHost(workshop: Workshop): Person {
  const host = getPersonById(workshop.hostId);
  if (!host) {
    throw new Error(
      `Workshop "${workshop.id}" references unknown hostId "${workshop.hostId}"`
    );
  }
  return host;
}

export function resolveWorkshopSkills(workshop: Workshop): Skill[] {
  return workshop.skillIds
    .map((id) => getSkillById(id))
    .filter((s): s is Skill => Boolean(s));
}
