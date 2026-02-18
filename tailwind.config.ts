import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import typography from "@tailwindcss/typography";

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
        primary: "#7B1F69",
        secondary: "#D4AF37",
        navy: "#0a2540",
        "primary-light": "#9c3789",
        "background-light": "#FAFAF9",
        "background-dark": "#020617",
        "surface-light": "#FFFFFF",
        "surface-dark": "#0F172A",
        "text-light": "#333333",
        "text-dark": "#F8FAFC",
        "muted-light": "#666666",
        "muted-dark": "#64748B",
        // Stitch brand colors
        "brand-blue": "#2563EB",
        "brand-green": "#16A34A",
        "brand-red": "#DC2626",
        "brand-yellow": "#CA8A04",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Outfit", "sans-serif"],
        academic: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [forms, typography],
};

export default config;
