import { z } from "zod";

const themeConfigSchema = z.object({
  /** Whether the ThemeToggle component renders at all — flipping this off
   * locks the site to `defaultMode`. */
  enableToggle: z.boolean(),
  defaultMode: z.enum(["light", "dark", "system"]),
  storageKey: z.string().min(1),
});

/** Centralizes the one magic string (localStorage key) the inline
 * no-flash script in BaseLayout.astro and ThemeToggle.astro must agree on,
 * so it's declared once instead of copy-pasted into two <script> tags. */
export const themeConfig = themeConfigSchema.parse({
  enableToggle: true,
  defaultMode: "system",
  storageKey: "caud-theme",
});

export type ThemeConfig = z.infer<typeof themeConfigSchema>;
