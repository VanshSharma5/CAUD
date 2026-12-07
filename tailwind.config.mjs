import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  // Class-based dark mode so the ThemeToggle component can flip a class on
  // <html> instead of relying on OS preference alone (see
  // src/components/ThemeToggle.astro).
  darkMode: "class",
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dce8ff",
          200: "#b9d1ff",
          300: "#8bb0ff",
          400: "#5c8aff",
          500: "#3366ff",
          600: "#254bd9",
          700: "#1c39ad",
          800: "#1a2f85",
          900: "#192968",
          950: "#0f1840",
        },
      },
      typography: () => ({
        DEFAULT: {
          css: {
            maxWidth: "none",
          },
        },
      }),
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [typography],
};
