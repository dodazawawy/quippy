"use client";

interface TimerProps {
  seconds: number;
  total: number;
}

export default function Timer({ seconds, total }: TimerProps) {
  const pct = total > 0 ? Math.max(0, seconds / total) : 0;
  const danger = seconds <= 10;
  const warn = !danger && seconds <= 20;
  const barColor = danger ? "#ef4444" : warn ? "#fbbf24" : "#4dd7ff";
  const textColor = danger ? "#ef4444" : warn ? "#b45309" : "#0b0b12";

  return (
    <div
      className="flex items-center gap-3 bg-paper border-4 border-ink rounded-full px-4 py-2 shadow-[5px_5px_0_rgba(0,0,0,0.5)] animate-floaty rotate-[-0.3deg] mx-auto w-fit min-w-[220px]"
      style={{ animationDelay: "0.3s" }}
    >
      <span
        className={["font-bungee text-2xl min-w-[2.2rem] text-center leading-none", danger ? "timer-danger" : ""].join(" ")}
        style={{ color: textColor }}
      >
        {seconds}
      </span>
      <div className="flex-1 h-3.5 bg-black/15 rounded-full overflow-hidden border-2 border-ink/20">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-linear"
          style={{ width: `${pct * 100}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}
