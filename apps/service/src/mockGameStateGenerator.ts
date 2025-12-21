import { randomUUID } from "node:crypto";
import {
  FieldSituation,
  GameClock,
  GameState,
  Highlight,
  HighlightType,
  Player,
  PlayerGameStats,
  PlayerSeasonStats,
  Team,
  TopPerformers
} from "./gameModels";

export function generateInitialState(): GameState {
  return {
    gameId: "nfl-2024-hou-ind-demo",
    homeTeam: {
      id: "ind",
      name: "Indianapolis Colts",
      abbreviation: "IND",
      logoURL: null,
      primaryColor: "#002C5F",
      score: 17,
      timeouts: 2
    },
    awayTeam: {
      id: "hou",
      name: "Houston Texans",
      abbreviation: "HOU",
      logoURL: null,
      primaryColor: "#03202F",
      score: 14,
      timeouts: 3
    },
    clock: {
      quarter: 2,
      time: "5:32",
      isHalftime: false,
      isOvertime: false,
      isGameOver: false
    },
    situation: {
      down: 2,
      distance: 7,
      yardLine: 35,
      possession: "hou",
      isRedZone: false
    },
    currentDrive: {
      plays: 5,
      yards: 32,
      timeOfPossession: "2:45",
      startingYardLine: 25
    },
    topPerformers: generateTopPerformers(),
    highlights: generateInitialHighlights()
  };
}

export function advanceGameState(state: GameState): GameState {
  const updatedClock = advanceClock(state.clock);
  const updatedSituation = Math.random() < 0.5 ? state.situation : advanceSituation(state.situation);

  let updatedHighlights = state.highlights;
  if (Math.floor(Math.random() * 11) === 0) {
    updatedHighlights = [
      generateRandomHighlight(state.clock.quarter),
      ...updatedHighlights
    ];
  }

  let updatedHomeTeam: Team = state.homeTeam;
  let updatedAwayTeam: Team = state.awayTeam;

  if (Math.floor(Math.random() * 21) === 0) {
    const delta = Math.random() < 0.5 ? 3 : 7;
    if (state.situation.possession === "ind") {
      updatedHomeTeam = {
        ...state.homeTeam,
        score: state.homeTeam.score + delta
      };
      updatedHighlights = [
        {
          id: randomUUID(),
          type: "touchdown",
          title: "TOUCHDOWN COLTS!",
          description: "Anthony Richardson 8 yard TD run",
          quarter: state.clock.quarter,
          time: state.clock.time,
          teamId: "ind",
          playerId: "richardson-anthony"
        },
        ...updatedHighlights
      ];
    } else {
      updatedAwayTeam = {
        ...state.awayTeam,
        score: state.awayTeam.score + delta
      };
      updatedHighlights = [
        {
          id: randomUUID(),
          type: "touchdown",
          title: "TOUCHDOWN TEXANS!",
          description: "C.J. Stroud 15 yard TD pass to Nico Collins",
          quarter: state.clock.quarter,
          time: state.clock.time,
          teamId: "hou",
          playerId: "stroud-cj"
        },
        ...updatedHighlights
      ];
    }
  }

  return {
    gameId: state.gameId,
    homeTeam: updatedHomeTeam,
    awayTeam: updatedAwayTeam,
    clock: updatedClock,
    situation: updatedSituation,
    currentDrive: state.currentDrive,
    topPerformers: state.topPerformers,
    highlights: updatedHighlights
  };
}

function advanceClock(clock: GameClock): GameClock {
  const [minutesStr, secondsStr] = clock.time.split(":");
  const minutes = Number(minutesStr);
  const seconds = Number(secondsStr);
  if (Number.isNaN(minutes) || Number.isNaN(seconds)) return clock;

  const decrement = 3 + Math.floor(Math.random() * 6); // 3-8 seconds
  let totalSeconds = minutes * 60 + seconds - decrement;

  if (totalSeconds < 0) {
    const nextQuarter = clock.quarter + 1;
    if (nextQuarter === 3) {
      return {
        quarter: 2,
        time: "0:00",
        isHalftime: true,
        isOvertime: false,
        isGameOver: false
      };
    }
    if (nextQuarter > 4) {
      return {
        quarter: 4,
        time: "0:00",
        isHalftime: false,
        isOvertime: false,
        isGameOver: true
      };
    }
    return {
      quarter: nextQuarter,
      time: "15:00",
      isHalftime: false,
      isOvertime: false,
      isGameOver: false
    };
  }

  const newMinutes = Math.floor(totalSeconds / 60);
  const newSeconds = totalSeconds % 60;
  const newTime = `${newMinutes}:${newSeconds.toString().padStart(2, "0")}`;
  return {
    quarter: clock.quarter,
    time: newTime,
    isHalftime: false,
    isOvertime: false,
    isGameOver: false
  };
}

function advanceSituation(situation: FieldSituation): FieldSituation {
  let newDown = situation.down;
  let newDistance = situation.distance;
  let newYardLine = situation.yardLine;

  const yardsGained = -2 + Math.floor(Math.random() * 15); // -2 .. 12
  newYardLine += yardsGained;
  newDistance -= yardsGained;

  if (newDistance <= 0) {
    newDown = 1;
    newDistance = 10;
  } else {
    newDown += 1;
    if (newDown > 4) {
      newDown = 1;
      newDistance = 10;
      newYardLine = 100 - newYardLine;
    }
  }

  newYardLine = Math.max(1, Math.min(99, newYardLine));

  return {
    down: newDown,
    distance: Math.max(1, newDistance),
    yardLine: newYardLine,
    possession: situation.possession,
    isRedZone: newYardLine >= 80
  };
}

function generateTopPerformers(): TopPerformers {
  const homeSeason: PlayerSeasonStats = {
    avgYardsPerGame: 245.3,
    avgTouchdownsPerGame: 1.8,
    statLine: "245.3 YPG, 1.8 TD/G"
  };
  const awaySeasonQB: PlayerSeasonStats = {
    avgYardsPerGame: 275.6,
    avgTouchdownsPerGame: 2.1,
    statLine: "275.6 YPG, 2.1 TD/G"
  };
  const awaySeasonWR: PlayerSeasonStats = {
    avgYardsPerGame: 78.2,
    avgTouchdownsPerGame: 0.6,
    statLine: "78.2 YPG, 0.6 TD/G"
  };

  const anthony: Player = {
    id: "richardson-anthony",
    name: "Anthony Richardson",
    position: "QB",
    number: 5,
    photoURL: null,
    gameStats: {
      statLine: "16/22, 198 YDS, 1 TD",
      passingYards: 198,
      rushingYards: 45,
      receivingYards: null,
      touchdowns: 1,
      completions: 16,
      attempts: 22,
      receptions: null,
      targets: null
    },
    seasonAverages: homeSeason,
    recentPlays: []
  };

  const taylor: Player = {
    id: "taylor-jonathan",
    name: "Jonathan Taylor",
    position: "RB",
    number: 28,
    photoURL: null,
    gameStats: {
      statLine: "18 CAR, 112 YDS, 1 TD",
      passingYards: null,
      rushingYards: 112,
      receivingYards: 23,
      touchdowns: 1,
      completions: null,
      attempts: null,
      receptions: 3,
      targets: 4
    },
    seasonAverages: {
      avgYardsPerGame: 98.5,
      avgTouchdownsPerGame: 0.9,
      statLine: "98.5 YPG, 0.9 TD/G"
    },
    recentPlays: []
  };

  const stroud: Player = {
    id: "stroud-cj",
    name: "C.J. Stroud",
    position: "QB",
    number: 7,
    photoURL: null,
    gameStats: {
      statLine: "19/27, 234 YDS, 2 TD",
      passingYards: 234,
      rushingYards: 8,
      receivingYards: null,
      touchdowns: 2,
      completions: 19,
      attempts: 27,
      receptions: null,
      targets: null
    },
    seasonAverages: awaySeasonQB,
    recentPlays: []
  };

  const collins: Player = {
    id: "collins-nico",
    name: "Nico Collins",
    position: "WR",
    number: 12,
    photoURL: null,
    gameStats: {
      statLine: "7 REC, 94 YDS, 1 TD",
      passingYards: null,
      rushingYards: null,
      receivingYards: 94,
      touchdowns: 1,
      completions: null,
      attempts: null,
      receptions: 7,
      targets: 9
    },
    seasonAverages: awaySeasonWR,
    recentPlays: []
  };

  return {
    homeTeam: [anthony, taylor],
    awayTeam: [stroud, collins]
  };
}

function generateInitialHighlights(): Highlight[] {
  return [
    {
      id: "1",
      type: "touchdown",
      title: "TOUCHDOWN TEXANS",
      description:
        "C.J. Stroud 12 yard TD pass to Nico Collins",
      quarter: 1,
      time: "9:15",
      teamId: "hou",
      playerId: "stroud-cj"
    },
    {
      id: "2",
      type: "fieldGoal",
      title: "Field Goal COLTS",
      description: "Matt Gay 38 yard FG",
      quarter: 1,
      time: "4:32",
      teamId: "ind",
      playerId: null
    },
    {
      id: "3",
      type: "bigPlay",
      title: "BIG PLAY",
      description: "Jonathan Taylor 28 yard run",
      quarter: 2,
      time: "13:45",
      teamId: "ind",
      playerId: "taylor-jonathan"
    },
    {
      id: "4",
      type: "touchdown",
      title: "TOUCHDOWN COLTS",
      description: "Anthony Richardson 8 yard TD run",
      quarter: 2,
      time: "10:22",
      teamId: "ind",
      playerId: "richardson-anthony"
    },
    {
      id: "5",
      type: "touchdown",
      title: "TOUCHDOWN TEXANS",
      description:
        "C.J. Stroud 18 yard TD pass to Tank Dell",
      quarter: 2,
      time: "7:18",
      teamId: "hou",
      playerId: "stroud-cj"
    }
  ];
}

function generateRandomHighlight(quarter: number): Highlight {
  const types: HighlightType[] = ["bigPlay", "turnover", "driveRecap"];
  const type = types[Math.floor(Math.random() * types.length)];

  return {
    id: randomUUID(),
    type,
    title:
      type === "bigPlay"
        ? "BIG PLAY"
        : type === "turnover"
        ? "TURNOVER"
        : "DRIVE RECAP",
    description: "Sample play description",
    quarter,
    time: "0:00",
    teamId: Math.random() < 0.5 ? "hou" : "ind",
    playerId: null
  };
}
