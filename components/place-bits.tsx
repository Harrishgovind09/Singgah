import { STATION, type Place } from "@/lib/data";
import { fmt } from "@/lib/planner";
import { Icon } from "./icons";

export const priceLabel = (p: Place) => (p.price ? `RM${p.price}` : "Free");

export const hoursLabel = (p: Place) =>
  !p.hoursConfirmed ? "Hours not confirmed"
    : p.session ? `Session ${fmt(p.session.start)} – ${fmt(p.session.end)}`
    : p.open ? `Open ${fmt(p.open.from)} – ${fmt(p.open.to)}`
    : "";

export const travelLabel = (p: Place) =>
  p.needsRide ? `${p.fromStation} min ride (ride needed)` : `${p.fromStation} min walk`;

export const directionsUrl = (to: Place, from: { lat: number; lng: number } = STATION) =>
  `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${to.lat},${to.lng}` +
  `&travelmode=${to.needsRide ? "driving" : "walking"}`;

export function Badge({ place }: { place: Place }) {
  if (place.kind === "attraction") return <span className="tag">Checked by team · {place.checkedOn}</span>;
  if (place.verified) return <span className="tag"><Icon name="shield" className="size-3.5" />Owner verified · {place.checkedOn}</span>;
  return <span className="tag-warn">Not yet verified</span>;
}
