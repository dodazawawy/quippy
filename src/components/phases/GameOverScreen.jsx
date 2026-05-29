"use client";
import Button from "../Button";

const PODIUM_STYLES = [
  "border-quippy-yellow bg-gradient-to-r from-quippy-yellow/30 to-transparent scale-[1.03]",
  "border-ink/35 bg-gradient-to-r from-white/80 to-white/40",
  "border-quippy-orange/50 bg-gradient-to-r from-quippy-orange/10 to-transparent",
];

export default function GameOverScreen({ state, socketId, onRestart, onLeave }) {
  const scores = state.finalScores || [];
  const isHost = state.hostId === socketId;
  const winner = scores[0];

  return (
    <div className="animate-phase-in">
      {/* ── Big title ── */}
      <div className="text-center mb-5">
        <h2 className="font-bungee-inline text-5xl leading-none text-quippy-yellow arcade-title mb-2 animate-bounce-in">
          GAME OVER
        </h2>
        {winner && (
          <p className="font-bungee text-lg text-ink/80">
            {winner.name} wins! 🏆
          </p>
        )}
      </div>

      {/* ── Scores ── */}
      <div className="grid gap-2 mb-6">
        {scores.map((s, i) => (
          <div
            key={s.name}
            className={[
              "flex items-center gap-3 px-4 py-3 rounded-2xl border-4 shadow-[4px_4px_0_rgba(0,0,0,0.2)]",
              PODIUM_STYLES[i] || "border-ink/15 bg-white/30",
            ].join(" ")}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="font-bungee text-2xl w-9 text-center shrink-0">
              {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}
            </span>
            <span className="font-bold text-lg flex-1">{s.name}</span>
            <span className="font-bungee text-xl text-quippy-purple">{s.score} pts</span>
          </div>
        ))}
      </div>

      {/* ── Actions ── */}
      <div className="grid gap-3">
        {isHost ? (
          <Button onClick={onRestart} variant="success" className="w-full">
            Play Again ↺
          </Button>
        ) : (
          <p className="text-center text-ink/50 font-semibold text-sm blink">
            Waiting for host to start again...
          </p>
        )}
        <Button onClick={onLeave} variant="secondary" className="w-full">
          Leave Room
        </Button>
      </div>
    </div>
  );
}
