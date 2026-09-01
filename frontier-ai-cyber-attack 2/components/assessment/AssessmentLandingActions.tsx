"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AssessmentLandingActions({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const [joining, setJoining] = useState(false);
  const join = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const code = new FormData(event.currentTarget).get("code"); if (typeof code === "string" && code.trim()) router.push(`/assessment/${encodeURIComponent(code.trim().toLowerCase())}`); };
  if (demoMode && !joining) return <div className="landing-actions"><Link className="assessment-primary" href="/assessment/demo-room">BEGIN DEMO ASSESSMENT <b>→</b></Link><button onClick={() => setJoining(true)}>JOIN WITH SESSION CODE</button></div>;
  return <form className="join-session" onSubmit={join}><label>LIVE SESSION CODE<input name="code" maxLength={20} autoCapitalize="none" autoComplete="off" placeholder="ENTER CODE" required/></label><button className="assessment-primary">JOIN LIVE ASSESSMENT <b>→</b></button></form>;
}
