import { NextResponse } from "next/server";
import { isFacilitatorAuthorized } from "../../../../../lib/assessment/auth";
import { getSession, updateSession } from "../../../../../lib/assessment/repository";
import type { SessionStatus } from "../../../../../lib/assessment/types";

export async function GET(_: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const session = await getSession(sessionId);
  return session ? NextResponse.json({ session }) : NextResponse.json({ error: "Session not found" }, { status: 404 });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  if (!(await isFacilitatorAuthorized())) return NextResponse.json({ error: "Facilitator access required" }, { status: 401 });
  const { sessionId } = await params;
  const body = await request.json().catch(() => null) as { status?: unknown } | null;
  const status = body?.status;
  if (!["WAITING", "OPEN", "CLOSED", "REVEALED"].includes(status as string)) return NextResponse.json({ error: "Invalid session status" }, { status: 400 });
  const session = await updateSession(sessionId, status as SessionStatus);
  return session ? NextResponse.json({ session }) : NextResponse.json({ error: "Session not found" }, { status: 404 });
}
