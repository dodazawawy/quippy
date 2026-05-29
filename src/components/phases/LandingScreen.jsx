"use client";
import { useState } from "react";
import Button from "../Button";

export default function LandingScreen({ onJoin, onCreate, error }) {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [mode, setMode] = useState(null); // null | "join" | "create"

  function normalizeRoom(val) {
    return val.trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  }

  function handleJoin(e) {
    e.preventDefault();
    onJoin(name.trim(), normalizeRoom(room));
  }

  function handleCreate(e) {
    e.preventDefault();
    onCreate(name.trim());
  }

  return (
    <div className="text-center">
      {/* ── Title ── */}
      <div className="mb-2 relative">
        <h1 className="font-bungee-inline text-[64px] leading-none tracking-wide text-quippy-yellow arcade-title select-none">
          QUIPPY
        </h1>
        <div className="flex justify-center gap-1.5 mt-1">
          {["★", "♦", "★"].map((s, i) => (
            <span key={i} className="text-quippy-pink font-bungee text-lg">{s}</span>
          ))}
        </div>
      </div>

      <p className="font-fredoka font-semibold text-ink/70 mb-6 text-base">
        The party game for people with bad taste.
      </p>

      {/* ── Name input (always visible) ── */}
      <div className="mb-5">
        <label className="block text-left text-xs font-bold text-ink/60 uppercase tracking-widest mb-1.5">
          Your Name
        </label>
        <input
          type="text"
          placeholder="e.g., Alex"
          maxLength={20}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input-arcade w-full px-4 py-3.5 rounded-2xl border-4 border-ink bg-white/90 text-ink text-lg font-fredoka font-bold outline-none shadow-[5px_5px_0_rgba(0,0,0,0.3)] transition-all placeholder:font-normal placeholder:text-ink/35"
        />
      </div>

      {/* ── Mode selector ── */}
      {mode === null && (
        <div className="grid grid-cols-2 gap-3 animate-slide-up">
          <button
            onClick={() => setMode("create")}
            disabled={!name.trim()}
            className="group flex flex-col items-center gap-2 p-5 rounded-2xl border-4 border-ink bg-gradient-to-b from-quippy-purple to-[#5337ff] shadow-[0_8px_0_rgba(0,0,0,0.5)] text-white font-bold transition-all hover:-translate-y-1 hover:shadow-[0_10px_0_rgba(0,0,0,0.5)] active:translate-y-1 active:shadow-[0_4px_0_rgba(0,0,0,0.5)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <span className="text-3xl">🎮</span>
            <span className="font-bungee text-base tracking-wide">New Game</span>
            <span className="text-xs opacity-75 font-normal">Create a room</span>
          </button>
          <button
            onClick={() => setMode("join")}
            disabled={!name.trim()}
            className="group flex flex-col items-center gap-2 p-5 rounded-2xl border-4 border-ink bg-gradient-to-b from-quippy-cyan to-[#00aacc] shadow-[0_8px_0_rgba(0,0,0,0.5)] text-ink font-bold transition-all hover:-translate-y-1 hover:shadow-[0_10px_0_rgba(0,0,0,0.5)] active:translate-y-1 active:shadow-[0_4px_0_rgba(0,0,0,0.5)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <span className="text-3xl">🚪</span>
            <span className="font-bungee text-base tracking-wide">Join Game</span>
            <span className="text-xs opacity-75 font-normal">Enter room code</span>
          </button>
        </div>
      )}

      {/* ── Create form ── */}
      {mode === "create" && (
        <form onSubmit={handleCreate} className="animate-slide-up">
          <div className="mb-4 p-4 rounded-2xl border-4 border-quippy-purple/60 bg-quippy-purple/10">
            <p className="font-bungee text-quippy-purple text-sm">Creating as: {name}</p>
          </div>
          <Button type="submit" className="w-full">
            Create Room →
          </Button>
          <button
            type="button"
            onClick={() => setMode(null)}
            className="mt-3 text-sm text-ink/50 font-semibold hover:text-ink/80 transition-colors underline underline-offset-2"
          >
            ← Back
          </button>
        </form>
      )}

      {/* ── Join form ── */}
      {mode === "join" && (
        <form onSubmit={handleJoin} className="animate-slide-up">
          <label className="block text-left text-xs font-bold text-ink/60 uppercase tracking-widest mb-1.5">
            Room Code
          </label>
          <input
            type="text"
            placeholder="ABCD"
            maxLength={4}
            inputMode="text"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus
            value={room}
            onChange={(e) => setRoom(normalizeRoom(e.target.value))}
            className="input-arcade w-full px-4 py-4 rounded-2xl border-4 border-ink bg-white/90 text-ink text-3xl font-bungee tracking-[0.5em] text-center outline-none shadow-[5px_5px_0_rgba(0,0,0,0.3)] transition-all mb-4 placeholder:text-ink/25 placeholder:tracking-[0.3em] placeholder:text-2xl"
          />
          <Button type="submit" disabled={room.length !== 4} className="w-full">
            Join Room →
          </Button>
          <button
            type="button"
            onClick={() => setMode(null)}
            className="mt-3 text-sm text-ink/50 font-semibold hover:text-ink/80 transition-colors underline underline-offset-2"
          >
            ← Back
          </button>
        </form>
      )}

      {/* ── Error ── */}
      {error && (
        <p className="mt-4 text-red-600 font-bold text-sm bg-red-50 border-2 border-red-300 rounded-xl px-3 py-2 animate-shake" role="alert">
          {error}
        </p>
      )}

      {/* ── Footer ── */}
      <p className="mt-6 text-xs text-ink/30 font-semibold">
        2–16 players · 3 rounds
      </p>
    </div>
  );
}
