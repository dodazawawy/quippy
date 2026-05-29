"use client";
import { useState } from "react";
import Timer from "../Timer";
import LeaveButton from "../LeaveButton";

export default function VotingScreen({ state, socketId, onVote, onLeave }) {
  const [selected, setSelected] = useState(null);
  const [voted, setVoted] = useState(false);

  const hasVoted = state.votes?.includes(socketId);
  const votedCount = state.votes?.length || 0;
  const totalPlayers = state.players?.length || 0;
  const options = state.voteOptions || [];
  const myAnonId = state.myAnonId ?? null;

  function handleVote(optionId) {
    if (voted || hasVoted) return;
    setSelected(optionId);
    onVote(optionId, () => setVoted(true));
  }

  return (
    <div className="animate-phase-in">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="font-bungee text-xs bg-quippy-pink text-white px-2.5 py-1 rounded-full border-2 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
            R{state.round}/{state.totalRounds}
          </span>
          <span className="text-xs font-bold text-ink/40 uppercase tracking-wider">Vote</span>
        </div>
        <LeaveButton onLeave={onLeave} />
      </div>

      <Timer seconds={state.timeLeft ?? 30} total={30} />

      {/* ── Prompt ── */}
      <div className="my-4 p-4 bg-ink rounded-2xl border-4 border-ink shadow-[5px_5px_0_rgba(0,0,0,0.35)]">
        <p className="font-fredoka font-bold text-xl text-paper leading-snug">{state.votePrompt}</p>
      </div>

      {voted || hasVoted ? (
        <div className="text-center py-3 animate-bounce-in">
          <span className="font-bungee text-2xl text-quippy-purple" style={{textShadow:"2px 2px 0 rgba(0,0,0,0.15)"}}>
            ✓ Vote Cast!
          </span>
          <p className="text-ink/55 font-semibold text-sm mt-2 mb-4">
            {votedCount}/{totalPlayers} voted
          </p>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {(state.players || []).map((p) => {
              const isDone = state.votes?.includes(p.id);
              return (
                <span
                  key={p.id}
                  className={[
                    "text-xs font-bold px-2.5 py-1 rounded-full border-2 transition-all",
                    isDone
                      ? "bg-quippy-purple text-white border-purple-700 shadow-[2px_2px_0_rgba(0,0,0,0.2)]"
                      : "bg-white/40 border-ink/20 text-ink/40 blink",
                  ].join(" ")}
                >
                  {isDone ? "✓ " : ""}{p.name}
                </span>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {options.map((opt, i) => {
            const isOwn = myAnonId !== null && opt.id === myAnonId;
            const isSelected = selected === opt.id;
            const letter = String.fromCharCode(65 + i); // A, B, C...

            return (
              <button
                key={opt.id}
                onClick={() => !isOwn && handleVote(opt.id)}
                disabled={isOwn}
                className={[
                  "vote-option w-full text-left rounded-2xl border-4 font-fredoka text-base font-semibold transition-all",
                  "flex items-stretch overflow-hidden",
                  isOwn
                    ? "border-ink/15 bg-ink/5 cursor-not-allowed opacity-50"
                    : isSelected
                    ? "border-quippy-cyan bg-quippy-cyan/20 shadow-[0_6px_0_rgba(0,0,0,0.25),0_0_0_4px_rgba(77,215,255,0.35)] -translate-y-0.5"
                    : "border-ink bg-white shadow-[0_6px_0_rgba(0,0,0,0.25)] hover:-translate-y-0.5 hover:shadow-[0_8px_0_rgba(0,0,0,0.25)] cursor-pointer",
                ].join(" ")}
              >
                {/* Letter badge */}
                <div className={[
                  "flex items-center justify-center w-10 shrink-0 font-bungee text-lg border-r-4 border-inherit",
                  isOwn ? "bg-ink/10 text-ink/30"
                  : isSelected ? "bg-quippy-cyan text-white"
                  : "bg-ink text-white",
                ].join(" ")}>
                  {letter}
                </div>
                <div className="px-3 py-3 flex-1">
                  <span className="leading-snug">{opt.text}</span>
                  {isOwn && <span className="ml-2 text-xs text-ink/40">(yours)</span>}
                </div>
              </button>
            );
          })}

          {options.length === 0 && (
            <p className="text-center text-ink/50 font-semibold py-6">No answers submitted — skipping...</p>
          )}
        </div>
      )}
    </div>
  );
}
