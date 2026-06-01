"use client";
import { useState } from "react";
import Button from "../Button";
import PromptText from "../PromptText";

export default function QuiplashAnsweringScreen({ state, socketId, onSubmit, onPause, onResume }) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [localError, setLocalError] = useState("");

  const hasSubmitted = state.submitted?.includes(socketId);
  const submittedCount = state.submitted?.length || 0;
  const totalPlayers = state.players?.length || 0;
  const done = hasSubmitted || submitted;
  const myPrompt = state.myPrompt;

  function handleSubmit(e) {
    e.preventDefault();
    if (!answer.trim()) { setLocalError("Can't be empty!"); return; }
    setLocalError("");
    onSubmit(answer.trim(), () => setSubmitted(true));
  }

  return (
    <div className="animate-phase-in">
      {/* ── Header ── */}
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="font-fredoka font-bold text-xs bg-quippy-purple text-white px-3 py-1 rounded-full border-4 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
          Round {state.round}/{state.totalRounds}
        </span>
        <span className="font-fredoka font-bold text-xs bg-quippy-pink text-white px-3 py-1 rounded-full border-4 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
          Quiplash
        </span>
        {state.hostId === socketId && (
          <button
            onClick={state.paused ? onResume : onPause}
            className="font-bungee text-[11px] px-2.5 py-1 rounded-full border-4 border-ink bg-ink text-paper shadow-[2px_2px_0_rgba(0,0,0,0.4)] hover:bg-ink/80 transition-colors"
          >
            {state.paused ? "RESUME" : "PAUSE"}
          </button>
        )}
      </div>
      {/* ── Private prompt ── */}
      {myPrompt ? (
        <div className="my-4 mx-2 px-5 py-4 bg-ink rounded-2xl shadow-[4px_4px_0_rgba(0,0,0,0.3)]">
          <p className="font-fredoka font-semibold text-[11px] text-white/40 uppercase tracking-widest mb-1.5">Your prompt</p>
          <PromptText text={myPrompt} className="font-fredoka font-bold text-xl text-paper leading-snug" />
        </div>
      ) : (
        <div className="my-4 px-5 py-4 rounded-2xl border-2 border-dashed border-ink/25 bg-white/30">
          <p className="font-fredoka font-semibold text-base text-ink/50 text-center blink">Waiting for your prompt...</p>
        </div>
      )}

      <p className="font-fredoka font-semibold text-center text-xs text-ink/40 mb-3">
        Only you can see your prompt — keep it secret!
      </p>

      {done ? (
        <div className="text-center py-3">
          <span className="inline-block animate-stamp font-bungee text-3xl text-quippy-green" style={{ textShadow: "3px 3px 0 rgba(0,0,0,0.25)" }}>
            LOCKED IN
          </span>
          <p className="font-fredoka font-semibold text-ink/55 text-sm mt-2 mb-4">
            {submittedCount}/{totalPlayers} answered
          </p>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {(state.players || []).map((p) => {
              const isDone = state.submitted?.includes(p.id);
              return (
                <span
                  key={p.id}
                  className={[
                    "font-fredoka font-bold text-xs px-3 py-1 rounded-full border-2 transition-all",
                    isDone
                      ? "bg-quippy-green text-white border-green-700 shadow-[2px_2px_0_rgba(0,0,0,0.2)]"
                      : "bg-white/40 border-ink/20 text-ink/40 blink",
                  ].join(" ")}
                >
                  {p.name}
                </span>
              );
            })}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-2 mx-2">
          <textarea
            placeholder="Type your funniest answer..."
            maxLength={200}
            rows={3}
            value={answer}
            onChange={(e) => { setAnswer(e.target.value); setLocalError(""); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
            className="input-arcade w-full py-3 resize-none"
            style={{ borderRadius: "16px" }}
          />
          <div className="flex items-center justify-between">
            <span className="font-fredoka font-semibold text-xs text-ink/35 ml-2">{answer.length}/200</span>
            {localError && (
              <span className="font-fredoka font-bold text-red-600 text-xs animate-shake">{localError}</span>
            )}
          </div>
          <Button type="submit" disabled={!answer.trim() || !myPrompt} className="w-full">
            Lock In Answer
          </Button>
        </form>
      )}
    </div>
  );
}
