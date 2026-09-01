"use client";
import { use, useSyncExternalStore } from "react";
import Link from "next/link";
import { ParticipantResult } from "../../../../components/assessment/ParticipantResult";
import type { StoredResponse } from "../../../../lib/assessment/types";

export default function ResultsPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params);
  const serialized = useSyncExternalStore(() => () => {}, () => localStorage.getItem(`cyber-exposure-result:${sessionId}`), () => undefined);
  const response = serialized === undefined ? undefined : serialized ? JSON.parse(serialized) as StoredResponse : null;
  if (response === undefined) return <main className="participant-shell status-screen"><span className="status-orbit"/>LOADING PROFILE</main>;
  if (!response) return <main className="participant-shell status-screen"><b>PROFILE NOT FOUND</b><p>Complete this assessment on this device to view your profile.</p><Link href={`/assessment/${sessionId}`}>RETURN TO ASSESSMENT</Link></main>;
  return <ParticipantResult response={response}/>;
}
