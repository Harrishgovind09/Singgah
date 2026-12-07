"use client";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { paymentName } from "@/lib/booking";
import { setBookingStatus, update, usePlaces, usePlacesReady, useStore } from "@/lib/store";

export default function ShopView({ id }: { id: string }) {
  const place = usePlaces().find((p) => p.id === id)!;
  const { bookings, listings, reports } = useStore();
  const reported = reports.includes(id);
  const ready = usePlacesReady();
  if (!place)
    return (
      <Shell title={ready ? "Shop not found" : "Checking shop"} role="visit" open>
        <p className="card text-sm">{ready ? "This QR does not match a listed shop. Do not pay until you are sure." : "Checking this shop…"}</p>
      </Shell>
    );
  const accepted = bookings.find((b) => b.placeId === id && b.status === "accepted");
  const name = paymentName(place.payeeName, listings[id]?.payeeName);
  const visited = bookings.some((b) => b.placeId === id && b.status === "checked-in");

  return (
    <Shell title="TrustFlow shop check" role="visit" open>
      {accepted && (
        <section className="card space-y-2 !border-green !bg-mist">
          <p className="text-sm">You have pass <b>{accepted.id}</b> for this shop.</p>
          <button className="btn w-full" onClick={() => setBookingStatus(accepted.id, "checked-in")}>Check in now</button>
        </section>
      )}
      {visited && !accepted && <p role="status" className="card !border-green !bg-mist font-semibold">★ Checked in. Stamp added. <Link className="underline" href="/visit/pass">Leave a review</Link></p>}

      <section className="card space-y-3">
        <span className={place.verified ? "tag" : "tag-warn"}>{place.verified ? "✓ Verified page" : "Not yet verified"}</span>
        <h2 className="text-xl font-bold">{place.name}</h2>
        <dl className="space-y-2 text-sm">
          <div><dt className="text-navy/65">WhatsApp (fictional)</dt><dd>{place.whatsapp}</dd></div>
          <div><dt className="text-navy/65">Last checked</dt><dd>{place.checkedOn}</dd></div>
          {place.verified && <div><dt className="text-navy/65">What was checked</dt><dd>The owner controls this WhatsApp number.</dd></div>}
        </dl>
        {place.verified && name.shown && (
          <div className="rounded-xl border-2 border-sun bg-amber-50 p-3">
            <p className="text-sm">Before paying, your bank app should show:</p>
            <p className="mt-1 font-mono text-lg font-bold">{name.shown}</p>
            <p className="mt-1 text-sm">A different name? <b>Stop and report it.</b></p>
            {name.held && <p className="muted mt-1 text-xs">The owner has asked to change this name. The new one is not verified yet.</p>}
          </div>
        )}
        {place.verified && (
          <button className="btn-2 w-full" disabled={reported} onClick={() => update((st) => ({ reports: [...st.reports, id] }))}>
            {reported ? "Reported to the SINGGAH team" : "The name does not match"}
          </button>
        )}
        <p className="text-xs text-navy/65">This confirms who runs the listing, not service quality. SINGGAH handles no payments.</p>
      </section>
    </Shell>
  );
}
