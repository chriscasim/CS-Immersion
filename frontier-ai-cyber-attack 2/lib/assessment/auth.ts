import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { supabaseConfigured } from "./repository";

export const facilitatorCookie = "cyber_exposure_facilitator";
const tokenForKey = (key: string) => createHash("sha256").update(`cyber-exposure:${key}`).digest("hex");

export function facilitatorConfigReady() { return Boolean(process.env.FACILITATOR_ACCESS_KEY); }
export function demoFacilitatorOpen() { return !supabaseConfigured && !facilitatorConfigReady(); }

export async function isFacilitatorAuthorized() {
  if (demoFacilitatorOpen()) return true;
  const key = process.env.FACILITATOR_ACCESS_KEY;
  const candidate = (await cookies()).get(facilitatorCookie)?.value;
  if (!key || !candidate) return false;
  const expected = tokenForKey(key);
  return candidate.length === expected.length && timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

export function verifyFacilitatorKey(candidate: string) {
  const key = process.env.FACILITATOR_ACCESS_KEY;
  if (!key) return demoFacilitatorOpen();
  const a = Buffer.from(candidate);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function facilitatorToken() {
  const key = process.env.FACILITATOR_ACCESS_KEY;
  return key ? tokenForKey(key) : "demo";
}
