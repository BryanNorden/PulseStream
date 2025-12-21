"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  FrameEnvelope,
  GameListItem,
  GameStateSnapshot,
  HighlightMoment,
  PlayerInfo
} from "@pulselive/contracts";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001";

export default function DashboardPage() {
  const [games, setGames] = useState<GameListItem[]>([]);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [state, setState] = useState<GameStateSnapshot | null>(null);
  const [viewState, setViewState] = useState<GameStateSnapshot | null>(null);
  const [players, setPlayers] = useState<PlayerInfo[]>([]);
  const [highlights, setHighlights] = useState<HighlightMoment[]>([]);
  const [frames, setFrames] = useState<FrameEnvelope[]>([]);
  const [timelineMin, setTimelineMin] = useState<number | null>(null);
  const [timelineMax, setTimelineMax] = useState<number | null>(null);
  const [playheadMs, setPlayheadMs] = useState<number | null>(null);
  const [timelineFrames, setTimelineFrames] = useState<
    { clockMs: number; type: string; payload: any }[]
  >([]);

  useEffect(() => {
    async function loadGames() {
      const res = await fetch(`${API_BASE}/games`);
      const data = await res.json();
      setGames(data.games as GameListItem[]);
      if (data.games.length > 0) {
        setSelectedGameId(data.games[0].id as string);
      }
    }

    loadGames().catch((err) => {
      console.error("Failed to load games", err);
    });
  }, []);

  useEffect(() => {
    if (!selectedGameId) return;

    async function bootstrapGame(gameId: string) {
      const [stateRes, playerRes, highlightRes, timelineRes] =
        await Promise.all([
          fetch(`${API_BASE}/game/${gameId}/state`).then((r) => r.json()),
          fetch(`${API_BASE}/game/${gameId}/players`).then((r) => r.json()),
          fetch(`${API_BASE}/game/${gameId}/highlights`).then((r) => r.json()),
          fetch(`${API_BASE}/game/${gameId}/timeline`).then((r) => r.json())
        ]);

      setState(stateRes.state as GameStateSnapshot);
      setPlayers(playerRes.players);
      setHighlights(highlightRes.highlights);
      const rawFrames =
        (timelineRes.frames as { clockMs: number; type: string; payload: any }[]) ?? [];
      const sortedFrames = [...rawFrames].sort((a, b) => a.clockMs - b.clockMs);
      setTimelineFrames(sortedFrames);

      if (sortedFrames.length > 0) {
        const clocks = sortedFrames.map((t) => t.clockMs);
        const min = Math.min(...clocks);
        const max = Math.max(...clocks);
        setTimelineMin(min);
        setTimelineMax(max);
        const initialPlayhead =
          (stateRes.state as GameStateSnapshot).clockMs ?? max;
        setPlayheadMs(initialPlayhead);
        setViewState(
          computeViewState(
            stateRes.state as GameStateSnapshot,
            sortedFrames,
            initialPlayhead
          )
        );
      }
      setFrames([]);
    }

    bootstrapGame(selectedGameId).catch((err) => {
      console.error("Failed to bootstrap game", err);
    });
  }, [selectedGameId]);

  useEffect(() => {
    if (!selectedGameId) return;

    const source = new EventSource(
      `${API_BASE}/game/${selectedGameId}/stream?lastClockMs=${
        timelineMax ?? 900000
      }`
    );

    source.addEventListener("frame", (event) => {
      try {
        const frame = JSON.parse((event as MessageEvent).data) as FrameEnvelope;
        setFrames((prev) => [frame, ...prev].slice(0, 40));
        setPlayheadMs(frame.clockMs);
      } catch (e) {
        console.error("Failed to parse frame", e);
      }
    });

    source.onerror = (err) => {
      console.error("SSE connection error", err);
    };

    return () => {
      source.close();
    };
  }, [selectedGameId, timelineMax]);

  useEffect(() => {
    if (!state || playheadMs == null) return;
    setViewState(computeViewState(state, timelineFrames, playheadMs));
  }, [state, timelineFrames, playheadMs]);

  const topPerformers = useMemo(() => {
    const timelinePlayers = computePlayersAtTime(players, highlights, playheadMs);
    const scored = [...timelinePlayers].sort((a, b) =>
      scorePlayer(b.statLine) - scorePlayer(a.statLine)
    );
    return scored.slice(0, 4);
  }, [players, highlights, playheadMs]);

  const timelinePlayers = useMemo(
    () => computePlayersAtTime(players, highlights, playheadMs),
    [players, highlights, playheadMs]
  );

  const visibleHighlights = useMemo(() => {
    if (playheadMs == null) return highlights;
    return highlights.filter((h) => h.clockMs <= playheadMs);
  }, [highlights, playheadMs]);

  const selectedGame = useMemo(
    () => games.find((g) => g.id === selectedGameId) ?? null,
    [games, selectedGameId]
  );

  return (
    <div className="app-shell">
      <header>
        <div>
          <h1>PulseStream Live Game Center</h1>
          <div className="header-subtitle">
            Mock Texans @ Colts · second-screen companion
          </div>
        </div>
      </header>

      <div className="layout-2col">
        <aside>
          <div className="card">
            <div className="section-title">Games</div>
            <div className="list">
              {games.map((g) => (
                <div
                  key={g.id}
                  className={`game-list-item ${
                    selectedGameId === g.id ? "active" : ""
                  }`}
                  onClick={() => setSelectedGameId(g.id)}
                >
                  <span>
                    {g.away.abbr} @ {g.home.abbr}
                  </span>
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>
                    {g.away.city} / {g.home.city}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <div className="columns-3">
            <section>
              <div className="section-title">Stats</div>
              <GameCard snapshot={viewState ?? state} />
              <TeamStatsCard
                snapshot={viewState ?? state}
                players={timelinePlayers}
                game={selectedGame}
              />
              <TopPerformers players={topPerformers} />
            </section>

            <section>
              <div className="section-title">Highlights</div>
              <HighlightList highlights={visibleHighlights} />
            </section>

            <section>
              <div className="section-title">Teams</div>
              <TeamsColumn players={timelinePlayers} game={selectedGame} />
            </section>
          </div>

          <div className="bottom-row">
            <TimelineScrubber
              min={timelineMin}
              max={timelineMax}
              value={playheadMs}
              onChange={setPlayheadMs}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function GameCard({ snapshot }: { snapshot: GameStateSnapshot | null }) {
  if (!snapshot) {
    return <div className="card">Loading game state…</div>;
  }

  const minutes = Math.floor(snapshot.clockMs / 60000);
  const seconds = Math.floor((snapshot.clockMs % 60000) / 1000)
    .toString()
    .padStart(2, "0");

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="badge">Q{snapshot.period}</div>
          <div style={{ marginTop: 8, fontSize: 28, fontWeight: 600 }}>
            {minutes}:{seconds}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            AWAY {snapshot.score.away}
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
            HOME {snapshot.score.home}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16, display: "flex", gap: 32 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 1, color: "#9ca3af" }}>
            DOWN &amp; DISTANCE
          </div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>
            {snapshot.drive.downDistance.down}rd &amp; {snapshot.drive.downDistance.toGo}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 1, color: "#9ca3af" }}>
            BALL ON
          </div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>{snapshot.drive.ballOn}</div>
        </div>
      </div>
    </div>
  );
}


function TopPerformers({ players }: { players: PlayerInfo[] }) {
  return (
    <div className="card">
      <div className="section-title">Top Performers</div>
      <div className="list">
        {players.map((p) => (
          <div key={p.id} className="player-row">
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
              <div className="player-meta">
                #{p.jersey} · {p.position}
              </div>
            </div>
            <div className="pill">{formatPrimaryStat(p)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HighlightList({ highlights }: { highlights: HighlightMoment[] }) {
  return (
    <div className="card">
      <div className="list">
        {highlights.map((h) => (
          <div key={h.id} className="highlight-row">
            <div className="highlight-thumb" />
            <div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{h.description}</div>
              <div className="highlight-meta">
                Q{h.quarter} · {Math.floor(h.clockMs / 60000)}:
                {Math.floor((h.clockMs % 60000) / 1000)
                  .toString()
                  .padStart(2, "0")}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlayerList({ players }: { players: PlayerInfo[] }) {
  return (
    <div className="card">
      <h2>Players</h2>
      <div className="list">
        {players.map((p) => (
          <div key={p.id} className="card" style={{ marginBottom: 8 }}>
            <div className="card-header">
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>
                  #{p.jersey} · {p.position}
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#e5e7eb" }}>{p.headline}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// FramesPanel removed: timeline is now visualized via the scrubber and cards only.

function TeamStatsCard({
  snapshot,
  players,
  game
}: {
  snapshot: GameStateSnapshot | null;
  players: PlayerInfo[];
  game: GameListItem | null;
}) {
  if (!snapshot || !game) return null;

  const homeTotals = aggregateTeamTotals(players, game.home.id);
  const awayTotals = aggregateTeamTotals(players, game.away.id);

  return (
    <div className="card">
      <div className="card-header">
        <div className="section-title">Team Stats</div>
        <div style={{ fontSize: 11, color: "#9ca3af" }}>
          {game.away.abbr} / {game.home.abbr}
        </div>
      </div>
      <table className="stat-table">
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Category</th>
            <th>{game.away.abbr}</th>
            <th>{game.home.abbr}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th style={{ textAlign: "left" }}>Passing Yards</th>
            <td>{awayTotals.passingYards}</td>
            <td>{homeTotals.passingYards}</td>
          </tr>
          <tr>
            <th style={{ textAlign: "left" }}>Rushing Yards</th>
            <td>{awayTotals.rushingYards}</td>
            <td>{homeTotals.rushingYards}</td>
          </tr>
          <tr>
            <th style={{ textAlign: "left" }}>Receiving Yards</th>
            <td>{awayTotals.receivingYards}</td>
            <td>{homeTotals.receivingYards}</td>
          </tr>
          <tr>
            <th style={{ textAlign: "left" }}>Touchdowns</th>
            <td>{awayTotals.touchdowns}</td>
            <td>{homeTotals.touchdowns}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function TeamsColumn({
  players,
  game
}: {
  players: PlayerInfo[];
  game: GameListItem | null;
}) {
  if (!game) return null;

  const homePlayers = players.filter((p) => p.teamId === game.home.id);
  const awayPlayers = players.filter((p) => p.teamId === game.away.id);

  return (
    <>
      <div className="card">
        <div className="section-title">{game.away.name}</div>
        {awayPlayers.map((p) => (
          <div key={p.id} className="player-row">
            <div>
              <div style={{ fontSize: 12, fontWeight: 500 }}>{p.name}</div>
              <div className="player-meta">
                #{p.jersey} · {p.position}
              </div>
            </div>
            <div className="pill">{formatPrimaryStat(p)}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="section-title">{game.home.name}</div>
        {homePlayers.map((p) => (
          <div key={p.id} className="player-row">
            <div>
              <div style={{ fontSize: 12, fontWeight: 500 }}>{p.name}</div>
              <div className="player-meta">
                #{p.jersey} · {p.position}
              </div>
            </div>
            <div className="pill">{formatPrimaryStat(p)}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function aggregateTeamTotals(players: PlayerInfo[], teamId: string) {
  const teamPlayers = players.filter((p) => p.teamId === teamId);
  return teamPlayers.reduce(
    (totals, p) => {
      const s = p.statLine || {};
      return {
        passingYards: totals.passingYards + (s.passingYards ?? 0),
        rushingYards: totals.rushingYards + (s.rushingYards ?? 0),
        receivingYards: totals.receivingYards + (s.receivingYards ?? 0),
        touchdowns: totals.touchdowns + (s.touchdowns ?? 0)
      };
    },
    { passingYards: 0, rushingYards: 0, receivingYards: 0, touchdowns: 0 }
  );
}

function formatPrimaryStat(player: PlayerInfo): string {
  const s = player.statLine || {};
  if (s.passingYards != null && s.attempts != null && s.completions != null) {
    return `${s.passingYards} PYD · ${s.completions}/${s.attempts}`;
  }
  if (s.rushingYards != null && s.carries != null) {
    return `${s.rushingYards} RYD · ${s.carries} CAR`;
  }
  if (s.receivingYards != null && s.receptions != null) {
    return `${s.receivingYards} REYD · ${s.receptions} REC`;
  }
  if (s.touchdowns != null) {
    return `${s.touchdowns} TD`;    
  }
  return "Active";
}

function computePlayersAtTime(
  players: PlayerInfo[],
  highlights: HighlightMoment[],
  playheadMs: number | null
): PlayerInfo[] {
  if (!players.length || playheadMs == null) {
    return players;
  }

  const relevant = highlights.filter((h) => h.clockMs <= playheadMs);
  const result = players.map((p) => ({
    ...p,
    statLine: {}
  }));

  for (const h of relevant) {
    applyHighlightToPlayers(result, h);
  }

  return result;
}

function applyHighlightToPlayers(players: PlayerInfo[], h: HighlightMoment) {
  const yardsMatch = /([0-9]+) yard/.exec(h.description);
  const yards = yardsMatch ? Number(yardsMatch[1]) : 0;
  const isPass = /pass/i.test(h.description);
  const isRun = /run/i.test(h.description) && !isPass;

  if (isPass) {
    const qb = players.find(
      (p) => p.teamId === h.teamId && p.position === "QB"
    );
    const receiver = players.find(
      (p) => p.position !== "QB" && h.description.includes(p.name)
    );
    if (qb) {
      const s = qb.statLine;
      s.passingYards = (s.passingYards ?? 0) + yards;
      s.completions = (s.completions ?? 0) + 1;
      s.attempts = (s.attempts ?? 0) + 1;
      s.touchdowns = (s.touchdowns ?? 0) + 1;
    }
    if (receiver) {
      const s = receiver.statLine;
      s.receivingYards = (s.receivingYards ?? 0) + yards;
      s.receptions = (s.receptions ?? 0) + 1;
      s.touchdowns = (s.touchdowns ?? 0) + 1;
    }
  }

  if (isRun) {
    const rusher = players.find((p) => h.description.includes(p.name));
    if (rusher) {
      const s = rusher.statLine;
      s.rushingYards = (s.rushingYards ?? 0) + yards;
      s.carries = (s.carries ?? 0) + 1;
      s.touchdowns = (s.touchdowns ?? 0) + 1;
    }
  }
}

function scorePlayer(statLine: PlayerInfo["statLine"]): number {
  const s = statLine || {};
  return (
    (s.touchdowns ?? 0) * 6 +
    (s.passingYards ?? 0) / 25 +
    (s.rushingYards ?? 0) / 10 +
    (s.receivingYards ?? 0) / 10
  );
}

function computeViewState(
  base: GameStateSnapshot,
  frames: { clockMs: number; type: string; payload: any }[],
  playheadMs: number
): GameStateSnapshot {
  if (!frames.length) {
    return { ...base, clockMs: playheadMs };
  }

  const relevant = frames.filter(
    (f) => f.type === "gameState" && f.clockMs <= playheadMs
  );

  if (!relevant.length) {
    return { ...base, clockMs: playheadMs };
  }

  const latest = relevant[relevant.length - 1];
  const payload = latest.payload as {
    score?: { home: number; away: number };
    period?: number;
    downDistance?: string;
    ballOn?: string;
    possession?: string;
  };

  const downMatch = payload.downDistance
    ? /^(\d)/.exec(payload.downDistance)
    : null;
  const toGoMatch = payload.downDistance
    ? /(\d+)$/.exec(payload.downDistance)
    : null;

  const down = downMatch ? Number(downMatch[1]) : base.drive.downDistance.down;
  const toGo = toGoMatch
    ? Number(toGoMatch[1])
    : base.drive.downDistance.toGo;

  const ballOnNumber = payload.ballOn
    ? parseInt(payload.ballOn.split(" ")[1] ?? "50", 10)
    : base.drive.ballOn;

  return {
    period: payload.period ?? base.period,
    clockMs: latest.clockMs,
    isLive: base.isLive,
    score: payload.score ?? base.score,
    drive: {
      possession:
        payload.possession === "IND" || payload.possession === "home"
          ? "home"
          : payload.possession === "HOU" || payload.possession === "away"
          ? "away"
          : base.drive.possession,
      downDistance: { down, toGo },
      ballOn: ballOnNumber
    }
  };
}

function TimelineScrubber({
  min,
  max,
  value,
  onChange
}: {
  min: number | null;
  max: number | null;
  value: number | null;
  onChange: (ms: number) => void;
}) {
  if (min == null || max == null) {
    return null;
  }

  const clampedValue = value ?? min;
  const minutes = Math.floor(clampedValue / 60000);
  const seconds = Math.floor((clampedValue % 60000) / 1000)
    .toString()
    .padStart(2, "0");

  return (
    <div className="card">
      <div className="card-header">
        <div style={{ fontSize: 12, fontWeight: 500 }}>Timeline</div>
        <div style={{ fontSize: 12, color: "#e5e7eb" }}>
          Playhead: {minutes}:{seconds}
        </div>
      </div>
      <div className="scrubber">
        <input
          className="scrubber-input"
          type="range"
          min={min}
          max={max}
          value={clampedValue}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <div className="scrubber-labels">
          <span>Start</span>
          <span>End</span>
        </div>
      </div>
    </div>
  );
}
