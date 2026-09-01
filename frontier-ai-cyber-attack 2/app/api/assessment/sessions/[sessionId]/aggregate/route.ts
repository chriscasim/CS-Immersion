import { NextResponse } from "next/server";
import { aggregateRoom } from "../../../../../../lib/assessment/aggregate";
import { isFacilitatorAuthorized } from "../../../../../../lib/assessment/auth";
import { getResponses, getSession } from "../../../../../../lib/assessment/repository";

export async function GET(_: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  if (!(await isFacilitatorAuthorized())) return NextResponse.json({ error: "Facilitator access required" }, { status: 401 });
  const { sessionId } = await params;
  const session = await getSession(sessionId);
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  const aggregate = aggregateRoom(await getResponses(sessionId));
  return NextResponse.json({ session, aggregate });
}
