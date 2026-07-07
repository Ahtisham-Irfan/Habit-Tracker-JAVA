interface StreakStampProps {
  streak: number;
  color?: "moss" | "ember";
}

/**
 * The app's signature visual: a hand-stamp-style badge showing the current
 * streak count, styled like an ink stamp in a field logbook rather than a
 * generic numeric badge.
 */
export default function StreakStamp({ streak, color = "ember" }: StreakStampProps) {
  if (streak <= 0) return null;

  const textColor = color === "ember" ? "text-ember" : "text-moss";

  return (
    <div
      className={`ink-stamp ${textColor} inline-flex items-center justify-center w-11 h-11 shrink-0 -rotate-6`}
      title={`${streak}-day streak`}
      aria-label={`${streak} day streak`}
    >
      <span className="font-mono text-sm font-bold leading-none">{streak}</span>
    </div>
  );
}
