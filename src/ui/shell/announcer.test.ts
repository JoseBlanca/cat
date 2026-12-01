import { describe, expect, test } from "vitest";
import { createAnnouncer } from "./announcer.ts";

describe("the announcer", () => {
  test("each announcement replaces the last and is counted", () => {
    const announcer = createAnnouncer();
    announcer.announce("The cat changed.");
    announcer.announce("The cat looks the same.");
    expect(announcer.getState()).toEqual({
      text: "The cat looks the same.",
      count: 2,
    });
  });

  test("words appended join the last announcement, after it, as the same announcement", () => {
    const announcer = createAnnouncer();
    announcer.announce("The cat changed.");
    let calls = 0;
    announcer.subscribe(() => {
      calls += 1;
    });
    announcer.append("S is assumed to be dominant over wg.");
    expect(announcer.getState()).toEqual({
      text: "The cat changed. S is assumed to be dominant over wg.",
      count: 1,
    });
    expect(calls).toBe(1);
  });

  test("words appended before any announcement are an announcement of their own", () => {
    const announcer = createAnnouncer();
    announcer.append("A note.");
    expect(announcer.getState()).toEqual({ text: "A note.", count: 1 });
  });
});
