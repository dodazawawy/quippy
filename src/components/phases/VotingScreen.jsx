"use client";
import { useState } from "react";
import Timer from "../Timer";
import Button from "../Button";

export default function VotingScreen({ state, socketId, onVote }) {
  const [selected, setSelected] = useState(null);
  const [voted, setVoted] = useState(false);

  const hasVoted = state.votes?.includes(socketId);
  const votedCount = state.votes?.length || 0;
  const totalPlayers = state.players?.length || 0;

  function handleVote(optionId) {
    if (voted || hasVoted) return;
    if (optionId === socketId) return; // can't vote own
    setSelected(optionId);
    onVote(optionId, () => setVoted(true));
  }

  const options = state.voteOptions || [];
  const myAnonId = state.myAnonId ?? null;

  return (
    <div className="animate-phase-in">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-ink/50 uppercase tracking-wider">
          Round {state.round} / {state.totalRounds} — Vote
        </span>
        <span className="text-xs font-bold text-ink/50">
          {votedCount}/{totalPlayers} voted
        </span>
      </div>

      <Timer seconds={state.timeLeft ?? 30} total={30} />

      <div className="mt-4 mb-4 p-4 bg-white/70 border-4 border-ink rounded-2xl shadow-[6px_6px_0_rgba(0,0,0,0.18)]">
        <p className="font-bold text-xl text-ink leading-snug">{state.votePrompt}</p>
      </div>

      {voted || hasVoted ? (
        <div className="text-center py-3">
          <p className="font-bungee text-quippy-purple text-lg">Vote locked in!</p>
          <p className="text-ink/60 font-semibold text-sm mt-1">
            Waiting for others... ({votedCount}/{totalPlayers})
          </p>
          <div className="flex flex-wrap gap-1.5 justify-center mt-3">
            {(state.players || []).map((p) => (
              <span
                key={p.id}
                className={[
                  "text-xs font-bold px-2 py-0.5 rounded-full border-2",
                  state.votes?.includes(p.id)
                    ? "bg-quippy-purple/20 border-quippy-purple/60 text-purple-700"
                    : "bg-white/40 border-ink/25 text-ink/50",
                ].join(" ")}
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {options.map((opt) => {
            const isOwn = myAnonId !== null && opt.id === myAnonId;
            const isSelected = selected === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => handleVote(opt.id)}
                disabled={isOwn}
                className={[
                  "w-full text-left px-4 py-3 rounded-2xl border-4 font-fredoka text-base font-semibold transition-all",
                  "shadow-[4px_4px_0_rgba(0,0,0,0.2)]",
                  isOwn
                    ? "border-ink/20 bg-white/30 text-ink/40 cursor-not-allowed"
                    : isSelected
                    ? "border-quippy-cyan bg-quippy-cyan/20 scale-[1.02] shadow-[4px_4px_0_rgba(0,0,0,0.2),0_0_0_4px_rgba(77,215,255,0.4)]"
                    : "border-ink bg-white/80 hover:bg-white hover:scale-[1.01] cursor-pointer",
                ].join(" ")}
              >
                {opt.text}
                {isOwn && <span className="ml-2 text-xs">(your answer)</span>}
              </button>
            );
          })}
          {options.length === 0 && (
            <p className="text-center text-ink/50 font-semibold py-4">No answers were submitted.</p>
          )}
        </div>
      )}
    </div>
  );
}
