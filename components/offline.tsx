"use client";
import { useEffect, useState } from "react";

export function RegisterOffline() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

/** Keeps this page and its files on the phone. The plan itself is already stored there. */
export function SaveOffline({ label }: { label: string }) {
  const [state, setState] = useState<"idle" | "saved" | "failed">("idle");
  const save = async () => {
    try {
      const files = performance.getEntriesByType("resource").map((e) => e.name).filter((url) => url.startsWith(location.origin));
      const cache = await caches.open("singgah-v1");
      await cache.add(location.href);
      await Promise.allSettled(files.map((url) => cache.add(url)));
      setState("saved");
    } catch {
      setState("failed");
    }
  };
  return (
    <button className="btn-2 flex-1" onClick={save}>
      {state === "saved" ? "✓ Saved on this phone" : state === "failed" ? "Could not save. Use Print" : label}
    </button>
  );
}
