import { assetKeys } from "./types";
import { responseBands } from "./config";
import type { AssessmentAnswers } from "./types";

const allowed = new Set(responseBands.map((band) => band.id));

export function isAssessmentAnswers(value: unknown): value is AssessmentAnswers {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return assetKeys.every((key) => {
    const answer = record[key];
    if (!answer || typeof answer !== "object") return false;
    const pair = answer as Record<string, unknown>;
    return typeof pair.visibility === "string" && allowed.has(pair.visibility as never) && typeof pair.coverage === "string" && allowed.has(pair.coverage as never);
  });
}
