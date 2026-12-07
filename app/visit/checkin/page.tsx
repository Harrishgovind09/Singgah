"use client";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Shell } from "@/components/shell";
import { Steps } from "@/components/steps";
import { usePlaces, useStore } from "@/lib/store";

export default function CheckIn() {
  const places = usePlaces();
  const ready = useStore().bookings.filter((b) => b.status === "accepted");

  return (
    <Shell title="Check in" role="visit">
      <Steps at={2} />
      <section className="card flex flex-col items-center gap-3 text-center">
        <span className="rounded-2xl bg-mist p-5 text-green"><Icon name="qr" className="size-16" /></span>
        <h2 className="text-lg font-bold">Scan the shop’s QR sign</h2>
        <p className="muted text-sm">Open your phone camera and point it at the sign. The shop’s checked page opens, with a check-in button for your pass.</p>
      </section>
      {ready.length === 0 && (
        <p className="card text-sm">No accepted pass yet. <Link className="font-semibold text-red underline" href="/visit/pass">See your bookings</Link>. Walk-ins are confirmed by the owner.</p>
      )}
      {ready.map((b) => (
        <Link key={b.id} href={`/shop/${b.placeId}`} className="btn w-full">
          Demo scan: {places.find((p) => p.id === b.placeId)?.name} ({b.id})
        </Link>
      ))}
    </Shell>
  );
}
