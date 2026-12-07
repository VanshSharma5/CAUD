import { skillSchema, type Skill } from "@schemas/skill.schema";

/**
 * DATA DISCLOSURE: every record in src/data/ is fictional dummy data
 * created for this prototype. No real person, company, or service is
 * represented. See PROJECT_SPEC.md and SECURITY.md.
 */
const raw: Skill[] = [
  { id: "typescript", label: "TypeScript", category: "language" },
  { id: "node", label: "Node.js", category: "backend" },
  { id: "python", label: "Python", category: "backend" },
  { id: "astro", label: "Astro", category: "frontend" },
  { id: "fastapi", label: "Fastapi", category: "backend" },
  { id: "react", label: "React", category: "frontend" },
  { id: "tailwind", label: "Tailwind CSS", category: "frontend" },
  { id: "postgres", label: "PostgreSQL", category: "backend" },
  { id: "figma", label: "Figma", category: "design" },
  { id: "design-systems", label: "Design Systems", category: "design" },
  { id: "cloudflare", label: "Cloudflare Workers", category: "cloud" },
  { id: "aws", label: "AWS", category: "cloud" },
  { id: "terraform", label: "Terraform", category: "devops" },
  { id: "kubernetes", label: "Kubernetes", category: "devops" },
  { id: "ci-cd", label: "CI/CD", category: "devops" },
  { id: "security-review", label: "Security Review", category: "security" },
  { id: "mentoring", label: "Technical Mentoring", category: "mentoring" },
  { id: "data-modeling", label: "Data Modeling", category: "data" },
];

export const skills: Skill[] = raw.map((s) => skillSchema.parse(s));

export function getSkillById(id: string): Skill | undefined {
  return skills.find((s) => s.id === id);
}
