"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Shell } from "@/components/shell";
import { fmt } from "@/lib/planner";
import { setBookingStatus, usePlaces, useStore } from "@/lib/store";

export default function OwnerBooking() {
  const { ref } = useParams<{ ref: string }>();
  const booking = useStore().bookings.find((b) => b.id === ref);
  const place = usePlaces().find((p) => p.id === booking?.placeId);

  return (
    <Shell title="Booking request" role="owner" open>
      {!booking || !place?.session ? (
        <p className="card text-sm">Request not found on this device. In this mockup, bookings are stored on the phone that made them.</p>
      ) : (
        <section className="card space-y-3">
          <h2 className="text-lg font-bold">{place.name}</h2>
          <p className="text-sm">{booking.people} {booking.people === 1 ? "person" : "people"} · {fmt(place.session.start)} – {fmt(place.session.end)} · ref {booking.id}</p>
          {booking.status === "pending" ? (
            <div className="flex gap-2">
              <button className="btn flex-1" onClick={() => setBookingStatus(booking.id, "accepted")}>Accept</button>
              <button className="btn-2 flex-1" onClick={() => setBookingStatus(booking.id, "declined")}>Decline</button>
            </div>
          ) : (
            <p role="status" className="rounded-xl bg-mist p-3 text-sm font-semibold">Status: {booking.status}</p>
          )}
          {booking.status === "accepted" && (
            <button className="btn-2 w-full" onClick={() => setBookingStatus(booking.id, "checked-in")}>Confirm they arrived</button>
          )}
          <Link className="block text-center text-sm font-semibold text-red underline" href="/visit/pass">Back to the visitor’s pass (demo)</Link>
        </section>
      )}
    </Shell>
  );
}
