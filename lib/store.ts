"use client";
// Demo state kept in the browser: bookings, reviews and owner actions.
// Published places already come from Supabase (lib/supabase-places.ts); the
// rest of the state will move over table by table.
// Sign-in here is for the prototype only: it is not real security.
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { liveBooking, move, type Booking, type Status } from "./booking.ts";
import { PLACES, type Place, type Search } from "./data.ts";
import { DEFAULT_SEATS, seatsLeft, type Busy, type Review } from "./features.ts";
import { fetchPlaces } from "./supabase-places.ts";

export type { Booking, Review };

export type Role = "visit" | "owner" | "agency" | "team";

export type Listing = { name: string; description: string; price: string; payeeName: string; consent: boolean; photo: boolean; whatsapp: string; address: string };

export type Offer = { text: string; from: string; to: string };

export type State = {
  auth: { visit?: string; owner?: string; agency?: string; team?: string }; // owner = place id
  query: Search;
  date: string;
  plansMade: number;
  bookings: Booking[];
  walkIns: Record<string, number>;
  confirmed: string[]; // hours confirmed by the owner
  stale: string[]; // no weekly reply for 7 days
  replied: string[]; // answered this week's check
  starts: Record<string, number>;
  listings: Record<string, Listing>;
  seats: Record<string, number>;
  offers: Record<string, Offer>;
  perks: Record<string, string>;
  busy: Record<string, Busy>;
  reviews: Review[];
  reports: string[]; // place ids where the payment name did not match
  verified: string[]; // approved by the team
  payees: Record<string, string>; // re-checked payment names
  newShops: Place[]; // registered through the prototype
  interest: string[]; // "later" products the visitor liked
  lang: "en" | "ms" | "zh";
  problems: { id: string; placeId: string; kind: string; note: string }[];
  groups: { id: string; placeId: string; size: number; note: string; status: "pending" | "accepted" | "declined" }[];
  halal: Record<string, string>; // certificate number checked by the team
  vegetarian: Record<string, boolean>;
  photos: Record<string, string[]>; // checklist items done
  menuChecked: string[];
  events: { id: string; name: string; date: string; area: string }[];
};

const DEFAULT: State = {
  auth: {},
  query: { arrive: 600, backBy: 840, buffer: 30, interests: ["craft", "food", "sight", "farm"] },
  date: "2027-02-14",
  plansMade: 0,
  bookings: [],
  walkIns: {},
  confirmed: [],
  stale: [],
  replied: [],
  starts: {},
  listings: {},
  seats: {},
  offers: {},
  perks: { makteh: "Free iced tea when you show today's train ticket" },
  busy: {},
  reviews: [],
  reports: [],
  verified: [],
  payees: {},
  newShops: [],
  interest: [],
  lang: "en",
  problems: [],
  groups: [],
  halal: {},
  vegetarian: {},
  photos: {},
  menuChecked: [],
  events: [],
};

const KEY = "singgah-demo-v4";
let cache: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (cache) return cache;
  try {
    cache = { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    cache = DEFAULT;
  }
  return cache!;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function update(change: (s: State) => Partial<State>) {
  const current = read();
  cache = { ...current, ...change(current) };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // private mode or full storage: the demo still works until reload
  }
  listeners.forEach((l) => l());
}

export const resetDemo = () => update(() => DEFAULT);

export const useStore = () => useSyncExternalStore(subscribe, read, () => DEFAULT);

const nothing = () => () => {};
/** False during server rendering, so we do not flash a sign-in form at signed-in users. */
export const useReady = () => useSyncExternalStore(nothing, () => true, () => false);

export const signIn = (role: Role, who: string) => update((s) => ({ auth: { ...s.auth, [role]: who } }));
export const signOut = (role: Role) => update((s) => ({ auth: { ...s.auth, [role]: undefined } }));

let remotePlaces: Place[] | null = null;
let remotePlacesPromise: Promise<Place[]> | null = null;

function loadRemotePlaces(): Promise<Place[]> {
  if (remotePlaces) return Promise.resolve(remotePlaces);
  if (!remotePlacesPromise) {
    remotePlacesPromise = fetchPlaces().then((places) => {
      remotePlaces = places;
      return places;
    });
  }
  return remotePlacesPromise;
}

export function applyChanges(state: State, base: Place[] = PLACES): Place[] {
  const seen = new Set<string>();
  return [...base, ...state.newShops]
    .filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    })
    .map((p) => {
      const next = { ...p };
      if (state.confirmed.includes(p.id)) Object.assign(next, { hoursConfirmed: true, checkedOn: "Today" });
      if (state.verified.includes(p.id)) Object.assign(next, { verified: true, checkedOn: "Today" });
      if (state.payees[p.id]) next.payeeName = state.payees[p.id];
      if (state.stale.includes(p.id)) next.hoursConfirmed = false;
      if (state.halal[p.id]) next.halalCert = state.halal[p.id];
      if (state.vegetarian[p.id] !== undefined) next.vegetarian = state.vegetarian[p.id];
      const start = state.starts[p.id];
      if (start !== undefined && next.session)
        next.session = { start, end: start + (next.session.end - next.session.start) };
      return next;
    });
}

/** Everything, including new shops still waiting for the team. */
export function useAllPlaces() {
  const state = useStore();
  const remote = useRemotePlaces();

  return useMemo(
    () => applyChanges(state, remote && remote.length > 0 ? remote : PLACES),
    [state, remote],
  );
}

function useRemotePlaces(): Place[] | null {
  const [remote, setRemote] = useState<Place[] | null>(() => remotePlaces);

  useEffect(() => {
    if (remote) return;
    let active = true;
    loadRemotePlaces().then((places) => {
      if (active) setRemote(places);
    });
    return () => {
      active = false;
    };
  }, [remote]);

  return remote;
}

/** False until the first Supabase attempt finishes, so deep links do not flash "not found". */
export function usePlacesReady() {
  return useRemotePlaces() !== null;
}

/** What visitors see: a newly registered shop appears only after the team approves it. */
export function usePlaces() {
  const all = useAllPlaces();
  return useMemo(() => all.filter((p) => !p.id.startsWith("new-") || p.verified), [all]);
}

export function requestBooking(placeId: string, people: number) {
  const s = read();
  const live = liveBooking(s.bookings, placeId);
  if (live) return live.id;
  if (seatsLeft(s.bookings, placeId, s.seats[placeId] ?? DEFAULT_SEATS) < people) return null;
  const id = "SG" + Math.random().toString(36).slice(2, 7).toUpperCase();
  update((st) => ({ bookings: [...st.bookings, { id, placeId, people, status: "pending", askedAt: Date.now() }] }));
  return id;
}

export const setBookingStatus = (id: string, status: Status) =>
  update((s) => ({
    bookings: move(s.bookings, id, status).map((b) =>
      b.id === id && b.status !== "pending" && !b.repliedAt ? { ...b, repliedAt: Date.now() } : b),
  }));
