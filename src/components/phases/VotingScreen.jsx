"use client";
import { useState } from "react";
import PromptText from "../PromptText";

export default function VotingScreen({ state, socketId, onVote, onPause, onResume }) {
  const [selected, setSelected] = useState(null);
  const [voted, setVoted] = useState(false);

  const hasVoted = state.votes?.includes(socketId);
  const votedCount = state.votes?.length || 0;
  const totalPlayers = state.players?.length || 0;
  const options = state.voteOptions || [];
  const myAnonId = state.myAnonId ?? null;
  const isQuiplash = state.gameMode === "quiplash";
  const votingTotal = state.votingTimerTotal ?? 30;

  function handleVote(optionId) {
    if (voted || hasVoted) return;
    setSelected(optionId);
    onVote(optionId, () => setVoted(true));
  }

  return (
    <div className="animate-phase-in">
      {/* ── Header ── */}
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="font-fredoka font-bold text-xs bg-quippy-pink text-white px-3 py-1 rounded-full border-4 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
          Round {state.round}/{state.totalRounds}
        </span>
        {isQuiplash && (
          <span className="font-fredoka font-bold text-xs bg-quippy-purple text-white px-3 py-1 rounded-full border-4 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
            Matchup {state.currentMatchup}/{state.totalMatchups}
          </span>
        )}
        {state.hostId === socketId && (
          <button
            onClick={state.paused ? onResume : onPause}
            className="font-bungee text-[11px] px-2.5 py-1 rounded-full border-4 border-ink bg-ink text-paper shadow-[2px_2px_0_rgba(0,0,0,0.4)] hover:bg-ink/80 transition-colors"
          >
            {state.paused ? "RESUME" : "PAUSE"}
          </button>
        )}
      </div>
      {/* ── Quiplash contestant banner ── */}
      {isQuiplash && state.matchupPlayerNames?.length > 0 && (
        <div className="my-3 flex items-center justify-center gap-1.5 flex-wrap">
          {state.matchupPlayerNames.map((name, i) => (
            <span key={name} className="flex items-center gap-1.5">
              {i > 0 && (
                <span className="font-bungee text-sm text-quippy-pink">VS</span>
              )}
              <span className="player-row py-1.5 px-4 font-fredoka font-bold text-sm text-ink">
                {name}
              </span>
            </span>
          ))}
        </div>
      )}

      {/* ── Prompt ── */}
      <div className="my-4 px-5 py-4 bg-ink rounded-2xl border-4 border-ink shadow-[6px_6px_0_rgba(0,0,0,0.35)]">
        <PromptText text={state.votePrompt} className="font-fredoka font-bold text-xl text-paper leading-snug" />
      </div>

      {voted || hasVoted ? (
        <div className="text-center py-3">
          <span className="inline-block animate-stamp font-bungee text-3xl text-quippy-purple" style={{ textShadow: "3px 3px 0 rgba(0,0,0,0.2)" }}>
            VOTE CAST
          </span>
          <p className="font-fredoka font-semibold text-ink/55 text-sm mt-2 mb-4">
            {votedCount}/{totalPlayers} voted
          </p>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {(state.players || []).map((p) => {
              const isDone = state.votes?.includes(p.id);
              return (
                <span
                  key={p.id}
                  className={[
                    "font-fredoka font-bold text-xs px-3 py-1 rounded-full border-4 transition-all",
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
            const letter = String.fromCharCode(65 + i);

            return (
              <button
                key={opt.id}
                onClick={() => !isOwn && handleVote(opt.id)}
                disabled={isOwn}
                className={[
                  "vote-option w-full text-left font-fredoka font-semibold text-base transition-all",
                  "flex items-stretch overflow-hidden rounded-2xl border-4",
                  isOwn
                    ? "border-ink/15 bg-ink/5 cursor-not-allowed opacity-50"
                    : isSelected
                    ? "border-quippy-cyan bg-quippy-cyan/20 shadow-[0_6px_0_rgba(0,0,0,0.25)] -translate-y-0.5"
                    : "border-ink/55 bg-white/55 shadow-[6px_6px_0_rgba(0,0,0,0.18)] hover:-translate-y-0.5 hover:shadow-[7px_7px_0_rgba(0,0,0,0.2)] cursor-pointer",
                ].join(" ")}
              >
                <div className={[
                  "flex items-center justify-center w-10 shrink-0 font-bungee text-lg border-r-4 border-inherit",
                  isOwn ? "bg-ink/10 text-ink/30"
                    : isSelected ? "bg-quippy-cyan text-white"
                    : "bg-ink/80 text-white",
                ].join(" ")}>
                  {letter}
                </div>
                <div className="px-3 py-3 flex-1 text-ink">
                  <span className="leading-snug">{opt.text}</span>
                  {isOwn && <span className="ml-2 text-xs text-ink/40 font-normal">(yours)</span>}
                </div>
              </button>
            );
          })}

          {options.length === 0 && (
            <p className="font-fredoka font-semibold text-center text-ink/50 py-6">No answers submitted — skipping...</p>
          )}
        </div>
      )}
    </div>
  );
}
