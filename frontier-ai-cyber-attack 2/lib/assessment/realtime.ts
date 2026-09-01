"use client";

export function subscribeToSession(sessionId: string, onUpdate: () => void) {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!baseUrl || !anonKey || typeof WebSocket === "undefined") return () => {};
  const socketUrl = `${baseUrl.replace(/^http/, "ws")}/realtime/v1/websocket?apikey=${encodeURIComponent(anonKey)}&vsn=1.0.0`;
  const socket = new WebSocket(socketUrl);
  let ref = 1;
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  socket.addEventListener("open", () => {
    socket.send(JSON.stringify({ topic: `realtime:public:assessment_sessions:id=eq.${sessionId}`, event: "phx_join", payload: { config: { broadcast: { self: false }, presence: { key: "" }, postgres_changes: [{ event: "UPDATE", schema: "public", table: "assessment_sessions", filter: `id=eq.${sessionId}` }] } }, ref: String(ref++) }));
    heartbeat = setInterval(() => socket.readyState === WebSocket.OPEN && socket.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(ref++) })), 25_000);
  });
  socket.addEventListener("message", (event) => {
    try { const message = JSON.parse(String(event.data)) as { event?: string }; if (message.event === "postgres_changes") onUpdate(); } catch { /* malformed realtime frames are ignored; polling remains active */ }
  });
  return () => { if (heartbeat) clearInterval(heartbeat); socket.close(); };
}
