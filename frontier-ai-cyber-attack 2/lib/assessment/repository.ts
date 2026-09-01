import { calculateProfile } from "./scoring";
import { assetKeys } from "./types";
import type { AssessmentAnswers, AssessmentSession, ResponseBand, SessionStatus, StoredResponse } from "./types";

type SessionRow = { id: string; name: string; status: SessionStatus; accepting_responses: boolean; results_revealed: boolean; response_count: number; created_at: string };
type ResponseRow = { id: string; session_id: string; anonymous_participant_id: string; answers: AssessmentAnswers; visibility_delta: number | null; coverage_delta: number | null; imbalance: number | null; persona: string | null; created_at: string };
type DemoStore = { sessions: Map<string, AssessmentSession>; responses: StoredResponse[] };

declare global { var __cyberExposureDemoStore: DemoStore | undefined; }

export const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

const demoStore = (): DemoStore => {
  if (!globalThis.__cyberExposureDemoStore) {
    const createdAt = new Date().toISOString();
    const sampleBands: Array<[ResponseBand, ResponseBand]> = [["61-80", "41-60"], ["41-60", "41-60"], ["81-100", "61-80"], ["41-60", "21-40"], ["61-80", "61-80"], ["21-40", "41-60"], ["61-80", "21-40"], ["41-60", "61-80"]];
    const responses = sampleBands.map(([visibility, coverage], index): StoredResponse => {
      const answers = Object.fromEntries(assetKeys.map((key) => [key, { visibility, coverage }])) as AssessmentAnswers;
      return { id: `demo-${index + 1}`, sessionId: "demo-room", anonymousParticipantId: `demo-anon-${String(index + 1).padStart(4, "0")}`, answers, profile: calculateProfile(answers), createdAt };
    });
    globalThis.__cyberExposureDemoStore = {
      sessions: new Map([["demo-room", { id: "demo-room", name: "Cyber Security Immersion · Demo", status: "OPEN", acceptingResponses: true, resultsRevealed: false, responseCount: responses.length, createdAt }]]),
      responses,
    };
  }
  return globalThis.__cyberExposureDemoStore;
};

const fromSessionRow = (row: SessionRow): AssessmentSession => ({ id: row.id, name: row.name, status: row.status, acceptingResponses: row.accepting_responses, resultsRevealed: row.results_revealed, responseCount: row.response_count ?? 0, createdAt: row.created_at });

async function supabaseFetch(path: string, init: RequestInit = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return fetch(`${url}/rest/v1/${path}`, { ...init, cache: "no-store", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers } });
}

export async function getSession(id: string): Promise<AssessmentSession | null> {
  if (!supabaseConfigured) return demoStore().sessions.get(id) ?? null;
  const response = await supabaseFetch(`assessment_sessions?id=eq.${encodeURIComponent(id)}&select=*`);
  if (!response.ok) throw new Error(`Unable to read session (${response.status})`);
  const rows = await response.json() as SessionRow[];
  return rows[0] ? fromSessionRow(rows[0]) : null;
}

export async function createSession(name: string): Promise<AssessmentSession> {
  const id = crypto.randomUUID().replaceAll("-", "").slice(0, 8).toLowerCase();
  const createdAt = new Date().toISOString();
  if (!supabaseConfigured) {
    const session: AssessmentSession = { id, name, status: "WAITING", acceptingResponses: false, resultsRevealed: false, responseCount: 0, createdAt };
    demoStore().sessions.set(id, session);
    return session;
  }
  const response = await supabaseFetch("assessment_sessions", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ id, name, status: "WAITING", accepting_responses: false, results_revealed: false }) });
  if (!response.ok) throw new Error(`Unable to create session (${response.status})`);
  return fromSessionRow((await response.json() as SessionRow[])[0]);
}

export async function updateSession(id: string, status: SessionStatus): Promise<AssessmentSession | null> {
  const acceptingResponses = status === "OPEN";
  const resultsRevealed = status === "REVEALED";
  if (!supabaseConfigured) {
    const current = demoStore().sessions.get(id);
    if (!current) return null;
    const updated = { ...current, status, acceptingResponses, resultsRevealed };
    demoStore().sessions.set(id, updated);
    return updated;
  }
  const response = await supabaseFetch(`assessment_sessions?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status, accepting_responses: acceptingResponses, results_revealed: resultsRevealed }) });
  if (!response.ok) throw new Error(`Unable to update session (${response.status})`);
  const rows = await response.json() as SessionRow[];
  return rows[0] ? fromSessionRow(rows[0]) : null;
}

export async function saveResponse(sessionId: string, anonymousParticipantId: string, answers: AssessmentAnswers): Promise<StoredResponse> {
  const profile = calculateProfile(answers);
  const createdAt = new Date().toISOString();
  const stored: StoredResponse = { id: crypto.randomUUID(), sessionId, anonymousParticipantId, answers, profile, createdAt };
  if (!supabaseConfigured) {
    const store = demoStore();
    if (store.responses.some((response) => response.sessionId === sessionId && response.anonymousParticipantId === anonymousParticipantId)) throw new Error("DUPLICATE_RESPONSE");
    store.responses.push(stored);
    const session = store.sessions.get(sessionId);
    if (session) store.sessions.set(sessionId, { ...session, responseCount: session.responseCount + 1 });
    return stored;
  }
  const response = await supabaseFetch("assessment_responses", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ id: stored.id, session_id: sessionId, anonymous_participant_id: anonymousParticipantId, answers, visibility_delta: profile.visibilityDelta, coverage_delta: profile.coverageDelta, imbalance: profile.imbalance, persona: profile.persona }) });
  if (response.status === 409) throw new Error("DUPLICATE_RESPONSE");
  if (!response.ok) throw new Error(`Unable to save response (${response.status})`);
  return stored;
}

export async function getResponses(sessionId: string): Promise<StoredResponse[]> {
  if (!supabaseConfigured) return demoStore().responses.filter((response) => response.sessionId === sessionId);
  const response = await supabaseFetch(`assessment_responses?session_id=eq.${encodeURIComponent(sessionId)}&select=*`);
  if (!response.ok) throw new Error(`Unable to read responses (${response.status})`);
  return (await response.json() as ResponseRow[]).map((row) => ({ id: row.id, sessionId: row.session_id, anonymousParticipantId: row.anonymous_participant_id, answers: row.answers, profile: calculateProfile(row.answers), createdAt: row.created_at }));
}
