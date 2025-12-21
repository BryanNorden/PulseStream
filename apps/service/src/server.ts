import Fastify from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { FastifyReply, FastifyRequest } from "fastify";
import {
  getHighlights,
  getPlayers,
  getRawTimeline,
  getSnapshot,
  getTimeline,
  listGames
} from "./dataStore";
import { FrameScheduler } from "./frameScheduler";

const server = Fastify({
  logger: true
});

server.register(cors, {
  origin: true
});

server.register(swagger, {
  openapi: {
    info: {
      title: "PulseStream API",
      description:
        "Mock NFL second-screen API used by the PulseStream dashboard.",
      version: "0.1.0"
    },
    servers: [{ url: "http://localhost:4001" }]
  }
});

server.register(swaggerUi, {
  routePrefix: "/docs",
  uiConfig: {
    docExpansion: "list",
    deepLinking: false
  },
  staticCSP: true
});

server.register(async function routes(server) {
  server.get("/health", async () => ({ status: "ok" }));

  server.get(
    "/games",
    {
      schema: {
        tags: ["Games"],
        summary: "List available mock games",
        response: {
          200: {
            type: "object",
            properties: {
              games: { type: "array" }
            }
          }
        }
      }
    },
    async () => ({ games: listGames() })
  );

  server.get(
    "/game/:id/state",
    {
      schema: {
        tags: ["Games"],
        summary: "Get the base snapshot for a game",
        params: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"]
        }
      }
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const snapshot = getSnapshot(id);
      if (!snapshot) {
        reply.code(404).send({ error: "Game not found" });
        return;
      }
      return {
        gameId: id,
        state: snapshot
      };
    }
  );

  server.get(
    "/game/:id/players",
    {
      schema: {
        tags: ["Games"],
        summary: "Get all players for a game",
        params: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"]
        }
      }
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      return { gameId: id, players: getPlayers(id) };
    }
  );

  server.get(
    "/game/:id/highlights",
    {
      schema: {
        tags: ["Games"],
        summary: "Get all highlights for a game",
        params: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"]
        }
      }
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      return { gameId: id, highlights: getHighlights(id) };
    }
  );

  server.get(
    "/game/:id/timeline",
    {
      schema: {
        tags: ["Games"],
        summary: "Get the raw scripted timeline for a game",
        params: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"]
        }
      }
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      return { gameId: id, frames: getRawTimeline(id) };
    }
  );

  server.get(
    "/game/:id/stream",
    {
      schema: {
        tags: ["Games"],
        summary: "Server-Sent Events stream of timeline frames"
      }
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { id } = request.params as { id: string };
      const timeline = getTimeline(id);
      if (timeline.length === 0) {
        reply.code(404).send({ error: "Game not found" });
        return;
      }

      const lastClockParam = (request.query as { lastClockMs?: string })
        .lastClockMs;
      const lastClockMs =
        typeof lastClockParam === "string" ? Number(lastClockParam) : undefined;

      reply.header("Content-Type", "text/event-stream");
      reply.header("Cache-Control", "no-cache");
      reply.header("Connection", "keep-alive");
      reply.raw.write(": pulseStream handshake\n\n");

      const scheduler = new FrameScheduler(timeline);
      const handle = scheduler.stream(lastClockMs, (frame) => {
        reply.raw.write(`event: frame\n`);
        reply.raw.write(`data: ${JSON.stringify(frame)}\n\n`);
      });

      const closeHandler = () => handle.stop();
      reply.raw.on("close", closeHandler);
    }
  );
});

const port = Number(process.env.PORT ?? 4001);

server.ready((err) => {
  if (err) {
    server.log.error(err, "Failed to initialize plugins");
    process.exit(1);
  }
  
  server.listen({ port, host: "0.0.0.0" }, (err, address) => {
    if (err) {
      server.log.error(err, "Failed to start PulseStream service");
      process.exit(1);
    }
    server.log.info(`PulseStream service listening at ${address}`);
  });
});
