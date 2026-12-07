"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { CATEGORIES, STATION, type Category, type Place } from "@/lib/data";
import { fmt, toMinutes } from "@/lib/planner";
import { signIn, update } from "@/lib/store";

const STEPS = ["Your business", "Session", "Check and agree"];

export default function Join() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    name: "", category: "craft" as Category, whatsapp: "+60 00-000 ", blurb: "",
    start: "11:00", end: "12:00", price: "20", walk: "10", payee: "", consent: false,
  });
  const set = (change: Partial<typeof f>) => setF((x) => ({ ...x, ...change }));
  const start = toMinutes(f.start);
  const end = toMinutes(f.end);
  const ok = [
    f.name.trim() && f.whatsapp.replace(/\D/g, "").length >= 9 && f.blurb.trim(),
    end > start && Number(f.walk) > 0 && Number(f.price) >= 0,
    f.consent,
  ][step];

  const finish = () => {
    const id = `new-${Date.now().toString(36)}`;
    const shop: Place = {
      id, name: f.name.trim(), kind: "business", category: f.category, blurb: f.blurb.trim(),
      price: Number(f.price), lat: STATION.lat - 0.002, lng: STATION.lng + 0.003, fromStation: Number(f.walk),
      needsRide: false, easyAccess: false, session: { start, end }, hoursConfirmed: true,
      checkedOn: "Waiting for the team", whatsapp: f.whatsapp.trim(), payeeName: f.payee.trim().toUpperCase() || undefined, verified: false,
      indoor: true, family: true, shade: "partly shaded", area: "Station area",
    };
    update((s) => ({ newShops: [...s.newShops, shop] }));
    signIn("owner", id);
    router.push("/owner");
  };

  const input = (key: "name" | "whatsapp" | "price" | "walk" | "payee", label: string, mode?: "numeric" | "tel") => (
    <label className="block text-sm font-semibold">{label}
      <input className="field" inputMode={mode} value={f[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );

  return (
    <Shell title="Register your business">
      <ol className="flex gap-1 text-xs">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className="flex-1">
            <span className={`block h-1.5 rounded-full ${i <= step ? "bg-red" : "bg-navy/15"}`} />
            <span className={i === step ? "font-bold text-red" : "muted"}>{s}</span>
          </li>
        ))}
      </ol>
      <form className="card space-y-3" onSubmit={(e) => { e.preventDefault(); if (step < 2) setStep(step + 1); else finish(); }}>
        {step === 0 && (
          <>
            {input("name", "Business name")}
            <label className="block text-sm font-semibold">Type
              <select className="field" value={f.category} onChange={(e) => set({ category: e.target.value as Category })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
            {input("whatsapp", "WhatsApp number", "tel")}
            <label className="block text-sm font-semibold">What do visitors do?
              <textarea className="field" rows={3} value={f.blurb} onChange={(e) => set({ blurb: e.target.value })} />
            </label>
          </>
        )}
        {step === 1 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold">Starts<input type="time" className="field" value={f.start} onChange={(e) => set({ start: e.target.value })} /></label>
              <label className="text-sm font-semibold">Ends<input type="time" className="field" value={f.end} onChange={(e) => set({ end: e.target.value })} /></label>
            </div>
            {input("price", "Price per person (RM)", "numeric")}
            {input("walk", "Minutes to walk from Kluang station", "numeric")}
          </>
        )}
        {step === 2 && (
          <>
            <p className="rounded-xl bg-mist p-3 text-sm"><b>{f.name}</b><br />{fmt(start)} – {fmt(end)} · RM{f.price} · {f.walk} min walk</p>
            {input("payee", "Name on your payment QR (optional)")}
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5 size-5 accent-red" checked={f.consent} onChange={(e) => set({ consent: e.target.checked })} />
              I agree to be listed with these details. I can ask for them to be deleted.
            </label>
            <p className="muted text-xs">The SINGGAH team verifies your number before visitors can see you. Use made-up details in this prototype.</p>
          </>
        )}
        <div className="flex gap-2">
          {step > 0 && <button type="button" className="btn-2" onClick={() => setStep(step - 1)}>Back</button>}
          <button className="btn flex-1" disabled={!ok}>{step < 2 ? "Next" : "Send for verification"}</button>
        </div>
      </form>
    </Shell>
  );
}
