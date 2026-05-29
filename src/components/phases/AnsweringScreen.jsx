"use client";
import { useState } from "react";
import Timer from "../Timer";
import Button from "../Button";

export default function AnsweringScreen({ state, socketId, onSubmit }) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [localError, setLocalError] = useState("");

  const hasSubmitted = state.submitted?.includes(socketId);
  const submittedCount = state.submitted?.length || 0;
  const totalPlayers = state.players?.length || 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!answer.trim()) { setLocalError("Answer can't be empty."); return; }
    setLocalError("");
    onSubmit(answer.trim(), () => {
      setSubmitted(true);
    });
  }

  return (
    <div className="animate-phase-in">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-ink/50 uppercase tracking-wider">
          Round {state.round} / {state.totalRounds}
        </span>
        <span className="text-xs font-bold text-ink/50">
          {submittedCount}/{totalPlayers} answered
        </span>
      </div>

      <Timer seconds={state.timeLeft ?? 60} total={60} />

      <div className="mt-5 mb-4 p-4 bg-white/70 border-4 border-ink rounded-2xl shadow-[6px_6px_0_rgba(0,0,0,0.18)]">
        <p className="font-bold text-xl text-ink leading-snug">{state.prompt}</p>
      </div>

      {hasSubmitted || submitted ? (
        <div className="text-center py-4">
          <p className="font-bungee text-quippy-green text-lg">Answer locked in!</p>
          <p className="text-ink/60 font-semibold text-sm mt-1">
            Waiting for others... ({submittedCount}/{totalPlayers})
          </p>
          {/* Mini player waiting list */}
          <div className="flex flex-wrap gap-1.5 justify-center mt-3">
            {(state.players || []).map((p) => (
              <span
                key={p.id}
                className={[
                  "text-xs font-bold px-2 py-0.5 rounded-full border-2",
                  state.submitted?.includes(p.id)
                    ? "bg-quippy-green/20 border-quippy-green/60 text-green-700"
                    : "bg-white/40 border-ink/25 text-ink/50",
                ].join(" ")}
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-3">
          <textarea
            placeholder="Type your funniest answer..."
            maxLength={200}
            rows={3}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border-4 border-ink bg-white/90 text-ink text-base outline-none shadow-[6px_6px_0_rgba(0,0,0,0.25)] focus:shadow-[6px_6px_0_rgba(0,0,0,0.25),0_0_0_5px_rgba(77,215,255,0.35)] resize-none font-fredoka"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-ink/40 font-semibold">{answer.length}/200</span>
            {localError && <span className="text-red-600 font-bold text-xs">{localError}</span>}
          </div>
          <Button type="submit" disabled={!answer.trim()}>Lock In Answer</Button>
        </form>
      )}
    </div>
  );
}
