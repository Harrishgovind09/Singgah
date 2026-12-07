"use client";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { DEFAULT_SEATS, seatsLeft } from "@/lib/features";
import { update, useStore } from "@/lib/store";

function Forms({ id }: { id: string }) {
  const { seats, offers, perks, bookings } = useStore();
  const limit = seats[id] ?? DEFAULT_SEATS;
  const [text, setText] = useState(offers[id]?.text ?? "");
  const [from, setFrom] = useState(offers[id]?.from ?? "14:00");
  const [to, setTo] = useState(offers[id]?.to ?? "16:00");
  const [perk, setPerk] = useState(perks[id] ?? "");

  const setSeats = (n: number) => update((s) => ({ seats: { ...s.seats, [id]: Math.min(30, Math.max(0, n)) } }));
  const without = <T,>(map: Record<string, T>) => Object.fromEntries(Object.entries(map).filter(([k]) => k !== id));

  return (
    <>
      <section className="card space-y-2">
        <h2 className="font-bold">Seat limit per session</h2>
        <div className="flex items-center justify-center gap-4">
          <button className="btn-2 size-12 text-xl" aria-label="Fewer places" onClick={() => setSeats(limit - 1)}>−</button>
          <b className="w-12 text-center font-head text-3xl">{limit}</b>
          <button className="btn-2 size-12 text-xl" aria-label="More places" onClick={() => setSeats(limit + 1)}>+</button>
        </div>
        <p className="muted text-center text-sm">{seatsLeft(bookings, id, limit)} left. A full session closes by itself.</p>
      </section>

      <form className="card space-y-3" onSubmit={(e) => { e.preventDefault(); update((s) => ({ offers: { ...s.offers, [id]: { text: text.trim(), from, to } } })); }}>
        <h2 className="font-bold">Quiet-hour offer</h2>
        <label className="block text-sm font-semibold">Offer
          <input className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. RM5 off after lunch" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">From<input type="time" className="field" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="text-sm font-semibold">To<input type="time" className="field" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
        <button className="btn w-full" disabled={!text.trim()}>Publish offer</button>
        {offers[id] && (
          <>
            <p role="status" className="rounded-xl bg-mist p-3 text-sm">Live: {offers[id].text} ({offers[id].from}–{offers[id].to})</p>
            <button type="button" className="btn-2 w-full" onClick={() => { update((s) => ({ offers: without(s.offers) })); setText(""); }}>Remove offer</button>
          </>
        )}
      </form>

      <form className="card space-y-3" onSubmit={(e) => { e.preventDefault(); update((s) => ({ perks: perk.trim() ? { ...s.perks, [id]: perk.trim() } : without(s.perks) })); }}>
        <h2 className="font-bold">Train arrival perk</h2>
        <label className="block text-sm font-semibold">What you give to visitors who show a train ticket
          <input className="field" value={perk} onChange={(e) => setPerk(e.target.value)} placeholder="e.g. free iced tea" />
        </label>
        <button className="btn w-full">Save perk</button>
        {perks[id] && <p role="status" className="rounded-xl bg-mist p-3 text-sm">Live: {perks[id]}</p>}
        <p className="muted text-xs">You choose it and you pay for it. Leave empty to remove.</p>
      </form>
    </>
  );
}

export default function Offers() {
  const id = useStore().auth.owner;
  return (
    <Shell title="Seats and offers" role="owner">
      {id && <Forms key={id} id={id} />}
    </Shell>
  );
}
