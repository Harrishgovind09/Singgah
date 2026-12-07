"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { Shell } from "@/components/shell";
import { Steps } from "@/components/steps";
import { TravelOptions } from "@/components/travel-options";
import { CATEGORIES, type Category } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { readRequest } from "@/lib/jom";
import { fmt, toInput, toMinutes } from "@/lib/planner";
import { update, useStore } from "@/lib/store";

type Message = { from: "jom" | "me"; text: string };

const SAMPLE = "I like crafts, local food, a walk and a farm. Back by 2pm";

export default function Visit() {
  const { query, date } = useStore();
  const router = useRouter();
  const t = useT();
  const [text, setText] = useState("");
  const [chat, setChat] = useState<Message[]>([
    { from: "jom", text: "Hi! What would you like to explore in Kluang, and when must you be back at the station?" },
  ]);

  const set = (change: Partial<typeof query>) => update((s) => ({ query: { ...s.query, ...change } }));

  const send = (message: string) => {
    if (!message.trim()) return;
    const { query: next, understood } = readRequest(message, query);
    set(next);
    const names = CATEGORIES.filter((c) => next.interests.includes(c.id)).map((c) => c.label.toLowerCase());
    const reply = understood
      ? `Great: ${names.join(", ")}. Arriving ${fmt(next.arrive)}, back by ${fmt(next.backBy)}. Check below, then create your plan.`
      : "Try something like “I want crafts and food, back by 2pm”.";
    setChat((c) => [...c, { from: "me", text: message }, { from: "jom", text: reply }]);
    setText("");
  };

  const toggle = (id: Category) =>
    set({ interests: query.interests.includes(id) ? query.interests.filter((i) => i !== id) : [...query.interests, id] });

  const valid = query.interests.length > 0 && query.backBy > query.arrive;

  return (
    <Shell title={t("Next Stop Planner")} role="visit" width="max-w-4xl">
      <Steps at={0} />
      <div className="grid items-start gap-4 md:grid-cols-2">
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-navy/10">
          <h2 className="flex items-center gap-2 bg-navy px-4 py-3 font-bold text-white">
            <Icon name="chat" className="size-5 text-gold" />Jom · your local guide
          </h2>
          <div className="space-y-2 p-4">
            <div aria-live="polite" className="space-y-2">
              {chat.map((m, i) => (
                <p key={i} className={`w-fit max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.from === "me" ? "ml-auto rounded-br-sm bg-red text-white" : "rounded-bl-sm bg-mist"}`}>
                  {m.text}
                </p>
              ))}
            </div>
            {chat.length === 1 && <button className="tag min-h-9 text-left" onClick={() => send(SAMPLE)}>“{SAMPLE}”</button>}
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
              <input aria-label="Message Jom" className="field !mt-0" placeholder="Type your request" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="btn-2">Send</button>
            </form>
            <p className="muted text-xs">Example guide: AI is not connected in this mockup.</p>
          </div>
        </section>

        <section className="card space-y-4">
          <h2 className="font-bold">{t("Trip details")}</h2>
          <fieldset>
            <legend className="text-sm font-semibold">{t("Interests")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const on = query.interests.includes(c.id);
                return (
                  <button key={c.id} type="button" aria-pressed={on} onClick={() => toggle(c.id)}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm ${on ? "border-navy bg-navy text-white" : "border-navy/20"}`}>
                    <Icon name={c.id} className="size-4" />{c.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <label className="block text-sm font-semibold">{t("Visit date")}
            <input type="date" className="field" value={date} onChange={(e) => update(() => ({ date: e.target.value }))} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-semibold">{t("I arrive")}
              <input type="time" className="field" value={toInput(query.arrive)} onChange={(e) => e.target.value && set({ arrive: toMinutes(e.target.value) })} />
            </label>
            <label className="text-sm font-semibold">{t("Be back by")}
              <input type="time" className="field" value={toInput(query.backBy)} onChange={(e) => e.target.value && set({ backBy: toMinutes(e.target.value) })} />
            </label>
          </div>
          <label className="block text-sm font-semibold">{t("Safety buffer for delays")}
            <select className="field" value={query.buffer} onChange={(e) => set({ buffer: Number(e.target.value) })}>
              {[15, 30, 45, 60].map((n) => <option key={n} value={n}>{n} minutes</option>)}
            </select>
          </label>
          <TravelOptions />
          {!valid && <p role="alert" className="text-sm text-red">Pick an interest, and a return time after you arrive.</p>}
          <button className="btn w-full" disabled={!valid}
            onClick={() => { update((s) => ({ plansMade: s.plansMade + 1 })); router.push("/visit/plan"); }}>
            {t("Create my plan →")}
          </button>
          <p className="muted text-xs">Enter your own train time and check it with KTMB.</p>
        </section>
      </div>
    </Shell>
  );
}
