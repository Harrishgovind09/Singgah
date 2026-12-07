"use client";
// Photo checklist, seasonal menu reminder and diet information for owners.
import type { Place } from "@/lib/data";
import { update, useStore } from "@/lib/store";

const PHOTOS = ["Shop front or sign", "Activity or food", "Price list or menu", "Entrance and access", "Toilet or washing area"];

export function PhotoChecklist({ id }: { id: string }) {
  const done = useStore().photos[id] ?? [];
  const toggle = (item: string) =>
    update((s) => {
      const have = s.photos[id] ?? [];
      return { photos: { ...s.photos, [id]: have.includes(item) ? have.filter((x) => x !== item) : [...have, item] } };
    });

  return (
    <section className="card">
      <h2 className="font-bold">Photo checklist · {done.length} of {PHOTOS.length}</h2>
      {PHOTOS.map((p) => (
        <label key={p} className="flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-green" checked={done.includes(p)} onChange={() => toggle(p)} />{p}
        </label>
      ))}
      <p className="muted text-xs">Take your own photos. Ask before showing anyone’s face.</p>
    </section>
  );
}

export function MenuReminder({ place }: { place: Place }) {
  const { menuChecked, vegetarian } = useStore();
  const done = menuChecked.includes(place.id);
  const veg = vegetarian[place.id] ?? !!place.vegetarian;

  return (
    <section className={`card space-y-2 ${done ? "" : "!border-gold !bg-amber-50"}`}>
      <h2 className="font-bold">Seasonal {place.category === "food" ? "menu" : "offer"} reminder</h2>
      {done ? (
        <p className="text-sm">✓ Checked for the February 2027 season.</p>
      ) : (
        <>
          <p className="text-sm">A new season starts in February. Do your items, prices or festive dates change?</p>
          <button className="btn-2 w-full" onClick={() => update((s) => ({ menuChecked: [...s.menuChecked, place.id] }))}>I have checked them</button>
        </>
      )}
      {place.category === "food" && (
        <label className="flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-green" checked={veg}
            onChange={(e) => update((s) => ({ vegetarian: { ...s.vegetarian, [place.id]: e.target.checked } }))} />
          We serve vegetarian food
        </label>
      )}
      {place.category === "food" && (
        <p className="muted text-xs">Halal is shown only after the team checks your JAKIM certificate.</p>
      )}
    </section>
  );
}
