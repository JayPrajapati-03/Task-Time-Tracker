/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        serif: ["Instrument Serif", "Georgia", "serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        cockpit: {
          bg: "var(--cockpit-bg)",
          surface: "var(--cockpit-surface)",
          raised: "var(--cockpit-raised)",
          border: "var(--cockpit-border)",
          text: "var(--cockpit-text)",
          muted: "var(--cockpit-muted)",
        },
        accent: {
          violet: "#B8421B",
          "violet-hover": "#9E3614",
          mint: "var(--accent-mint)",
          amber: "var(--accent-amber)",
          danger: "var(--accent-danger)",
        },
      },
      borderRadius: {
        cockpit: "10px",
        "cockpit-lg": "14px",
      },
      transitionDuration: {
        cockpit: "150ms",
      },
    },
  },
  plugins: [],
};
