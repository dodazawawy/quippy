"use client";
import Timer from "../Timer";

export default function ResultsScreen({ state }) {
  const results = state.voteResults || [];

  return (
    <div className="animate-phase-in">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-ink/50 uppercase tracking-wider">
          Round {state.round} / {state.totalRounds} — Results
        </span>
      </div>

      <Timer seconds={state.timeLeft ?? 8} total={8} />

      <div className="mt-4 mb-4 p-3 bg-white/70 border-4 border-ink rounded-2xl shadow-[6px_6px_0_rgba(0,0,0,0.18)]">
        <p className="font-bold text-lg text-ink leading-snug">{state.votePrompt}</p>
      </div>

      <div className="grid gap-3">
        {results.map((r, i) => (
          <div
            key={r.optionId}
            className={[
              "result-item animate-result-reveal px-4 py-3 rounded-2xl border-4 shadow-[4px_4px_0_rgba(0,0,0,0.18)]",
              i === 0 && r.votes > 0 ? "border-quippy-yellow bg-quippy-yellow/15" : "border-ink/40 bg-white/60",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="font-semibold text-ink text-base leading-snug">{r.text}</p>
              <div className="flex flex-col items-end shrink-0">
                <span className="font-bungee text-xl text-ink/80">
                  {r.votes} {r.votes === 1 ? "vote" : "votes"}
                </span>
                {r.points > 0 && (
                  <span className="text-xs font-bold text-quippy-green">+{r.points} pts</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-ink/60">by {r.authorName}</span>
              {r.isQuiplash && (
                <span className="text-xs bg-quippy-pink text-white border-2 border-ink/50 rounded-full px-2 py-0.5 font-bold">
                  QUIPLASH!
                </span>
              )}
              {r.voters.length > 0 && (
                <span className="text-xs text-ink/50">
                  ← voted by {r.voters.join(", ")}
                </span>
              )}
            </div>
          </div>
        ))}
        {results.length === 0 && (
          <p className="text-center text-ink/50 font-semibold py-4">No answers this round.</p>
        )}
      </div>
    </div>
  );
}
