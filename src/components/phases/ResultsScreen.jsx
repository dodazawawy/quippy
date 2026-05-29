"use client";
import Timer from "../Timer";
import LeaveButton from "../LeaveButton";

const RANK_COLORS = [
  "from-quippy-yellow to-[#d97706] border-[#d97706]",
  "from-white to-[#e8e8f8] border-ink/40",
  "from-[#fde68a] to-[#f59e0b] border-[#d97706]/60",
];

export default function ResultsScreen({ state, onLeave }) {
  const results = state.voteResults || [];

  return (
    <div className="animate-phase-in">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="font-bungee text-xs bg-quippy-orange text-white px-2.5 py-1 rounded-full border-2 border-ink shadow-[2px_2px_0_rgba(0,0,0,0.3)]">
            R{state.round}/{state.totalRounds}
          </span>
          <span className="text-xs font-bold text-ink/40 uppercase tracking-wider">Results</span>
        </div>
        <LeaveButton onLeave={onLeave} />
      </div>

      <Timer seconds={state.timeLeft ?? 8} total={8} />

      {/* ── Prompt ── */}
      <div className="my-4 p-4 bg-ink rounded-2xl border-4 border-ink shadow-[5px_5px_0_rgba(0,0,0,0.35)]">
        <p className="font-fredoka font-bold text-xl text-paper leading-snug">{state.votePrompt}</p>
      </div>

      <div className="grid gap-3">
        {results.map((r, i) => (
          <div
            key={r.optionId}
            className={[
              "result-item animate-result-reveal rounded-2xl border-4 overflow-hidden shadow-[4px_4px_0_rgba(0,0,0,0.2)]",
              i === 0 && r.votes > 0
                ? "border-quippy-yellow"
                : "border-ink/35",
            ].join(" ")}
          >
            {/* Top bar: answer text + vote count */}
            <div className={[
              "flex items-stretch gap-0",
              i === 0 && r.votes > 0
                ? "bg-gradient-to-r from-quippy-yellow/20 to-transparent"
                : "bg-white/65",
            ].join(" ")}>
              <div className="flex-1 px-4 py-3">
                <p className="font-fredoka font-bold text-base text-ink leading-snug">{r.text}</p>
              </div>
              <div className="flex flex-col items-center justify-center px-4 border-l-4 border-inherit min-w-[72px] bg-white/40">
                <span className="font-bungee text-2xl text-ink leading-none">{r.votes}</span>
                <span className="text-[10px] font-bold text-ink/50 uppercase">{r.votes === 1 ? "vote" : "votes"}</span>
              </div>
            </div>

            {/* Bottom bar: author + points */}
            <div className="flex items-center gap-2 px-4 py-2 bg-ink/5 border-t-4 border-inherit flex-wrap">
              <span className="text-xs font-bold text-ink/70">by {r.authorName}</span>
              {r.isQuiplash && (
                <span className="text-xs bg-quippy-pink text-white border-2 border-ink/40 rounded-full px-2 py-0.5 font-bungee tracking-wide shadow-[2px_2px_0_rgba(0,0,0,0.2)]">
                  QUIPLASH!
                </span>
              )}
              {r.points > 0 && (
                <span className="ml-auto font-bungee text-quippy-green text-sm score-pop">
                  +{r.points}
                </span>
              )}
              {r.voters.length > 0 && (
                <span className="w-full text-[10px] text-ink/45 mt-0.5">
                  voted by {r.voters.join(", ")}
                </span>
              )}
            </div>
          </div>
        ))}

        {results.length === 0 && (
          <p className="text-center text-ink/50 font-semibold py-6">No answers this round.</p>
        )}
      </div>
    </div>
  );
}
