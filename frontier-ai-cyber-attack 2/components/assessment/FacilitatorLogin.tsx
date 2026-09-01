"use client";
import { FormEvent, useState } from "react";

export function FacilitatorLogin() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/assessment/manage/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: data.get("key") }) });
    if (response.ok) location.reload(); else { setError((await response.json()).error); setBusy(false); }
  };
  return <main className="facilitator-login assessment-grid-bg"><form onSubmit={submit}><span className="brand-mark"/><span className="assessment-kicker">FACILITATOR CONTROL</span><h1>CYBER EXPOSURE PROFILE</h1><p>Enter the facilitator access key to manage live assessment sessions.</p><label>ACCESS KEY<input name="key" type="password" autoComplete="current-password" required/></label>{error && <div className="form-error">{error}</div>}<button className="assessment-primary" disabled={busy}>{busy ? "VERIFYING…" : "ACCESS SESSION CONTROL"}<b>→</b></button></form></main>;
}
