"use client";
// Prototype sign-in screens. Each role has its own. Nothing is sent anywhere.
import Link from "next/link";
import { useState } from "react";
import { signIn, useAllPlaces, type Role } from "@/lib/store";
import { Icon, type IconName } from "./icons";

export const ROLES: Record<Role, { title: string; text: string; icon: IconName; tone: string; home: string }> = {
  visit: { title: "Visitor", text: "Plan, book and check in", icon: "compass", tone: "bg-navy", home: "/visit" },
  owner: { title: "Business owner", text: "Sign in with your WhatsApp number", icon: "store", tone: "bg-red", home: "/owner" },
  agency: { title: "Tourism agency", text: "Town totals for officers", icon: "chart", tone: "bg-green", home: "/dashboard" },
  team: { title: "SINGGAH team", text: "Verify shops and moderate", icon: "shield", tone: "bg-[#6b4f1d]", home: "/team" },
};

const CODE = "246810";
const STAFF = { agency: "officer@demo.my", team: "helper@demo.my" };
const PASSWORD = "demo1234";

function VisitorForm({ done }: { done: () => void }) {
  const [name, setName] = useState("");
  const go = (who: string) => { signIn("visit", who); done(); };
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); go(name.trim() || "Guest"); }}>
      <label className="block text-sm font-semibold">Your name or nickname
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aina" autoComplete="nickname" />
      </label>
      <button className="btn w-full">Sign in</button>
      <button type="button" className="btn-2 w-full" onClick={() => go("Guest")}>Continue as guest</button>
      <p className="muted text-xs">No account is needed. Your plan and passes stay on this phone.</p>
    </form>
  );
}

function OwnerForm({ done }: { done: () => void }) {
  const shops = useAllPlaces().filter((p) => p.kind === "business");
  const [id, setId] = useState("kopilorong");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const shop = shops.find((p) => p.id === id) ?? shops[0];
  return (
    <form className="space-y-3" onSubmit={(e) => {
      e.preventDefault();
      if (!sent) return setSent(true);
      if (code.trim() !== CODE) return setError(true);
      signIn("owner", shop.id);
      done();
    }}>
      <label className="block text-sm font-semibold">Business (demo numbers)
        <select className="field" value={shop.id} onChange={(e) => { setId(e.target.value); setSent(false); }}>
          {shops.map((p) => <option key={p.id} value={p.id}>{p.whatsapp} · {p.name}</option>)}
        </select>
      </label>
      {sent && (
        <>
          <p className="rounded-xl bg-mist p-3 text-sm">Demo WhatsApp code: <b className="font-mono">{CODE}</b></p>
          <label className="block text-sm font-semibold">Enter the code
            <input className="field font-mono tracking-widest" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => { setCode(e.target.value); setError(false); }} />
          </label>
          {error && <p role="alert" className="text-sm text-red">That code does not match.</p>}
        </>
      )}
      <button className="btn w-full">{sent ? "Sign in" : "Send code on WhatsApp"}</button>
      <Link href="/owner/join" className="btn-2 w-full">New business? Register</Link>
      <p className="muted text-xs">No password to remember.</p>
    </form>
  );
}

function StaffForm({ role, done }: { role: "agency" | "team"; done: () => void }) {
  const [email, setEmail] = useState(STAFF[role]);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  return (
    <form className="space-y-3" onSubmit={(e) => {
      e.preventDefault();
      if (email.trim().toLowerCase() !== STAFF[role] || password !== PASSWORD) return setError(true);
      signIn(role, email.trim().toLowerCase());
      done();
    }}>
      <p className="rounded-xl bg-mist p-3 text-sm">Demo account: <b>{STAFF[role]}</b> · password <b>{PASSWORD}</b></p>
      <label className="block text-sm font-semibold">Work email
        <input type="email" className="field" autoComplete="off" value={email} onChange={(e) => { setEmail(e.target.value); setError(false); }} />
      </label>
      <label className="block text-sm font-semibold">Password
        <input type="password" className="field" autoComplete="off" value={password} onChange={(e) => { setPassword(e.target.value); setError(false); }} />
      </label>
      {error && <p role="alert" className="text-sm text-red">Email or password is wrong. Use the demo account above.</p>}
      <button className="btn w-full">Sign in</button>
      <p className="muted text-xs">Prototype only. Do not type a real password.</p>
    </form>
  );
}

export function SignIn({ role, done = () => {} }: { role: Role; done?: () => void }) {
  const r = ROLES[role];
  return (
    <section className="mx-auto max-w-md overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-navy/10">
      <div className={`flex items-center gap-3 p-5 text-white ${r.tone}`}>
        <Icon name={r.icon} className="size-10 text-gold" />
        <div><h2 className="text-xl font-extrabold">{r.title} sign in</h2><p className="text-sm text-white/85">{r.text}</p></div>
      </div>
      <div className="p-5">
        {role === "visit" ? <VisitorForm done={done} /> : role === "owner" ? <OwnerForm done={done} /> : <StaffForm role={role} done={done} />}
      </div>
    </section>
  );
}
