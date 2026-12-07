"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGUAGES, useT } from "@/lib/i18n";
import { signOut, update, useAllPlaces, useReady, useStore, type Role, type State } from "@/lib/store";
import { ROLES, SignIn } from "./auth";
import { Icon, type IconName } from "./icons";

type Tab = { href: string; label: string; icon: IconName };

const TABS: Record<Role, Tab[]> = {
  visit: [
    { href: "/visit/map", label: "Explore", icon: "compass" },
    { href: "/visit", label: "Plan", icon: "calendar" },
    { href: "/visit/pass", label: "Bookings", icon: "ticket" },
    { href: "/visit/checkin", label: "Check-in", icon: "qr" },
    { href: "/visit/me", label: "Me", icon: "pin" },
  ],
  owner: [
    { href: "/owner", label: "Hub", icon: "store" },
    { href: "/owner/requests", label: "Requests", icon: "ticket" },
    { href: "/owner/offers", label: "Offers", icon: "spark" },
    { href: "/owner/alerts", label: "Alerts", icon: "bell" },
    { href: "/owner/summary", label: "Summary", icon: "chart" },
  ],
  agency: [
    { href: "/dashboard", label: "Dashboard", icon: "chart" },
    { href: "/dashboard/report", label: "Monthly report", icon: "calendar" },
  ],
  team: [{ href: "/team", label: "Checks", icon: "shield" }],
};

const WEBSITE = [
  { href: "/#problem", label: "Why" },
  { href: "/#how", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#pilot", label: "Pilot" },
  { href: "/#trust", label: "Trust" },
];

const SYSTEM = [
  { href: "/app", label: "System home" },
  { href: "/visit/map", label: "Explore" },
  { href: "/", label: "Website" },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 44 24" aria-hidden className="h-6 w-11">
        <path d="M2 14C12 3 28 2 42 8 30 7 16 9 2 14Z" fill="#f9f6ee" />
        <path d="M6 18c10-6 22-7 34-4-12 0-24 2-34 4Z" fill="#a52c40" />
        <path d="M12 22c8-3 16-3 24-2-8 0-16 1-24 2Z" fill="#ddb66c" />
      </svg>
      <span className="font-head text-base font-extrabold leading-none tracking-wide">
        SINGGAH<span className="block text-[11px] font-semibold italic text-gold">Johor</span>
      </span>
    </span>
  );
}

/** `role` picks the navigation. Pages need that role's sign-in unless `open`. */
export function Shell({ title, role, open, width = "max-w-lg", hero, children }: {
  title?: string; role?: Role; open?: boolean; width?: string; hero?: React.ReactNode; children: React.ReactNode;
}) {
  const path = usePathname();
  const ready = useReady();
  const { auth, lang } = useStore();
  const places = useAllPlaces();
  const t = useT();
  const who = role ? auth[role] : undefined;
  const name = role === "owner" ? places.find((p) => p.id === who)?.name : who;
  const locked = !!role && !open && !who;
  const website = path === "/";
  const links = role ? TABS[role] : website ? WEBSITE : SYSTEM;
  const current = (href: string) => (path === href ? ("page" as const) : undefined);
  const tabs = role && who && TABS[role].length > 1;
  const label = (text: string) => (role === "visit" ? t(text) : text);

  return (
    <>
      <header className="no-print sticky top-0 z-[1100] bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
          <Link href="/" aria-label="SINGGAH Johor website"><Logo /></Link>
          <nav aria-label="Main" className="hidden gap-5 md:flex">
            {!locked && links.map((n) => (
              <Link key={n.href} href={n.href} aria-current={current(n.href)}
                className="border-b-2 border-transparent py-1 text-sm text-white/80 hover:text-white aria-[current=page]:border-gold aria-[current=page]:text-white">
                {label(n.label)}
              </Link>
            ))}
          </nav>
          <div className="flex min-w-0 items-center gap-2 text-sm">
            {role === "visit" && (
              <select aria-label="Language" value={lang} onChange={(e) => update(() => ({ lang: e.target.value as State["lang"] }))}
                className="min-h-9 rounded-lg border border-white/30 bg-navy px-1 text-xs">
                {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            )}
            {role && who ? (
              <>
                <span className="truncate text-gold max-[420px]:hidden">{name}</span>
                <button className="min-h-9 shrink-0 rounded-lg border border-white/30 px-2.5 text-xs" onClick={() => signOut(role)}>Sign out</button>
              </>
            ) : role ? (
              <Link href="/app" className="text-gold">{ROLES[role].title}</Link>
            ) : (
              <Link href="/app" className="rounded-lg bg-red px-3 py-1.5 font-semibold">{website ? "Open system" : "Sign in"}</Link>
            )}
          </div>
        </div>
      </header>
      {hero}
      <main className={`mx-auto ${width} space-y-4 px-4 pt-5 ${tabs ? "pb-28 md:pb-10" : "pb-10"}`}>
        {title && <h1 className="text-xl font-extrabold md:text-2xl">{title}</h1>}
        {locked ? (ready ? <SignIn role={role} /> : null) : children}
        <p className="muted pt-3 text-center text-xs">Prototype · made-up businesses, times and searches</p>
      </main>
      {tabs && (
        <nav aria-label="Sections" className="no-print fixed inset-x-0 bottom-0 z-[1100] border-t border-navy/10 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
          <ul className="flex">
            {TABS[role].map((tab) => (
              <li key={tab.href} className="min-w-0 flex-1">
                <Link href={tab.href} aria-current={current(tab.href)}
                  className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-navy/60 aria-[current=page]:font-bold aria-[current=page]:text-red">
                  <Icon name={tab.icon} className="size-6" />
                  {label(tab.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
