import { EventEmitter } from "node:events";
import { GameState } from "./gameModels";
import { advanceGameState, generateInitialState } from "./mockGameStateGenerator";

const emitter = new EventEmitter();
let currentState: GameState = generateInitialState();

// Emit initial state so late subscribers can grab something immediately
setImmediate(() => {
  emitter.emit("tick", currentState);
});

setInterval(() => {
  currentState = advanceGameState(currentState);
  emitter.emit("tick", currentState);
}, 1000);

export function getCurrentGameState(): GameState {
  return currentState;
}

export function onGameTick(listener: (state: GameState) => void): () => void {
  emitter.on("tick", listener);
  return () => {
    emitter.off("tick", listener);
  };
}
