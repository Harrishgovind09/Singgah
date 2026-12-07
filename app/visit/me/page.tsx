"use client";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { Shell } from "@/components/shell";
import { usePlaces, useStore } from "@/lib/store";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/visit/plan", label: "My saved day plan", icon: "calendar" },
  { href: "/visit/translate", label: "Menu and phrase translator", icon: "chat" },
  { href: "/visit/later", label: "Train bundles and Singgah Pass", icon: "ticket" },
];
const STATIONS = ["Segamat", "Kluang", "Kulai", "JB Sentral"];

export default function Me() {
  const { auth, bookings, reviews, perks } = useStore();
  const places = usePlaces();
  const visited = bookings.filter((b) => b.status === "checked-in");

  return (
    <Shell title={`Hello, ${auth.visit ?? "visitor"}`} role="visit">
      <section className="card space-y-3">
        <h2 className="font-bold">ETS station stamp trail</h2>
        <ol className="grid grid-cols-4 gap-2 text-center text-xs">
          {STATIONS.map((s) => {
            const n = s === "Kluang" ? visited.length : 0;
            return (
              <li key={s}>
                <span className={`mx-auto grid size-14 place-items-center rounded-full border-2 border-dashed ${n ? "border-red bg-red text-white" : "border-navy/25 text-navy/30"}`}>
                  <Icon name="train" className="size-7" />
                </span>
                <span className="mt-1 block font-semibold">{s}</span>
                <span className="muted">{s === "Kluang" ? `${n} ${n === 1 ? "stamp" : "stamps"}` : "Later"}</span>
              </li>
            );
          })}
        </ol>
        {visited.map((b) => <p key={b.id} className="muted text-sm">★ {places.find((p) => p.id === b.placeId)?.name}</p>)}
      </section>

      <section className="card space-y-2">
        <h2 className="font-bold">Train arrival perks</h2>
        {places.filter((p) => perks[p.id]).map((p) => (
          <p key={p.id} className="text-sm"><b>{p.name}:</b> {perks[p.id]}</p>
        ))}
        <p className="muted text-xs">Show your ticket to the owner. SINGGAH never stores it.</p>
      </section>

      <ul className="card divide-y divide-navy/10 !py-1">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex min-h-12 items-center gap-3 text-sm font-semibold">
              <Icon name={l.icon} className="size-5 text-red" /><span className="flex-1">{l.label}</span>→
            </Link>
          </li>
        ))}
      </ul>
      <p className="muted text-sm">Reviews written: {reviews.length}</p>
      <a className="btn w-full" href="tel:999">Emergency: call 999</a>
      <p className="muted text-xs">This only opens your dialer. It sends no location, and SINGGAH is not an emergency service.</p>
    </Shell>
  );
}
