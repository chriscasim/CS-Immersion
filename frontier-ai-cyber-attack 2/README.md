# Anatomy of a Frontier AI Cyber Attack

A standalone, facilitator-led cyber operations reconstruction built with Next.js, React, TypeScript, and Tailwind CSS. The experience presents fifteen events across five days, progressively revealing telemetry, evidence, system state, and the full attack path.

The application also includes **Cyber Exposure Profile**, an anonymous 90-second mobile assessment with benchmark-relative participant profiles and a live facilitator-controlled room view.

## Prerequisites

- Node.js `>=20.9.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
```

Open [http://localhost:3000](http://localhost:3000). Use the on-screen controls or the left/right arrow keys to move through the reconstruction.

Assessment routes:

- `/assessment` — participant landing page
- `/assessment/demo-room` — ready-to-use local demo session
- `/assessment/manage` — facilitator session control
- `/assessment/live/[sessionId]` — large-screen room view

Without environment variables the app runs in isolated demo/local mode. Sessions and responses are held in server memory for preview purposes and reset when the development server restarts.

## Supabase live-session setup

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and supply the project URL, anon key, service-role key, and a long random facilitator access key.
4. Restart the app. The facilitator interface will show `LIVE SUPABASE` when configuration is complete.

Participant writes and facilitator aggregate reads pass through server routes using the service role. The service key and facilitator access key are never exposed to the browser. Realtime listens only to the public session state table; anonymous response rows have no public read policy.

For Vercel, add the same environment variables in Project Settings → Environment Variables. Set `NEXT_PUBLIC_APP_URL` to the canonical deployment origin.

## Production

```bash
npm run build
npm start
```

Validation commands:

```bash
npm run typecheck
npm test
npm run lint
```

The repository can be imported directly into Vercel. Demo mode requires no environment variables; live multi-participant sessions require the Supabase and facilitator variables described above. Vercel detects Next.js and uses `npm run build` automatically.

## Structure

- `app/` — App Router entry points and global styling
- `components/` — reusable experience panels and controls
- `data/events.ts` — typed five-day incident timeline and telemetry
- `lib/assessment/` — benchmark configuration, scoring, validation, storage, realtime and QR logic
- `supabase/schema.sql` — session/response schema, isolation policies and response-count trigger
- `public/` — locally bundled static assets
- `tests/` — standalone project checks
