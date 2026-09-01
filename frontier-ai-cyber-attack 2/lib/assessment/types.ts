export const assetKeys = [
  "ai",
  "cloud",
  "data",
  "ecosystems",
  "network",
  "digital",
  "physical",
] as const;

export type AssetKey = (typeof assetKeys)[number];
export type Dimension = "visibility" | "coverage";
export type ResponseBand = "0-20" | "21-40" | "41-60" | "61-80" | "81-100" | "not-sure";
export type SessionStatus = "WAITING" | "OPEN" | "CLOSED" | "REVEALED";
export type PersonaId =
  | "RESILIENT_SENTINEL"
  | "EXPOSED_OBSERVER"
  | "SHIELDED_BLINDSPOT"
  | "HIDDEN_EXPOSURE"
  | "BALANCED_OPERATOR";

export type AssetAnswer = { visibility: ResponseBand | null; coverage: ResponseBand | null };
export type AssessmentAnswers = Record<AssetKey, AssetAnswer>;

export type MeasureResult = {
  asset: AssetKey;
  dimension: Dimension;
  value: number;
  benchmark: number;
  delta: number;
};

export type ProfilePosition = { delta: number; measures: MeasureResult[] };

export type AssessmentProfile = {
  sufficient: boolean;
  validVisibility: number;
  validCoverage: number;
  visibilityDelta: number | null;
  coverageDelta: number | null;
  imbalance: number | null;
  persona: PersonaId | null;
  measures: MeasureResult[];
  strongest: ProfilePosition | null;
  greatestExposure: ProfilePosition | null;
};

export type AssessmentSession = {
  id: string;
  name: string;
  status: SessionStatus;
  acceptingResponses: boolean;
  resultsRevealed: boolean;
  responseCount: number;
  createdAt: string;
};

export type StoredResponse = {
  id: string;
  sessionId: string;
  anonymousParticipantId: string;
  answers: AssessmentAnswers;
  profile: AssessmentProfile;
  createdAt: string;
};

export type RoomAggregate = {
  profile: AssessmentProfile;
  distribution: Partial<Record<PersonaId, number>>;
  responseCount: number;
  profiledCount: number;
  moreInformationCount: number;
};
