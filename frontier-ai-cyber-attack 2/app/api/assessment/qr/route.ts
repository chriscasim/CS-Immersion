import { qrSvg } from "../../../../lib/assessment/qr";

export async function GET(request: Request) {
  const target = new URL(request.url).searchParams.get("url") ?? "";
  if (!/^https?:\/\//.test(target)) return new Response("Invalid QR target", { status: 400 });
  try {
    return new Response(qrSvg(target), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=300" } });
  } catch {
    return new Response("QR target is too long", { status: 400 });
  }
}
