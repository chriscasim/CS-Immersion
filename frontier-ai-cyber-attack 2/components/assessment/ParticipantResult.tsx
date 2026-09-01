"use client";
import { assetClasses, methodologyDisclaimer, personas } from "../../lib/assessment/config";
import type { MeasureResult, StoredResponse } from "../../lib/assessment/types";
import { AssetProfile } from "./AssetProfile";

const signed = (value: number | null) => value === null ? "—" : `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}`;
const measureLabel = (measure: MeasureResult) => `${assetClasses.find((asset) => asset.key === measure.asset)?.shortLabel} — ${measure.dimension === "visibility" ? "Visibility" : "Coverage"}`;

export function ParticipantResult({ response }: { response: StoredResponse }) {
  const { profile } = response;
  if (!profile.sufficient || !profile.persona) return <main className="participant-result"><header className="result-top"><span className="brand-mark"/>YOUR CYBER EXPOSURE PROFILE <b>ANALYSIS COMPLETE</b></header><section className="insufficient-result"><span className="assessment-kicker">BENCHMARK-RELATIVE PROFILE</span><h1>MORE INFORMATION NEEDED</h1><p>There isn&apos;t enough information to generate a reliable benchmark-relative profile.</p><div className="answer-counts"><div><b>{profile.validVisibility}/7</b><span>VISIBILITY ASSETS ANSWERED</span></div><div><b>{profile.validCoverage}/7</b><span>COVERAGE ASSETS ANSWERED</span></div></div><small>{methodologyDisclaimer}</small></section></main>;
  const persona = personas[profile.persona];
  const direction = profile.imbalance === 0 ? "balanced" : profile.imbalance! > 0 ? "toward Visibility" : "toward Coverage";
  return <main className="participant-result assessment-grid-bg"><header className="result-top"><span className="brand-mark"/>YOUR CYBER EXPOSURE PROFILE <b>ANALYSIS COMPLETE</b></header><section className="result-content"><span className="assessment-kicker">YOUR CYBER EXPOSURE PROFILE</span><div className="persona-card"><small>BENCHMARK-RELATIVE PERSONA</small><h1>{persona.name}</h1><p>{persona.interpretation}</p></div><div className="headline-deltas"><div><span>VISIBILITY</span><b>{signed(profile.visibilityDelta)}</b><small>PTS VS BENCHMARK</small></div><div><span>COVERAGE</span><b>{signed(profile.coverageDelta)}</b><small>PTS VS BENCHMARK</small></div><div><span>RELATIVE IMBALANCE</span><b>{Math.abs(profile.imbalance!)} <em>PTS</em></b><small>{direction.toUpperCase()}</small></div></div><div className="position-grid"><Position title="STRONGEST RELATIVE POSITION" measures={profile.strongest?.measures ?? []} delta={profile.strongest?.delta ?? null}/><Position title="GREATEST RELATIVE EXPOSURE" measures={profile.greatestExposure?.measures ?? []} delta={profile.greatestExposure?.delta ?? null}/></div><AssetProfile profile={profile}/><p className="methodology-note">{methodologyDisclaimer}</p></section></main>;
}

function Position({ title, measures, delta }: { title: string; measures: MeasureResult[]; delta: number | null }) {
  return <article className="position-card"><span>{title}</span>{measures.map((measure) => <strong key={`${measure.asset}-${measure.dimension}`}>{measureLabel(measure)}</strong>)}<b>{signed(delta)} pts vs benchmark</b>{measures.length > 1 && <small>JOINT POSITION</small>}</article>;
}
