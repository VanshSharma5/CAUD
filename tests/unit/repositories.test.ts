import { describe, it, expect } from "vitest";
import {
  peopleRepository,
  listPublicProfiles,
  resolvePersonSkills,
} from "@lib/repositories/people.repository";
import {
  servicesRepository,
  resolveServiceOwner,
  resolveServiceSkills,
} from "@lib/repositories/services.repository";
import {
  workshopsRepository,
  resolveWorkshopHost,
  listUpcomingWorkshops,
} from "@lib/repositories/workshops.repository";
import { services } from "@data/services";
import { workshops } from "@data/workshops";

describe("people.repository", () => {
  it("findBySlug resolves a known dummy person", () => {
    const person = peopleRepository.findBySlug("vansh-sharma");
    expect(person?.name).toBe("Amara Osei");
  });

  it("findBySlug returns undefined for an unknown slug", () => {
    expect(peopleRepository.findBySlug("does-not-exist")).toBeUndefined();
  });

  it("listPublicProfiles only returns listed=true people", () => {
    const people = listPublicProfiles();
    expect(people.every((p) => p.listed)).toBe(true);
  });

  it("resolvePersonSkills drops unknown skill ids rather than throwing", () => {
    const person = peopleRepository.findBySlug("vansh-sharma")!;
    const withBadSkill = { ...person, skillIds: [...person.skillIds, "nonexistent-skill"] };
    expect(() => resolvePersonSkills(withBadSkill)).not.toThrow();
    const skills = resolvePersonSkills(withBadSkill);
    expect(skills.every((s) => s.id !== "nonexistent-skill")).toBe(true);
  });
});

describe("services.repository", () => {
  it("every service resolves to a real, known owner", () => {
    for (const service of services) {
      expect(() => resolveServiceOwner(service)).not.toThrow();
    }
  });

  it("throws for a service with an invalid ownerId (data-integrity guard)", () => {
    const bad = { ...services[0]!, ownerId: "ghost-person" };
    expect(() => resolveServiceOwner(bad)).toThrow();
  });

  it("findBySlug resolves a known service", () => {
    expect(servicesRepository.findBySlug("security-focused-code-review")?.title).toBe(
      "Security-Focused Code Review"
    );
  });

  it("resolveServiceSkills resolves configured skill ids", () => {
    const service = services[0]!;
    const skills = resolveServiceSkills(service);
    expect(skills.length).toBeGreaterThan(0);
  });
});

describe("workshops.repository", () => {
  it("every workshop resolves to a real, known host", () => {
    for (const workshop of workshops) {
      expect(() => resolveWorkshopHost(workshop)).not.toThrow();
    }
  });

  it("listUpcomingWorkshops excludes workshops before the given date", () => {
    const farFuture = new Date("2099-01-01T00:00:00.000Z");
    expect(listUpcomingWorkshops(farFuture)).toHaveLength(0);
  });

  it("listUpcomingWorkshops sorts by date ascending", () => {
    const upcoming = listUpcomingWorkshops(new Date("2000-01-01T00:00:00.000Z"));
    const times = upcoming.map((w) => w.date.getTime());
    const sorted = [...times].sort((a, b) => a - b);
    expect(times).toEqual(sorted);
  });

  it("findBySlug resolves a known workshop", () => {
    expect(
      workshopsRepository.findBySlug("designing-apis-that-survive-contact")?.id
    ).toBe("designing-apis-that-survive-contact");
  });
});
