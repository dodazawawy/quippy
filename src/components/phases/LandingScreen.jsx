"use client";
import { useState } from "react";
import Button from "../Button";

export default function LandingScreen({ onJoin, onCreate, error }) {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");

  function normalizeRoom(val) {
    return val.trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  }

  function handleJoin(e) {
    e.preventDefault();
    onJoin(name.trim(), normalizeRoom(room));
  }

  function handleCreate() {
    onCreate(name.trim());
  }

  return (
    <div>
      <h1 className="font-bungee text-[44px] leading-none tracking-wide rotate-[0.6deg] mb-1">
        Quippy
      </h1>
      <p className="text-ink/75 font-semibold mb-5">A quick party game for clever answers.</p>

      <form onSubmit={handleJoin} className="grid gap-4" autoComplete="off">
        <label className="grid gap-2">
          <span className="text-sm font-bold text-ink/75">Username</span>
          <input
            type="text"
            placeholder="e.g., Alex"
            maxLength={20}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border-4 border-ink bg-white/90 text-ink text-base outline-none shadow-[6px_6px_0_rgba(0,0,0,0.25)] focus:shadow-[6px_6px_0_rgba(0,0,0,0.25),0_0_0_5px_rgba(77,215,255,0.35)]"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-bold text-ink/75">Room code</span>
          <input
            type="text"
            placeholder="e.g., ABYZ"
            maxLength={4}
            inputMode="text"
            autoCapitalize="characters"
            spellCheck={false}
            value={room}
            onChange={(e) => setRoom(normalizeRoom(e.target.value))}
            className="w-full px-4 py-3 rounded-2xl border-4 border-ink bg-white/90 text-ink text-base outline-none shadow-[6px_6px_0_rgba(0,0,0,0.25)] focus:shadow-[6px_6px_0_rgba(0,0,0,0.25),0_0_0_5px_rgba(77,215,255,0.35)] uppercase tracking-widest"
          />
          <small className="text-ink/65 font-semibold">Join an existing room, or create a new one.</small>
        </label>

        <div className="grid grid-cols-2 gap-3 mt-1">
          <Button type="submit">Join Room</Button>
          <Button type="button" variant="secondary" onClick={handleCreate}>Create Room</Button>
        </div>
      </form>

      {error && (
        <p className="mt-4 text-red-600 font-bold text-sm" role="alert">{error}</p>
      )}
    </div>
  );
}
