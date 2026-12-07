import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import tailwind from "@astrojs/tailwind";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import { siteConfig } from "./src/config/site.ts";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: siteConfig.url,
  output: "hybrid",
  adapter: cloudflare({
    imageService: "compile",
    platformProxy: { enabled: true },
  }),
  integrations: [
    tailwind({ applyBaseStyles: false }),
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes("/api/") &&
        !page.endsWith("/404") &&
        !page.endsWith("/search"),
    }),
  ],
  markdown: {
    shikiConfig: { theme: "github-dark", wrap: true },
  },
  vite: {
    server: {
      allowedHosts: ["dev.03102005.xyz"],
    },
    define: {
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
  },
});
