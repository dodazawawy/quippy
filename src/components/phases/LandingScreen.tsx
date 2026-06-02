"use client";
import { useState } from "react";
import Button from "../Button";
import type { ConfettiParticle } from "../../types";

const CONFETTI_PARTICLES: ConfettiParticle[] = [
  { color: "#ff4dd8", tx:  90, ty: -130, tr:  380, size: 10, round: true  },
  { color: "#fbbf24", tx: -70, ty: -155, tr: -310, size:  8, round: false },
  { color: "#7c5cff", tx: 145, ty:  -80, tr:  420, size: 12, round: false },
  { color: "#4dd7ff", tx:-135, ty:  -90, tr: -360, size:  9, round: true  },
  { color: "#22c55e", tx:  50, ty: -175, tr:  340, size: 11, round: true  },
  { color: "#f97316", tx:-110, ty: -115, tr: -290, size:  8, round: false },
  { color: "#fbbf24", tx: 115, ty:  -50, tr:  400, size: 10, round: true  },
  { color: "#ff4dd8", tx: -60, ty: -145, tr: -260, size:  9, round: false },
  { color: "#7c5cff", tx:  25, ty: -185, tr:  450, size: 12, round: true  },
  { color: "#4dd7ff", tx:-155, ty:  -55, tr: -320, size:  8, round: false },
  { color: "#22c55e", tx: 105, ty: -115, tr:  350, size: 10, round: true  },
  { color: "#f97316", tx: -40, ty: -160, tr: -410, size: 11, round: false },
];

interface Props {
  onJoin: (name: string, roomCode: string) => void;
  onCreate: (name: string) => void;
  error?: string;
}

export default function LandingScreen({ onJoin, onCreate, error }: Props) {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [mode, setMode] = useState<null | "join" | "create">(null);
  const [exiting, setExiting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  function normalizeRoom(val: string) {
    return val.trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  }

  function selectMode(newMode: "join" | "create") {
    setExiting(true);
    setTimeout(() => {
      setMode(newMode);
      setExiting(false);
    }, 180);
  }

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    onJoin(name.trim(), normalizeRoom(room));
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setShowConfetti(true);
    onCreate(name.trim());
  }

  return (
    <div>
      {/* ── Title ── */}
      <h1
        className="font-bungee text-[44px] leading-none tracking-[0.5px] mb-1.5 wobble-text"
        style={{ transform: "rotate(0.6deg)" }}
      >
        Quippy
      </h1>
      <p className="font-fredoka font-semibold text-ink/78 mb-5 text-base">
        A quick party game for clever answers.
      </p>

      {/* ── Name field (always visible) ── */}
      <div className="grid gap-2 mb-3.5">
        <label className="block font-fredoka font-bold text-sm text-ink/78">
          Username
        </label>
        <input
          type="text"
          placeholder="e.g., Alex"
          maxLength={20}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input-arcade"
        />
      </div>

      {/* ── Mode selector ── */}
      {mode === null && (
        <div className={["grid grid-cols-2 gap-2.5 mt-1.5", exiting ? "animate-mode-exit" : "animate-slide-up"].join(" ")}>
          <Button
            onClick={() => selectMode("create")}
            disabled={!name.trim()}
            className="w-full"
          >
            Create Room
          </Button>
          <Button
            variant="secondary"
            onClick={() => selectMode("join")}
            disabled={!name.trim()}
            className="w-full"
          >
            Join Room
          </Button>
        </div>
      )}

      {/* ── Create form ── */}
      {mode === "create" && (
        <form onSubmit={handleCreate} className="grid gap-2.5 mt-1.5 animate-slide-up relative">
          {/* Confetti burst */}
          {showConfetti && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ zIndex: 50 }}>
              {CONFETTI_PARTICLES.map((p, i) => (
                <span
                  key={i}
                  style={{
                    position: "absolute",
                    left: `calc(50% - ${p.size / 2}px)`,
                    top: `calc(50% - ${p.size / 2}px)`,
                    width: p.size + "px",
                    height: p.round ? p.size + "px" : Math.round(p.size * 0.65) + "px",
                    background: p.color,
                    borderRadius: p.round ? "50%" : "3px",
                    border: "2px solid rgba(11,11,18,0.4)",
                    ["--tx" as string]: p.tx + "px",
                    ["--ty" as string]: p.ty + "px",
                    ["--tr" as string]: p.tr + "deg",
                    animation: `confetti-fly 0.65s cubic-bezier(0.1,0.8,0.5,1) ${i * 25}ms both`,
                  }}
                />
              ))}
            </div>
          )}
          <div className="px-4 py-3 rounded-2xl border-4 border-ink/20 bg-white/40">
            <p className="font-fredoka font-bold text-ink/70 text-sm">Creating as: <span className="text-ink">{name}</span></p>
          </div>
          <Button type="submit" className="w-full">
            Create Room →
          </Button>
          <button
            type="button"
            onClick={() => setMode(null)}
            className="text-sm text-ink/50 font-fredoka font-semibold hover:text-ink/80 transition-colors underline underline-offset-2"
          >
            ← Back
          </button>
        </form>
      )}

      {/* ── Join form ── */}
      {mode === "join" && (
        <form onSubmit={handleJoin} className="grid gap-2.5 mt-1.5 animate-slide-up">
          <div className="grid gap-2">
            <label className="font-fredoka font-bold text-sm text-ink/78">
              Room code
            </label>
            <input
              type="text"
              placeholder="e.g., ABYZ"
              maxLength={4}
              inputMode="text"
              autoCapitalize="characters"
              spellCheck={false}
              autoFocus
              value={room}
              onChange={(e) => setRoom(normalizeRoom(e.target.value))}
              className="input-arcade text-3xl font-bungee tracking-[0.5em] text-center"
            />
            <p className="font-fredoka font-semibold text-sm text-ink/68">
              Ask the host for their 4-letter room code.
            </p>
          </div>
          <Button type="submit" disabled={room.length !== 4} className="w-full">
            Join Room →
          </Button>
          <button
            type="button"
            onClick={() => setMode(null)}
            className="text-sm text-ink/50 font-fredoka font-semibold hover:text-ink/80 transition-colors underline underline-offset-2"
          >
            ← Back
          </button>
        </form>
      )}

      {/* ── Error ── */}
      {error && (
        <p className="mt-4 font-fredoka font-semibold text-red-600 text-sm bg-red-50 border-4 border-red-200 rounded-2xl px-3 py-2 animate-shake" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
