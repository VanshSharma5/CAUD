import { defineConfig } from "vitest/config";
import path from "node:path";

// Mirrors the path aliases in tsconfig.json so tests can import the same
// way application code does, without a second alias config drifting from
// the first.
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@config": path.resolve(__dirname, "./src/config"),
      "@schemas": path.resolve(__dirname, "./src/schemas"),
      "@lib": path.resolve(__dirname, "./src/lib"),
      "@data": path.resolve(__dirname, "./src/data"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@layouts": path.resolve(__dirname, "./src/layouts"),
    },
  },
});
