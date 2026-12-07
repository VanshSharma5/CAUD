import { serviceSchema, type Service } from "@schemas/service.schema";

/** DATA DISCLOSURE: fictional dummy services — see src/data/people.ts. */
const raw: Service[] = [
  {
    id: "design-system-foundations",
    slug: "design-system-foundations",
    title: "Design System Foundations",
    category: "design",
    summary:
      "Establish the token, component, and accessibility foundation your product's design system is missing.",
    description:
      "Priya works with your team to define design tokens, a core component set, and accessibility guidelines that scale past your first ten screens. Includes a Figma library and a short handoff guide engineers can actually follow.",
    ownerId: "priya-nair",
    skillIds: ["figma", "design-systems"],
    pricing: { model: "retainer", display: "From $1,200/month" },
    cover: "/images/covers/design-system.svg",
    featured: false,
    isDummy: true,
  },
  {
    id: "frontend-performance-pass",
    slug: "frontend-performance-pass",
    title: "Frontend Performance Pass",
    category: "development",
    summary:
      "Diagnose and fix the specific reasons your site feels slow, with before/after measurements.",
    description:
      "Jonah profiles your actual production traffic patterns, identifies the real bottlenecks (not just Lighthouse theater), and implements fixes directly — bundle splitting, image strategy, hydration boundaries. You get a before/after report with real metrics.",
    ownerId: "jonah-kessler",
    skillIds: ["astro", "react", "tailwind"],
    pricing: { model: "hourly", display: "$95/hr" },
    cover: "/images/covers/frontend-performance.svg",
    featured: false,
    isDummy: true,
  },
  {
    id: "security-focused-code-review",
    slug: "security-focused-code-review",
    title: "Security-Focused Code Review",
    category: "audit",
    summary:
      "A backend code review focused specifically on input validation, authz, and trust boundaries.",
    description:
      "Sofia reviews your backend codebase for the issues generic linters miss: places user input reaches a query, file system, or external request unvalidated; authorization checks that assume the wrong actor; and secrets handling. Findings come with suggested fixes, not just flags.",
    ownerId: "sofia-lindqvist",
    skillIds: ["security-review", "node", "typescript"],
    pricing: { model: "custom-quote", display: "Custom quote" },
    cover: "/images/covers/security-review.svg",
    featured: true,
    isDummy: true,
  },
];

export const services: Service[] = raw.map((s) => serviceSchema.parse(s));

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function getFeaturedServices(): Service[] {
  return services.filter((s) => s.featured);
}
