"use client";
import { useState } from "react";

interface LeaveButtonProps {
  onLeave: () => void;
}

export default function LeaveButton({ onLeave }: LeaveButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-2 justify-end">
        <span className="text-xs font-bold text-ink/60">Leave game?</span>
        <button
          onClick={onLeave}
          className="font-fredoka font-bold text-xs px-3 py-1.5 rounded-full border-4 border-red-500 bg-red-100 text-red-700 hover:bg-red-200 transition-colors shadow-[0_4px_0_rgba(185,28,28,0.4)]"
        >
          Yes, leave
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="text-xs font-bold px-3 py-1.5 rounded-xl border-2 border-ink/30 bg-white/60 text-ink/60 hover:bg-white/80 transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex items-center gap-1 font-fredoka font-bold text-xs text-ink/40 hover:text-red-500 transition-colors py-1"
      title="Leave game"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
        <polyline points="16 17 21 12 16 7"/>
        <line x1="21" y1="12" x2="9" y2="12"/>
      </svg>
      Leave
    </button>
  );
}
