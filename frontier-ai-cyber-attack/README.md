# Anatomy of a Frontier AI Cyber Attack

A standalone, facilitator-led cyber operations reconstruction built with Next.js, React, TypeScript, and Tailwind CSS. The experience presents fifteen events across five days, progressively revealing telemetry, evidence, system state, and the full attack path.

## Prerequisites

- Node.js `>=20.9.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
```

Open [http://localhost:3000](http://localhost:3000). Use the on-screen controls or the left/right arrow keys to move through the reconstruction.

## Production

```bash
npm run build
npm start
```

The repository can be imported directly into Vercel with no environment variables or external services. Vercel detects Next.js and uses `npm run build` automatically.

## Structure

- `app/` — App Router entry points and global styling
- `components/` — reusable experience panels and controls
- `data/events.ts` — typed five-day incident timeline and telemetry
- `public/` — locally bundled static assets
- `tests/` — standalone project checks
