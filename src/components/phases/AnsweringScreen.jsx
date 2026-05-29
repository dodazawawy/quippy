"use client";
import { useState } from "react";
import Timer from "../Timer";
import Button from "../Button";
import LeaveButton from "../LeaveButton";

export default function AnsweringScreen({ state, socketId, onSubmit, onLeave }) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [localError, setLocalError] = useState("");

  const hasSubmitted = state.submitted?.includes(socketId);
  const submittedCount = state.submitted?.length || 0;
  const totalPlayers = state.players?.length || 0;
  const done = hasSubmitted || submitted;

  function handleSubmit(e) {
    e.preventDefault();
    if (!answer.trim()) { setLocalError("Can't be empty!"); return; }
    setLocalError("");
    onSubmit(answer.trim(), () => setSubmitted(true));
  }

  return (
    <div className="animate-phase-in">
      {/* ── Header row ── */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="font-bungee text-xs bg-quippy-purple text-white px-2.5 py-1 rounded-full border-2 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
            R{state.round}/{state.totalRounds}
          </span>
          <span className="text-xs font-bold text-ink/40 uppercase tracking-wider">Answer</span>
        </div>
        <LeaveButton onLeave={onLeave} />
      </div>

      <Timer seconds={state.timeLeft ?? 60} total={60} />

      {/* ── Prompt box ── */}
      <div className="my-4 p-4 bg-ink rounded-2xl border-4 border-ink shadow-[5px_5px_0_rgba(0,0,0,0.35)]">
        <p className="font-fredoka font-bold text-xl text-paper leading-snug">{state.prompt}</p>
      </div>

      {done ? (
        <div className="text-center py-3 animate-bounce-in">
          <div className="inline-block mb-3">
            <span className="font-bungee text-2xl text-quippy-green" style={{textShadow:"2px 2px 0 rgba(0,0,0,0.2)"}}>
              ✓ Locked In!
            </span>
          </div>
          <p className="text-ink/55 font-semibold text-sm mb-4">
            {submittedCount}/{totalPlayers} answered
          </p>
          {/* Player chips */}
          <div className="flex flex-wrap gap-1.5 justify-center">
            {(state.players || []).map((p) => {
              const isDone = state.submitted?.includes(p.id);
              return (
                <span
                  key={p.id}
                  className={[
                    "text-xs font-bold px-2.5 py-1 rounded-full border-2 transition-all",
                    isDone
                      ? "bg-quippy-green text-white border-green-700 shadow-[2px_2px_0_rgba(0,0,0,0.2)]"
                      : "bg-white/40 border-ink/20 text-ink/40 blink",
                  ].join(" ")}
                >
                  {isDone ? "✓ " : ""}{p.name}
                </span>
              );
            })}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-2">
          <textarea
            placeholder="Type your funniest answer..."
            maxLength={200}
            rows={3}
            value={answer}
            onChange={(e) => { setAnswer(e.target.value); setLocalError(""); }}
            className="input-arcade w-full px-4 py-3 rounded-2xl border-4 border-ink bg-white/90 text-ink text-base outline-none shadow-[5px_5px_0_rgba(0,0,0,0.25)] resize-none font-fredoka font-semibold placeholder:font-normal placeholder:text-ink/35 transition-all"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-ink/35 font-semibold">{answer.length}/200</span>
            {localError && (
              <span className="text-red-600 font-bold text-xs animate-shake">{localError}</span>
            )}
          </div>
          <Button type="submit" disabled={!answer.trim()} className="w-full">
            Lock In Answer ✓
          </Button>
        </form>
      )}
    </div>
  );
}
