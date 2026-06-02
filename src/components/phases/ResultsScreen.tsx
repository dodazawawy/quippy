"use client";
import type { RoomState } from "../../types";

interface Props {
  state: RoomState;
  socketId: string | null;
}

export default function ResultsScreen({ state, socketId: _ }: Props) {
  const results = state.voteResults ?? [];

  return (
    <div className="animate-phase-in">
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="font-fredoka font-bold text-xs bg-quippy-orange text-white px-3 py-1 rounded-full border-4 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
          Round {state.round}/{state.totalRounds}
        </span>
        {state.gameMode === "quiplash" && state.currentMatchup != null && (
          <span className="font-fredoka font-bold text-xs bg-quippy-purple text-white px-3 py-1 rounded-full border-4 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
            Matchup {state.currentMatchup}/{state.totalMatchups}
          </span>
        )}
      </div>
      <div className="my-4 px-5 py-4 bg-ink rounded-2xl border-4 border-ink shadow-[6px_6px_0_rgba(0,0,0,0.35)]">
        <p className="font-fredoka font-bold text-xl text-paper leading-snug">{state.votePrompt}</p>
      </div>
      <div className="grid gap-3">
        {results.map((r, i) => (
          <div
            key={r.optionId}
            className={[
              "rounded-2xl border-4 px-4 py-3 shadow-[4px_4px_0_rgba(0,0,0,0.2)]",
              r.isQuiplash ? "border-quippy-yellow bg-quippy-yellow/10" : "border-ink/20 bg-white/50",
            ].join(" ")}
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <p className="font-fredoka font-bold text-base text-ink leading-snug flex-1">{r.text}</p>
              <span className="font-bungee text-quippy-purple text-lg shrink-0">
                {r.votes} {r.votes === 1 ? "vote" : "votes"}
              </span>
            </div>
            <p className="font-fredoka font-semibold text-xs text-ink/50 mt-1">— {r.authorName}</p>
            {r.isQuiplash && (
              <span className="inline-block mt-1.5 font-bungee text-[10px] px-2 py-0.5 rounded-full bg-quippy-yellow text-ink border-2 border-ink/30">
                QUIPLASH
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
