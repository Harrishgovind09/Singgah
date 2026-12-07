"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaceArt } from "@/components/art";
import { BusyTag } from "@/components/busy";
import { PlaceMap } from "@/components/map";
import { Badge, directionsUrl, hoursLabel, priceLabel, travelLabel } from "@/components/place-bits";
import { Shell } from "@/components/shell";
import { GroupRequest, ReportProblem, ShopMarks } from "@/components/shop-bits";
import { liveBooking } from "@/lib/booking";
import { DEFAULT_SEATS, seatsLeft } from "@/lib/features";
import { check } from "@/lib/planner";
import { requestBooking, signIn, usePlaces, usePlacesReady, useStore } from "@/lib/store";

export default function PlaceView({ id }: { id: string }) {
  const places = usePlaces();
  const { query, bookings, seats, offers, perks, reviews, auth } = useStore();
  const [people, setPeople] = useState(1);
  const only = useMemo(() => places.filter((p) => p.id === id), [places, id]);
  const place = only[0];
  const ready = usePlacesReady();
  if (!place)
    return (
      <Shell title={ready ? "Place not found" : "Loading place"} role="visit" open>
        {ready ? (
          <p className="card text-sm">This place is not listed. <Link className="font-semibold text-red underline" href="/visit/map">Explore Kluang</Link></p>
        ) : (
          <p className="card text-sm" role="status">Looking up this place…</p>
        )}
      </Shell>
    );

  const verdict = check(place, "station", query.arrive, query);
  const live = liveBooking(bookings, id);
  const declined = !live && bookings.findLast((b) => b.placeId === id)?.status === "declined";
  const left = seatsLeft(bookings, id, seats[id] ?? DEFAULT_SEATS);
  const published = reviews.filter((r) => r.placeId === id && r.status === "published");

  return (
    <Shell title={place.name} role="visit" open>
      <section className="card space-y-2">
        <PlaceArt category={place.category} className="h-40" />
        <div className="flex flex-wrap gap-2"><ShopMarks place={place} /><Badge place={place} /><BusyTag placeId={id} /></div>
        <p className="text-sm">{place.blurb}</p>
        <p className="muted text-sm">{priceLabel(place)} · {hoursLabel(place)} · {travelLabel(place)}{place.easyAccess && " · Easy access"}</p>
        <p className="muted text-sm">
          {place.indoor ? "Indoors, fine in rain" : "Outdoors"}{place.family && " · Family friendly"} · Walk from station: {place.needsRide ? "ride needed" : place.shade}
        </p>
        {place.category === "food" && (place.halalCert || place.vegetarian) && (
          <p className="text-sm">
            {place.halalCert && <span className="tag mr-2">Halal · JAKIM {place.halalCert}</span>}
            {place.vegetarian && <span className="tag">Vegetarian options (owner says)</span>}
          </p>
        )}
        <p className={`rounded-xl p-3 text-sm ${verdict.ok ? "bg-mist" : "bg-amber-50"}`}>
          {verdict.ok ? "✓ Fits your times." : `✕ Does not fit your times. ${verdict.explain}`}
        </p>
        {offers[id] && <p className="rounded-xl bg-amber-50 p-3 text-sm"><b>Quiet-hour offer:</b> {offers[id].text} ({offers[id].from}–{offers[id].to})</p>}
        {perks[id] && <p className="rounded-xl bg-mist p-3 text-sm"><b>Train arrival perk:</b> {perks[id]}</p>}
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-red">
          {place.verified && <Link className="underline" href={`/shop/${id}`}>Check this shop before paying</Link>}
          <Link className="underline" href="/visit/translate">Menu and phrases</Link>
        </div>
      </section>
      <PlaceMap places={only} className="h-48" />
      <a className="btn-2 w-full" target="_blank" rel="noreferrer" href={directionsUrl(place)}>Open directions in a map app</a>

      {place.session && place.hoursConfirmed && (
        <section className="card space-y-3">
          <h2 className="font-bold">Book a place</h2>
          {live ? (
            <>
              <p className="text-sm">Request {live.id} is <b>{live.status === "pending" ? "unconfirmed until the owner replies" : live.status}</b>.</p>
              {live.status === "pending" && (
                <div className="space-y-2 rounded-xl border border-dashed border-navy/30 p-3 text-sm">
                  <p className="muted text-xs font-semibold">WhatsApp message (example, nothing is sent)</p>
                  <p>“Hi {place.name}, may {live.people} join your session? Ref {live.id}. Accept or decline here:”</p>
                  <Link className="font-semibold text-red underline" href={`/owner/booking/${live.id}`}>Open the owner’s link →</Link>
                </div>
              )}
              <Link className="btn w-full" href="/visit/pass">My bookings</Link>
            </>
          ) : left === 0 ? (
            <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold">This session is full.</p>
          ) : !auth.visit ? (
            <>
              <button className="btn w-full" onClick={() => signIn("visit", "Guest")}>Continue as guest to book</button>
              <Link className="btn-2 w-full" href="/login/visit">Sign in</Link>
            </>
          ) : (
            <>
              {declined && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm">
                  The owner declined your last request. <Link className="font-semibold text-red underline" href="/visit/plan">Pick a backup from your day</Link>.
                </p>
              )}
              <p className="muted text-sm">{left} {left === 1 ? "place" : "places"} left</p>
              <label className="block text-sm">People
                <select className="field" value={Math.min(people, left)} onChange={(e) => setPeople(Number(e.target.value))}>
                  {Array.from({ length: Math.min(4, left) }, (_, i) => <option key={i}>{i + 1}</option>)}
                </select>
              </label>
              <button className="btn w-full" disabled={!verdict.ok} onClick={() => requestBooking(id, Math.min(people, left))}>Request on WhatsApp</button>
              <p className="muted text-xs">Pay at the business.</p>
            </>
          )}
        </section>
      )}

      {place.kind === "business" && place.session && <GroupRequest place={place} />}
      <ReportProblem place={place} />

      <section className="card space-y-2">
        <h2 className="font-bold">Reviews from confirmed visits</h2>
        {published.length === 0 && <p className="muted text-sm">No reviews yet.</p>}
        {published.map((r) => (
          <p key={r.bookingId} className="border-t border-navy/10 pt-2 text-sm"><span className="text-gold">{"★".repeat(r.stars)}</span> {r.text}</p>
        ))}
      </section>
    </Shell>
  );
}
