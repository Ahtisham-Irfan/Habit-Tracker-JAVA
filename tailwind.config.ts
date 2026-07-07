import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EEEAE1",
        card: "#F7F4EC",
        ink: "#1D2420",
        "ink-soft": "#565F55",
        rule: "#C9C2B2",
        moss: "#4B6350",
        "moss-light": "#DCE3D8",
        ember: "#A8512F",
        "ember-light": "#F1DCD2",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jbmono)", "monospace"],
      },
      backgroundImage: {
        "ruled-paper":
          "repeating-linear-gradient(0deg, transparent, transparent 34px, #C9C2B255 35px)",
      },
    },
  },
  plugins: [],
};
export default config;
