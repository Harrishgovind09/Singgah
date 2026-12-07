"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { PlaceMap } from "@/components/map";
import { Shell } from "@/components/shell";
import { AREAS, SAMPLE_SEARCHES } from "@/lib/data";
import { toCsv } from "@/lib/features";
import { ALERT_MINIMUM } from "@/lib/planner";
import { update, usePlaces, useStore } from "@/lib/store";
import { REASONS, small, totals } from "@/lib/totals";

const COLORS = ["#a52c40", "#10243c", "#ddb66c", "#187d68", "#7c8aa0"];

function Events() {
  const { events } = useStore();
  const [name, setName] = useState("");
  const [date, setDate] = useState("2027-02-20");
  const [area, setArea] = useState(AREAS[1].name);

  return (
    <section className="card space-y-3">
      <h2 className="font-bold">Event boost: pin a festival on the map</h2>
      {events.map((e) => (
        <div key={e.id} className="flex items-center justify-between gap-2 text-sm">
          <p><b>{e.name}</b><span className="muted block">{e.date} · {e.area}</span></p>
          <button className="btn-2 shrink-0" onClick={() => update((s) => ({ events: s.events.filter((x) => x.id !== e.id) }))}>Unpin</button>
        </div>
      ))}
      <form className="no-print grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end" onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        update((s) => ({ events: [...s.events, { id: Math.random().toString(36).slice(2, 8), name: name.trim(), date, area }] }));
        setName("");
      }}>
        <label className="text-sm font-semibold">Festival name
          <input className="field" placeholder="Kuih Festival (made up)" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="text-sm font-semibold">Date
          <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="text-sm font-semibold">Area
          <select className="field" value={area} onChange={(e) => setArea(e.target.value)}>
            {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
          </select>
        </label>
        <button className="btn" disabled={!name.trim()}>Pin event</button>
      </form>
    </section>
  );
}

export default function Dashboard() {
  const places = usePlaces();
  const state = useStore();
  const sum = useMemo(() => totals(places, state), [places, state]);
  const { demand, reasons, priority } = sum;

  const headline: { icon: IconName; label: string; value: number; note: string; color: string }[] = [
    { icon: "store", label: "Ready operators", value: sum.ready, note: "Proposed pilot target: 15", color: "text-navy" },
    { icon: "calendar", label: "Visitor plans", value: sum.plans, note: "Proposed pilot target: 50", color: "text-green" },
    { icon: "qr", label: "Confirmed check-ins", value: sum.checkIns, note: "Proposed pilot target: 20", color: "text-red" },
    { icon: "pin", label: "Visits this month", value: sum.visitTotal, note: "Made-up month plus demo check-ins", color: "text-navy" },
    { icon: "check", label: "Listing fixes", value: sum.fixes, note: "Businesses that corrected information", color: "text-green" },
  ];

  const total = demand.reduce((n, d) => n + d.searches, 0);
  const share = (upTo: number) => (demand.slice(0, upTo).reduce((n, d) => n + d.searches, 0) / total) * 100;
  const donut = demand.map((_, i) => `${COLORS[i]} ${share(i)}% ${share(i + 1)}%`).join(", ");

  const exportCsv = () => {
    const rows = [
      ["Measure", "Value"],
      ...headline.map((h) => [h.label, h.value]),
      ["Booking requests", sum.bookings],
      ...demand.map((d) => [`Searches: ${d.label}`, small(d.searches)]),
      ...reasons.map(({ r, n }) => [`Left out: ${REASONS[r]}`, small(n)]),
      ...sum.gaps.map((g) => [`Gap: ${g.area}`, `no ${g.missing.join(" or ")}`]),
    ];
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "singgah-kluang-demo-totals.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <Shell title="Agency Dashboard" role="agency" width="max-w-4xl">
      <p className="muted text-sm">Kluang (pilot) · demo data · {SAMPLE_SEARCHES.length + sum.plans} searches</p>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {headline.map((h) => (
          <div key={h.label} className="card !p-3">
            <dt className="flex items-center gap-1.5 text-sm font-semibold"><Icon name={h.icon} className={`size-5 shrink-0 ${h.color}`} />{h.label}</dt>
            <dd className={`mt-1 font-head text-4xl font-extrabold ${h.color}`}>{h.value}</dd>
            <dd className="muted text-xs">{h.note}</dd>
          </div>
        ))}
      </dl>
      <Link href="/dashboard/report" className="btn-gold no-print w-full">Open the monthly one-page report →</Link>

      {priority.unmet >= ALERT_MINIMUM && (
        <p className="card !border-red/30 !bg-[#fbeef0] text-sm">
          <b>Support priority:</b> {priority.unmet} searches for “{priority.label}” found nothing that fits. Send a helper to those operators.
        </p>
      )}

      <section className="card space-y-2">
        <h2 className="font-bold">Heat map of visits</h2>
        <PlaceMap places={places} heat={sum.visits} events={state.events} className="h-80" />
        <p className="muted text-xs">Counted from confirmed check-ins per place, never from phone location. Under 3 is not shown as a number.</p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-bold">Gap report: attractions without food or toilets</h2>
        <ul className="divide-y divide-navy/10 text-sm">
          {sum.gaps.map((g) => (
            <li key={g.area} className="flex flex-wrap justify-between gap-2 py-2">
              <b>{g.area}</b>
              <span className="flex gap-2">{g.missing.map((m) => <span key={m} className="tag-warn">No {m}</span>)}</span>
            </li>
          ))}
        </ul>
        <p className="muted text-xs">From listed places and made-up facility data. Check on the ground before acting.</p>
      </section>

      <Events />

      <div className="grid items-start gap-4 md:grid-cols-2">
        <section className="card">
          <h2 className="font-bold">Visitor interest by category</h2>
          <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
            <div aria-hidden className="grid size-32 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${donut})` }}>
              <div className="size-20 rounded-full bg-white" />
            </div>
            <ul className="w-full space-y-1 text-sm">
              {demand.map((d, i) => (
                <li key={d.id} className="flex items-center gap-2">
                  <span aria-hidden className="size-3 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="flex-1">{d.label}</span><b>{small(d.searches)}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card space-y-3">
          <h2 className="font-bold">Why places were left out</h2>
          {reasons.length === 0 && <p className="muted text-sm">Nothing was left out.</p>}
          {reasons.map(({ r, n }) => (
            <div key={r}>
              <div className="flex justify-between text-sm"><span>{REASONS[r]}</span><b>{small(n)}</b></div>
              <div aria-hidden className="mt-1 h-2.5 rounded-full bg-navy/10">
                <div className="h-2.5 rounded-full bg-gold" style={{ width: `${(n / Math.max(...reasons.map((x) => x.n))) * 100}%` }} />
              </div>
            </div>
          ))}
          <dl className="space-y-1 border-t border-navy/10 pt-2 text-sm">
            <div className="flex justify-between"><dt>Booking requests</dt><dd className="font-bold">{sum.bookings}</dd></div>
            <div className="flex justify-between"><dt>Weekly checks answered</dt><dd className="font-bold">{sum.weekly} of {sum.businesses}</dd></div>
            <div className="flex justify-between"><dt>Published reviews</dt><dd className="font-bold">{sum.reviews}</dd></div>
          </dl>
        </section>
      </div>
      <section className="card">
        <h2 className="font-bold">Towns along the ETS line</h2>
        <ul className="mt-2 divide-y divide-navy/10 text-sm">
          <li className="flex justify-between py-2"><b>Kluang</b><span>{sum.ready} of {sum.businesses} ready (demo)</span></li>
          {["Segamat", "Kulai", "Johor Bahru"].map((t) => <li key={t} className="muted flex justify-between py-2"><span>{t}</span><span>Not started</span></li>)}
        </ul>
      </section>
      <div className="no-print flex gap-2">
        <button className="btn flex-1" onClick={exportCsv}>Download totals (CSV)</button>
        <button className="btn-2 flex-1" onClick={() => window.print()}>Print dashboard</button>
      </div>
      <p className="muted text-xs">Town totals only, no personal data. Searches are made up.</p>
    </Shell>
  );
}
