"use client";
import Link from "next/link";
import { PlaceArt } from "@/components/art";
import { useBusy } from "@/components/busy";
import { Icon } from "@/components/icons";
import { MenuReminder, PhotoChecklist } from "@/components/owner-extras";
import { Shell } from "@/components/shell";
import { ShopMarks } from "@/components/shop-bits";
import { SAMPLE_SEARCHES } from "@/lib/data";
import { listingFor, readiness } from "@/lib/listing";
import { missedAlerts } from "@/lib/planner";
import { update, useAllPlaces, useStore } from "@/lib/store";

function Gauge({ score }: { score: number }) {
  return (
    <svg viewBox="0 0 120 70" role="img" aria-label={`Visitor-Ready Score ${score} out of 100`} className="w-40 shrink-0">
      <path d="M12 60a48 48 0 0 1 96 0" fill="none" stroke="#e5e1d6" strokeWidth="11" strokeLinecap="round" />
      <path d="M12 60a48 48 0 0 1 96 0" fill="none" stroke="#187d68" strokeWidth="11" strokeLinecap="round" pathLength="100" strokeDasharray={`${score} 100`} />
      <text x="60" y="55" textAnchor="middle" fontSize="24" fontWeight="800" fill="#10243c">{score}</text>
      <text x="60" y="68" textAnchor="middle" fontSize="9" fill="#10243c" opacity=".6">out of 100</text>
    </svg>
  );
}

function Hub({ id }: { id: string }) {
  const state = useStore();
  const place = useAllPlaces().find((p) => p.id === id);
  const busy = useBusy(id);
  if (!place) return null;
  const { items, score } = readiness(place, listingFor(place, state.listings[id]));
  const waiting = [...state.bookings, ...state.groups].filter((b) => b.placeId === id && b.status === "pending").length;
  const alert = missedAlerts(place, SAMPLE_SEARCHES)[0];
  const replied = state.replied.includes(id) && !state.stale.includes(id);

  const confirmWeek = () => update((s) => ({
    replied: [...s.replied, id], stale: s.stale.filter((x) => x !== id), confirmed: [...s.confirmed, id],
  }));
  const setBusy = (status: "busy" | "quiet") => update((s) => ({ busy: { ...s.busy, [id]: { status, at: Date.now() } } }));

  return (
    <>
      <div className="flex items-center gap-3">
        <PlaceArt category={place.category} className="size-14 shrink-0" />
        <div>
          <h2 className="text-lg font-extrabold">{place.name}</h2>
          <div className="flex flex-wrap gap-2">
            {place.verified ? <ShopMarks place={place} /> : <span className="tag-warn">Waiting for the team to verify</span>}
          </div>
        </div>
      </div>

      {waiting > 0 && (
        <Link href="/owner/requests" className="btn w-full">{waiting} booking {waiting === 1 ? "request needs" : "requests need"} your reply →</Link>
      )}

      <section className={`card space-y-2 ${replied ? "" : "!border-gold !bg-amber-50"}`}>
        <h2 className="font-bold">Weekly information check</h2>
        {replied ? (
          <p className="text-sm">✓ Thank you. Your hours are confirmed for this week.</p>
        ) : (
          <>
            <p className="text-sm">{state.stale.includes(id) ? "No reply for 7 days, so your session is hidden from visitors." : "Are your hours and price still correct?"}</p>
            <button className="btn w-full" onClick={confirmWeek}>Yes, still correct</button>
          </>
        )}
        {!state.stale.includes(id) && (
          <button className="muted min-h-9 text-xs underline" onClick={() => update((s) => ({ stale: [...s.stale, id], replied: s.replied.filter((x) => x !== id) }))}>
            Demo: pretend 7 days passed with no reply
          </button>
        )}
      </section>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <section className="card space-y-3">
          <h2 className="font-bold">Visitor-Ready Score</h2>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
            <Gauge score={score} />
            <ul className="w-full space-y-1 text-sm">
              {items.map((i) => (
                <li key={i.label} className={`flex items-start gap-1.5 ${i.done ? "muted" : "font-semibold"}`}>
                  <Icon name={i.done ? "check" : "cross"} className={`mt-0.5 size-4 ${i.done ? "text-green" : "text-red"}`} />{i.label}
                </li>
              ))}
            </ul>
          </div>
          <p className="muted text-xs">Private to you. A to-do list, never a public rating.</p>
          <Link className="btn-gold w-full" href={`/owner/listing/${id}`}><Icon name="spark" className="size-4" />Improve my listing</Link>
        </section>

        <div className="space-y-4">
          {alert ? (
            <section className="card space-y-2 !border-red/30 !bg-[#fbeef0]">
              <h2 className="flex items-center gap-2 font-bold text-red"><Icon name="bell" />Missed Visitor Alert</h2>
              <p className="text-2xl font-extrabold">{alert.count} matching searches</p>
              <p className="text-sm">{alert.reason === "unconfirmed" ? "Left you out because your hours are not confirmed." : "Left you out because of your session time."}</p>
              <Link className="btn w-full" href="/owner/alerts">Fix it</Link>
            </section>
          ) : (
            <p className="card text-sm">✓ No missed-visitor alerts this week.</p>
          )}

          <section className="card space-y-2">
            <h2 className="font-bold">How busy are you now?</h2>
            <div className="flex gap-2">
              <button className={`${busy === "quiet" ? "btn" : "btn-2"} flex-1`} aria-pressed={busy === "quiet"} onClick={() => setBusy("quiet")}>Quiet</button>
              <button className={`${busy === "busy" ? "btn" : "btn-2"} flex-1`} aria-pressed={busy === "busy"} onClick={() => setBusy("busy")}>Busy</button>
            </div>
            <p className="muted text-xs">Visitors see this for 1 hour. No cameras or tracking.</p>
          </section>

          <Link className="btn-2 w-full" href={`/owner/qr/${id}`}><Icon name="qr" className="size-4" />Print my shop QR sign</Link>
        </div>
        <PhotoChecklist id={id} />
        <MenuReminder place={place} />
      </div>
    </>
  );
}

export default function Owner() {
  const id = useStore().auth.owner;
  return (
    <Shell title="Operator Hub" role="owner" width="max-w-4xl">
      {id && <Hub id={id} />}
    </Shell>
  );
}
