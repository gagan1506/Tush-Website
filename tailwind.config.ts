import type { Config } from "tailwindcss";

/**
 * Cinematic Editorial design tokens.
 * Colours resolve to CSS variables (see src/app/globals.css) so the
 * dark / light toggle swaps the whole palette without class duplication.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--c-ink) / <alpha-value>)", // page base
        surface: "rgb(var(--c-surface) / <alpha-value>)", // raised panels
        line: "rgb(var(--c-line) / <alpha-value>)", // gridlines / borders
        fg: "rgb(var(--c-fg) / <alpha-value>)", // primary text
        muted: "rgb(var(--c-muted) / <alpha-value>)", // secondary text
        metal: "rgb(var(--c-metal) / <alpha-value>)", // muted metallic accent
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        // Only sharp geometry is allowed. `full` is deliberately remapped so a
        // stray `rounded-full` can never produce a pill shape.
        none: "0",
        sm: "2px",
        DEFAULT: "2px",
        md: "2px",
        lg: "2px",
        xl: "2px",
        "2xl": "2px",
        "3xl": "2px",
        full: "2px",
      },
      letterSpacing: {
        editorial: "0.32em",
      },
      transitionTimingFunction: {
        cinematic: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
