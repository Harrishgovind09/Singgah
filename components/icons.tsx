// Own line icons, so there is nothing to license.
const PATHS = {
  train: "M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2Z M5 11h14 M12 3v8 M8.5 14.5h.01 M15.5 14.5h.01 M8 18l-2 3 M16 18l2 3",
  calendar: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z M4 10h16 M8 3v4 M16 3v4 M9 15l2 2 4-4",
  qr: "M4 4h6v6H4Z M14 4h6v6h-6Z M4 14h6v6H4Z M14 14h2v2h-2Z M18 18h2v2h-2Z M20 14v1 M14 20h1",
  store: "M4 10V20h16V10 M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z M10 20v-5h4v5",
  shield: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6Z M8.500 12l2.500 2.500 4.500-5",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z M10 21h4",
  pin: "M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12Z M12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  chart: "M4 20h16 M7 20v-7 M12 20V5 M17 20v-10",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M15.500 8.500l-2 5-5 2 2-5Z",
  ticket: "M3 8a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a2 2 0 0 0 0-4Z M14 7v10",
  chat: "M4 5h16v11H10l-5 4v-4H4Z M8 9h8 M8 12h5",
  spark: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z",
  check: "M5 12.500l4.500 4.500L19 7",
  cross: "M6 6l12 12 M18 6L6 18",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7v5l3 2",
  walk: "M13 5.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3Z M12 8l-3 3v3 M12 8l2 4 3 1 M12 8l-.5 6 2.500 3 1 4 M11.500 14L9 21",
  food: "M4 12h16a8 8 0 0 1-16 0Z M3 21h18 M9 8c-1-1.500 1-2.500 0-4 M14 8c-1-1.500 1-2.500 0-4",
  craft: "M7 4h10l-1 3c3 2 4 5 3 8-1 3-3 5-7 5s-6-2-7-5c-1-3 0-6 3-8Z M6 13h12",
  sight: "M3 21h18 M5 21V10 M19 21V10 M3 10l9-6 9 6 M9 21v-6h6v6",
  farm: "M12 21v-8 M12 13c0-5 3-8 8-8 0 5-3 8-8 8Z M12 16c0-4-3-6-8-6 0 4 3 6 8 6Z",
  class: "M3 9l9-5 9 5-9 5Z M7 11.500V17c3 2.500 7 2.500 10 0v-5.500 M21 9v6",
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 ${className}`}>
      <path d={PATHS[name]} />
    </svg>
  );
}
