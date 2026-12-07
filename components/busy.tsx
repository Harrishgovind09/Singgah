"use client";
import { useSyncExternalStore } from "react";
import { busyNow } from "@/lib/features";
import { useStore } from "@/lib/store";

// rechecks every minute so the status can expire on screen
const tick = (notify: () => void) => {
  const id = setInterval(notify, 60_000);
  return () => clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000) * 60_000;

export function useBusy(placeId: string) {
  const busy = useStore().busy[placeId];
  const now = useSyncExternalStore(tick, minute, () => 0);
  return busyNow(busy, now);
}

export function BusyTag({ placeId }: { placeId: string }) {
  const status = useBusy(placeId);
  if (!status) return null;
  return <span className={status === "busy" ? "tag-warn" : "tag"}>{status === "busy" ? "Busy now" : "Quiet now"}</span>;
}
