"use client";
import Button from "../Button";
import type { RoomState } from "../../types";

const PODIUM_HEIGHTS = ["h-20", "h-28", "h-16"]; // 2nd, 1st, 3rd

interface Props {
  state: RoomState;
  socketId: string | null;
  onRestart: () => void;
  onLeave: () => void;
}

export default function GameOverScreen({ state, socketId, onRestart, onLeave }: Props) {
  const scores = state.finalScores || [];
  const isHost = state.hostId === socketId;
  const winner = scores[0];
  const myName = (state.players || []).find((p) => p.id === socketId)?.name;
  const iWon = winner && myName && winner.name === myName;

  // Podium order: 2nd (left), 1st (center), 3rd (right)
  const podium = [scores[1], scores[0], scores[2]];
  const podiumRanks = [2, 1, 3];
  const podiumColors = [
    "bg-white/60 border-ink/30",
    "bg-quippy-yellow/20 border-quippy-yellow",
    "bg-white/40 border-ink/20",
  ];
  const podiumNameSize = ["text-sm", "text-base", "text-sm"];
  const podiumScoreSize = ["text-base", "text-xl", "text-base"];

  return (
    <div className="animate-phase-in">
      {/* ── Big title ── */}
      <div className="text-center mb-5">
        <h2 className="font-bungee-inline text-5xl leading-none text-quippy-yellow arcade-title mb-2 animate-bounce-in wobble-text">
          {iWon ? "YOU WON" : "GAME OVER"}
        </h2>
        {winner && !iWon && (
          <p className="font-fredoka font-bold text-lg text-ink/80">
            {winner.name} wins!
          </p>
        )}
      </div>

      {/* ── Podium top 3 ── */}
      {scores.length >= 1 && (
        <div className="flex items-end justify-center gap-2 mb-5">
          {podium.map((s, col) => {
            if (!s) return <div key={col} className="w-[100px]" />;
            const rank = podiumRanks[col];
            const isFirst = rank === 1;
            return (
              <div key={col} className="flex flex-col items-center gap-1.5">
                <span className={["font-bungee leading-none", isFirst ? "text-2xl text-quippy-yellow" : "text-base text-ink/55"].join(" ")}>
                  #{rank}
                </span>
                <div className={[
                  "border-4 rounded-2xl px-3 py-2.5 text-center shadow-[4px_4px_0_rgba(0,0,0,0.18)]",
                  isFirst ? "w-[128px]" : "w-[106px]",
                  podiumColors[col],
                ].join(" ")}
                  style={{ animationDelay: `${col * 80}ms` }}
                >
                  <p className={["font-fredoka font-bold text-ink truncate", podiumNameSize[col]].join(" ")}>{s.name}</p>
                  <p className={["font-bungee text-quippy-purple", podiumScoreSize[col]].join(" ")}>{s.score}</p>
                  <p className="font-fredoka text-[10px] text-ink/40">pts</p>
                </div>
                {/* Podium block */}
                <div className={[
                  "rounded-t-lg border-4 border-b-0 border-ink/30 bg-ink/10",
                  isFirst ? "w-[128px]" : "w-[106px]",
                  PODIUM_HEIGHTS[col],
                ].join(" ")} />
              </div>
            );
          })}
        </div>
      )}

      {/* ── 4th+ below the podium ── */}
      {scores.length > 3 && (
        <ul className="grid gap-2 mb-5 p-0 list-none mx-1">
          {scores.slice(3).map((s, i) => (
            <li
              key={s.name}
              className="player-row"
              style={{ animationDelay: `${(i + 3) * 80}ms` }}
            >
              <span className="font-bungee text-xl w-9 text-center shrink-0 text-ink/50">#{i + 4}</span>
              <span className="font-fredoka font-bold text-base flex-1 text-ink">{s.name}</span>
              <span className="font-bungee text-quippy-purple">{s.score} pts</span>
            </li>
          ))}
        </ul>
      )}

      {/* ── Actions ── */}
      <div className="grid gap-3 mx-1">
        {isHost ? (
          <Button onClick={onRestart} variant="success" className="w-full">
            Play Again ↺
          </Button>
        ) : (
          <p className="font-fredoka font-semibold text-center text-ink/50 text-sm blink">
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
