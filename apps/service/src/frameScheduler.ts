import { setInterval, clearInterval } from "node:timers";
import { nanoid } from "nanoid";
import { FrameEnvelope, TimelineEntry } from "@pulselive/contracts";

export interface ScheduleHandle {
  stop: () => void;
}

export type FrameListener = (frame: FrameEnvelope) => void;

export class FrameScheduler {
  private readonly ordered: TimelineEntry[];

  constructor(entries: TimelineEntry[]) {
    this.ordered = [...entries].sort((a, b) => b.clockMs - a.clockMs);
  }

  createIterator(startClockMs?: number): IterableIterator<FrameEnvelope> {
    const startIndex = this.findStartIndex(startClockMs);
    let index = startIndex;
    const ordered = this.ordered;

    return {
      next(): IteratorResult<FrameEnvelope> {
        if (index >= ordered.length) {
          return { done: true, value: undefined as unknown as FrameEnvelope };
        }
        const envelope = frameFromEntry(ordered[index]);
        index += 1;
        return { done: false, value: envelope };
      },
      [Symbol.iterator]() {
        return this;
      }
    };
  }

  stream(startClockMs: number | undefined, listener: FrameListener): ScheduleHandle {
    const iterator = this.createIterator(startClockMs);
    const interval = setInterval(() => {
      const result = iterator.next();
      if (result.done) {
        clearInterval(interval);
        return;
      }
      listener(result.value);
    }, 1000);

    return {
      stop: () => clearInterval(interval)
    };
  }

  private findStartIndex(startClockMs?: number): number {
    if (typeof startClockMs !== "number") {
      return 0;
    }
    const idx = this.ordered.findIndex((entry) => entry.clockMs <= startClockMs);
    return idx >= 0 ? idx : this.ordered.length - 1;
  }
}

function frameFromEntry(entry: TimelineEntry): FrameEnvelope {
  return {
    frameId: nanoid(),
    clockMs: entry.clockMs,
    serverTs: Date.now(),
    payload: entry.payload
  };
}
