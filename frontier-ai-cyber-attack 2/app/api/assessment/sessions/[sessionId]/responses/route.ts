import { NextResponse } from "next/server";
import { getSession, saveResponse } from "../../../../../../lib/assessment/repository";
import { isAssessmentAnswers } from "../../../../../../lib/assessment/validation";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const session = await getSession(sessionId);
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (!session.acceptingResponses) return NextResponse.json({ error: "This session is not accepting responses" }, { status: 409 });
  const body = await request.json().catch(() => null) as { anonymousParticipantId?: unknown; answers?: unknown } | null;
  if (typeof body?.anonymousParticipantId !== "string" || !/^[a-zA-Z0-9-]{12,80}$/.test(body.anonymousParticipantId) || !isAssessmentAnswers(body.answers)) return NextResponse.json({ error: "Invalid anonymous response" }, { status: 400 });
  try {
    const response = await saveResponse(sessionId, body.anonymousParticipantId, body.answers);
    return NextResponse.json({ response }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "DUPLICATE_RESPONSE") return NextResponse.json({ error: "A response has already been submitted from this device" }, { status: 409 });
    throw error;
  }
}
