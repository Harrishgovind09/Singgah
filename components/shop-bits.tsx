"use client";
// Verified shop mark, reply badge, group requests and problem reports.
import { useState } from "react";
import type { Place } from "@/lib/data";
import { replyBadge } from "@/lib/features";
import { update, useStore } from "@/lib/store";
import { Icon } from "./icons";

const newId = () => Math.random().toString(36).slice(2, 8);

/** The mark shows only while TrustFlow passes: checked owner, checked payment name, no open mismatch report. */
export function ShopMarks({ place }: { place: Place }) {
  const { bookings, reports } = useStore();
  const passed = place.verified && !!place.payeeName && !reports.includes(place.id);
  const reply = replyBadge(bookings, place.id);
  return (
    <>
      {passed && <span className="inline-flex items-center gap-1 rounded-full bg-green px-2.5 py-1 text-xs font-bold text-white"><Icon name="shield" className="size-3.5" />Verified shop</span>}
      {reply && <span className="tag"><Icon name="clock" className="size-3.5" />{reply}</span>}
    </>
  );
}

export function GroupRequest({ place }: { place: Place }) {
  const { groups } = useStore();
  const [size, setSize] = useState("12");
  const [note, setNote] = useState("");
  const mine = groups.findLast((g) => g.placeId === place.id);
  const valid = Number(size) >= 5 && Number(size) <= 60;

  return (
    <details className="card">
      <summary className="min-h-8 cursor-pointer font-bold">Group of 5 or more?</summary>
      {mine ? (
        <p className="mt-2 text-sm">
          Group request for {mine.size} people: <b>{mine.status === "pending" ? "waiting for the owner" : mine.status}</b>.
        </p>
      ) : (
        <form className="mt-2 space-y-2" onSubmit={(e) => {
          e.preventDefault();
          if (valid) update((s) => ({ groups: [...s.groups, { id: newId(), placeId: place.id, size: Number(size), note: note.trim(), status: "pending" }] }));
        }}>
          <label className="block text-sm">How many people (5 to 60)
            <input className="field" inputMode="numeric" value={size} onChange={(e) => setSize(e.target.value)} />
          </label>
          <label className="block text-sm">Note for the owner
            <input className="field" placeholder="School trip, preferred time" value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <button className="btn-2 w-full" disabled={!valid}>Send group request</button>
          <p className="muted text-xs">The owner agrees the time and price with you. Nothing is paid here.</p>
        </form>
      )}
    </details>
  );
}

const PROBLEMS = ["Wrong opening hours", "Shop closed or moved", "Wrong price", "Contact does not work", "Safety or access problem", "Something else"];

export function ReportProblem({ place }: { place: Place }) {
  const [kind, setKind] = useState(PROBLEMS[0]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <details className="card">
      <summary className="min-h-8 cursor-pointer font-bold">Report a problem</summary>
      {sent ? (
        <p role="status" className="mt-2 text-sm">Thank you. The SINGGAH team will check it.</p>
      ) : (
        <form className="mt-2 space-y-2" onSubmit={(e) => {
          e.preventDefault();
          update((s) => ({ problems: [...s.problems, { id: newId(), placeId: place.id, kind, note: note.trim() }] }));
          setSent(true);
        }}>
          <label className="block text-sm">What is wrong
            <select className="field" value={kind} onChange={(e) => setKind(e.target.value)}>
              {PROBLEMS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className="block text-sm">Details (no personal information)
            <input className="field" value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <button className="btn-2 w-full">Send report</button>
        </form>
      )}
    </details>
  );
}
