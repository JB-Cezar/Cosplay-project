import { describe, expect, it } from "vitest";
import { createBatcher, createSerialQueue, withRetry } from "./uploadQueue";

const noSleep = async () => {};

describe("withRetry", () => {
  it("returns the first successful result", async () => {
    let calls = 0;
    const r = await withRetry(async () => ++calls, [10, 10], noSleep);
    expect(r).toBe(1);
    expect(calls).toBe(1);
  });

  it("retries thrown errors with the given delays", async () => {
    let calls = 0;
    const waits: number[] = [];
    const r = await withRetry(
      async () => {
        calls++;
        if (calls < 3) throw new Error("network");
        return "ok";
      },
      [100, 300],
      async (ms) => {
        waits.push(ms);
      },
    );
    expect(r).toBe("ok");
    expect(waits).toEqual([100, 300]);
  });

  it("gives up after the last retry", async () => {
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls++;
          throw new Error("down");
        },
        [1, 1],
        noSleep,
      ),
    ).rejects.toThrow("down");
    expect(calls).toBe(3);
  });

  it("does not retry a returned error object", async () => {
    let calls = 0;
    const r = await withRetry(async () => {
      calls++;
      return { error: "x" };
    }, [1], noSleep);
    expect(r).toEqual({ error: "x" });
    expect(calls).toBe(1);
  });
});

describe("createSerialQueue", () => {
  it("runs one task at a time, in order, even after a failure", async () => {
    const enqueue = createSerialQueue();
    let running = 0;
    let max = 0;
    const order: number[] = [];
    const task = (n: number, fail = false) => async () => {
      running++;
      max = Math.max(max, running);
      await new Promise((r) => setTimeout(r, 5));
      order.push(n);
      running--;
      if (fail) throw new Error("boom");
      return n;
    };
    const results = await Promise.allSettled([
      enqueue(task(1)),
      enqueue(task(2, true)),
      enqueue(task(3)),
    ]);
    expect(max).toBe(1);
    expect(order).toEqual([1, 2, 3]);
    expect(results.map((r) => r.status)).toEqual(["fulfilled", "rejected", "fulfilled"]);
  });
});

describe("createBatcher", () => {
  it("flushes every N items and the rest on drain", async () => {
    const batches: number[][] = [];
    const b = createBatcher<number>(5, async (items) => {
      batches.push(items);
    });
    for (let i = 1; i <= 12; i++) b.push(i);
    await b.drain();
    expect(batches).toEqual([
      [1, 2, 3, 4, 5],
      [6, 7, 8, 9, 10],
      [11, 12],
    ]);
  });

  it("drain with nothing pending resolves", async () => {
    const b = createBatcher<number>(5, async () => {});
    await expect(b.drain()).resolves.toBeUndefined();
  });
});
