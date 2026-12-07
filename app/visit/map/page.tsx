"use client";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { PlaceArt } from "@/components/art";
import { BusyTag } from "@/components/busy";
import { Icon } from "@/components/icons";
import { PlaceMap } from "@/components/map";
import { Badge, hoursLabel, priceLabel, travelLabel } from "@/components/place-bits";
import { Shell } from "@/components/shell";
import { CATEGORIES, type Category } from "@/lib/data";
import { usePlaces, useStore } from "@/lib/store";

// the home page links here with ?c=food
const fromUrl = () => new URLSearchParams(window.location.search).get("c");
const noChange = () => () => {};

export default function ExplorePage() {
  const places = usePlaces();
  const { events } = useStore();
  const linked = useSyncExternalStore(noChange, fromUrl, () => null);
  const [picked, setPicked] = useState<Category | "all" | null>(null);
  const category = picked ?? CATEGORIES.find((c) => c.id === linked)?.id ?? "all";
  const [search, setSearch] = useState("");
  const [easy, setEasy] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const shown = useMemo(
    () => places.filter((p) =>
      (category === "all" || p.category === category) && (!easy || p.easyAccess) &&
      `${p.name} ${p.blurb}`.toLowerCase().includes(search.trim().toLowerCase())),
    [places, category, easy, search],
  );
  // tapped place first, then walkable places by distance
  const list = [...shown].sort((a, b) =>
    Number(b.id === selected) - Number(a.id === selected) || Number(a.needsRide) - Number(b.needsRide) || a.fromStation - b.fromStation);

  return (
    <Shell title="Explore Kluang" role="visit" open width="max-w-6xl">
      {events.map((e) => (
        <p key={e.id} className="card flex items-center gap-3 !border-gold !bg-amber-50 text-sm">
          <Icon name="spark" className="size-6 text-red" />
          <span><b>{e.name}</b> · {e.date} · {e.area} (pinned on the map)</span>
        </p>
      ))}
      <input type="search" aria-label="Search places" className="field !mt-0" placeholder="Search places, activities or food" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
          <button key={c.id} aria-pressed={category === c.id} onClick={() => setPicked(c.id)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm ${category === c.id ? "border-navy bg-navy text-white" : "border-navy/20 bg-white"}`}>
            {c.id !== "all" && <Icon name={c.id} className="size-4" />}{c.label}
          </button>
        ))}
      </div>
      <label className="flex min-h-10 items-center gap-2 text-sm">
        <input type="checkbox" className="size-5 accent-red" checked={easy} onChange={(e) => setEasy(e.target.checked)} /> Easy access only
      </label>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="lg:sticky lg:top-20"><PlaceMap places={shown} events={events} onSelect={setSelected} className="h-72 lg:h-[520px]" /></div>
        <ul className="space-y-3">
          {list.length === 0 && <li className="card text-sm">No places match. Try another category or search.</li>}
          {list.map((p) => (
            <li key={p.id}>
              <Link href={`/visit/place/${p.id}`} className={`card flex gap-3 !p-3 ${p.id === selected ? "!border-red" : ""}`}>
                <PlaceArt category={p.category} className="w-24 shrink-0 self-stretch" />
                <span className="space-y-1">
                  <span className="block font-head font-bold">{p.name}</span>
                  <span className="muted block text-sm">{travelLabel(p)} · {priceLabel(p)}</span>
                  <span className="muted block text-xs">{hoursLabel(p)}</span>
                  <Badge place={p} /> <BusyTag placeId={p.id} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
