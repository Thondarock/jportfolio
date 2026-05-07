import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Brand palette ──────────────────────────────────────
        background:   "#FAF8F5",   // warm off-white
        surface:      "#FFFFFF",
        "surface-warm": "#F5F0EA",
        "surface-card": "#FFFCF9",
        border:       "#E6DDD4",
        "border-strong": "#C8B8AA",

        primary:      "#111111",
        "primary-hover": "#2D2D2D",
        secondary:    "#6B6558",   // warm grey-brown
        accent:       "#C8946A",   // terracotta amber
        "accent-light": "#F0E0D0",
        "accent-dark":  "#A06D48",

        // ── Text ──────────────────────────────────────────────
        "text-primary":   "#111111",
        "text-secondary": "#6B6558",
        "text-muted":     "#9E917F",
        "text-inverse":   "#FFFFFF",

        // ── States ────────────────────────────────────────────
        error:           "#C0392B",
        "error-light":   "#FDECEA",
        success:         "#27AE60",
        "success-light": "#E8F8EF",

        // ── Legacy Stitch tokens (kept for compat) ─────────────
        "on-primary":            "#ffffff",
        "on-background":         "#111111",
        "on-surface":            "#111111",
        "on-surface-variant":    "#6B6558",
        "outline-variant":       "#E6DDD4",
        outline:                 "#C8B8AA",
        "surface-container":     "#F5F0EA",
        "surface-container-low": "#FAF8F5",
        "surface-container-lowest": "#FFFFFF",
        "surface-container-high": "#EDE5DC",
        "surface-container-highest": "#E6DDD4",
        "on-primary-container":  "#9E917F",
        "primary-container":     "#2D2D2D",
        "error-container":       "#FDECEA",
        "on-error-container":    "#C0392B",
        "secondary-container":   "#F0E0D0",
      },

      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        sans:    ["Inter", "system-ui", "sans-serif"],
        mono:    ["JetBrains Mono", "monospace"],
      },

      fontSize: {
        "display-xl": ["72px", { lineHeight: "1.05", letterSpacing: "-0.03em", fontWeight: "700" }],
        "display-lg": ["56px", { lineHeight: "1.08", letterSpacing: "-0.025em", fontWeight: "700" }],
        h1: ["48px", { lineHeight: "1.1",  letterSpacing: "-0.02em", fontWeight: "700" }],
        h2: ["36px", { lineHeight: "1.2",  letterSpacing: "-0.015em", fontWeight: "700" }],
        h3: ["26px", { lineHeight: "1.3",  letterSpacing: "-0.01em", fontWeight: "600" }],
        h4: ["20px", { lineHeight: "1.4",  letterSpacing: "-0.005em", fontWeight: "600" }],
        "body-xl": ["20px", { lineHeight: "1.7", fontWeight: "400" }],
        "body-lg": ["18px", { lineHeight: "1.7", fontWeight: "400" }],
        "body-md": ["16px", { lineHeight: "1.6", fontWeight: "400" }],
        "body-sm": ["14px", { lineHeight: "1.6", fontWeight: "400" }],
        "label-lg": ["13px", { lineHeight: "1.2", letterSpacing: "0.1em", fontWeight: "600" }],
        "label-sm": ["11px", { lineHeight: "1.2", letterSpacing: "0.12em", fontWeight: "600" }],
      },

      borderRadius: {
        sm:  "2px",
        DEFAULT: "4px",
        md:  "6px",
        lg:  "10px",
        xl:  "16px",
        "2xl": "24px",
        full: "9999px",
      },

      spacing: {
        gutter:         "32px",
        "margin-page":  "64px",
        unit:           "8px",
        "container-max": "1280px",
        "stack-xl":     "120px",
        "stack-lg":     "80px",
        "stack-md":     "48px",
        "stack-sm":     "24px",
        "stack-xs":     "12px",
      },

      maxWidth: {
        "container-max": "1280px",
        prose: "680px",
      },

      boxShadow: {
        card:    "0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.04)",
        "card-hover": "0 4px 16px rgba(0,0,0,0.08), 0 12px 32px rgba(0,0,0,0.06)",
        modal:   "0 24px 64px rgba(0,0,0,0.18)",
        nav:     "0 1px 0 #E6DDD4",
      },

      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },

      animation: {
        "fade-up":   "fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in":   "fadeIn 0.4s ease both",
        "scale-in":  "scaleIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer:     "shimmer 1.6s infinite linear",
      },
    },
  },
  plugins: [],
};

export default config;
