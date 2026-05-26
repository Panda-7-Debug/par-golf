import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--par-bg)",
        surface: "var(--par-surface)",
        surface2: "var(--par-surface2)",
        text: "var(--par-text)",
        text2: "var(--par-text2)",
        text3: "var(--par-text3)",
        chip: "var(--par-chip)",
        accent: "var(--par-accent)",
        accentSoft: "var(--par-accent-soft)",
        danger: "var(--par-danger)",
        positive: "var(--par-positive)",
      },
      fontFamily: {
        sans: ['"Inter"', "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
