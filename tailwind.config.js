/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        bungee: ["Bungee", "system-ui", "sans-serif"],
        "bungee-inline": ["Bungee Inline", "Bungee", "system-ui", "sans-serif"],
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
          orange: "#f97316",
        },
      },
      keyframes: {
        floaty: {
          "0%":   { transform: "rotate(-0.4deg) translateY(0px)   skewX(0deg)    skewY(0deg)" },
          "20%":  { transform: "rotate(-0.1deg) translateY(-3px)  skewX(0.25deg) skewY(0.1deg)" },
          "40%":  { transform: "rotate(0.3deg)  translateY(-6px)  skewX(-0.2deg) skewY(0.15deg)" },
          "60%":  { transform: "rotate(0.1deg)  translateY(-7px)  skewX(0.15deg) skewY(-0.1deg)" },
          "80%":  { transform: "rotate(-0.2deg) translateY(-4px)  skewX(-0.3deg) skewY(0.05deg)" },
          "100%": { transform: "rotate(-0.4deg) translateY(0px)   skewX(0deg)    skewY(0deg)" },
        },
        "card-warp": {
          "0%, 100%": { borderRadius: "18px" },
          "25%": { borderRadius: "26px 12px 24px 14px" },
          "50%": { borderRadius: "14px 26px 12px 24px" },
          "75%": { borderRadius: "22px 14px 26px 12px" },
        },
        "card-breathe": {
          "0%, 100%": { boxShadow: "10px 10px 0 rgba(0,0,0,0.55), 0 18px 55px rgba(0,0,0,0.35)" },
          "50%": { boxShadow: "15px 20px 0 rgba(0,0,0,0.48), 0 32px 80px rgba(0,0,0,0.28)" },
        },
        stamp: {
          "0%":   { transform: "scale(2.8) rotate(-8deg)", opacity: "0" },
          "55%":  { transform: "scale(0.88) rotate(2deg)", opacity: "1" },
          "80%":  { transform: "scale(1.04) rotate(-0.5deg)" },
          "100%": { transform: "scale(1) rotate(0)", opacity: "1" },
        },
        "player-join": {
          "0%":   { transform: "translateY(22px) scale(0.72)", opacity: "0" },
          "60%":  { transform: "translateY(-5px) scale(1.05)", opacity: "1" },
          "100%": { transform: "translateY(0) scale(1)", opacity: "1" },
        },
        "grain-drift": {
          from: { backgroundPosition: "0 0" },
          to: { backgroundPosition: "260px 180px" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.92", transform: "scale(1) rotate(-0.6deg)" },
          "50%": { opacity: "1", transform: "scale(1.04) rotate(0.8deg)" },
        },
        "join-pop": {
          "0%": { transform: "rotate(-0.4deg) translateY(0) scale(1)" },
          "40%": { transform: "rotate(0.5deg) translateY(-10px) scale(1.03)" },
          "100%": { transform: "rotate(-0.4deg) translateY(0) scale(1)" },
        },
        "lobby-in": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "phase-in": {
          from: { opacity: "0", transform: "scale(0.96) translateY(10px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "timer-pulse": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.08)" },
        },
        "result-reveal": {
          from: { opacity: "0", transform: "translateX(-14px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "bounce-in": {
          "0%":   { transform: "scale(0.15) rotate(-18deg)", opacity: "0" },
          "55%":  { transform: "scale(1.20) rotate(5deg)",  opacity: "1" },
          "80%":  { transform: "scale(0.93) rotate(-1deg)" },
          "100%": { transform: "scale(1) rotate(0deg)",     opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "shake": {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-6px)" },
          "40%": { transform: "translateX(6px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(4px)" },
        },
        "rainbow-border": {
          "0%": { borderColor: "#ff4dd8" },
          "25%": { borderColor: "#4dd7ff" },
          "50%": { borderColor: "#fbbf24" },
          "75%": { borderColor: "#7c5cff" },
          "100%": { borderColor: "#ff4dd8" },
        },
      },
      animation: {
        floaty: "floaty 4.2s ease-in-out infinite",
        "card-warp": "card-warp 3.2s ease-in-out infinite",
        "card-breathe": "card-breathe 4.2s ease-in-out infinite",
        stamp: "stamp 0.38s cubic-bezier(0.2,0.9,0.2,1) both",
        "player-join": "player-join 360ms cubic-bezier(0.2,0.9,0.2,1) both",
        "grain-drift": "grain-drift 9s linear infinite",
        twinkle: "twinkle 2.2s ease-in-out infinite",
        "join-pop": "join-pop 520ms cubic-bezier(0.2,0.9,0.2,1) 1",
        "lobby-in": "lobby-in 420ms ease-out 1",
        "phase-in": "phase-in 350ms ease-out 1",
        "timer-pulse": "timer-pulse 1s ease-in-out infinite",
        "result-reveal": "result-reveal 300ms ease-out both",
        "bounce-in": "bounce-in 500ms cubic-bezier(0.2,0.9,0.2,1) both",
        "slide-up": "slide-up 400ms ease-out both",
        "shake": "shake 400ms ease-in-out",
        "rainbow-border": "rainbow-border 2s linear infinite",
      },
    },
  },
  plugins: [],
};
