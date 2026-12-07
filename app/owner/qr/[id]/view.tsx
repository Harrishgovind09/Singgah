"use client";
import Link from "next/link";
import { Qr } from "@/components/qr";
import { Shell } from "@/components/shell";
import { useAllPlaces, useStore } from "@/lib/store";

export default function QrView({ id }: { id: string }) {
  const place = useAllPlaces().find((p) => p.id === id);
  const owner = useStore().auth.owner;
  if (!place || id !== owner)
    return (
      <Shell title="Shop QR sign" role="owner">
        <Link className="btn w-full" href="/owner">Go to my Hub</Link>
      </Shell>
    );
  return (
    <Shell title="Shop QR sign" role="owner">
      <section className="card space-y-3 text-center">
        <p className="text-sm font-bold tracking-widest text-red">SINGGAH JOHOR</p>
        <h2 className="text-2xl font-bold">{place.name}</h2>
        <Qr path={`/shop/${id}`} alt={`QR code that opens the ${place.name} page`} />
        <p className="text-sm">Scan to check this shop and check in.</p>
      </section>
      <button className="btn no-print w-full" onClick={() => window.print()}>Print sign</button>
    </Shell>
  );
}
