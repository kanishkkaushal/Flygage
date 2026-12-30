/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        display: ['"Montserrat"', "system-ui", "-apple-system", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        midnight: {
          DEFAULT: "#101D35",
          deep: "#0A1324",
          soft: "#182947",
        },
        navy: {
          50: "#EEF2F7",
          100: "#D5DFEB",
          200: "#ACC0D7",
          300: "#7DA0C3",
          400: "#4D739B",
          500: "#263D5B",
          600: "#1E324D",
          700: "#16273E",
          800: "#101D35",
          900: "#0A1324",
        },
        gold: {
          50: "#FBF8F1",
          100: "#F4EBD7",
          200: "#E8D5AD",
          300: "#DEC48E",
          400: "#D6B77A",
          500: "#C5A059",
          600: "#A8843D",
          700: "#8A6A2F",
          800: "#6B5224",
        },
        ivory: {
          DEFAULT: "#F8F5ED",
          deep: "#EFEADE",
          line: "#E2DACB",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 240ms cubic-bezier(.16, 1, .3, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
