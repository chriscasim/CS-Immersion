import assert from "node:assert/strict";
import test from "node:test";
import { assetClasses, benchmarks, emptyAnswers } from "../lib/assessment/config.js";
import { assetDelta, assignPersona, benchmarkZone, calculateCohort, calculateProfile, responseBandValue } from "../lib/assessment/scoring.js";
import { qrMatrix } from "../lib/assessment/qr.js";
import { aggregateRoom } from "../lib/assessment/aggregate.js";
import { createSession, getResponses, getSession, saveResponse, updateSession } from "../lib/assessment/repository.js";
import type { AssessmentAnswers, ResponseBand, StoredResponse } from "../lib/assessment/types.js";

const answersWith = (visibility: ResponseBand, coverage: ResponseBand): AssessmentAnswers => {
  const answers = emptyAnswers();
  for (const answer of Object.values(answers)) { answer.visibility = visibility; answer.coverage = coverage; }
  return answers;
};

const stored = (answers: AssessmentAnswers, index: number): StoredResponse => ({ id: String(index), sessionId: "test", anonymousParticipantId: `anon-${index}`, answers, profile: calculateProfile(answers), createdAt: new Date(0).toISOString() });

test("response bands map to representative values and Not sure remains null", () => {
  assert.equal(responseBandValue("0-20"), 10);
  assert.equal(responseBandValue("81-100"), 90);
  assert.equal(responseBandValue("not-sure"), null);
});

test("asset-level delta is participant value minus benchmark", () => assert.equal(assetDelta(50, 18), 32));

test("overall deltas equally average valid asset-level deltas", () => {
  const profile = calculateProfile(answersWith("41-60", "41-60"));
  assert.equal(profile.visibilityDelta, 17.7);
  assert.equal(profile.coverageDelta, 25.1);
  assert.equal(profile.imbalance, -7.4);
});

test("all seven requested asset classes and fixed averages are configured centrally", () => {
  assert.deepEqual(assetClasses.map((asset) => asset.label), ["AI systems and tools", "Cloud assets", "Data assets", "Ecosystems", "Network infrastructure", "Non-AI digital assets", "Physical assets"]);
  assert.deepEqual(assetClasses.map((asset) => benchmarks[asset.key].coverage), [18, 25, 30, 19, 31, 30, 21]);
  assert.deepEqual(assetClasses.map((asset) => benchmarks[asset.key].visibility), [24, 38, 42, 18, 38, 36, 30]);
});

test("Not sure is ignored and five valid answers per dimension are required", () => {
  const answers = answersWith("not-sure", "not-sure");
  for (const key of ["ai", "cloud", "data", "ecosystems", "network"] as const) answers[key] = { visibility: "41-60", coverage: "41-60" };
  assert.equal(calculateProfile(answers).sufficient, true);
  answers.network.coverage = "not-sure";
  const profile = calculateProfile(answers);
  assert.equal(profile.sufficient, false);
  assert.equal(profile.persona, null);
  assert.equal(profile.validVisibility, 5);
  assert.equal(profile.validCoverage, 4);
});

test("persona rules and precedence are exact", () => {
  assert.equal(assignPersona(20, 20), "RESILIENT_SENTINEL");
  assert.equal(assignPersona(-20, -20), "HIDDEN_EXPOSURE");
  assert.equal(assignPersona(15, 0), "EXPOSED_OBSERVER");
  assert.equal(assignPersona(0, 15), "SHIELDED_BLINDSPOT");
  assert.equal(assignPersona(5, 2), "BALANCED_OPERATOR");
  assert.equal(assignPersona(28, 12), "RESILIENT_SENTINEL");
  assert.equal(assignPersona(-15, -34), "HIDDEN_EXPOSURE");
});

test("classification boundaries include exactly plus and minus ten", () => {
  assert.equal(benchmarkZone(10), "AROUND BENCHMARK");
  assert.equal(benchmarkZone(-10), "AROUND BENCHMARK");
  assert.equal(assignPersona(10, 10), "BALANCED_OPERATOR");
  assert.equal(assignPersona(-10, -10), "BALANCED_OPERATOR");
});

test("an exactly fifteen-point imbalance assigns the imbalance persona", () => {
  assert.equal(assignPersona(15, 0), "EXPOSED_OBSERVER");
  assert.equal(assignPersona(0, 15), "SHIELDED_BLINDSPOT");
});

test("strongest and greatest positions retain exact ties", () => {
  const strongestAnswers = answersWith("not-sure", "not-sure");
  strongestAnswers.ai.coverage = "21-40";
  strongestAnswers.ecosystems.visibility = "21-40";
  assert.equal(calculateProfile(strongestAnswers).strongest?.delta, 12);
  assert.equal(calculateProfile(strongestAnswers).strongest?.measures.length, 2);
  const weakestAnswers = answersWith("not-sure", "not-sure");
  weakestAnswers.cloud.visibility = "0-20";
  weakestAnswers.network.visibility = "0-20";
  const weakest = calculateProfile(weakestAnswers).greatestExposure;
  assert.equal(weakest?.delta, -28);
  assert.equal(weakest?.measures.length, 2);
});

test("cohort aggregation uses per-measure means and ignores nulls", () => {
  const first = answersWith("41-60", "41-60");
  const second = answersWith("61-80", "61-80");
  second.ai.visibility = "not-sure";
  const profile = calculateCohort([stored(first, 1), stored(second, 2)]);
  assert.equal(profile.measures.find((measure) => measure.asset === "ai" && measure.dimension === "visibility")?.value, 50);
  assert.equal(profile.measures.find((measure) => measure.asset === "cloud" && measure.dimension === "coverage")?.value, 60);
  assert.equal(profile.persona, "RESILIENT_SENTINEL");
});

test("locally generated participant QR uses a complete Version 5 matrix", () => {
  const matrix = qrMatrix("https://example.com/assessment/room1234");
  assert.equal(matrix.length, 37);
  assert.ok(matrix.every((row) => row.length === 37));
  assert.ok(matrix.flat().filter(Boolean).length > 400);
});

test("demo sessions persist anonymous responses, count them, and remain isolated", async () => {
  const first = await createSession("Room One");
  const second = await createSession("Room Two");
  await updateSession(first.id, "OPEN");
  await updateSession(second.id, "OPEN");
  await saveResponse(first.id, "anon-participant-0001", answersWith("41-60", "41-60"));
  await saveResponse(second.id, "anon-participant-0002", answersWith("61-80", "61-80"));
  assert.equal((await getSession(first.id))?.responseCount, 1);
  assert.equal((await getResponses(first.id)).length, 1);
  assert.equal((await getResponses(second.id)).length, 1);
  assert.equal(aggregateRoom(await getResponses(first.id)).responseCount, 1);
  await assert.rejects(() => saveResponse(first.id, "anon-participant-0001", answersWith("21-40", "21-40")), /DUPLICATE_RESPONSE/);
});
