# PulseStream

**Second-screen NFL companion** for Paramount+ streaming, delivering real-time stats, highlights, and interactive timeline scrubbing synchronized with live game broadcasts.

## What's Inside

- **`apps/service`**: Fastify-based Node/TypeScript API serving 4 real NFL games with player rosters, highlights, and SSE streaming
- **`apps/dashboard`**: Dark-themed Next.js 14 dashboard with time-aware stats, top performers, and scrubber-driven playback
- **`packages/contracts`**: Shared TypeScript contracts for game state, players, highlights, and timeline frames

## Features

✅ **Multi-Game Support** - Browse and switch between 4 live NFL games  
✅ **Time-Aware Stats** - Player stats update dynamically as you scrub the timeline  
✅ **Top Performers** - Automatically ranked by TDs + yards across all positions  
✅ **Highlight Filtering** - Only shows plays that occurred up to the current timeline position  
✅ **Team Breakdowns** - Aggregate passing, rushing, receiving yards by team  
✅ **Interactive Timeline** - Scrub through game progression to see how stats evolved  
✅ **Dark NFL Theme** - iPhone-inspired UI optimized for second-screen viewing  
✅ **API Documentation** - Interactive Swagger/OpenAPI docs for all endpoints

## Quick Start

```bash
npm install

# Terminal 1 - Start API service
cd apps/service
npm run dev
# Service runs at http://localhost:4001

# Terminal 2 - Start dashboard
cd apps/dashboard
npm run dev
# Dashboard runs at http://localhost:3000
```

## Available Games

🏈 **Rams @ Seahawks** - Halftime, LAR 13 - SEA 7  
🏈 **Jaguars @ Broncos** - 3rd Quarter, DEN 24 - JAX 14  
🏈 **49ers @ Colts** - 2nd Quarter, SF 17 - IND 10  
🏈 **Steelers @ Lions** - 4th Quarter, DET 31 - PIT 20

See [`GAMES.md`](./GAMES.md) for complete rosters, highlights, and play-by-play breakdowns.

## API Endpoints

- `GET /health` – Service heartbeat
- `GET /games` – List all available games with team info
- `GET /game/:id/state` – Current scoreboard, quarter, possession, down & distance
- `GET /game/:id/players` – Full roster with positions and jersey numbers
- `GET /game/:id/highlights` – Scored plays (TDs, FGs, big plays) with descriptions
- `GET /game/:id/timeline` – Complete event timeline for scrubber playback
- `GET /game/:id/stream` – Server-Sent Events (SSE) feed for real-time updates
- `GET /docs` – Interactive Swagger API documentation

## Dashboard Views

**Left Sidebar:**
- Games list with matchup labels (e.g., "LAR @ SEA")

**Main Area:**
- **Game Card**: Quarter, clock, score, possession, down & distance, field position
- **Team Stats**: Passing/rushing/receiving yards + TDs aggregated by team
- **Top Performers**: Top 4 players ranked by production (TDs + yards)
- **Highlights**: Filterable list of scoring plays and big gains
- **Teams**: Full rosters for away/home with live stat pills

**Bottom Bar:**
- **Timeline Scrubber**: Drag to any point in the game to see historical stats

## Architecture

### Timeline-Driven Stats
Player stats start at 0 and are computed on-the-fly by replaying highlight frames up to the current scrubber position. The system parses descriptions like "Matthew Stafford 34 yard TD pass to Puka Nacua" to credit:
- 34 passing yards + 1 TD to Stafford
- 34 receiving yards + 1 TD to Nacua

This approach allows "time travel" through the game to see exactly when stats changed.

### Data Store
Mock data is organized by game ID:
```
data/mock/
├── games-list.json              # Master game index
└── games/
    ├── nfl-2024-lar-sea-*.json  # Rams @ Seahawks
    ├── nfl-2024-den-jax-*.json  # Jaguars @ Broncos  
    ├── nfl-2024-sf-ind-*.json   # 49ers @ Colts
    └── nfl-2024-pit-det-*.json  # Steelers @ Lions
```

Each game has 4 files: `game.json`, `players.json`, `highlights.json`, `timeline.json`

### Adding New Games
1. Create 4 JSON files in `data/mock/games/` following the naming pattern: `nfl-2024-{away}-{home}-{type}.json`
2. Add game metadata (teams, colors, abbreviations) to `games-list.json`
3. Restart the service - new game appears in the dashboard automatically

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Backend**: Fastify 4, TypeScript (CommonJS), ts-node-dev
- **API Docs**: @fastify/swagger + @fastify/swagger-ui
- **Styling**: Custom CSS with dark theme, gradients, and NFL color schemes
- **Transport**: REST + Server-Sent Events (SSE)

## Next Steps

- [ ] Wire SSE stream to auto-advance scrubber during live games
- [ ] Add play-by-play text feed synchronized with timeline
- [ ] Implement game selection persistence (localStorage)
- [ ] Enhance highlight parsing to handle more play types
- [ ] Add video thumbnails/clips for highlights
- [ ] Support for defensive stats (sacks, interceptions, etc.)
- [ ] Apple TV Bonjour discovery for second-screen pairing

---

**Goal**: Make this so compelling that the team wants to use it over Maestro SDK 🚀
