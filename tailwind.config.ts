import type { Config } from "tailwindcss";

// Colors are driven by CSS variables (see globals.css) so opacity modifiers like
// `bg-brand-primary/15` keep working while the palette lives in one place.
const v = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: v("primary"),
          accent: v("accent"),
          deep: v("deep"),
          lavender: v("lavender"),
          bg: v("bg"),
          white: "#FFFFFF",
          border: v("border"),
          text: v("text"),
          muted: v("muted"),
        },
      },
      fontFamily: {
        sans: ["Outfit Variable", "Outfit", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(30,42,68,0.04), 0 4px 16px -6px rgba(30,42,68,0.06)",
        pop: "0 12px 40px -8px rgba(20,65,140,0.18), 0 2px 6px rgba(20,65,140,0.06)",
        glow: "0 6px 20px -6px rgba(12,92,231,0.4)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96) translateY(4px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(100%)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-left": {
          from: { opacity: "0", transform: "translateX(24px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "slide-right": {
          from: { opacity: "0", transform: "translateX(-24px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "msg-in": {
          from: { opacity: "0", transform: "translateY(6px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        float: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(3%, -4%) scale(1.06)" },
        },
      },
      animation: {
        "fade-in": "fade-in .25s ease-out backwards",
        "fade-up": "fade-up .35s cubic-bezier(.22,1,.36,1) backwards",
        "scale-in": "scale-in .22s cubic-bezier(.22,1,.36,1) backwards",
        "slide-up": "slide-up .32s cubic-bezier(.22,1,.36,1) backwards",
        "slide-left": "slide-left .3s cubic-bezier(.22,1,.36,1) backwards",
        "slide-right": "slide-right .3s cubic-bezier(.22,1,.36,1) backwards",
        "msg-in": "msg-in .28s cubic-bezier(.22,1,.36,1) backwards",
        float: "float 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
