"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";

export function QRCodePanel({ sessionId, compact = false }: { sessionId: string; compact?: boolean }) {
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  const url = origin ? `${origin}/assessment/${sessionId}` : "";
  return <section className={`qr-panel ${compact ? "compact" : ""}`}><div className="qr-frame">{url ? <Image unoptimized width={180} height={180} src={`/api/assessment/qr?url=${encodeURIComponent(url)}`} alt={`QR code for participant session ${sessionId}`}/> : <span/>}</div><div><span>SCAN TO BEGIN</span><b>{sessionId.toUpperCase()}</b>{url && <small>{url}</small>}</div></section>;
}
