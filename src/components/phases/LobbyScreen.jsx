"use client";
import Button from "../Button";

export default function LobbyScreen({ state, socketId, onStart, onLeave, error }) {
  const isHost = state.hostId === socketId;
  const playerCount = state.players?.length || 0;
  const canStart = isHost && playerCount >= 2;

  return (
    <div className="animate-lobby-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="font-bungee text-[22px] tracking-wide m-0">Lobby</h2>
        <div className="text-sm font-bold text-ink/75 border-[3px] border-ink/40 rounded-full px-3 py-1.5 bg-white/60">
          Room: <span className="font-bungee tracking-widest text-ink">{state.roomCode}</span>
        </div>
      </div>

      {/* Player list */}
      <ul className="grid gap-2 mb-4" aria-label="Players">
        {(state.players || []).map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-2 px-3 py-2.5 border-4 border-ink/55 rounded-2xl bg-white/55 shadow-[6px_6px_0_rgba(0,0,0,0.18)]"
          >
            <span className="font-extrabold">
              {p.name}
              {!p.connected && <span className="ml-2 text-xs text-red-500 font-normal">(disconnected)</span>}
            </span>
            <div className="flex items-center gap-1.5">
              {p.isHost && (
                <span className="text-xs bg-quippy-yellow border-[3px] border-ink/65 rounded-full px-2 py-0.5 shadow-[3px_3px_0_rgba(0,0,0,0.18)] font-bold">
                  HOST
                </span>
              )}
              {p.id === socketId && !p.isHost && (
                <span className="text-xs bg-quippy-cyan border-[3px] border-ink/65 rounded-full px-2 py-0.5 shadow-[3px_3px_0_rgba(0,0,0,0.18)] font-bold">
                  YOU
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>

      {playerCount < 2 && (
        <p className="text-ink/65 font-semibold text-sm mb-3">
          Waiting for at least 2 players...
        </p>
      )}

      {error && (
        <p className="text-red-600 font-bold text-sm mb-3" role="alert">{error}</p>
      )}

      {isHost ? (
        <div className="grid gap-3">
          <Button onClick={onStart} disabled={!canStart}>
            {canStart ? "Start Game" : `Need ${2 - playerCount} more player${2 - playerCount === 1 ? "" : "s"}`}
          </Button>
          <p className="text-xs text-ink/50 font-semibold text-center">
            Share the room code with friends. Up to 16 players.
          </p>
        </div>
      ) : (
        <p className="text-ink/65 font-semibold text-sm">
          Waiting for the host to start the game...
        </p>
      )}
    </div>
  );
}
