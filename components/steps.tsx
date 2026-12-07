const STEPS = ["Plan", "Book", "Visit", "Review"];

/** Where the visitor is in the journey. */
export function Steps({ at }: { at: number }) {
  return (
    <ol aria-label="Your journey" className="no-print flex items-center gap-1 text-xs">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="flex flex-1 flex-col gap-1">
          <span className={`h-1.5 rounded-full ${i <= at ? "bg-red" : "bg-navy/15"}`} />
          <span className={i === at ? "font-bold text-red" : "muted"}>{i + 1}. {s}</span>
        </li>
      ))}
    </ol>
  );
}
