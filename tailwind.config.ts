import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(220 20% 8%)",
        foreground: "hsl(220 17% 97%)",
        card: "hsl(222 18% 12%)",
        muted: "hsl(223 15% 18%)",
        border: "hsl(221 13% 24%)",
        primary: "hsl(34 86% 62%)",
        secondary: "hsl(199 82% 61%)",
        accent: "hsl(146 68% 52%)",
        destructive: "hsl(0 84% 60%)"
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem"
      },
      boxShadow: {
        soft: "0 10px 40px rgba(0, 0, 0, 0.25)"
      },
      backgroundImage: {
        grid: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)"
      }
    }
  },
  plugins: []
}

export default config
