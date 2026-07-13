/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--color-bg)",
        surface: {
          DEFAULT: "var(--color-surface)",
          2: "var(--color-surface-2)",
          3: "var(--color-surface-3)",
        },
        border: {
          DEFAULT: "var(--color-border)",
          light: "var(--color-border-light)",
        },
        primary: {
          DEFAULT: "#22D3EE",
          dark: "#0891B2",
          light: "#67E8F9",
          glow: "rgba(34, 211, 238, 0.15)",
        },
        secondary: {
          DEFAULT: "#818CF8",
          dark: "#6366F1",
          light: "#A5B4FC",
        },
        accent: {
          DEFAULT: "#A78BFA",
          dark: "#7C3AED",
        },
        success: {
          DEFAULT: "#34D399",
          dark: "#059669",
          light: "#6EE7B7",
          bg: "rgba(52, 211, 153, 0.1)",
        },
        warning: {
          DEFAULT: "#FBBF24",
          dark: "#D97706",
          bg: "rgba(251, 191, 36, 0.1)",
        },
        error: {
          DEFAULT: "#F87171",
          dark: "#DC2626",
          bg: "rgba(248, 113, 113, 0.1)",
        },
        text: {
          primary: "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
          muted: "var(--color-text-muted)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "Monaco", "monospace"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(34, 211, 238, 0.2)",
        "glow-sm": "0 0 10px rgba(34, 211, 238, 0.15)",
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #22D3EE, #818CF8)",
        "gradient-card":
          "linear-gradient(135deg, rgba(34, 211, 238, 0.05), rgba(129, 140, 248, 0.05))",
        "gradient-hero":
          "radial-gradient(ellipse at 20% 50%, rgba(34, 211, 238, 0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(129, 140, 248, 0.08) 0%, transparent 50%)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(34, 211, 238, 0.1)" },
          "50%": { boxShadow: "0 0 25px rgba(34, 211, 238, 0.3)" },
        },
      },
    },
  },
  plugins: [],
};
