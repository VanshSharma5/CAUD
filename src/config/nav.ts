import { z } from "zod";

const navItemSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  /** Only used for the content-hub dropdown in Header.astro. */
  children: z
    .array(z.object({ label: z.string().min(1), href: z.string().min(1) }))
    .optional(),
});

const navSchema = z.array(navItemSchema);

/** The single list that drives both the header nav and the footer sitemap
 * columns (see src/components/Header.astro and Footer.astro) — add a route
 * here, not in two templates. */
export const primaryNav = navSchema.parse([
  { label: "People", href: "/people" },
  { label: "Services", href: "/services" },
  {
    label: "Learn",
    href: "/notes",
    children: [
      { label: "Notes", href: "/notes" },
      { label: "Docs", href: "/docs" },
      { label: "Blog", href: "/blog" },
      { label: "Essays", href: "/essays" },
      { label: "Tutorials", href: "/tutorials" },
      { label: "Projects", href: "/projects" },
    ],
  },
  { label: "Workshops", href: "/workshops" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]);

export const footerNav = navSchema.parse([
  { label: "People", href: "/people" },
  { label: "Services", href: "/services" },
  { label: "Workshops", href: "/workshops" },
  { label: "Notes", href: "/notes" },
  { label: "Docs", href: "/docs" },
  { label: "Blog", href: "/blog" },
  { label: "Essays", href: "/essays" },
  { label: "Tutorials", href: "/tutorials" },
  { label: "Projects", href: "/projects" },
  { label: "Search", href: "/search" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]);

export type NavItem = z.infer<typeof navItemSchema>;
