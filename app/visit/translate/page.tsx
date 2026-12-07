"use client";
import { useState } from "react";
import { Shell } from "@/components/shell";

// Fixed example text. The pilot would translate each owner's confirmed menu.
const MENU = [
  ["Nasi lemak", "Coconut rice with sambal and sides", "RM5"],
  ["Kuih lapis", "Steamed layered cake", "RM1"],
  ["Teh ais", "Iced milk tea", "RM2"],
];
const PHRASES = [
  ["How much is this?", "Berapa harga ini?"],
  ["Is there a place left today?", "Ada tempat lagi hari ini?"],
  ["What is in this food?", "Apa bahan dalam makanan ini?"],
  ["Which way to the station?", "Jalan ke stesen ke mana?"],
  ["Thank you", "Terima kasih"],
];

export default function Translate() {
  const [shown, setShown] = useState<number | null>(null);
  return (
    <Shell title="Menu and phrases" role="visit" open>
      <p className="tag-warn">AI translation example · not allergy advice, ask the shop about ingredients</p>
      <section className="card space-y-2">
        <h2 className="font-bold">Gerai Mak Teh menu</h2>
        <ul className="divide-y divide-navy/10">
          {MENU.map(([name, meaning, price]) => (
            <li key={name} className="flex justify-between gap-3 py-2 text-sm">
              <span><b lang="ms">{name}</b><span className="muted block">{meaning}</span></span>{price}
            </li>
          ))}
        </ul>
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Useful phrases</h2>
        <p className="muted text-xs">Tap to show it large in Bahasa Melayu.</p>
        {PHRASES.map(([en, ms], i) => (
          <button key={en} aria-expanded={shown === i} onClick={() => setShown(shown === i ? null : i)} className="block w-full border-t border-navy/10 py-2 text-left text-sm">
            {en}
            {shown === i && <span lang="ms" className="mt-1 block text-2xl font-extrabold text-red">{ms}</span>}
          </button>
        ))}
      </section>
    </Shell>
  );
}
