// Visitor-Ready Score: a private to-do list for the owner. It never ranks operators.
import { type Place } from "./data.ts";
import { type Listing } from "./store.ts";

export function listingFor(place: Place, saved?: Listing): Listing {
  if (saved) return saved;
  const done = place.verified;
  return {
    name: place.name,
    description: done ? place.blurb : "",
    price: place.price ? String(place.price) : "",
    payeeName: place.payeeName ?? "",
    consent: done,
    photo: false,
    whatsapp: place.whatsapp,
    address: done ? "Near Kluang station (fictional)" : "",
  };
}

export function readiness(place: Place, l: Listing) {
  const items = [
    { label: "Business name", done: !!l.name.trim(), points: 10 },
    { label: "Describe what visitors do", done: l.description.trim().length >= 20, points: 15 },
    { label: "Confirm your hours or session time", done: place.hoursConfirmed, points: 25 },
    { label: "Add your price", done: !!l.price.trim(), points: 5 },
    { label: "Add your location", done: !!l.address.trim(), points: 5 },
    { label: "Verify your WhatsApp number", done: place.verified, points: 20 },
    { label: "Add a photo", done: l.photo, points: 10 },
    { label: "Share your payment-QR name", done: l.consent && !!l.payeeName.trim(), points: 10 },
  ];
  return { items, score: items.reduce((n, i) => n + (i.done ? i.points : 0), 0) };
}

/** Example draft that stands in for the language model. Uses only what the owner typed. */
export function draftDescription(place: Place, notes: string): string {
  const clean = notes.trim().replace(/\s+/g, " ").replace(/[.!?]*$/, "");
  const minutes = place.session ? place.session.end - place.session.start : place.open?.stay;
  const facts = [
    minutes && `about ${minutes} minutes`,
    place.needsRide ? `a ${place.fromStation}-minute ride from Kluang station` : `a ${place.fromStation}-minute walk from Kluang station`,
  ].filter(Boolean).join(", ");
  return `${clean.charAt(0).toUpperCase()}${clean.slice(1)}. Plan for ${facts}.`;
}
