import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#173A26", deep: "#0F2A1B", ink: "#0A1F13", soft: "#E4ECE2" },
        gold: { DEFAULT: "#C9A24E", light: "#E9CD82", dark: "#9C7A2E" },
        cream: { DEFAULT: "#F7F0E1", soft: "#FBF7EE", deep: "#EFE3C9" },
        ink: "#1D2A20",
        muted: "#5F6B61",
        line: "#E4D7B9",
      },
      fontFamily: {
        display: ["var(--font-cinzel)", "Georgia", "serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-dm)", "system-ui", "sans-serif"],
      },
      boxShadow: { card: "0 18px 40px -22px rgba(15,42,27,.45)" },
    },
  },
  plugins: [],
} satisfies Config;
