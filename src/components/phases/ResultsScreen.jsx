"use client";

export default function ResultsScreen({ state, socketId, onPause, onResume }) {
  const results = state.voteResults || [];

  return (
    <div className="animate-phase-in">
      {/* ── Header ── */}
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="font-fredoka font-bold text-xs bg-quippy-orange text-white px-3 py-1 rounded-full border-4 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
          Round {state.round}/{state.totalRounds}
        </span>
        {state.gameMode === "quiplash" && state.currentMatchup != null && (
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
      {/* ── Prompt ── */}
      <div className="my-4 px-5 py-4 bg-ink rounded-2xl border-4 border-ink shadow-[6px_6px_0_rgba(0,0,0,0.35)]">
        <p className="font-fredoka font-bold text-xl text-paper leading-snug">{state.votePrompt}</p>
      </div>

      <div className="grid gap-3">
        {results.map((r, i) => (
          <div
            key={r.optionId}
            className={[
              "result-item animate-result-reveal rounded-2xl border-4 overflow-hidden shadow-[6px_6px_0_rgba(0,0,0,0.18)]",
              i === 0 && r.votes > 0
                ? "border-quippy-yellow"
                : "border-ink/55",
            ].join(" ")}
          >
            {/* Answer + vote count */}
            <div className={[
              "flex items-stretch",
              i === 0 && r.votes > 0 ? "bg-quippy-yellow/15" : "bg-white/55",
            ].join(" ")}>
              <div className="flex-1 px-4 py-3">
                <p className="font-fredoka font-bold text-base text-ink leading-snug">{r.text}</p>
              </div>
              <div className="flex flex-col items-center justify-center px-4 border-l-4 border-inherit min-w-[64px] bg-white/40">
                <span className="font-bungee text-2xl text-ink leading-none">{r.votes}</span>
                <span className="font-fredoka font-bold text-[10px] text-ink/50 uppercase">{r.votes === 1 ? "vote" : "votes"}</span>
              </div>
            </div>

            {/* Author + points */}
            <div className="flex items-center gap-2 px-4 py-2 bg-ink/5 border-t-4 border-inherit flex-wrap">
              <span className="font-fredoka font-bold text-xs text-ink/70">by {r.authorName}</span>
              {r.isQuiplash && (
                <span className="font-bungee text-xs bg-quippy-pink text-white border-4 border-ink/40 rounded-full px-2 py-0.5 shadow-[2px_2px_0_rgba(0,0,0,0.2)]">
                  QUIPLASH!
                </span>
              )}
              {r.points > 0 && (
                <span className="ml-auto font-bungee text-quippy-green text-sm score-pop">
                  +{r.points}
                </span>
              )}
              {r.voters.length > 0 && (
                <span className="w-full font-fredoka text-[10px] text-ink/45 mt-0.5">
                  voted by {r.voters.join(", ")}
                </span>
              )}
            </div>
          </div>
        ))}

        {results.length === 0 && (
          <p className="font-fredoka font-semibold text-center text-ink/50 py-6">No answers this round.</p>
        )}
      </div>
    </div>
  );
}
