import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ultra: {
          DEFAULT: "#2B2BD6",
          dark: "#1E1EA8",
          soft: "#ECECFF",
        },
        marigold: {
          DEFAULT: "#FFB000",
          dark: "#D99200",
          soft: "#FFF5D6",
        },
        civicPink: {
          DEFAULT: "#E0346C",
          dark: "#B0205A",
          soft: "#FFE4EE",
        },
        civicGreen: {
          DEFAULT: "#10A574",
          dark: "#06704E",
          soft: "#E4F7F0",
        },
        ink: {
          DEFAULT: "#10122B",
          muted: "#53567A",
          canvas: "#F5F6FD",
        },
        navy: {
          DEFAULT: "#2B2BD6",
          light: "#3D3DE0",
          dark: "#10122B",
          muted: "#53567A",
        },
        saffron: {
          DEFAULT: "#FFB000",
          light: "#FFF5D6",
          dark: "#D99200",
        },
        emeraldCivic: {
          DEFAULT: "#10A574",
          light: "#E4F7F0",
          dark: "#06704E",
        },
      },
      fontFamily: {
        display: ["var(--font-bricolage)", "system-ui", "sans-serif"],
        sans: ["var(--font-figtree)", "system-ui", "-apple-system", "sans-serif"],
      },
      keyframes: {
        "voqalize-pulse": {
          "0%, 100%": {
            boxShadow:
              "0 0 0 0 rgba(255, 176, 0, 0.8), 0 0 28px rgba(43, 43, 214, 0.35)",
          },
          "50%": {
            boxShadow:
              "0 0 0 10px rgba(255, 176, 0, 0), 0 0 40px rgba(224, 52, 108, 0.25)",
          },
        },
        "field-flash": {
          "0%": {
            backgroundColor: "rgba(16, 165, 116, 0.2)",
            boxShadow: "0 0 0 3px rgba(16, 165, 116, 0.45)",
          },
          "100%": {
            backgroundColor: "rgba(255, 255, 255, 1)",
            boxShadow: "0 0 0 0 rgba(16, 165, 116, 0)",
          },
        },
        "float-arrow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "mic-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(255, 176, 0, 0.6)" },
          "100%": { boxShadow: "0 0 0 22px rgba(255, 176, 0, 0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        pop: {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "confetti-fall": {
          "0%": { transform: "translateY(0) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(105vh) rotate(720deg)", opacity: "0.9" },
        },
      },
      animation: {
        "voqalize-pulse": "voqalize-pulse 1.5s ease-in-out infinite",
        "field-flash": "field-flash 1.8s ease-out forwards",
        "float-arrow": "float-arrow 1s ease-in-out infinite",
        "mic-ring": "mic-ring 2s infinite",
        marquee: "marquee 28s linear infinite",
        pop: "pop 0.35s ease-out",
        "confetti-fall": "confetti-fall 2.2s ease-in forwards",
      },
    },
  },
  plugins: [],
};

export default config;
