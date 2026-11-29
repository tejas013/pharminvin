import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        voidObsidian: "#03010C",
        quantumViolet: "#8B5CF6",
        plasmaCyan: "#00F0FF",
        hyperMagenta: "#EC4899",
        quantumEmerald: "#10B981",
        solarAmber: "#F59E0B",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "glow-violet": "0 0 36px -6px rgba(139, 92, 246, 0.5)",
        "glow-cyan": "0 0 32px -5px rgba(0, 240, 255, 0.42)",
        "glow-magenta": "0 0 32px -6px rgba(236, 72, 153, 0.45)",
        "glow-crimson": "0 0 34px -4px rgba(244, 63, 94, 0.55)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
