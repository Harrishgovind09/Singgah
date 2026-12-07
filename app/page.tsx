// The public website. The system itself starts at /app.
import Link from "next/link";
import { HeroScene } from "@/components/art";
import { Icon, type IconName } from "@/components/icons";
import { Shell } from "@/components/shell";

const PROBLEMS: { icon: IconName; who: string; text: string }[] = [
  { icon: "store", who: "Small businesses", text: "Often unlisted and unreviewed, with missing hours, location or contact." },
  { icon: "train", who: "Visitors", text: "Cannot tell what fits before the train back." },
  { icon: "chart", who: "Agencies and councils", text: "Little view of which towns need help." },
];

const STEPS = [
  { title: "Get ready", text: "A business gets a private score, an AI draft to approve and a contact check." },
  { title: "Plan the stop", text: "A visitor says when to be back. Only stops that fit are offered." },
  { title: "Book and go", text: "Request on WhatsApp, get a pass, scan the shop QR, pay at the shop." },
  { title: "Spread visits", text: "Missed searches show owners and agencies what to fix next." },
];

type Stage = "Mockup" | "Pilot" | "Later" | "New idea";
const TONE: Record<Stage, string> = {
  Mockup: "bg-mist text-green",
  Pilot: "bg-amber-100 text-amber-900",
  Later: "bg-navy/10 text-navy",
  "New idea": "bg-[#fbeef0] text-red",
};

const group = (stage: Stage, names: string[]) => ({ stage, names });
const FUNCTIONS: { who: string; icon: IconName; groups: ReturnType<typeof group>[] }[] = [
  {
    who: "Visitors", icon: "compass", groups: [
      group("Mockup", ["Map of food, street food, attractions and shops", "Jom chat guide", "Next Stop planner", "Directions to each stop", "WhatsApp booking", "Booking pass, pay at the business", "Shop QR check-in"]),
      group("Pilot", ["Stamps, trail and reviews", "ETS station stamp trail", "Train arrival perk", "Menu translator", "Busy or quiet status", "999 dialer button"]),
      group("Later", ["Train + activity bundle", "Singgah Pass"]),
      group("New idea", ["Rain plan", "Halal and diet filter", "Prayer-time stops", "Last-train warning", "Family and budget modes", "Share my plan on WhatsApp", "Offline plan", "Malay, English and Chinese", "Walking distance and shade", "Report a problem"]),
    ],
  },
  {
    who: "Business owners", icon: "store", groups: [
      group("Mockup", ["Visitor-Ready Score", "AI listing draft you approve", "TrustFlow check", "Missed Visitor Alert"]),
      group("Pilot", ["Weekly listing check", "Seat limits", "Quiet-hour offer", "Weekly summary"]),
      group("New idea", ["Reply-time badge", "Photo checklist", "Seasonal menu reminder", "Group booking requests", "Verified shop mark"]),
    ],
  },
  {
    who: "Agencies and councils", icon: "chart", groups: [
      group("Mockup", ["Dashboard with visit, check-in and fix totals"]),
      group("New idea", ["Heat map of visits", "Gap report", "Event boost on the map", "Monthly one-page report"]),
    ],
  },
];

const PILOT = [
  { n: "15", label: "operators with a consented listing" },
  { n: "50", label: "completed visitor plans" },
  { n: "20", label: "confirmed check-ins" },
];

export default function Website() {
  const hero = (
    <section className="relative bg-navy text-white">
      <HeroScene className="absolute inset-0 size-full" />
      <div className="absolute inset-0 bg-gradient-to-b from-navy/95 via-navy/55 to-transparent md:bg-gradient-to-r" />
      <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-12 md:pb-32 md:pt-20">
        <p className="text-xs font-bold tracking-[0.2em] text-gold">EXPLORE JOHOR BY ETS</p>
        <h1 className="mt-3 max-w-xl text-4xl font-extrabold leading-tight sm:text-5xl">
          Discover hidden gems along the <span className="text-gold">ETS line</span>
        </h1>
        <p className="mt-4 max-w-md text-white/90">Discover local. Plan smart. Return on time. Things to do near Kluang station that fit before you head back.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/app" className="btn !min-h-12 !px-6">Open the system →</Link>
          <a href="#how" className="btn-gold !min-h-12 !px-6">How it works</a>
        </div>
      </div>
    </section>
  );

  return (
    <Shell width="max-w-6xl" hero={hero}>
      <section id="problem" className="scroll-mt-20 space-y-3 py-4">
        <h2 className="text-2xl font-extrabold">Why SINGGAH</h2>
        <p className="muted max-w-2xl text-sm">
          Johor recorded 10.63 million tourist arrivals in 2025 (Tourism Johor), yet small operators beyond the city are often hard to find.
        </p>
        <ul className="grid gap-3 md:grid-cols-3">
          {PROBLEMS.map((p) => (
            <li key={p.who} className="card">
              <span className="inline-block rounded-full bg-[#fbeef0] p-3 text-red"><Icon name={p.icon} className="size-6" /></span>
              <h3 className="mt-2 font-bold">{p.who}</h3>
              <p className="muted text-sm">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="how" className="scroll-mt-20 space-y-3 py-4">
        <h2 className="text-2xl font-extrabold">How it works</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card">
              <span className="grid size-9 place-items-center rounded-full bg-navy font-head font-bold text-gold">{i + 1}</span>
              <h3 className="mt-2 font-bold">{s.title}</h3>
              <p className="muted text-sm">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="card !bg-mist text-sm">
          <b>The fit rule:</b> travel + waiting + activity + travel back + safety buffer must end before you have to be back. Fixed rules decide this, not AI.
        </p>
      </section>

      <section id="features" className="scroll-mt-20 space-y-3 py-4">
        <h2 className="text-2xl font-extrabold">Everything it does</h2>
        <p className="muted text-sm">All of these can be tried in this prototype with made-up data. The tag shows when each is planned for real use.</p>
        <div className="grid items-start gap-3 lg:grid-cols-3">
          {FUNCTIONS.map((f) => (
            <div key={f.who} className="card space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold"><Icon name={f.icon} className="size-6 text-red" />{f.who}</h3>
              {f.groups.map((g) => (
                <div key={g.stage}>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE[g.stage]}`}>{g.stage}</span>
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {g.names.map((n) => (
                      <li key={n} className="flex gap-1.5"><Icon name="check" className="mt-0.5 size-4 text-green" />{n}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section id="pilot" className="scroll-mt-20 space-y-3 py-4">
        <h2 className="text-2xl font-extrabold">Kluang pilot, February to April 2027</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {PILOT.map((p) => (
            <li key={p.label} className="card text-center">
              <p className="font-head text-4xl font-extrabold text-red">{p.n}</p>
              <p className="muted text-sm">{p.label}</p>
            </li>
          ))}
        </ul>
        <p className="muted text-sm">These are proposed targets, not results.</p>
      </section>

      <section id="trust" className="scroll-mt-20 rounded-2xl bg-navy p-6 text-white">
        <h2 className="text-2xl font-extrabold">Trust and privacy</h2>
        <ul className="mt-3 grid gap-2 text-sm text-white/85 sm:grid-cols-2">
          <li>No visitor account is required.</li>
          <li>SINGGAH handles no payments.</li>
          <li>Your location is not tracked.</li>
          <li>Dashboards show totals only.</li>
          <li>Verification confirms who runs a listing, not its quality.</li>
          <li>Food is called halal only with a checked JAKIM certificate.</li>
        </ul>
        <Link href="/app" className="btn-gold mt-5">Open the system →</Link>
      </section>
    </Shell>
  );
}
