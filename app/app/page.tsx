"use client";
// The system's front door: pick who you are.
import Link from "next/link";
import { ROLES } from "@/components/auth";
import { Icon } from "@/components/icons";
import { Shell } from "@/components/shell";
import { resetDemo, useStore } from "@/lib/store";

export default function System() {
  const { auth, events } = useStore();
  return (
    <Shell title="Open SINGGAH as" width="max-w-3xl">
      {events.map((e) => (
        <Link key={e.id} href="/visit/map" className="card flex items-center gap-3 !border-gold !bg-amber-50">
          <Icon name="spark" className="size-6 text-red" />
          <span className="text-sm"><b>{e.name}</b> · {e.date} · {e.area}</span>
        </Link>
      ))}
      <ul className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(ROLES) as (keyof typeof ROLES)[]).map((role) => {
          const r = ROLES[role];
          return (
            <li key={role}>
              <Link href={auth[role] ? r.home : `/login/${role}`} className={`flex h-full items-center gap-4 rounded-2xl p-5 text-white ${r.tone}`}>
                <Icon name={r.icon} className="size-10 text-gold" />
                <span>
                  <span className="block font-head text-lg font-bold">{r.title}</span>
                  <span className="block text-sm text-white/85">{r.text}</span>
                  <span className="mt-1 block text-xs text-gold">{auth[role] ? "Signed in · continue →" : "Sign in →"}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-sm">
        Just looking? <Link href="/visit/map" className="font-semibold text-red underline">Explore Kluang without signing in</Link>
      </p>
      <button className="muted mx-auto block min-h-11 text-xs underline" onClick={resetDemo}>Reset demo data</button>
    </Shell>
  );
}
