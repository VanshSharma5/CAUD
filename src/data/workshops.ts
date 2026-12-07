import { workshopSchema, type Workshop } from "@schemas/workshop.schema";

/** DATA DISCLOSURE: fictional dummy workshops — see src/data/people.ts. */
const raw: Workshop[] = [
  {
    id: "designing-apis-that-survive-contact",
    slug: "designing-apis-that-survive-contact",
    title: "Designing APIs That Survive Contact With Real Clients",
    summary:
      "A hands-on session on versioning, pagination, and error contracts that don't fall apart under real usage.",
    hostId: "vansh-sharma",
    format: "online",
    level: "intermediate",
    skillIds: ["node", "typescript", "data-modeling"],
    date: new Date("2027-01-22T17:00:00.000Z"),
    durationMinutes: 120,
    capacity: 40,
    cover: "/images/covers/api-workshop.svg",
    registrationUrl: "https://example.com/register/api-workshop",
    isDummy: true,
  },
  {
    id: "terraform-for-small-teams",
    slug: "terraform-for-small-teams",
    title: "Terraform for Small Teams: Just Enough Infrastructure as Code",
    summary:
      "Stop hand-clicking cloud consoles. Diego walks through a minimal Terraform setup a two-person team can maintain.",
    hostId: "kartik-sharma",
    format: "online",
    level: "beginner",
    skillIds: ["terraform", "aws", "ci-cd"],
    date: new Date("2027-02-05T16:00:00.000Z"),
    durationMinutes: 150,
    capacity: 60,
    cover: "/images/covers/terraform-workshop.svg",
    registrationUrl: "https://example.com/register/terraform-workshop",
    isDummy: true,
  },
  {
    id: "accessible-design-tokens",
    slug: "accessible-design-tokens",
    title: "Accessible Design Tokens From Scratch",
    summary:
      "Priya shows how to bake accessibility into a token system instead of auditing for it after launch.",
    hostId: "priya-nair",
    format: "hybrid",
    level: "intermediate",
    skillIds: ["design-systems", "figma"],
    date: new Date("2027-01-14T10:00:00.000Z"),
    durationMinutes: 180,
    capacity: 30,
    cover: "/images/covers/design-tokens-workshop.svg",
    registrationUrl: "https://example.com/register/design-tokens-workshop",
    isDummy: true,
  },
  {
    id: "astro-islands-in-practice",
    slug: "astro-islands-in-practice",
    title: "Astro Islands in Practice",
    summary:
      "Jonah builds a small interactive app live, deciding island-by-island what needs JavaScript and what doesn't.",
    hostId: "jonah-kessler",
    format: "online",
    level: "intermediate",
    skillIds: ["astro", "react"],
    date: new Date("2027-02-18T15:00:00.000Z"),
    durationMinutes: 120,
    capacity: 50,
    cover: "/images/covers/astro-workshop.svg",
    registrationUrl: "https://example.com/register/astro-workshop",
    isDummy: true,
  },
];

export const workshops: Workshop[] = raw.map((w) => workshopSchema.parse(w));

export function getWorkshopBySlug(slug: string): Workshop | undefined {
  return workshops.find((w) => w.slug === slug);
}

export function getUpcomingWorkshops(now: Date = new Date()): Workshop[] {
  return workshops
    .filter((w) => w.date.getTime() >= now.getTime())
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}
