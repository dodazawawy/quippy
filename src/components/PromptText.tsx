interface PromptTextProps {
  text: string;
  className?: string;
}

export default function PromptText({ text, className = "" }: PromptTextProps) {
  if (!text?.includes("_____")) {
    return <span className={className}>{text}</span>;
  }
  const parts = text.split("_____");
  return (
    <span className={className}>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <span className="inline-block mx-0.5 px-2 py-0.5 rounded bg-white/20 border-b-2 border-white/70 font-bungee tracking-widest text-white/60 text-sm align-baseline">
              ______
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
