/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        bungee: ["Bungee", "system-ui", "sans-serif"],
        fredoka: ["Fredoka", "ui-rounded", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#0b0b12",
        paper: "#fff7e8",
        "paper-2": "#fff1d6",
        "bg-dark": "#1b1145",
        "bg-darker": "#2a1b6a",
        quippy: {
          purple: "#7c5cff",
          cyan: "#4dd7ff",
          pink: "#ff4dd8",
          yellow: "#fbbf24",
          green: "#22c55e",
        },
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "rotate(-0.4deg) translateY(0)" },
          "50%": { transform: "rotate(0.25deg) translateY(-6px)" },
        },
        "card-warp": {
          "0%, 100%": { borderRadius: "18px" },
          "50%": { borderRadius: "22px 16px 20px 18px" },
        },
        "grain-drift": {
          from: { backgroundPosition: "0 0" },
          to: { backgroundPosition: "260px 180px" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.95", transform: "scale(1) rotate(-2deg)" },
          "50%": { opacity: "1", transform: "scale(1.03) rotate(2deg)" },
        },
        "join-pop": {
          "0%": { transform: "rotate(-0.4deg) translateY(0) scale(1)" },
          "40%": { transform: "rotate(0.5deg) translateY(-8px) scale(1.02)" },
          "100%": { transform: "rotate(-0.4deg) translateY(0) scale(1)" },
        },
        "lobby-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "phase-in": {
          from: { opacity: "0", transform: "scale(0.97) translateY(8px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "timer-pulse": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.06)" },
        },
        "result-reveal": {
          from: { opacity: "0", transform: "translateX(-12px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        floaty: "floaty 3.6s ease-in-out infinite",
        "card-warp": "card-warp 6.8s ease-in-out infinite",
        "grain-drift": "grain-drift 9s linear infinite",
        twinkle: "twinkle 2.2s ease-in-out infinite",
        "join-pop": "join-pop 520ms cubic-bezier(0.2,0.9,0.2,1) 1",
        "lobby-in": "lobby-in 420ms ease-out 1",
        "phase-in": "phase-in 350ms ease-out 1",
        "timer-pulse": "timer-pulse 1s ease-in-out infinite",
        "result-reveal": "result-reveal 300ms ease-out both",
      },
    },
  },
  plugins: [],
};
