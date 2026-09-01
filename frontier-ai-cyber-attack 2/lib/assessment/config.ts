import type { AssetKey, AssessmentAnswers, Dimension, PersonaId, ResponseBand } from "./types";

export const assetClasses: ReadonlyArray<{ key: AssetKey; code: string; label: string; shortLabel: string }> = [
  { key: "ai", code: "A", label: "AI systems and tools", shortLabel: "AI systems & tools" },
  { key: "cloud", code: "B", label: "Cloud assets", shortLabel: "Cloud assets" },
  { key: "data", code: "C", label: "Data assets", shortLabel: "Data assets" },
  { key: "ecosystems", code: "D", label: "Ecosystems", shortLabel: "Ecosystems" },
  { key: "network", code: "E", label: "Network infrastructure", shortLabel: "Network infrastructure" },
  { key: "digital", code: "F", label: "Non-AI digital assets", shortLabel: "Non-AI digital assets" },
  { key: "physical", code: "G", label: "Physical assets", shortLabel: "Physical assets" },
];

export const questionCopy: Record<Dimension, { label: string; prompt: string; hint: string }> = {
  visibility: {
    label: "Visibility",
    prompt: "How much of this asset class does your organisation have visibility of?",
    hint: "What your organisation can currently see or identify.",
  },
  coverage: {
    label: "Coverage",
    prompt: "How much of this asset class is covered by security controls, protection and monitoring?",
    hint: "Controls, protection and monitoring currently in place.",
  },
};

export const responseBands: ReadonlyArray<{ id: ResponseBand; label: string; value: number | null }> = [
  { id: "0-20", label: "0–20%", value: 10 },
  { id: "21-40", label: "21–40%", value: 30 },
  { id: "41-60", label: "41–60%", value: 50 },
  { id: "61-80", label: "61–80%", value: 70 },
  { id: "81-100", label: "81–100%", value: 90 },
  { id: "not-sure", label: "Not sure", value: null },
];

export const benchmarks: Record<AssetKey, Record<Dimension, number>> = {
  ai: { visibility: 24, coverage: 18 },
  cloud: { visibility: 38, coverage: 25 },
  data: { visibility: 42, coverage: 30 },
  ecosystems: { visibility: 18, coverage: 19 },
  network: { visibility: 38, coverage: 31 },
  digital: { visibility: 36, coverage: 30 },
  physical: { visibility: 30, coverage: 21 },
};

export const personas: Record<PersonaId, { name: string; interpretation: string }> = {
  RESILIENT_SENTINEL: { name: "The Resilient Sentinel", interpretation: "Your reported visibility and security coverage are comparatively strong across the asset environment. The challenge is sustaining that position as the attack surface evolves." },
  EXPOSED_OBSERVER: { name: "The Exposed Observer", interpretation: "You appear comparatively capable of seeing your asset environment, but security coverage is not keeping pace. Visibility may be revealing exposures faster than they are being addressed." },
  SHIELDED_BLINDSPOT: { name: "The Shielded Blindspot", interpretation: "Your reported security coverage is comparatively stronger than your visibility. Controls may be present, while incomplete visibility could make emerging gaps harder to identify." },
  HIDDEN_EXPOSURE: { name: "The Hidden Exposure", interpretation: "Both reported visibility and security coverage sit below the benchmark. Unknown or insufficiently covered assets may warrant closer attention." },
  BALANCED_OPERATOR: { name: "The Balanced Operator", interpretation: "Visibility and Coverage broadly track one another without a pronounced benchmark-relative imbalance. Individual asset classes may still contain important exceptions." },
};

export const emptyAnswers = (): AssessmentAnswers => Object.fromEntries(
  assetClasses.map(({ key }) => [key, { visibility: null, coverage: null }]),
) as AssessmentAnswers;

export const methodologyDisclaimer = "This rapid diagnostic compares self-reported asset visibility and security coverage with benchmark averages. Results are indicative and intended to support reflection and discussion; they are not an objective measure of cybersecurity maturity or vulnerability.";
