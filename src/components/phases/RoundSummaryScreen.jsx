"use client";
import Timer from "../Timer";

export default function RoundSummaryScreen({ state }) {
  const scores = state.roundScores || [];
  const isLastRound = state.round >= state.totalRounds;

  return (
    <div className="animate-phase-in text-center">
      <h2 className="font-bungee text-3xl mb-1">
        {isLastRound ? "Final Round Done!" : `Round ${state.round} Over!`}
      </h2>
      <p className="text-ink/60 font-semibold mb-4 text-sm">
        {isLastRound ? "Tallying final scores..." : "Here's where everyone stands..."}
      </p>

      <Timer seconds={state.timeLeft ?? 8} total={8} />

      <div className="mt-5 grid gap-2">
        {scores.map((s, i) => (
          <div
            key={s.name}
            className={[
              "flex items-center gap-3 px-4 py-3 rounded-2xl border-4 shadow-[4px_4px_0_rgba(0,0,0,0.18)]",
              i === 0 ? "border-quippy-yellow bg-quippy-yellow/15" : "border-ink/40 bg-white/55",
            ].join(" ")}
          >
            <span className="font-bungee text-2xl text-ink/50 w-8 text-center">
              {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}
            </span>
            <span className="font-bold text-lg flex-1 text-left">{s.name}</span>
            <span className="font-bungee text-xl text-quippy-purple">{s.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
