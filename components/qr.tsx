"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

/** QR for a page of this site, so a phone camera opens it. */
export function Qr({ path, alt, size = 220 }: { path: string; alt: string; size?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    QRCode.toDataURL(new URL(path, window.location.origin).href, { width: size * 2, margin: 1 }).then(setSrc);
  }, [path, size]);
  if (!src) return <div style={{ width: size, height: size }} className="mx-auto rounded-xl bg-black/5" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={size} height={size} className="mx-auto" />;
}
