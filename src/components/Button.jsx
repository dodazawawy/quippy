"use client";

export default function Button({ children, variant = "primary", className = "", ...props }) {
  const base = [
    "px-5 py-3 rounded-2xl border-4 border-ink",
    "font-bungee text-[17px] tracking-wide cursor-pointer",
    "transition-all duration-[80ms]",
    "hover:-translate-y-1 hover:brightness-110",
    "active:translate-y-[6px]",
    "disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:brightness-100",
    "select-none",
  ].join(" ");

  const shadows = {
    primary:   "shadow-[0_8px_0_rgba(0,0,0,0.55)] active:shadow-[0_2px_0_rgba(0,0,0,0.55)]",
    secondary: "shadow-[0_8px_0_rgba(0,0,0,0.3)] active:shadow-[0_2px_0_rgba(0,0,0,0.3)]",
    danger:    "shadow-[0_8px_0_rgba(185,28,28,0.6)] active:shadow-[0_2px_0_rgba(185,28,28,0.6)]",
    success:   "shadow-[0_8px_0_rgba(21,128,61,0.6)] active:shadow-[0_2px_0_rgba(21,128,61,0.6)]",
    ghost:     "shadow-none border-ink/30",
  };

  const colors = {
    primary:   "bg-gradient-to-b from-[#9a86ff] via-[#6c4dff] to-[#5337ff] text-white",
    secondary: "bg-gradient-to-b from-white via-[#f4f4ff] to-[#e8e8f8] text-ink",
    danger:    "bg-gradient-to-b from-red-400 via-red-500 to-red-700 text-white",
    success:   "bg-gradient-to-b from-green-400 via-green-500 to-green-700 text-white",
    ghost:     "bg-white/50 text-ink/70",
  };

  return (
    <button
      className={`${base} ${shadows[variant] || shadows.primary} ${colors[variant] || colors.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
