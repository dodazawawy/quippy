"use client";
import Button from "../Button";

const PLAYER_COLORS = [
  "from-quippy-purple to-[#5337ff]",
  "from-quippy-pink to-[#cc00aa]",
  "from-quippy-cyan to-[#00aacc]",
  "from-quippy-yellow to-[#d97706]",
  "from-quippy-green to-[#16a34a]",
  "from-quippy-orange to-[#c2410c]",
];

export default function LobbyScreen({ state, socketId, onStart, onLeave, error }) {
  const isHost = state.hostId === socketId;
  const playerCount = state.players?.length || 0;
  const canStart = isHost && playerCount >= 2;

  return (
    <div className="animate-lobby-in">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="font-bungee text-2xl tracking-wide leading-tight">Lobby</h2>
          <p className="text-xs text-ink/50 font-semibold mt-0.5">{playerCount} / 16 players</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] font-bold text-ink/40 uppercase tracking-widest mb-0.5">Room Code</p>
          <div className="font-bungee text-2xl tracking-[0.25em] text-ink bg-white/70 border-4 border-ink rounded-xl px-3 py-1 shadow-[4px_4px_0_rgba(0,0,0,0.2)]">
            {state.roomCode}
          </div>
        </div>
      </div>

      {/* ── Player grid ── */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {(state.players || []).map((p, i) => (
          <div
            key={p.id}
            className={[
              "flex items-center gap-2 px-3 py-2.5 rounded-2xl border-4 border-ink shadow-[4px_4px_0_rgba(0,0,0,0.25)]",
              `bg-gradient-to-br ${PLAYER_COLORS[i % PLAYER_COLORS.length]}`,
            ].join(" ")}
          >
            <span className="text-xl leading-none">
              {["🐱","🐶","🦊","🐸","🐧","🦄","🐯","🦋","🦁","🐼","🐨","🦊","🐙","🦀","🐬","🦉"][i % 16]}
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-bungee text-white text-sm leading-tight truncate" style={{textShadow:"1px 1px 0 rgba(0,0,0,0.4)"}}>
                {p.name}
                {!p.connected && <span className="ml-1 text-[10px] opacity-70">(away)</span>}
              </p>
            </div>
            <div className="flex flex-col gap-0.5 items-end shrink-0">
              {p.isHost && (
                <span className="text-[9px] font-bold bg-quippy-yellow text-ink border border-ink/40 rounded-full px-1.5 py-0.5 leading-none shadow-[1px_1px_0_rgba(0,0,0,0.2)]">
                  HOST
                </span>
              )}
              {p.id === socketId && (
                <span className="text-[9px] font-bold bg-white/30 text-white border border-white/40 rounded-full px-1.5 py-0.5 leading-none">
                  YOU
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Empty slots */}
        {Array.from({ length: Math.max(0, 2 - playerCount) }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl border-4 border-dashed border-ink/20 text-ink/25"
          >
            <span className="font-bold text-sm blink">Waiting...</span>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-red-600 font-bold text-sm mb-3 bg-red-50 border-2 border-red-200 rounded-xl px-3 py-2" role="alert">
          {error}
        </p>
      )}

      {/* ── Controls ── */}
      {isHost ? (
        <div className="grid gap-2.5">
          <Button onClick={onStart} disabled={!canStart} className="w-full">
            {canStart
              ? "Start Game ▶"
              : `Need ${2 - playerCount} more player${2 - playerCount === 1 ? "" : "s"}`}
          </Button>
          <p className="text-xs text-ink/40 font-semibold text-center">
            Share the room code · Up to 16 players
          </p>
          <div className="flex justify-center">
            <button
              onClick={onLeave}
              className="text-xs text-ink/40 hover:text-red-500 font-bold transition-colors underline underline-offset-2"
            >
              Disband room
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <p className="text-ink/60 font-semibold text-sm mb-3 blink">
            Waiting for host to start...
          </p>
          <button
            onClick={onLeave}
            className="text-xs text-ink/40 hover:text-red-500 font-bold transition-colors underline underline-offset-2"
          >
            Leave room
          </button>
        </div>
      )}
    </div>
  );
}
