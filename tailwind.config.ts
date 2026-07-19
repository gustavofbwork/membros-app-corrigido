import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Aetheric Dark - Surfaces
        surface: "#0d112a",
        "surface-dim": "#0d112a",
        "surface-bright": "#343752",
        "surface-container-lowest": "#080c25",
        "surface-container-low": "#161a33",
        "surface-container": "#1a1e37",
        "surface-container-high": "#242842",
        "surface-container-highest": "#2f334e",
        charcoal: "#141829",
        
        // Aetheric Dark - On-Surface
        "on-surface": "#dee0ff",
        "on-surface-variant": "#c7c4d7",
        
        // Aetheric Dark - Primary (Indigo)
        primary: "#c0c1ff",
        "on-primary": "#1000a9",
        "primary-container": "#8083ff",
        "on-primary-container": "#0d0096",
        
        // Aetheric Dark - Secondary (Pink)
        secondary: "#ffb0cd",
        "on-secondary": "#640039",
        "secondary-container": "#aa0266",
        
        // Aetheric Dark - Tertiary (Green)
        tertiary: "#4ae176",
        "on-tertiary": "#003915",
        "tertiary-container": "#00a74b",
        
        // Aetheric Dark - Error
        error: "#ffb4ab",
        "on-error": "#690005",
        
        // Aetheric Dark - Premium (Amber)
        "premium-amber": "#f59e0b",
        
        // Utilities
        outline: "#908fa0",
        "outline-variant": "#464554",
        "inverse-surface": "#dee0ff",
        "inverse-on-surface": "#2b2f49",

        // Legacy aliases — old "ink"/"brass" classes still used across the
        // admin pages now resolve to Aetheric Dark tones automatically.
        ink: {
          950: "#0d112a",
          900: "#1a1e37",
          800: "#141829",
          700: "#464554",
          600: "#c7c4d7",
        },
        brass: {
          400: "#c0c1ff",
          500: "#c0c1ff",
          600: "#8083ff",
        },
        bone: "#dee0ff",
      },
      fontFamily: {
        inter: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-display)", "serif"],
      },
      fontSize: {
        "headline-lg": ["24px", { lineHeight: "32px", fontWeight: "700", letterSpacing: "-0.02em" }],
        "headline-md": ["18px", { lineHeight: "24px", fontWeight: "700" }],
        "title-sm": ["15px", { lineHeight: "20px", fontWeight: "600", letterSpacing: "0.3px" }],
        "label-caps": ["13px", { lineHeight: "16px", fontWeight: "600", letterSpacing: "1px" }],
        "body-md": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "body-sm": ["12px", { lineHeight: "16px", fontWeight: "500" }],
        "nav-label": ["11px", { lineHeight: "14px", fontWeight: "400" }],
      },
      borderRadius: {
        "glass": "0.5rem",
        "button": "0.5rem",
        "card": "0.75rem",
        "lg": "1rem",
        "xl": "1.5rem",
      },
      backdropBlur: {
        glass: "12px",
      },
      letterSpacing: {
        widest2: "0.28em",
      },
    },
  },
  plugins: [],
};

export default config;
