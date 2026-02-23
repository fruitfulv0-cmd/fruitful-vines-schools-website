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
        primary: "#5B2B7E",
        secondary: "#D7A928",
        navy: "#0B1F3A",
        "primary-light": "#73439c",
        "primary-darkMode": "#D8B4FE",
        "background-light": "#FFFFFF",
        "background-dark": "#050E1D",
        "surface-light": "#FFFFFF",
        "surface-dark": "#0B1F3A",
        "text-light": "#1F2937",
        "text-dark": "#F8FAFC",
        "muted-light": "#5B6470",
        "muted-dark": "#64748B",
        "brand-blue": "#2563EB",
        "brand-green": "#16A34A",
        "brand-red": "#DC2626",
        "brand-yellow": "#CA8A04",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Sora", "sans-serif"],
        academic: ["Sora", "serif"],
        body: ["Plus Jakarta Sans", "sans-serif"],
      },
    },
  },
  plugins: [forms, typography],
};

export default config;
