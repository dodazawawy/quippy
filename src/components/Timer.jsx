"use client";

export default function Timer({ seconds, total }) {
  const pct = total > 0 ? Math.max(0, seconds / total) : 0;
  const danger = seconds <= 10;
  const color = danger ? "#ef4444" : seconds <= 20 ? "#fbbf24" : "#4dd7ff";

  return (
    <div className="flex items-center gap-3 mx-0.5">
      <div className="flex-1 h-3 bg-black/20 rounded-full overflow-hidden border-2 border-ink/30">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-linear"
          style={{ width: `${pct * 100}%`, backgroundColor: color }}
        />
      </div>
      <span
        className={[
          "font-bungee text-2xl min-w-[2.5rem] text-right",
          danger ? "timer-danger text-red-500" : "text-ink",
        ].join(" ")}
      >
        {seconds}
      </span>
    </div>
  );
}
