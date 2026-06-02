"use client";
import { ButtonHTMLAttributes } from "react";
import { playClick } from "../lib/sounds";
import type { ButtonVariant } from "../types";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export default function Button({ children, variant = "primary", className = "", onClick, ...props }: ButtonProps) {
  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    playClick();
    onClick?.(e);
  }

  const base = [
    "px-5 py-3 rounded-full border-4 border-ink",
    "font-fredoka font-bold text-[19px] tracking-[0.4px] cursor-pointer",
    "transition-[transform,filter,box-shadow] duration-[90ms]",
    "hover:-translate-y-0.5 hover:rotate-[-0.4deg] hover:scale-[1.01] hover:brightness-[1.06] hover:saturate-[1.08]",
    "active:translate-y-[9px] active:rotate-0 active:scale-[0.995]",
    "disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:rotate-0 disabled:hover:scale-100 disabled:hover:brightness-100",
    "select-none",
  ].join(" ");

  const shadows: Record<ButtonVariant, string> = {
    primary:   "shadow-[0_12px_0_rgba(0,0,0,0.65),0_22px_40px_rgba(0,0,0,0.28)] active:shadow-[0_3px_0_rgba(0,0,0,0.65),0_10px_18px_rgba(0,0,0,0.18)]",
    secondary: "shadow-[0_10px_0_rgba(0,0,0,0.35),0_18px_32px_rgba(0,0,0,0.20)] active:shadow-[0_3px_0_rgba(0,0,0,0.35),0_8px_14px_rgba(0,0,0,0.14)]",
    danger:    "shadow-[0_10px_0_rgba(185,28,28,0.7),0_18px_32px_rgba(0,0,0,0.22)] active:shadow-[0_3px_0_rgba(185,28,28,0.7),0_8px_14px_rgba(0,0,0,0.16)]",
    success:   "shadow-[0_10px_0_rgba(21,128,61,0.7),0_18px_32px_rgba(0,0,0,0.22)] active:shadow-[0_3px_0_rgba(21,128,61,0.7),0_8px_14px_rgba(0,0,0,0.16)]",
    ghost:     "shadow-none border-ink/30",
  };

  const colors: Record<ButtonVariant, string> = {
    primary:   "bg-[#7c5cff] text-[#070611]",
    secondary: "bg-[#f0f0f8] text-ink",
    danger:    "bg-red-500 text-white",
    success:   "bg-green-500 text-white",
    ghost:     "bg-white/50 text-ink/70",
  };

  return (
    <button
      className={`${base} ${shadows[variant]} ${colors[variant]} ${className}`}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}
