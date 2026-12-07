// Read-only public places from Supabase. The publishable key is safe in the
// browser: RLS only exposes published rows. Falls back to lib/data.ts when the
// project is unavailable so the prototype still works offline.
import type { Category, Place } from "./data.ts";

type PlaceRow = {
  id: string;
  slug: string;
  kind: Place["kind"];
  name: string;
  category: Category;
  blurb: string;
  area_id: string | null;
  latitude: number;
  longitude: number;
  from_station_minutes: number;
  needs_ride: boolean;
  easy_access: boolean;
  price_myr: number | string;
  whatsapp: string | null;
  payee_name: string | null;
  hours_confirmed: boolean;
  checked_on: string | null;
  verified: boolean;
  indoor: boolean;
  family: boolean;
  shade: string;
  vegetarian: boolean;
  halal_cert: string | null;
};

type AreaRow = { id: string; name: string };

type AvailabilityRow = {
  place_id: string;
  kind: "session" | "drop_in";
  starts_at: string;
  ends_at: string;
  stay_minutes: number | null;
  capacity: number | null;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function toMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function formatCheckedOn(value: string | null): string {
  if (!value) return "Not yet confirmed";
  const [year, month, day] = value.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

async function select<T>(table: string, query: string): Promise<T[]> {
  if (!url || !key) return [];
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${table}: ${res.status} ${res.statusText}`);
  return (await res.json()) as T[];
}

function toPlace(row: PlaceRow, area: string | undefined, availability: AvailabilityRow[]): Place {
  const session = availability.find((a) => a.kind === "session");
  const dropIn = availability.find((a) => a.kind === "drop_in");
  return {
    id: row.slug,
    name: row.name,
    kind: row.kind,
    category: row.category,
    blurb: row.blurb,
    price: Number(row.price_myr),
    lat: row.latitude,
    lng: row.longitude,
    fromStation: row.from_station_minutes,
    needsRide: row.needs_ride,
    easyAccess: row.easy_access,
    ...(session
      ? { session: { start: toMinutes(session.starts_at), end: toMinutes(session.ends_at) } }
      : {}),
    ...(dropIn
      ? {
          open: {
            from: toMinutes(dropIn.starts_at),
            to: toMinutes(dropIn.ends_at),
            stay: dropIn.stay_minutes ?? 30,
          },
        }
      : {}),
    hoursConfirmed: row.hours_confirmed,
    checkedOn: formatCheckedOn(row.checked_on),
    whatsapp: row.whatsapp ?? "",
    payeeName: row.payee_name ?? undefined,
    verified: row.verified,
    indoor: row.indoor,
    family: row.family,
    shade: row.shade.replace("_", " ") as Place["shade"],
    area: area ?? "",
    vegetarian: row.vegetarian,
    halalCert: row.halal_cert ?? undefined,
  };
}

/** Published places, with their area name and open/session times. */
export async function fetchPlaces(): Promise<Place[]> {
  try {
    const [places, areas, availability] = await Promise.all([
      select<PlaceRow>("places", "select=*&status=eq.published&order=name"),
      select<AreaRow>("areas", "select=id,name"),
      select<AvailabilityRow>(
        "place_availability",
        "select=place_id,kind,starts_at,ends_at,stay_minutes,capacity",
      ),
    ]);

    const areaName = new Map(areas.map((area) => [area.id, area.name]));
    const byPlace = new Map<string, AvailabilityRow[]>();
    for (const row of availability) {
      const rows = byPlace.get(row.place_id);
      if (rows) rows.push(row);
      else byPlace.set(row.place_id, [row]);
    }

    return places.map((place) =>
      toPlace(place, place.area_id ? areaName.get(place.area_id) : undefined, byPlace.get(place.id) ?? []),
    );
  } catch (error) {
    console.warn("Supabase places unavailable; using the local demo list.", error);
    return [];
  }
}
