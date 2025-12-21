# PulseStream

Prototype workspace for the PulseStream live moments platform. The repo currently contains:

- `apps/service`: Fastify-based Node/TypeScript API that exposes mock Texans vs Colts data plus an SSE endpoint for timeline frames.
- `apps/dashboard`: Placeholder for the upcoming React/Next.js operator dashboard.
- `packages/contracts`: Shared TypeScript contracts consumed by the service, dashboard, and future SDKs.

## Getting Started

```bash
npm install
npm run dev:service
```

The service boots on `http://localhost:4001` and ships the following endpoints:

- `GET /health` – service heartbeat.
- `GET /games` – lists mock game identifiers.
- `GET /game/:id/state` – current scoreboard, clock, and drive info.
- `GET /game/:id/players` – roster snapshot with stat lines.
- `GET /game/:id/highlights` – scripted highlight events.
- `GET /game/:id/timeline` – ordered frame payloads used for playback/testing.
- `GET /game/:id/stream` – Server-Sent Events (SSE) feed; accepts `lastClockMs` to resume from a client-side cursor.

Next up: hydrate the dashboard from these endpoints, add WebSocket transport, and allow operator controls to mutate the scheduler.
