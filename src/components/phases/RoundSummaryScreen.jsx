"use client";

export default function RoundSummaryScreen({ state, socketId, onPause, onResume }) {
  const scores = state.roundScores || [];
  const isLastRound = state.round >= state.totalRounds;

  return (
    <div className="animate-phase-in">
      <div className="flex items-center gap-2 flex-wrap mb-4">
        <h2 className="font-bungee text-[22px] leading-tight tracking-[0.4px]">
          {isLastRound ? "Final Scores" : `Round ${state.round} Done!`}
        </h2>
        {state.hostId === socketId && (
          <button
            onClick={state.paused ? onResume : onPause}
            className="font-bungee text-[11px] px-2.5 py-1 rounded-full border-4 border-ink bg-ink text-paper shadow-[2px_2px_0_rgba(0,0,0,0.4)] hover:bg-ink/80 transition-colors"
          >
            {state.paused ? "RESUME" : "PAUSE"}
          </button>
        )}
      </div>
      <p className="font-fredoka font-semibold text-ink/55 text-sm mt-3 mb-4 text-center">
        {isLastRound ? "Tallying final scores..." : "Next round coming up..."}
      </p>

      <ul className="grid gap-2 p-0 list-none">
        {scores.map((s, i) => (
          <li
            key={s.name}
            className={[
              "player-row",
              i === 0 ? "border-quippy-yellow bg-quippy-yellow/15" : "",
            ].join(" ")}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="font-bungee text-2xl w-9 text-center shrink-0">
              #{i + 1}
            </span>
            <span className="font-fredoka font-bold text-lg flex-1 text-ink">{s.name}</span>
            <span className="font-bungee text-xl text-quippy-purple">{s.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
