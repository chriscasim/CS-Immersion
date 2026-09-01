import { assetClasses, benchmarks, responseBands } from "./config";
import type { AssessmentAnswers, AssessmentProfile, Dimension, MeasureResult, PersonaId, ResponseBand, StoredResponse } from "./types";

const dimensions: Dimension[] = ["visibility", "coverage"];
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const round = (value: number) => Math.round(value * 10) / 10;

export function responseBandValue(band: ResponseBand | null): number | null {
  return responseBands.find((option) => option.id === band)?.value ?? null;
}

export function assetDelta(value: number, benchmark: number) {
  return value - benchmark;
}

export function benchmarkZone(delta: number): "ABOVE BENCHMARK" | "AROUND BENCHMARK" | "BELOW BENCHMARK" {
  if (delta > 10) return "ABOVE BENCHMARK";
  if (delta < -10) return "BELOW BENCHMARK";
  return "AROUND BENCHMARK";
}

export function assignPersona(visibilityDelta: number, coverageDelta: number): PersonaId {
  if (visibilityDelta > 10 && coverageDelta > 10) return "RESILIENT_SENTINEL";
  if (visibilityDelta < -10 && coverageDelta < -10) return "HIDDEN_EXPOSURE";
  if (visibilityDelta - coverageDelta >= 15) return "EXPOSED_OBSERVER";
  if (coverageDelta - visibilityDelta >= 15) return "SHIELDED_BLINDSPOT";
  return "BALANCED_OPERATOR";
}

export function calculateProfile(answers: AssessmentAnswers): AssessmentProfile {
  const measures: MeasureResult[] = [];
  for (const { key } of assetClasses) {
    for (const dimension of dimensions) {
      const value = responseBandValue(answers[key][dimension]);
      if (value !== null) measures.push({ asset: key, dimension, value, benchmark: benchmarks[key][dimension], delta: assetDelta(value, benchmarks[key][dimension]) });
    }
  }
  const visibility = measures.filter((measure) => measure.dimension === "visibility");
  const coverage = measures.filter((measure) => measure.dimension === "coverage");
  const sufficient = visibility.length >= 5 && coverage.length >= 5;
  const visibilityDelta = visibility.length ? round(mean(visibility.map((measure) => measure.delta))) : null;
  const coverageDelta = coverage.length ? round(mean(coverage.map((measure) => measure.delta))) : null;
  const highest = measures.length ? Math.max(...measures.map((measure) => measure.delta)) : null;
  const lowest = measures.length ? Math.min(...measures.map((measure) => measure.delta)) : null;
  return {
    sufficient,
    validVisibility: visibility.length,
    validCoverage: coverage.length,
    visibilityDelta,
    coverageDelta,
    imbalance: visibilityDelta !== null && coverageDelta !== null ? round(visibilityDelta - coverageDelta) : null,
    persona: sufficient && visibilityDelta !== null && coverageDelta !== null ? assignPersona(visibilityDelta, coverageDelta) : null,
    measures,
    strongest: highest === null ? null : { delta: highest, measures: measures.filter((measure) => measure.delta === highest) },
    greatestExposure: lowest === null ? null : { delta: lowest, measures: measures.filter((measure) => measure.delta === lowest) },
  };
}

export function calculateCohort(responses: Array<Pick<StoredResponse, "answers">>): AssessmentProfile {
  const measures: MeasureResult[] = [];
  for (const { key } of assetClasses) {
    for (const dimension of dimensions) {
      const values = responses.map(({ answers }) => responseBandValue(answers[key][dimension])).filter((value): value is number => value !== null);
      if (values.length) {
        const value = round(mean(values));
        measures.push({ asset: key, dimension, value, benchmark: benchmarks[key][dimension], delta: round(value - benchmarks[key][dimension]) });
      }
    }
  }
  const visibility = measures.filter((measure) => measure.dimension === "visibility");
  const coverage = measures.filter((measure) => measure.dimension === "coverage");
  const visibilityDelta = visibility.length ? round(mean(visibility.map((measure) => measure.delta))) : null;
  const coverageDelta = coverage.length ? round(mean(coverage.map((measure) => measure.delta))) : null;
  const highest = measures.length ? Math.max(...measures.map((measure) => measure.delta)) : null;
  const lowest = measures.length ? Math.min(...measures.map((measure) => measure.delta)) : null;
  const sufficient = visibility.length >= 5 && coverage.length >= 5;
  return { sufficient, validVisibility: visibility.length, validCoverage: coverage.length, visibilityDelta, coverageDelta, imbalance: visibilityDelta !== null && coverageDelta !== null ? round(visibilityDelta - coverageDelta) : null, persona: sufficient && visibilityDelta !== null && coverageDelta !== null ? assignPersona(visibilityDelta, coverageDelta) : null, measures, strongest: highest === null ? null : { delta: highest, measures: measures.filter((measure) => measure.delta === highest) }, greatestExposure: lowest === null ? null : { delta: lowest, measures: measures.filter((measure) => measure.delta === lowest) } };
}
