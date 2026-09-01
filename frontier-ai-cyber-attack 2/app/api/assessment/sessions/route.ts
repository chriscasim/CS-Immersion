import { NextResponse } from "next/server";
import { isFacilitatorAuthorized } from "../../../../lib/assessment/auth";
import { createSession } from "../../../../lib/assessment/repository";

export async function POST(request: Request) {
  if (!(await isFacilitatorAuthorized())) return NextResponse.json({ error: "Facilitator access required" }, { status: 401 });
  const body = await request.json().catch(() => null) as { name?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
  if (!name) return NextResponse.json({ error: "Session name is required" }, { status: 400 });
  return NextResponse.json({ session: await createSession(name) }, { status: 201 });
}
