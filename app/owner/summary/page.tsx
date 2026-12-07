"use client";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { SAMPLE_SEARCHES } from "@/lib/data";
import { missedAlerts } from "@/lib/planner";
import { useAllPlaces, useStore } from "@/lib/store";

export default function Summary() {
  const { auth, bookings, walkIns, reviews } = useStore();
  const id = auth.owner ?? "";
  const place = useAllPlaces().find((p) => p.id === id);
  const mine = bookings.filter((b) => b.placeId === id);
  const published = reviews.filter((r) => r.placeId === id && r.status === "published");
  const alert = place && missedAlerts(place, SAMPLE_SEARCHES)[0];

  const totals = [
    ["Booking requests", mine.length],
    ["Check-ins", mine.filter((b) => b.status === "checked-in").length + (walkIns[id] ?? 0)],
    ["Published reviews", published.length],
  ] as const;

  return (
    <Shell title="This week" role="owner">
      <dl className="grid grid-cols-3 gap-2">
        {totals.map(([label, n]) => (
          <div key={label} className="card flex flex-col-reverse justify-end !p-3 text-center">
            <dt className="muted text-xs">{label}</dt><dd className="font-head text-3xl font-extrabold text-red">{n}</dd>
          </div>
        ))}
      </dl>
      <section className="card space-y-2">
        <h2 className="font-bold">One thing to fix</h2>
        {alert ? (
          <p className="text-sm">{alert.count} searches left you out. <Link className="font-semibold text-red underline" href="/owner/alerts">See the fix</Link></p>
        ) : (
          <p className="text-sm">Nothing right now. Keep answering the weekly check.</p>
        )}
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Reviews</h2>
        {published.length === 0 && <p className="muted text-sm">None yet. Only confirmed visitors can review you.</p>}
        {published.map((r) => <p key={r.bookingId} className="text-sm"><span className="text-gold">{"★".repeat(r.stars)}</span> {r.text}</p>)}
      </section>
    </Shell>
  );
}
