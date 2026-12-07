"use client";
import { Shell } from "@/components/shell";
import { fmt } from "@/lib/planner";
import { setBookingStatus, update, useAllPlaces, useStore } from "@/lib/store";

export default function Requests() {
  const { auth, bookings, walkIns, groups } = useStore();
  const id = auth.owner ?? "";
  const place = useAllPlaces().find((p) => p.id === id);
  const mine = bookings.filter((b) => b.placeId === id).reverse();
  const myGroups = groups.filter((g) => g.placeId === id);
  const answer = (groupId: string, status: "accepted" | "declined") =>
    update((s) => ({ groups: s.groups.map((g) => (g.id === groupId ? { ...g, status } : g)) }));

  return (
    <Shell title="Booking requests" role="owner">
      {mine.length === 0 && <p className="card text-sm">No requests yet. They also arrive on WhatsApp with an accept link.</p>}
      {mine.map((b) => (
        <article key={b.id} className="card space-y-2">
          <div className="flex justify-between"><b className="font-mono">{b.id}</b><span className={b.status === "pending" ? "tag-warn" : "tag"}>{b.status}</span></div>
          <p className="text-sm">{b.people} {b.people === 1 ? "person" : "people"}{place?.session && ` · ${fmt(place.session.start)} – ${fmt(place.session.end)}`}</p>
          {b.status === "pending" && (
            <div className="flex gap-2">
              <button className="btn flex-1" onClick={() => setBookingStatus(b.id, "accepted")}>Accept</button>
              <button className="btn-2 flex-1" onClick={() => setBookingStatus(b.id, "declined")}>Decline</button>
            </div>
          )}
          {b.status === "accepted" && <button className="btn-2 w-full" onClick={() => setBookingStatus(b.id, "checked-in")}>Confirm they arrived</button>}
        </article>
      ))}
      {myGroups.map((g) => (
        <article key={g.id} className="card space-y-2 !border-gold">
          <div className="flex justify-between"><b>Group request · {g.size} people</b><span className={g.status === "pending" ? "tag-warn" : "tag"}>{g.status}</span></div>
          <p className="text-sm">{g.note || "No note"}</p>
          {g.status === "pending" && (
            <div className="flex gap-2">
              <button className="btn flex-1" onClick={() => answer(g.id, "accepted")}>Accept group</button>
              <button className="btn-2 flex-1" onClick={() => answer(g.id, "declined")}>Decline group</button>
            </div>
          )}
        </article>
      ))}
      <section className="card space-y-2">
        <h2 className="font-bold">Walk-in visitors</h2>
        <p className="text-sm">Confirmed so far: <b>{walkIns[id] ?? 0}</b></p>
        <button className="btn-2 w-full" onClick={() => update((s) => ({ walkIns: { ...s.walkIns, [id]: (s.walkIns[id] ?? 0) + 1 } }))}>Confirm a walk-in</button>
      </section>
    </Shell>
  );
}
