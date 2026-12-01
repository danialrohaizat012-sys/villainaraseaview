import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#2a211b", soft: "#3a2f27" },
        sand: { 50: "#faf7f2", 100: "#f4efe7", 200: "#e9e0d3", 300: "#d8cab6", 400: "#bfae96" },
        bronze: { DEFAULT: "#a8743f", dark: "#875a2c", light: "#c9a27a" },
        olive: "#8a7a5c",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
        script: ["Allura", "cursive"],
      },
      borderRadius: { arch: "999px 999px 1.25rem 1.25rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(42,33,27,.04), 0 8px 24px -12px rgba(42,33,27,.18)",
        lift: "0 2px 4px rgba(42,33,27,.05), 0 24px 48px -20px rgba(42,33,27,.35)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "none" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: { "fade-up": "fade-up .7s cubic-bezier(.2,.7,.2,1) both" },
    },
  },
  plugins: [],
} satisfies Config;
