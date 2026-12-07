"use client";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { paymentName } from "@/lib/booking";
import { update, useAllPlaces, useStore } from "@/lib/store";

export default function Team() {
  const places = useAllPlaces();
  const { listings, reports, reviews, problems, halal } = useStore();
  const [certs, setCerts] = useState<Record<string, string>>({});
  const food = places.filter((p) => p.category === "food" && p.kind === "business");
  const name = (id: string) => places.find((p) => p.id === id)?.name ?? id;

  const unverified = places.filter((p) => p.kind === "business" && !p.verified);
  const held = places.flatMap((p) => {
    const { held } = paymentName(p.payeeName, listings[p.id]?.payeeName);
    return p.verified && held ? [{ id: p.id, from: p.payeeName ?? "none", to: held }] : [];
  });
  const waiting = reviews.filter((r) => r.status === "waiting");

  const decide = (bookingId: string, status: "published" | "hidden") =>
    update((s) => ({ reviews: s.reviews.map((r) => (r.bookingId === bookingId ? { ...r, status } : r)) }));

  return (
    <Shell title="Team checks" role="team" width="max-w-2xl">
      <section className="card space-y-3">
        <h2 className="font-bold">Shops to verify ({unverified.length})</h2>
        {unverified.length === 0 && <p className="muted text-sm">All done.</p>}
        {unverified.map((p) => (
          <div key={p.id} className="space-y-2 border-t border-navy/10 pt-2 text-sm">
            <p><b>{p.name}</b><span className="muted block">{p.whatsapp}</span></p>
            <p className="muted">Check: the owner controls this number, and visit the premises.</p>
            <button className="btn w-full" onClick={() => update((s) => ({ verified: [...s.verified, p.id] }))}>Mark as verified</button>
          </div>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Held payment names ({held.length})</h2>
        {held.length === 0 && <p className="muted text-sm">No changes waiting.</p>}
        {held.map((h) => (
          <div key={h.id} className="space-y-2 border-t border-navy/10 pt-2 text-sm">
            <p><b>{name(h.id)}</b><span className="muted block">{h.from} → {h.to}</span></p>
            <button className="btn w-full" onClick={() => update((s) => ({ payees: { ...s.payees, [h.id]: h.to } }))}>Re-checked, approve</button>
          </div>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Name mismatch reports ({reports.length})</h2>
        {reports.length === 0 && <p className="muted text-sm">No reports.</p>}
        {reports.map((id) => (
          <div key={id} className="flex items-center justify-between gap-2 border-t border-navy/10 pt-2 text-sm">
            <b>{name(id)}</b>
            <button className="btn-2" onClick={() => update((s) => ({ reports: s.reports.filter((x) => x !== id) }))}>Checked, close</button>
          </div>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Visitor problem reports ({problems.length})</h2>
        {problems.length === 0 && <p className="muted text-sm">No reports.</p>}
        {problems.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-2 border-t border-navy/10 pt-2 text-sm">
            <p><b>{name(r.placeId)}</b><span className="block">{r.kind}{r.note && `: ${r.note}`}</span></p>
            <button className="btn-2 shrink-0" onClick={() => update((s) => ({ problems: s.problems.filter((x) => x.id !== r.id) }))}>Resolved</button>
          </div>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Halal certificates</h2>
        <p className="muted text-sm">Enter a number only after checking a current certificate on the JAKIM halal directory. Demo numbers are made up.</p>
        {food.map((p) => (
          <div key={p.id} className="space-y-2 border-t border-navy/10 pt-2 text-sm">
            <b>{p.name}</b>
            {halal[p.id] ? (
              <div className="flex items-center justify-between gap-2">
                <span className="tag">JAKIM {halal[p.id]}</span>
                <button className="btn-2" onClick={() => update((s) => ({ halal: { ...s.halal, [p.id]: "" } }))}>Remove</button>
              </div>
            ) : (
              <form className="flex gap-2" onSubmit={(e) => {
                e.preventDefault();
                const number = certs[p.id]?.trim();
                if (number) update((s) => ({ halal: { ...s.halal, [p.id]: number } }));
              }}>
                <input aria-label={`Certificate number for ${p.name}`} className="field !mt-0" placeholder="Certificate number"
                  value={certs[p.id] ?? ""} onChange={(e) => setCerts({ ...certs, [p.id]: e.target.value })} />
                <button className="btn-2 shrink-0">Record</button>
              </form>
            )}
          </div>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Reviews to check ({waiting.length})</h2>
        {waiting.length === 0 && <p className="muted text-sm">None waiting.</p>}
        {waiting.map((r) => (
          <div key={r.bookingId} className="space-y-2 border-t border-navy/10 pt-2 text-sm">
            <p><b>{name(r.placeId)}</b> <span className="text-gold">{"★".repeat(r.stars)}</span><span className="block">{r.text || "(no text)"}</span></p>
            <div className="flex gap-2">
              <button className="btn flex-1" onClick={() => decide(r.bookingId, "published")}>Publish</button>
              <button className="btn-2 flex-1" onClick={() => decide(r.bookingId, "hidden")}>Hide</button>
            </div>
          </div>
        ))}
      </section>
    </Shell>
  );
}
