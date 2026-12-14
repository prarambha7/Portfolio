/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        night: "#06060c",
        surface: "#0e0e18",
        fg: "#f1f1f8",
        soft: "#c3c3d6",
        muted: "#8b8ba3",
        violet: "#8b5cf6",
        cyan: "#22d3ee",
        coral: "#fb7185",
      },
      animation: {
        aurora: "aurora 18s ease-in-out infinite alternate",
        marquee: "marquee 30s linear infinite",
        gradient: "gradient 6s ease infinite",
        float: "float 6s ease-in-out infinite",
        "spin-slow": "spin 9s linear infinite",
      },
      keyframes: {
        aurora: {
          "0%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(8vw,6vh,0) scale(1.2)" },
          "100%": { transform: "translate3d(-6vw,10vh,0) scale(0.9)" },
        },
        marquee: { to: { transform: "translateX(-50%)" } },
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
    },
  },
  plugins: [],
}
