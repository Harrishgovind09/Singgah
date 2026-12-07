"use client";
import Link from "next/link";
import { useState } from "react";
import { hoursLabel } from "@/components/place-bits";
import { Shell } from "@/components/shell";
import { draftDescription, listingFor, readiness } from "@/lib/listing";
import { paymentName } from "@/lib/booking";
import { update, useAllPlaces, useStore, type Listing } from "@/lib/store";

export default function ListingView({ id }: { id: string }) {
  const place = useAllPlaces().find((p) => p.id === id);
  const { listings, auth } = useStore();
  const owner = auth.owner;
  const [notes, setNotes] = useState("");
  const [draft, setDraft] = useState("");
  if (!place || id !== owner)
    return (
      <Shell title="My listing" role="owner">
        <Link className="btn w-full" href="/owner">Go to my Hub</Link>
      </Shell>
    );
  const listing = listingFor(place, listings[id]);
  const { score } = readiness(place, listing);
  const { held } = paymentName(place.payeeName, listing.payeeName);

  const set = (change: Partial<Listing>) =>
    update((s) => ({ listings: { ...s.listings, [id]: { ...listingFor(place, s.listings[id]), ...change } } }));

  const text = (key: "name" | "price" | "payeeName" | "whatsapp" | "address", label: string, mode?: "numeric") => (
    <label className="block text-sm font-semibold">{label}
      <input className="field" inputMode={mode} value={listing[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );

  return (
    <Shell title="My listing" role="owner">
      <p className="card text-sm">Visitor-Ready Score: <b className="text-red">{score}/100</b></p>

      <section className="card space-y-3">
        <h2 className="font-semibold">Let AI write a draft</h2>
        <label className="block text-sm">In your own words, what do visitors do?
          <textarea className="field" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. learn to make traditional coffee and taste it" />
        </label>
        <button className="btn-2 w-full" disabled={!notes.trim()} onClick={() => setDraft(draftDescription(place, notes))}>Draft my description</button>
        {draft && (
          <div className="space-y-2 rounded-xl bg-mist p-3 text-sm">
            <p>{draft}</p>
            <button className="btn w-full" onClick={() => { set({ description: draft }); setDraft(""); }}>Approve and use</button>
          </div>
        )}
        <p className="text-xs text-navy/65">Example draft: AI is not connected in this mockup. Nothing is used until you approve it.</p>
      </section>

      <section className="card space-y-3">
        {text("name", "Business name")}
        <label className="block text-sm font-semibold">Description
          <textarea className="field" rows={3} value={listing.description} onChange={(e) => set({ description: e.target.value })} />
        </label>
        {text("whatsapp", "WhatsApp number")}
        {text("address", "Location")}
        {text("price", "Price per person (RM)", "numeric")}
        <div className="text-sm">
          <p className="font-semibold">Hours</p>
          {place.hoursConfirmed
            ? <p>✓ {hoursLabel(place)} · confirmed</p>
            : <button className="btn-2 mt-1 w-full" onClick={() => update((s) => ({ confirmed: [...s.confirmed, id] }))}>Confirm my session time</button>}
        </div>
        <label className="block text-sm font-semibold">Photo
          <input type="file" accept="image/*" className="field text-sm" onChange={(e) => set({ photo: !!e.target.files?.length })} />
          <span className="text-xs font-normal text-navy/65">{listing.photo ? "✓ Photo chosen (not uploaded in the mockup)" : "Use your own photo."}</span>
        </label>
        {text("payeeName", "Name shown on your payment QR")}
        {place.verified && (held || listing.whatsapp !== place.whatsapp) && (
          <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm">Held for re-check. Visitors still see your last checked details.</p>
        )}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-5" checked={listing.consent} onChange={(e) => set({ consent: e.target.checked })} />
          I agree to show this name so visitors can compare it before paying.
        </label>
        {!place.verified && <p className="text-xs text-navy/65">WhatsApp verification is done with a helper during the pilot. New numbers and payment names are held until checked.</p>}
        <p className="text-xs text-navy/65">Changes save on this device.</p>
        <Link className="btn w-full" href="/owner">Done</Link>
      </section>
    </Shell>
  );
}
