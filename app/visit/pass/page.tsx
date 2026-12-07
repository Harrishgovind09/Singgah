"use client";
import Link from "next/link";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { Steps } from "@/components/steps";
import { canReview } from "@/lib/features";
import { fmt } from "@/lib/planner";
import { update, usePlaces, useStore, type Booking } from "@/lib/store";

const LABEL = { pending: "Unconfirmed", accepted: "Accepted", declined: "Declined", "checked-in": "Visited ★" };

function ReviewForm({ booking }: { booking: Booking }) {
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  return (
    <form className="space-y-2 rounded-xl bg-mist p-3" onSubmit={(e) => {
      e.preventDefault();
      update((s) => ({ reviews: [...s.reviews, { bookingId: booking.id, placeId: booking.placeId, stars, text: text.trim(), status: "waiting" }] }));
    }}>
      <fieldset>
        <legend className="text-sm font-semibold">How was your visit?</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} stars`} aria-pressed={stars === n} onClick={() => setStars(n)}
            className={`size-10 text-2xl ${n <= stars ? "text-gold" : "text-navy/25"}`}>★</button>
        ))}
      </fieldset>
      <input aria-label="Short review" className="field !mt-0" maxLength={140} placeholder="A short note (optional)" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn w-full" disabled={!stars}>Send review</button>
    </form>
  );
}

export default function Passes() {
  const { bookings, reviews, date } = useStore();
  const places = usePlaces();
  const step = bookings.some((b) => b.status === "checked-in") ? 3 : bookings.some((b) => b.status === "accepted") ? 2 : 1;

  return (
    <Shell title="My bookings" role="visit">
      <Steps at={step} />
      {bookings.length === 0 && (
        <p className="card text-sm">No bookings yet. <Link className="font-semibold text-red underline" href="/visit/plan">Pick a stop from your day</Link>.</p>
      )}
      {[...bookings].reverse().map((b) => {
        const place = places.find((p) => p.id === b.placeId);
        if (!place?.session) return null;
        const review = reviews.find((r) => r.bookingId === b.id);
        return (
          <article key={b.id} className="card space-y-2 !border-l-8 !border-l-red">
            <span className={b.status === "pending" || b.status === "declined" ? "tag-warn" : "tag"}>{LABEL[b.status]}</span>
            <h2 className="font-bold">{place.name}</h2>
            <p className="text-sm">{date} · {fmt(place.session.start)} – {fmt(place.session.end)} · {b.people} {b.people === 1 ? "person" : "people"}</p>
            <p className="font-mono text-2xl font-bold tracking-widest">{b.id}</p>
            {b.status === "accepted" && (
              <>
                <p className="muted text-sm">At the shop, scan its QR sign with your camera to check in.</p>
                <Link className="btn w-full" href={`/shop/${place.id}`}>Simulate scanning the shop QR</Link>
              </>
            )}
            {b.status === "pending" && <Link className="btn-2 w-full" href={`/owner/booking/${b.id}`}>Open the owner’s link (demo)</Link>}
            {b.status === "declined" && <Link className="btn-2 w-full" href="/visit/plan">Pick a backup</Link>}
            {canReview(b, reviews) && <ReviewForm booking={b} />}
            {review && <p className="muted text-sm">Your review: {"★".repeat(review.stars)} · {review.status === "waiting" ? "waiting for a check" : review.status}</p>}
          </article>
        );
      })}
      <p className="muted text-xs">Passes stay on this phone. Your location is never tracked.</p>
    </Shell>
  );
}
