"use client";
import { Shell } from "@/components/shell";
import { SAMPLE_SEARCHES } from "@/lib/data";
import { fmt, missedAlerts, type Alert } from "@/lib/planner";
import { update, useAllPlaces, useStore } from "@/lib/store";

const TITLE: Record<Alert["reason"], string> = {
  unconfirmed: "your hours are not confirmed",
  "late-return": "your session ends too late",
  "missed-start": "your session starts before they can arrive",
  closed: "you are closed by then",
  weather: "you are outdoors on a rainy day",
  family: "you are not marked as family friendly",
  budget: "your price is above their budget",
  diet: "their diet need is not met",
  prayer: "your session clashes with prayer time",
};

export default function Alerts() {
  const { auth, confirmed, starts } = useStore();
  const id = auth.owner ?? "";
  const all = useAllPlaces();
  const place = all.find((p) => p.id === id) ?? all[0];
  const alerts = missedAlerts(place, SAMPLE_SEARCHES);
  const fixed = confirmed.includes(id) || starts[id] !== undefined;

  return (
    <Shell title="Missed Visitor Alert" role="owner">
      {fixed && <p role="status" className="card !border-green !bg-mist text-sm font-semibold">✓ Updated. Visitor plans now use your new information.</p>}
      {alerts.length === 0 && <p className="card text-sm">No alerts this week. Alerts appear only from 3 searches.</p>}
      {alerts.map((a) => (
        <article key={a.reason} className="card space-y-3 !border-amber-300">
          <p className="text-4xl font-bold text-amber-700">{a.count}</p>
          <h2 className="font-semibold">searches left you out because {TITLE[a.reason]}</h2>
          {place.price > 0 && <p className="text-sm text-navy/65">If each became one booking at RM{place.price}, that is RM{a.count * place.price}. Searches are not guaranteed bookings.</p>}
          {a.reason === "unconfirmed" && place.session && (
            <button className="btn w-full" onClick={() => update((s) => ({ confirmed: [...s.confirmed, id] }))}>
              Confirm {fmt(place.session.start)} – {fmt(place.session.end)}
            </button>
          )}
          {a.newStart !== undefined && (
            <>
              <p className="text-sm">Starting at {fmt(a.newStart)} would let {a.recovered} of these join.</p>
              <button className="btn w-full" onClick={() => update((s) => ({ starts: { ...s.starts, [id]: a.newStart! } }))}>
                Move session to {fmt(a.newStart)}
              </button>
            </>
          )}
          {a.reason !== "unconfirmed" && a.newStart === undefined && <p className="text-sm">No simple change would fix this one.</p>}
        </article>
      ))}
      <p className="text-xs text-navy/65">Totals only. You never see who searched. Counted with fixed rules, not AI guesses.</p>
    </Shell>
  );
}
