"use client";
import Link from "next/link";
import { useMemo } from "react";
import { PlaceArt } from "@/components/art";
import { BusyTag } from "@/components/busy";
import { Icon } from "@/components/icons";
import { PlaceMap } from "@/components/map";
import { SaveOffline } from "@/components/offline";
import { directionsUrl, priceLabel } from "@/components/place-bits";
import { Shell } from "@/components/shell";
import { Steps } from "@/components/steps";
import { liveBooking } from "@/lib/booking";
import { METRES_PER_MINUTE, PRAYER, STATION, travel } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { bufferFor, buildPlan, excluded, fmt } from "@/lib/planner";
import { usePlaces, useStore } from "@/lib/store";

const duration = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} hr ${min % 60} min` : `${min} min`);
const dateLabel = (iso: string) =>
  iso ? new Date(`${iso}T00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "";

function Dot({ tone = "bg-green" }: { tone?: string }) {
  return <span aria-hidden className={`absolute -left-[31px] top-4 size-3.5 rounded-full ring-4 ring-ivory ${tone}`} />;
}

export default function PlanPage() {
  const { query, bookings, date, offers, perks } = useStore();
  const places = usePlaces();
  const t = useT();
  const plan = useMemo(() => buildPlan(places, query), [places, query]);
  const route = useMemo(() => plan.stops.map((s) => s.place), [plan]);
  const out = useMemo(() => excluded(places, query), [places, query]);
  const last = plan.stops.at(-1);
  const spare = query.backBy - plan.readyAt;
  const buffer = bufferFor(query);
  const walked = last
    ? plan.stops.reduce((n, s) => n + (s.place.needsRide ? 0 : s.walk), last.place.needsRide ? 0 : travel(last.place, "station"))
    : 0;
  const share = [
    `My Kluang plan, ${dateLabel(date)}`,
    `${fmt(query.arrive)} arrive at ${STATION.name}`,
    ...plan.stops.map((s) => `${fmt(s.start)} ${s.place.name}`),
    `${fmt(plan.backAt)} back at the station (be back by ${fmt(query.backBy)})`,
    "Planned with SINGGAH Johor (prototype)",
  ].join("\n");

  return (
    <Shell title={t("Your Kluang day plan")} role="visit" width="max-w-4xl">
      <Steps at={0} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="muted text-sm">{dateLabel(date)} · arrive {fmt(query.arrive)}</p>
        <span className={last ? "tag" : "tag-warn"}><Icon name={last ? "check" : "cross"} className="size-3.5" />{last ? "Fits your schedule" : "Nothing fits"}</span>
      </div>
      {query.rain && <p className="tag">Rain plan on: indoor places only. Bring an umbrella for the walks.</p>}
      {query.lastTrain && <p role="alert" className="tag-warn">Last train: leave on time. Check it with KTMB before you set out.</p>}

      <div className="grid items-start gap-5 md:grid-cols-[1fr_300px]">
        <ol className="ml-2 space-y-3 border-l-2 border-navy/15 pl-6">
          <li className="relative rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white">
            <Dot tone="bg-navy" />{fmt(query.arrive)} · Arrive at {STATION.name}
          </li>
          {plan.stops.map((stop, i) => {
            const { place } = stop;
            const live = liveBooking(bookings, place.id);
            const wait = stop.start - stop.leave - stop.walk;
            return (
              <li key={place.id} className="card relative space-y-3 !p-3">
                <Dot />
                {query.prayer && stop.leave < PRAYER.end && stop.start >= PRAYER.end && (
                  <p className="rounded-lg bg-mist p-2 text-xs font-semibold">{fmt(PRAYER.start)} – {fmt(PRAYER.end)} · {PRAYER.name} break (example time)</p>
                )}
                <p className="muted flex items-center gap-1.5 text-xs">
                  <Icon name="walk" className="size-4 shrink-0" />
                  <span>
                    {stop.walk} min {place.needsRide ? "ride" : `walk, about ${stop.walk * METRES_PER_MINUTE} m · ${place.shade}`}
                    {wait > 0 && ` · ${wait} min wait`}
                  </span>
                </p>
                <div className="flex gap-3">
                  <PlaceArt category={place.category} className="size-20 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-red">{fmt(stop.start)} – {fmt(stop.end)}</p>
                    <h2 className="font-bold leading-snug">{place.name}</h2>
                    <p className="muted text-xs">{duration(stop.end - stop.start)} · {priceLabel(place)}</p>
                    <BusyTag placeId={place.id} />
                  </div>
                </div>
                {offers[place.id] && <p className="rounded-lg bg-amber-50 p-2 text-xs"><b>Quiet-hour offer:</b> {offers[place.id].text} ({offers[place.id].from}–{offers[place.id].to})</p>}
                {perks[place.id] && <p className="rounded-lg bg-mist p-2 text-xs"><b>Train arrival perk:</b> {perks[place.id]}</p>}
                <div className="no-print flex gap-2">
                  <a className="btn-2 flex-1" target="_blank" rel="noreferrer" href={directionsUrl(place, plan.stops[i - 1]?.place ?? STATION)}>
                    <Icon name="pin" className="size-4" />{t("Directions")}
                  </a>
                  <Link className={`${place.session && !live ? "btn" : "btn-2"} flex-1`} href={`/visit/place/${place.id}`}>
                    {live ? (live.status === "pending" ? "Unconfirmed" : "View booking") : place.session ? t("Book") : t("Details")}
                  </Link>
                </div>
              </li>
            );
          })}
          {last && (
            <>
              <li className="relative rounded-xl bg-mist px-4 py-3 text-sm font-semibold">
                <Dot tone="bg-navy" />{fmt(plan.backAt)} · Return to station ({travel(last.place, "station")} min)
              </li>
              <li className="relative rounded-xl bg-amber-50 px-4 py-3 text-sm">
                <Dot tone="bg-gold" />{fmt(plan.readyAt)} · {buffer} min safety buffer ends
              </li>
            </>
          )}
        </ol>

        <aside className="space-y-3">
          <div className="card space-y-2">
            <h2 className="font-bold">{t("Trip summary")}</h2>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt className="muted">{t("Stops")}</dt><dd className="font-semibold">{plan.stops.length}</dd></div>
              <div className="flex justify-between"><dt className="muted">{t("Total time")}</dt><dd className="font-semibold">{duration(plan.backAt - query.arrive)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="muted">{t("Walking distance")}</dt><dd className="text-right font-semibold">about {((walked * METRES_PER_MINUTE) / 1000).toFixed(1)} km · {walked} min</dd></div>
              <div className="flex justify-between"><dt className="muted">Safety buffer</dt><dd className="font-semibold">{buffer} min</dd></div>
              <div className="flex justify-between"><dt className="muted">{t("Return before")}</dt><dd className="font-semibold text-red">{fmt(query.backBy)}</dd></div>
            </dl>
            {last && (
              <p className="rounded-xl bg-mist p-3 text-sm font-bold text-green">{spare} min spare after the buffer</p>
            )}
            <Link href="/visit" className="btn-2 no-print w-full">{t("Edit plan")}</Link>
          </div>
          {last && <div className="no-print"><PlaceMap places={route} route={route} className="h-56" /></div>}
        </aside>
      </div>

      {out.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-bold">Does not fit, and why</h2>
          {out.map((e) => (
            <article key={e.place.id} className="card !border-red/30 !border-l-4 !border-l-red">
              <h3 className="flex items-center gap-2 font-bold"><Icon name="cross" className="size-4 text-red" />{e.place.name}</h3>
              <p className="mt-1 text-sm">{e.explain}</p>
              {e.alternative && (
                <p className="mt-2 text-sm">Try instead: <Link className="font-semibold text-red underline" href={`/visit/place/${e.alternative.id}`}>{e.alternative.name}</Link></p>
              )}
            </article>
          ))}
        </section>
      )}

      <div className="no-print flex flex-wrap gap-2">
        {last && <a className="btn flex-1" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(share)}`}>{t("Share on WhatsApp")}</a>}
        <SaveOffline label={t("Save for offline")} />
      </div>
      <div className="no-print flex flex-wrap gap-2">
        <button className="btn-2 flex-1" onClick={() => window.print()}>Print or save as PDF</button>
        <a className="btn-2 flex-1" href="https://www.ktmb.com.my" target="_blank" rel="noreferrer"><Icon name="train" className="size-4" />Check trains with KTMB</a>
      </div>
      <a className="btn-2 no-print w-full" href="tel:999">Emergency: call 999</a>
      <p className="muted text-xs">SINGGAH is not an emergency service. Times are estimates. Trains and sessions can be delayed.</p>
    </Shell>
  );
}
