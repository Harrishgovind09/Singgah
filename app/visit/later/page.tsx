"use client";
import { Icon, type IconName } from "@/components/icons";
import { Shell } from "@/components/shell";
import { update, useStore } from "@/lib/store";

const ITEMS: { id: string; icon: IconName; title: string; text: string; needs: string }[] = [
  { id: "bundle", icon: "train", title: "Train + activity bundle", text: "One purchase for your ETS trip and one activity.", needs: "Needs a KTMB partnership and a licensed payment provider." },
  { id: "pass", icon: "ticket", title: "Singgah Pass", text: "Several local experiences in one pass.", needs: "Needs partner operators and a licensed payment provider." },
];

export default function Later() {
  const { interest } = useStore();
  return (
    <Shell title="Coming later" role="visit" open>
      {ITEMS.map((i) => {
        const on = interest.includes(i.id);
        return (
          <section key={i.id} className="card space-y-2">
            <span className="tag-warn">Later stage · not for sale</span>
            <h2 className="flex items-center gap-2 font-bold"><Icon name={i.icon} className="size-6 text-red" />{i.title}</h2>
            <p className="text-sm">{i.text}</p>
            <p className="muted text-xs">{i.needs}</p>
            <button className={on ? "btn-2 w-full" : "btn w-full"} aria-pressed={on}
              onClick={() => update((s) => ({ interest: on ? s.interest.filter((x) => x !== i.id) : [...s.interest, i.id] }))}>
              {on ? "✓ Interest noted" : "I would use this"}
            </button>
          </section>
        );
      })}
    </Shell>
  );
}
