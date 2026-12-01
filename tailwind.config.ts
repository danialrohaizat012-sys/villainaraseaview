import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#2a211b", soft: "#3a2f27" },
        sand: { 50: "#faf7f2", 100: "#f4efe7", 200: "#e9e0d3", 300: "#d8cab6" },
        bronze: { DEFAULT: "#b07c45", dark: "#8f6233", light: "#c9a27a" },
        olive: "#8a7a5c",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
        script: ["Allura", "cursive"],
      },
    },
  },
  plugins: [],
} satisfies Config;
