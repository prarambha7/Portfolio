/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        cream: "#f5f0e8",
        ink: "#0f0f0f",
        "ink-light": "#3a3a3a",
        accent: "#d4542a",
        border: "#d6d0c4",
        muted: "#7a7468",
      },
    },
  },
  plugins: [],
}