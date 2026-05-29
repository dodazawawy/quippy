"use client";
import Timer from "../Timer";
import LeaveButton from "../LeaveButton";

export default function RoundSummaryScreen({ state, onLeave }) {
  const scores = state.roundScores || [];
  const isLastRound = state.round >= state.totalRounds;

  return (
    <div className="animate-phase-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bungee text-2xl leading-tight">
          {isLastRound ? "Final Scores" : `Round ${state.round} Done!`}
        </h2>
        <LeaveButton onLeave={onLeave} />
      </div>

      <Timer seconds={state.timeLeft ?? 8} total={8} />

      <p className="text-ink/55 font-semibold text-sm mt-3 mb-4 text-center">
        {isLastRound ? "Tallying final scores..." : "Next round coming up..."}
      </p>

      <div className="grid gap-2">
        {scores.map((s, i) => (
          <div
            key={s.name}
            className={[
              "flex items-center gap-3 px-4 py-3 rounded-2xl border-4 shadow-[4px_4px_0_rgba(0,0,0,0.2)]",
              i === 0
                ? "border-quippy-yellow bg-gradient-to-r from-quippy-yellow/25 to-transparent"
                : i === 1
                ? "border-ink/30 bg-white/60"
                : "border-ink/20 bg-white/40",
            ].join(" ")}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="font-bungee text-2xl w-9 text-center shrink-0">
              {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}
            </span>
            <span className="font-bold text-lg flex-1">{s.name}</span>
            <span className="font-bungee text-xl text-quippy-purple">{s.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
