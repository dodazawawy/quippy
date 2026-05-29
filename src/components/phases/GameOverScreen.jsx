"use client";
import Button from "../Button";

export default function GameOverScreen({ state, socketId, onRestart, onLeave }) {
  const scores = state.finalScores || [];
  const isHost = state.hostId === socketId;
  const winner = scores[0];

  return (
    <div className="animate-phase-in text-center">
      <h2 className="font-bungee text-4xl mb-1 rotate-[-1deg]">Game Over!</h2>
      {winner && (
        <p className="text-ink/80 font-bold text-lg mb-5">
          {winner.name} wins with {winner.score} points!
        </p>
      )}

      <div className="grid gap-2 mb-6">
        {scores.map((s, i) => (
          <div
            key={s.name}
            className={[
              "flex items-center gap-3 px-4 py-3 rounded-2xl border-4 shadow-[4px_4px_0_rgba(0,0,0,0.18)]",
              i === 0 ? "border-quippy-yellow bg-quippy-yellow/15 scale-[1.02]" : "border-ink/40 bg-white/55",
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

      <div className="grid gap-3">
        {isHost && (
          <Button onClick={onRestart} variant="success">Play Again</Button>
        )}
        <Button onClick={onLeave} variant="secondary">Leave Room</Button>
      </div>

      {!isHost && (
        <p className="text-ink/50 font-semibold text-sm mt-3">Waiting for host to start again...</p>
      )}
    </div>
  );
}
