export interface Team {
  id: string;
  name: string;
  abbreviation: string;
  logoURL: string | null;
  primaryColor: string;
  score: number;
  timeouts: number;
}

export interface GameClock {
  quarter: number;
  time: string; // "12:34"
  isHalftime: boolean;
  isOvertime: boolean;
  isGameOver: boolean;
}

export interface FieldSituation {
  down: number;
  distance: number;
  yardLine: number;
  possession: string; // team id
  isRedZone: boolean;
}

export interface Drive {
  plays: number;
  yards: number;
  timeOfPossession: string;
  startingYardLine: number;
}

export interface PlayerGameStats {
  statLine: string;
  passingYards: number | null;
  rushingYards: number | null;
  receivingYards: number | null;
  touchdowns: number | null;
  completions: number | null;
  attempts: number | null;
  receptions: number | null;
  targets: number | null;
}

export interface PlayerSeasonStats {
  avgYardsPerGame: number;
  avgTouchdownsPerGame: number;
  statLine: string;
}

export interface GamePlay {
  id: string;
  description: string;
  quarter: number;
  time: string;
  yards: number | null;
  isKeyPlay: boolean;
}

export interface Player {
  id: string;
  name: string;
  position: string;
  number: number;
  photoURL: string | null;
  gameStats: PlayerGameStats;
  seasonAverages: PlayerSeasonStats | null;
  recentPlays: GamePlay[];
}

export interface TopPerformers {
  homeTeam: Player[];
  awayTeam: Player[];
}

export type HighlightType =
  | "touchdown"
  | "turnover"
  | "bigPlay"
  | "fieldGoal"
  | "safety"
  | "driveRecap";

export interface Highlight {
  id: string;
  type: HighlightType;
  title: string;
  description: string;
  quarter: number;
  time: string;
  teamId: string | null;
  playerId: string | null;
}

export interface GameState {
  gameId: string;
  homeTeam: Team;
  awayTeam: Team;
  clock: GameClock;
  situation: FieldSituation;
  currentDrive: Drive | null;
  topPerformers: TopPerformers;
  highlights: Highlight[];
}
