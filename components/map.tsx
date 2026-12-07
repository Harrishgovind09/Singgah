"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { STATION, type Place } from "@/lib/data";

/** An event is pinned at the middle of the places in its area, or at the station. */
function spot(area: string, places: Place[]) {
  const here = places.filter((p) => p.area === area);
  if (!here.length) return STATION;
  const mean = (key: "lat" | "lng") => here.reduce((n, p) => n + p[key], 0) / here.length;
  return { lat: mean("lat") + 0.001, lng: mean("lng") };
}

export function PlaceMap({ places, route, events, heat, onSelect, className = "h-72" }: {
  places: Place[];
  route?: Place[]; // draws station -> stops -> station
  events?: { id: string; name: string; date: string; area: string }[];
  heat?: Record<string, number>; // visits per place id: bigger, warmer circles
  onSelect?: (id: string) => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !box.current) return;
      map = L.map(box.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const pin = (lat: number, lng: number, color: string, label: string, radius = 9, opacity = 1) =>
        L.circleMarker([lat, lng], { radius, color: "#fff", weight: 2, fillColor: color, fillOpacity: opacity })
          .bindTooltip(label)
          .addTo(map!);

      pin(STATION.lat, STATION.lng, "#10243c", STATION.name);
      const most = Math.max(1, ...Object.values(heat ?? {}));
      for (const p of places) {
        const index = route?.findIndex((r) => r.id === p.id) ?? -1;
        const label = index >= 0 ? `${index + 1}. ${p.name}` : p.name;
        const visits = heat?.[p.id] ?? 0;
        // fewer than three visits are not shown, so no one can be picked out
        const marker = heat
          ? pin(p.lat, p.lng, "#a52c40", `${p.name}: ${visits < 3 ? "under 3" : visits} visits`, visits < 3 ? 8 : 10 + (30 * visits) / most, 0.55)
          : pin(p.lat, p.lng, p.hoursConfirmed ? "#187d68" : "#b9770e", label);
        if (onSelect) marker.on("click", () => onSelect(p.id));
      }
      for (const e of events ?? []) {
        const at = spot(e.area, places);
        pin(at.lat, at.lng, "#ddb66c", `${e.name} · ${e.date}`, 13);
      }
      if (route?.length)
        L.polyline([STATION, ...route, STATION].map((p) => [p.lat, p.lng] as [number, number]), {
          color: "#a52c40", weight: 4, dashArray: "6 8",
        }).addTo(map);

      map.fitBounds([STATION, ...places].map((p) => [p.lat, p.lng] as [number, number]), { padding: [24, 24] });
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [places, route, events, heat, onSelect]);

  return <div ref={box} role="region" aria-label="Map of places near Kluang station" className={`${className} w-full rounded-2xl bg-mist`} />;
}
