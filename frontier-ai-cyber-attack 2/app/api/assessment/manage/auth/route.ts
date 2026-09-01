import { NextResponse } from "next/server";
import { facilitatorCookie, facilitatorToken, verifyFacilitatorKey } from "../../../../../lib/assessment/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { key?: unknown } | null;
  if (typeof body?.key !== "string" || !verifyFacilitatorKey(body.key)) return NextResponse.json({ error: "Access key not recognised" }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(facilitatorCookie, facilitatorToken(), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(facilitatorCookie, "", { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return response;
}
