"use client";

export default function Button({ children, variant = "primary", className = "", ...props }) {
  const base = [
    "mt-1.5 px-4 py-3 rounded-full border-4 border-ink",
    "font-fredoka text-[19px] font-bold tracking-wide cursor-pointer",
    "shadow-[0_12px_0_rgba(0,0,0,0.65),0_22px_40px_rgba(0,0,0,0.28)]",
    "transition-[transform,filter] duration-[90ms,120ms] ease-[ease,ease]",
    "hover:brightness-[1.06] hover:saturate-[1.08] hover:-translate-y-0.5 hover:rotate-[-0.4deg] hover:scale-[1.01]",
    "active:translate-y-[9px] active:rotate-0 active:scale-[0.995]",
    "active:shadow-[0_3px_0_rgba(0,0,0,0.65),0_10px_18px_rgba(0,0,0,0.18)]",
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:scale-100",
  ].join(" ");

  const variants = {
    primary: "bg-gradient-to-b from-[#9a86ff] via-[#6c4dff] to-[#5337ff] text-[#070611]",
    secondary: "bg-gradient-to-b from-white via-[#f1f1fb] to-[#dedeee] text-ink",
    danger: "bg-gradient-to-b from-red-400 via-red-500 to-red-600 text-white",
    success: "bg-gradient-to-b from-green-400 via-green-500 to-green-600 text-white",
  };

  return (
    <button className={`${base} ${variants[variant] || variants.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}
