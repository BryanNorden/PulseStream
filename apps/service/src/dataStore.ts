import { readFileSync } from "node:fs";
import path from "node:path";
import {
  GameListItem,
  GameStateSnapshot,
  HighlightMoment,
  PlayerInfo,
  TimelineEntry
} from "@pulselive/contracts";

// Raw shapes matching the new mock JSON files
interface RawGameMeta {
  gameId: string;
  timestamp: string;
  teams: {
    home: { id: string; name: string };
    away: { id: string; name: string };
  };
  viewState: {
    quarter: number;
    clock: string;
    awayScore: number;
    homeScore: number;
    down: number;
    distance: number;
    yardLine: string;
    possession: string;
  };
}

interface RawPlayers {
  gameId: string;
  players: Array<{
    id: string;
    name: string;
    team: string;
    position: string;
    number: string;
  }>;
}

interface RawHighlights {
  gameId: string;
  highlights: Array<{
    id: string;
    type: string;
    quarter: number;
    timestamp: number;
    playTime: string;
    description: string;
  }>;
}

export interface RawTimelineFrame {
  clockMs: number;
  type: string;
  payload: any;
}

interface RawTimeline {
  gameId: string;
  frames: RawTimelineFrame[];
}

// Resolve paths to the raw JSON assets
const rootDir = path.resolve(__dirname, "../../../");
const gamesListRaw = JSON.parse(
  readFileSync(path.join(rootDir, "data/mock/games-list.json"), "utf-8")
);

// Helper to load game-specific files
function loadGameFile(gameId: string, fileName: string): any {
  try {
    const filePath = path.join(rootDir, `data/mock/games/${gameId}-${fileName}.json`);
    return JSON.parse(readFileSync(filePath, "utf-8"));
  } catch (err) {
    console.error(`Failed to load ${fileName} for game ${gameId}:`, err);
    return null;
  }
}

export function listGames(): GameListItem[] {
  return gamesListRaw.games as GameListItem[];
}

export function getSnapshot(gameId: string): GameStateSnapshot | undefined {
  const gameMeta: RawGameMeta = loadGameFile(gameId, "game");
  if (!gameMeta) return undefined;

  const { viewState } = gameMeta;

  return {
    period: viewState.quarter,
    clockMs: 0, // Not stored in new format; derive from timeline if needed
    isLive: true,
    score: { home: viewState.homeScore, away: viewState.awayScore },
    drive: {
      possession: viewState.possession === gameMeta.teams.home.id ? "home" : "away",
      downDistance: { down: viewState.down, toGo: viewState.distance },
      ballOn: parseInt(viewState.yardLine.split(" ")[1] ?? "50", 10)
    }
  };
}

export function getPlayers(gameId: string): PlayerInfo[] {
  const playersRaw: RawPlayers = loadGameFile(gameId, "players");
  if (!playersRaw) return [];

  return playersRaw.players.map((p) => ({
    id: p.id,
    teamId: p.team,
    jersey: parseInt(p.number),
    name: p.name,
    position: p.position as any,
    headline: "",
    statLine: {
      passingYards: 0,
      completions: 0,
      attempts: 0,
      touchdowns: 0,
      interceptions: 0,
      rushingYards: 0,
      carries: 0,
      receptions: 0,
      receivingYards: 0
    }
  }));
}

export function getHighlights(gameId: string): HighlightMoment[] {
  const highlightsRaw: RawHighlights = loadGameFile(gameId, "highlights");
  if (!highlightsRaw) return [];

  return highlightsRaw.highlights.map((h) => ({
    id: h.id,
    teamId: h.description.includes("yard TD") ? "unknown" : "unknown",
    type: h.type.toLowerCase() as any,
    description: h.description,
    quarter: h.quarter,
    clockMs: h.timestamp,
    driveSequence: 0
  }));
}

export function getTimeline(gameId: string): TimelineEntry[] {
  const timelineRaw: RawTimeline = loadGameFile(gameId, "timeline");
  if (!timelineRaw) return [];

  return timelineRaw.frames
    .map((f) => ({
      clockMs: f.clockMs,
      payload: {
        kind: f.type === "highlight" ? "highlight" : "gameState",
        data: f.payload
      }
    }))
    .sort((a, b) => b.clockMs - a.clockMs);
}

export function getRawTimeline(gameId: string): RawTimelineFrame[] {
  const timelineRaw: RawTimeline = loadGameFile(gameId, "timeline");
  if (!timelineRaw) return [];
  return timelineRaw.frames;
}
