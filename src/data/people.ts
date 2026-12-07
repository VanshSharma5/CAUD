import { personSchema, type Person } from "@schemas/person.schema";

/**
 * DATA DISCLOSURE: fictional dummy people for this prototype. Replace
 * entirely before any real launch; see "Replacing dummy data" in
 * PROJECT_SPEC.md. Each record is the ONE place that person's name, title,
 * avatar, and bio live — every page that mentions them resolves it from
 * here via src/lib/repositories/people.repository.ts.
 */
const raw: Person[] = [
  {
    id: "vansh-sharma",
    slug: "vansh-sharma",
    name: "Vansh Sharma",
    roles: ["backend-developer", "fullstack-developer"],
    headline: "Backend performance and Full-Stack application architecture",
    bio: "Vansh works on the backend side of full-stack products, with a particular interest in shipping less data on purpose. He writes and teaches about Programming's islands architecture and when (and when not) to reach for a server-side framework.",
    avatar: "/images/avatars/vansh-sharma.jpeg",
    skillIds: ["python", "fastapi", "postgres", "data-modeling", "mentoring"],
    social: [
      { platform: "github", url: "https://github.com/VanshSharma5" },
      // { platform: "mastodon", url: "https://mastodon.social/@" },
    ],
    location: "Delhi,India (remote)",
    listed: true,
    isDummy: true,
  },
  {
    id: "kartik-sharma",
    slug: "kartik-sharma",
    name: "Kartik Sharma",
    roles: ["cloud-engineer", "devops-engineer"],
    headline: "Cloud infrastructure and CI/CD for small, fast-moving teams",
    bio: "Kartik designs infrastructure that a three-person team can actually operate: Terraform modules that read like documentation, deploy pipelines that fail loudly and early, and just enough Kubernetes to be useful rather than a second job.",
    avatar: "/images/avatars/kartik-sharma.jpeg",
    skillIds: ["security-review", "kubernetes", "aws", "cloudflare", "ci-cd"],
    social: [
      // { platform: "github", url: "https://github.com/example-diego" },
      // { platform: "linkedin", url: "https://linkedin.com/in/example-diego" },
    ],
    location: "Uttar Pradesh, India (remote)",
    listed: true,
    isDummy: true,
  },
  {
    id: "priya-nair",
    slug: "priya-nair",
    name: "Priya Nair",
    roles: ["ui-ux-designer"],
    headline: "Design systems and accessible interface design",
    bio: "Priya builds design systems that hold up under real product pressure — component libraries with accessibility built in from the token level up, not bolted on at the end. She works closely with engineers rather than throwing files over a wall.",
    avatar: "/images/avatars/priya-nair.svg",
    skillIds: ["figma", "design-systems", "react"],
    social: [
      { platform: "linkedin", url: "https://linkedin.com/in/example-priya" },
      { platform: "website", url: "https://example-priya.dev" },
    ],
    location: "Bengaluru, India",
    listed: true,
    isDummy: true,
  },
  {
    id: "jonah-kessler",
    slug: "jonah-kessler",
    name: "Jonah Kessler",
    roles: ["frontend-developer", "fullstack-developer"],
    headline: "Frontend performance and Astro/React application architecture",
    bio: "Jonah works on the frontend side of full-stack products, with a particular interest in shipping less JavaScript on purpose. He writes and teaches about Astro's islands architecture and when (and when not) to reach for a client-side framework.",
    avatar: "/images/avatars/jonah-kessler.svg",
    skillIds: ["astro", "react", "typescript", "tailwind"],
    social: [
      { platform: "github", url: "https://github.com/example-jonah" },
      { platform: "x", url: "https://x.com/example_jonah" },
    ],
    location: "Berlin, Germany",
    listed: true,
    isDummy: true,
  },
  {
    id: "sofia-lindqvist",
    slug: "sofia-lindqvist",
    name: "Sofia Lindqvist",
    roles: ["backend-developer", "mentor"],
    headline: "Security-minded backend development and code review",
    bio: "Sofia reviews backend systems the way an attacker would before the way a product manager would — input validation, authz boundaries, and the quiet places where trust creeps in. She mentors developers moving into security-adjacent backend roles.",
    avatar: "/images/avatars/sofia-lindqvist.svg",
    skillIds: ["node", "typescript", "security-review", "mentoring"],
    social: [
      { platform: "github", url: "https://github.com/example-sofia" },
    ],
    location: "Stockholm, Sweden",
    listed: true,
    isDummy: true,
  },
  {
    id: "marcus-webb",
    slug: "marcus-webb",
    name: "Marcus Webb",
    roles: ["student"],
    headline: "Student developer learning backend fundamentals in public",
    bio: "Marcus is a computer science student documenting what he learns as he goes — from first APIs to his first real deployment. His notes are written for other learners who are a few weeks behind him, not for people who already know the material.",
    avatar: "/images/avatars/marcus-webb.svg",
    skillIds: ["node", "typescript"],
    social: [{ platform: "github", url: "https://github.com/example-marcus" }],
    listed: true,
    isDummy: true,
  },
];

export const people: Person[] = raw.map((p) => personSchema.parse(p));

export function getPersonById(id: string): Person | undefined {
  return people.find((p) => p.id === id);
}

export function getPersonBySlug(slug: string): Person | undefined {
  return people.find((p) => p.slug === slug);
}

export function getListedPeople(): Person[] {
  return people.filter((p) => p.listed);
}
