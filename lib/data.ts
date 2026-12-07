// MADE-UP DATA for the competition mockup. No real business, person or phone number.
// Times are minutes after midnight. The backend replaces this file with Supabase queries.

export type Category = "craft" | "food" | "farm" | "class" | "sight";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "food", label: "Food & Drinks" },
  { id: "craft", label: "Crafts & Workshops" },
  { id: "sight", label: "Heritage & Culture" },
  { id: "farm", label: "Nature & Farms" },
  { id: "class", label: "Education & Learning" },
];

export type Place = {
  id: string;
  name: string;
  kind: "business" | "attraction";
  category: Category;
  blurb: string;
  price: number; // RM per person, 0 = free
  lat: number;
  lng: number;
  fromStation: number; // minutes
  needsRide: boolean;
  easyAccess: boolean;
  session?: { start: number; end: number }; // fixed-time activity
  open?: { from: number; to: number; stay: number }; // drop-in
  hoursConfirmed: boolean;
  checkedOn: string;
  whatsapp: string;
  payeeName?: string;
  verified: boolean;
  indoor: boolean; // usable in rain
  family: boolean;
  shade: "shaded" | "partly shaded" | "open sun"; // the walk from the station
  area: string;
  vegetarian?: boolean; // as told by the owner
  halalCert?: string; // set only after the team checks a JAKIM certificate
};

const t = (h: number, m = 0) => h * 60 + m;

export const STATION = { name: "Kluang station", lat: 2.0319, lng: 103.3187 };

export const PLACES: Place[] = [
  {
    id: "anyaman", name: "Anyaman Rimba Workshop", kind: "business", category: "craft",
    blurb: "Weave a small pandan coaster with a local maker. All materials included.",
    price: 35, lat: 2.0362, lng: 103.3231, fromStation: 12, needsRide: false, easyAccess: true,
    session: { start: t(10, 30), end: t(12) }, hoursConfirmed: true, checkedOn: "1 Dec 2026",
    whatsapp: "+60 00-000 0001", payeeName: "ANYAMAN RIMBA ENTERPRISE", verified: true,
    indoor: true, family: true, shade: "partly shaded", area: "Market quarter",
  },
  {
    id: "tanahliat", name: "Tanah Liat Pottery Studio", kind: "business", category: "craft",
    blurb: "Shape and decorate your own clay cup on the wheel.",
    price: 45, lat: 2.0268, lng: 103.3141, fromStation: 15, needsRide: false, easyAccess: false,
    session: { start: t(11, 30), end: t(13) }, hoursConfirmed: true, checkedOn: "30 Nov 2026",
    whatsapp: "+60 00-000 0002", payeeName: "TANAH LIAT STUDIO", verified: true,
    indoor: true, family: false, shade: "open sun", area: "Pottery lane",
  },
  {
    id: "makteh", name: "Gerai Mak Teh", kind: "business", category: "food",
    blurb: "Kuih, nasi lemak and iced drinks at a family street stall.",
    price: 8, lat: 2.0343, lng: 103.3215, fromStation: 8, needsRide: false, easyAccess: true,
    open: { from: t(7), to: t(15), stay: 30 }, hoursConfirmed: true, checkedOn: "2 Dec 2026",
    whatsapp: "+60 00-000 0003", payeeName: "MAK TEH FOOD STALL", verified: true,
    indoor: true, family: true, shade: "shaded", area: "Market quarter", vegetarian: true,
  },
  {
    id: "ladang", name: "Ladang Hijau Herb Farm", kind: "business", category: "farm",
    blurb: "Guided walk through herb beds, with a tea tasting at the end.",
    price: 20, lat: 2.0521, lng: 103.3402, fromStation: 20, needsRide: true, easyAccess: false,
    session: { start: t(12, 30), end: t(13, 30) }, hoursConfirmed: true, checkedOn: "29 Nov 2026",
    whatsapp: "+60 00-000 0004", payeeName: "LADANG HIJAU AGRO", verified: true,
    indoor: false, family: true, shade: "open sun", area: "Farm belt",
  },
  {
    id: "kopilorong", name: "Kopi Lorong Brew Class", kind: "business", category: "class",
    blurb: "Learn to pull a traditional sock-filter coffee.",
    price: 35, lat: 2.0296, lng: 103.3216, fromStation: 6, needsRide: false, easyAccess: true,
    session: { start: t(11), end: t(11, 45) }, hoursConfirmed: false, checkedOn: "Not yet confirmed",
    whatsapp: "+60 00-000 0005", verified: false,
    indoor: true, family: false, shade: "shaded", area: "Station area",
  },
  {
    id: "mural", name: "Station Lane Mural Walk", kind: "attraction", category: "sight",
    blurb: "A short, free walk past painted shophouse walls.",
    price: 0, lat: 2.0291, lng: 103.3169, fromStation: 10, needsRide: false, easyAccess: true,
    open: { from: t(8), to: t(18), stay: 20 }, hoursConfirmed: true, checkedOn: "1 Dec 2026",
    whatsapp: "", verified: false,
    indoor: false, family: true, shade: "partly shaded", area: "Pottery lane",
  },
];

const WALKS: Record<string, number> = {
  "anyaman|makteh": 3,
  "makteh|mural": 7,
  "anyaman|mural": 8,
  "makteh|tanahliat": 9,
  "mural|tanahliat": 6,
  "kopilorong|makteh": 4,
};

/** Travel minutes between two places (or "station"). Entered by hand until routing is added. */
export function travel(a: Place | "station", b: Place | "station"): number {
  if (a === "station") return b === "station" ? 0 : b.fromStation;
  if (b === "station") return a.fromStation;
  return WALKS[[a.id, b.id].sort().join("|")] ?? Math.max(a.fromStation, b.fromStation);
}

export type Search = {
  arrive: number;
  backBy: number;
  buffer: number;
  interests: Category[];
  rain?: boolean; // indoor places only
  family?: boolean;
  budget?: number; // RM per person for the whole day
  halal?: boolean; // food needs a checked JAKIM certificate
  vegetarian?: boolean;
  prayer?: boolean; // keep the midday prayer time free
  lastTrain?: boolean; // adds extra buffer
};

const s = (arrive: number, backBy: number, ...interests: Category[]): Search => ({
  arrive, backBy, buffer: 30, interests,
});
const times = (n: number, search: Search) => Array.from({ length: n }, () => search);

/** Made-up past searches. They feed the Missed Visitor Alert and the dashboard. */
export const SAMPLE_SEARCHES: Search[] = [
  ...times(3, s(t(10), t(12, 30), "craft")),
  ...times(4, s(t(10), t(14), "craft", "food")),
  ...times(6, s(t(10), t(13, 30), "class", "food")),
  ...times(5, s(t(10), t(13, 30), "craft", "sight")),
  ...times(4, s(t(9), t(15), "food", "sight")),
  ...times(2, s(t(10), t(12), "farm")),
];

/** Example midday prayer break. Check the day's real time with JAKIM e-Solat. */
export const PRAYER = { name: "Zohor", start: t(13), end: t(13, 20) };
export const LAST_TRAIN_EXTRA = 15;
export const METRES_PER_MINUTE = 75;

/** Made-up facilities per area, for the agency gap report. */
export const AREAS: { name: string; toilet: boolean }[] = [
  { name: "Station area", toilet: true },
  { name: "Market quarter", toilet: true },
  { name: "Pottery lane", toilet: false },
  { name: "Farm belt", toilet: false },
];

/** Made-up visit counts for the month, for the heat map. */
export const SAMPLE_VISITS: Record<string, number> = { anyaman: 9, tanahliat: 5, makteh: 14, ladang: 2, mural: 11 };
