import { services, getServiceBySlug, getFeaturedServices } from "@data/services";
import { getPersonById } from "@data/people";
import { resolvePersonSkills } from "./people.repository";
import { getSkillById } from "@data/skills";
import type { Service } from "@schemas/service.schema";
import type { Person } from "@schemas/person.schema";
import type { Skill } from "@schemas/skill.schema";
import type { ReadRepository, SlugLookup } from "@lib/data-access/types";

export const servicesRepository: ReadRepository<Service> &
  SlugLookup<Service> = {
  findAll: () => services,
  findById: (id: string) => services.find((s) => s.id === id),
  findBySlug: (slug: string) => getServiceBySlug(slug),
};

export function listFeaturedServices(): Service[] {
  return getFeaturedServices();
}

/** A service's full byline requires its owner Person — this is the one
 * place that join happens, so a service page component never reaches into
 * src/data/people.ts on its own. Throws if the owner id is stale, since an
 * orphaned service is a content error worth failing the build over (unlike
 * a stale skill id, which just degrades a badge list). */
export function resolveServiceOwner(service: Service): Person {
  const owner = getPersonById(service.ownerId);
  if (!owner) {
    throw new Error(
      `Service "${service.id}" references unknown ownerId "${service.ownerId}"`
    );
  }
  return owner;
}

export function resolveServiceSkills(service: Service): Skill[] {
  return service.skillIds
    .map((id) => getSkillById(id))
    .filter((s): s is Skill => Boolean(s));
}

export function listServicesByOwner(ownerId: string): Service[] {
  return services.filter((s) => s.ownerId === ownerId);
}

/** Convenience used by PersonCard/profile pages to show skills via the
 * person repository without importing two modules for one badge list. */
export { resolvePersonSkills };
