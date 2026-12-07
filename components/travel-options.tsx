"use client";
// Rain, family, prayer, last train, diet and budget choices for the planner.
import { LAST_TRAIN_EXTRA, PRAYER, type Search } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { fmt } from "@/lib/planner";
import { update, useStore } from "@/lib/store";

type Flag = "rain" | "family" | "prayer" | "lastTrain" | "halal" | "vegetarian";

const FLAGS: { id: Flag; label: string }[] = [
  { id: "rain", label: "Rain plan (indoor only)" },
  { id: "family", label: "Family friendly" },
  { id: "prayer", label: "Prayer break" },
  { id: "lastTrain", label: "Last train of the day" },
  { id: "halal", label: "Halal certified food" },
  { id: "vegetarian", label: "Vegetarian food" },
];

export function TravelOptions() {
  const { query } = useStore();
  const t = useT();
  const set = (change: Partial<Search>) => update((s) => ({ query: { ...s.query, ...change } }));

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{t("Travel options")}</legend>
      <div className="grid gap-x-3 sm:grid-cols-2">
        {FLAGS.map((f) => (
          <label key={f.id} className="flex min-h-10 items-center gap-2 text-sm">
            <input type="checkbox" className="size-5 shrink-0 accent-red" checked={!!query[f.id]} onChange={(e) => set({ [f.id]: e.target.checked })} />
            {t(f.label)}
          </label>
        ))}
      </div>
      {query.prayer && <p className="muted text-xs">Keeps {fmt(PRAYER.start)} – {fmt(PRAYER.end)} free for {PRAYER.name}. Example time: check JAKIM e-Solat for the day.</p>}
      {query.lastTrain && <p className="tag-warn">Missing the last train means staying the night. We add {LAST_TRAIN_EXTRA} min to your buffer.</p>}
      <label className="block text-sm font-semibold">{t("Budget per person")}
        <select className="field" value={query.budget ?? ""} onChange={(e) => set({ budget: e.target.value ? Number(e.target.value) : undefined })}>
          <option value="">No limit</option>
          {[20, 50, 80].map((n) => <option key={n} value={n}>Up to RM{n}</option>)}
        </select>
      </label>
    </fieldset>
  );
}
