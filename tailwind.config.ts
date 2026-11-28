import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#6F4B83",
          deep: "#35283D",
          lavender: "#F3EDF7",
          bg: "#F8F7FA",
          white: "#FFFFFF",
          border: "#E8DFEE",
          text: "#25212A",
          muted: "#77717D",
        },
      },
      fontFamily: {
        sans: ["Outfit Variable", "Outfit", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(53,40,61,0.04)",
        pop: "0 6px 20px rgba(53,40,61,0.10)",
      },
    },
  },
  plugins: [],
};
export default config;
