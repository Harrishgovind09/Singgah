"use client";
// One printable page for the month.
import { Shell } from "@/components/shell";
import { usePlaces, useStore } from "@/lib/store";
import { REASONS, small, totals } from "@/lib/totals";

export default function Report() {
  const places = usePlaces();
  const state = useStore();
  const sum = totals(places, state);
  const top = [...sum.reasons].sort((a, b) => b.n - a.n).slice(0, 3);

  const rows: [string, string | number][] = [
    ["Ready operators", `${sum.ready} of ${sum.businesses}`],
    ["Visits this month", sum.visitTotal],
    ["Visitor plans", sum.plans],
    ["Confirmed check-ins", sum.checkIns],
    ["Booking requests", sum.bookings],
    ["Listing fixes", sum.fixes],
    ["Published reviews", sum.reviews],
  ];

  return (
    <Shell title="Monthly report" role="agency" width="max-w-2xl">
      <article className="card space-y-4">
        <header>
          <p className="text-xs font-bold tracking-[0.2em] text-red">SINGGAH JOHOR · KLUANG</p>
          <h2 className="text-lg font-extrabold">February 2027 (sample report, made-up data)</h2>
        </header>
        <table className="w-full text-sm">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label} className="border-b border-navy/10"><th scope="row" className="py-1.5 text-left font-normal">{label}</th><td className="text-right font-bold">{value}</td></tr>
            ))}
          </tbody>
        </table>
        <section>
          <h3 className="font-bold">Top reasons places were left out</h3>
          <ul className="text-sm">{top.map(({ r, n }) => <li key={r}>{REASONS[r]}: {small(n)}</li>)}</ul>
        </section>
        <section>
          <h3 className="font-bold">Gaps to close</h3>
          <ul className="text-sm">{sum.gaps.map((g) => <li key={g.area}>{g.area}: no {g.missing.join(" or ")}</li>)}</ul>
        </section>
        <section>
          <h3 className="font-bold">Suggested next step</h3>
          <p className="text-sm">Help {sum.priority.label.toLowerCase()} operators confirm hours and adjust session times, then check the gap areas on the ground.</p>
        </section>
        <p className="muted text-xs">Totals only. No personal data, no location tracking.</p>
      </article>
      <button className="btn no-print w-full" onClick={() => window.print()}>Print or save as PDF</button>
    </Shell>
  );
}
