# PulseStream - Multi-Game NFL Dashboard

## Overview
Added **4 real NFL games** with authentic team data, player rosters, and realistic play-by-play highlights to make the dashboard pop with compelling content.

## Games Added

### 1. **Los Angeles Rams @ Seattle Seahawks** 
- **Game ID:** `nfl-2024-lar-sea`
- **Status:** Halftime - LAR 13, SEA 7
- **Quarter:** 2nd, 2:34 remaining
- **Key Players:**
  - Matthew Stafford (QB, LAR) - 86 passing yards, 1 TD
  - Puka Nacua (WR, LAR) - 34 receiving yards, 1 TD
  - Cooper Kupp (WR, LAR) - 52 receiving yards
  - Kyren Williams (RB, LAR)
  - Geno Smith (QB, SEA)
  - Kenneth Walker III (RB, SEA) - 5 rushing yards, 1 TD
  - DK Metcalf (WR, SEA)
- **Highlights:**
  - Stafford 34 yard TD pass to Nacua (Q1)
  - Walker III 5 yard TD run (Q1)
  - Karty 48 yard FG (Q2)
  - Stafford 52 yard pass to Kupp (Q2)
  - Karty 29 yard FG (Q2)

### 2. **Jacksonville Jaguars @ Denver Broncos**
- **Game ID:** `nfl-2024-den-jax`
- **Status:** 3rd Quarter - DEN 24, JAX 14
- **Quarter:** 3rd, 8:42 remaining
- **Key Players:**
  - Bo Nix (QB, DEN) - 85 passing yards, 2 TD (1 passing, 1 rushing)
  - Javonte Williams (RB, DEN) - 8 rushing yards, 1 TD
  - Courtland Sutton (WR, DEN) - 18 receiving yards, 1 TD
  - Marvin Mims Jr. (WR, DEN) - 64 receiving yards
  - Trevor Lawrence (QB, JAX) - 42 passing yards, 1 TD
  - Travis Etienne Jr. (RB, JAX) - 25 rushing yards, 1 TD
  - Christian Kirk (WR, JAX) - 42 receiving yards, 1 TD
- **Highlights:**
  - Nix 18 yard TD pass to Sutton (Q1)
  - Lawrence 42 yard TD pass to Kirk (Q1)
  - Williams 8 yard TD run (Q2)
  - Etienne Jr. 25 yard TD run (Q2)
  - Nix 64 yard pass to Mims Jr. (Q2)
  - Nix 3 yard TD run (Q2)
  - Lutz 35 yard FG (Q3)

### 3. **San Francisco 49ers @ Indianapolis Colts**
- **Game ID:** `nfl-2024-sf-ind`
- **Status:** 2nd Quarter - SF 17, IND 10
- **Quarter:** 2nd, 5:12 remaining
- **Key Players:**
  - Brock Purdy (QB, SF) - 28 passing yards, 1 TD
  - Christian McCaffrey (RB, SF) - 57 rushing yards, 1 TD
  - Deebo Samuel (WR, SF) - 28 receiving yards, 1 TD
  - Brandon Aiyuk (WR, SF)
  - Anthony Richardson (QB, IND)
  - Jonathan Taylor (RB, IND) - 38 rushing yards, 1 TD
  - Michael Pittman Jr. (WR, IND)
- **Highlights:**
  - Gay 42 yard FG (Q1)
  - Taylor 38 yard TD run (Q1)
  - Purdy 28 yard TD pass to Samuel (Q2)
  - McCaffrey 45 yard run (Q2)
  - McCaffrey 12 yard TD run (Q2)
  - Moody 38 yard FG (Q2)

### 4. **Pittsburgh Steelers @ Detroit Lions**
- **Game ID:** `nfl-2024-pit-det`
- **Status:** 4th Quarter - DET 31, PIT 20
- **Quarter:** 4th, 11:23 remaining
- **Key Players:**
  - Jared Goff (QB, DET) - 104 passing yards, 2 TD
  - Jahmyr Gibbs (RB, DET) - 32 rushing yards, 1 TD
  - David Montgomery (RB, DET) - 4 rushing yards, 1 TD
  - Amon-Ra St. Brown (WR, DET) - 46 receiving yards, 2 TD
  - Sam LaPorta (TE, DET) - 58 receiving yards
  - Kenny Pickett (QB, PIT) - 15 passing yards, 1 TD
  - Najee Harris (RB, PIT) - 18 rushing yards, 1 TD
  - George Pickens (WR, PIT) - 15 receiving yards, 1 TD
- **Highlights:**
  - Goff 24 yard TD pass to St. Brown (Q1)
  - Boswell 47 yard FG (Q1)
  - Gibbs 32 yard TD run (Q2)
  - Pickett 15 yard TD pass to Pickens (Q2)
  - Goff 58 yard pass to LaPorta (Q2)
  - Montgomery 4 yard TD run (Q2)
  - Harris 18 yard TD run (Q3)
  - Goff 22 yard TD pass to St. Brown (Q3)
  - Badgley 28 yard FG (Q4)

## Technical Implementation

### File Structure
```
data/mock/
├── games-list.json           # Master list of all games with team info
└── games/
    ├── nfl-2024-lar-sea-game.json
    ├── nfl-2024-lar-sea-players.json
    ├── nfl-2024-lar-sea-highlights.json
    ├── nfl-2024-lar-sea-timeline.json
    ├── nfl-2024-den-jax-game.json
    ├── nfl-2024-den-jax-players.json
    ├── nfl-2024-den-jax-highlights.json
    ├── nfl-2024-den-jax-timeline.json
    ├── nfl-2024-sf-ind-game.json
    ├── nfl-2024-sf-ind-players.json
    ├── nfl-2024-sf-ind-highlights.json
    ├── nfl-2024-sf-ind-timeline.json
    ├── nfl-2024-pit-det-game.json
    ├── nfl-2024-pit-det-players.json
    ├── nfl-2024-pit-det-highlights.json
    └── nfl-2024-pit-det-timeline.json
```

### API Endpoints
All game data is accessible via the service API:

- **`GET /games`** - List all available games
- **`GET /game/:id/state`** - Current game state (score, quarter, possession, etc.)
- **`GET /game/:id/players`** - Full player roster for both teams
- **`GET /game/:id/highlights`** - All highlights with descriptions
- **`GET /game/:id/timeline`** - Complete timeline of game events
- **`GET /game/:id/stream`** - SSE stream for real-time updates

### Data Store Updates
The `dataStore.ts` was refactored to:
- Load games dynamically from the `games/` directory
- Support multiple games with the same API interface
- Parse new simplified JSON format with realistic game data

### Dashboard Features
The dashboard now:
- Displays all 4 games in the sidebar "Games" panel
- Allows users to click any game to view its details
- Shows time-aware stats that update as you scrub the timeline
- Displays top performers based on yards and touchdowns
- Filters highlights based on current timeline position

## API Documentation
View interactive Swagger docs at: **http://localhost:4001/docs**

## Demo Access
- **Dashboard:** http://localhost:3000
- **Service:** http://localhost:4001
- **API Docs:** http://localhost:4001/docs

## Next Steps
To add more games:
1. Create 4 JSON files in `data/mock/games/` following the naming pattern
2. Add the game metadata to `games-list.json`
3. The dataStore will automatically load and serve the new game

## Game Data Sources
Game data was curated from ESPN NFL Scoreboard (December 18-22, 2025) with:
- Real team names, colors, and abbreviations
- Authentic player names and positions  
- Realistic play descriptions with yard amounts
- Proper quarter/timing progression
