"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { assetClasses, emptyAnswers } from "../../lib/assessment/config";
import type { AssessmentAnswers, AssessmentSession, Dimension, ResponseBand, StoredResponse } from "../../lib/assessment/types";
import { AssetQuestion } from "./AssetQuestion";

const resultKey = (sessionId: string) => `cyber-exposure-result:${sessionId}`;
const participantKey = (sessionId: string) => `cyber-exposure-participant:${sessionId}`;

function getParticipantId(sessionId: string) {
  const existing = localStorage.getItem(participantKey(sessionId));
  if (existing) return existing;
  const created = `anon-${crypto.randomUUID()}`;
  localStorage.setItem(participantKey(sessionId), created);
  return created;
}

export function AssessmentFlow({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [session, setSession] = useState<AssessmentSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswers>(() => emptyAnswers());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetch(`/api/assessment/sessions/${encodeURIComponent(sessionId)}`, { cache: "no-store" }).then(async (response) => {
    if (!response.ok) throw new Error(response.status === 404 ? "This assessment session could not be found." : "The session could not be loaded.");
    setSession((await response.json()).session);
  }).catch((cause: Error) => setError(cause.message)).finally(() => setLoading(false)); }, [sessionId]);

  const asset = assetClasses[index];
  const current = answers[asset.key];
  const complete = current.visibility !== null && current.coverage !== null;
  const update = (dimension: Dimension, value: ResponseBand) => setAnswers((previous) => ({ ...previous, [asset.key]: { ...previous[asset.key], [dimension]: value } }));
  const submit = async () => {
    setSubmitting(true); setError("");
    const delay = new Promise((resolve) => setTimeout(resolve, 1250));
    try {
      const responsePromise = fetch(`/api/assessment/sessions/${encodeURIComponent(sessionId)}/responses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ anonymousParticipantId: getParticipantId(sessionId), answers }) });
      const [response] = await Promise.all([responsePromise, delay]);
      if (!response.ok) {
        if (response.status === 409 && localStorage.getItem(resultKey(sessionId))) { router.push(`/assessment/${sessionId}/results`); return; }
        throw new Error((await response.json().catch(() => null))?.error ?? "Your response could not be submitted.");
      }
      const stored = (await response.json()).response as StoredResponse;
      localStorage.setItem(resultKey(sessionId), JSON.stringify(stored));
      router.push(`/assessment/${sessionId}/results`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Your response could not be submitted."); setSubmitting(false); }
  };

  if (loading) return <main className="participant-shell status-screen"><span className="status-orbit"/><span>CONNECTING TO LIVE SESSION</span></main>;
  if (error && !session) return <main className="participant-shell status-screen"><b>SESSION UNAVAILABLE</b><p>{error}</p><Link href="/assessment">RETURN TO ASSESSMENT</Link></main>;
  if (session && !session.acceptingResponses) return <main className="participant-shell status-screen"><span className="assessment-kicker">{session.name}</span><b>{session.resultsRevealed ? "SESSION COMPLETE" : session.status === "WAITING" ? "WAITING FOR FACILITATOR" : "SUBMISSIONS CLOSED"}</b><p>{session.status === "WAITING" ? "The assessment will open shortly. Keep this screen ready." : "This live session is not currently accepting responses."}</p></main>;
  if (submitting) return <main className="participant-shell submitting-screen assessment-grid-bg"><div className="analysis-scan"><span/><i/><b/></div><span className="assessment-kicker">ANALYSING 14 RESPONSES</span><h1>Comparing your reported Visibility and Coverage with the benchmark…</h1><p>Fixed averages · Seven equally weighted asset classes</p></main>;
  if (!started) return <main className="participant-shell assessment-grid-bg"><header className="participant-top"><span className="brand-mark"/>CYBER EXPOSURE PROFILE <b>SESSION {sessionId.toUpperCase()}</b></header><section className="participant-intro"><span className="assessment-kicker">RAPID ASSET ENVIRONMENT CHECK</span><h1>How visible and protected is your organisation&apos;s asset environment?</h1><p>Report your current Visibility and Coverage across seven asset classes. Your profile is compared with fixed benchmark averages—not percentiles.</p><div className="intro-facts"><div><b>14</b><span>RESPONSES</span></div><div><b>07</b><span>ASSET CLASSES</span></div><div><b>90s</b><span>APPROX.</span></div></div><button className="assessment-primary" onClick={() => setStarted(true)}>BEGIN ASSESSMENT <b>→</b></button><small>Anonymous by default · No names or contact details</small></section></main>;

  return <main className="participant-shell question-mode"><header className="participant-top"><span className="brand-mark"/>CYBER EXPOSURE PROFILE <b>{index + 1} / 7</b></header><div className="assessment-progress"><span style={{ width: `${((index + 1) / 7) * 100}%` }}/></div><section className="asset-screen"><div className="asset-heading"><span>{String(index + 1).padStart(2, "0")} OF 07 · ASSET {asset.code}</span><h1>{asset.label}</h1></div><AssetQuestion answer={current} onChange={update}/>{error && <p className="form-error" role="alert">{error}</p>}<nav className="assessment-navigation"><button className="assessment-back" disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>← BACK</button><button className="assessment-primary" disabled={!complete} onClick={index === 6 ? submit : () => setIndex((value) => value + 1)}>{index === 6 ? "ANALYSE MY PROFILE" : "NEXT ASSET"}<b>→</b></button></nav></section></main>;
}
