import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createAnnouncer } from "./announcer.ts";
import { delayedAnnouncer } from "./delayedAnnouncer.ts";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("an announcement made after a pause", () => {
  test("ten choices in a row are announced once, the last, 500 ms after it", () => {
    const announcer = createAnnouncer();
    const later = delayedAnnouncer(announcer, 500);
    for (let choice = 0; choice < 10; choice += 1) {
      later.announce(`breed ${String(choice)}`);
      vi.advanceTimersByTime(100);
    }
    expect(announcer.getState().count).toBe(0);
    vi.advanceTimersByTime(400);
    expect(announcer.getState()).toEqual({ text: "breed 9", count: 1 });
  });

  test("a cancel drops the pending announcement", () => {
    const announcer = createAnnouncer();
    const later = delayedAnnouncer(announcer, 500);
    later.announce("breed");
    later.cancel();
    vi.advanceTimersByTime(1000);
    expect(announcer.getState().count).toBe(0);
  });
});
