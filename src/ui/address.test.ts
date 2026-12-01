// @vitest-environment jsdom
/**
 * The writer of the address in jsdom, with fake timers: each rewrite
 * replaces the current entry, at most one every 300 ms, and one that fails
 * is caught (docs/architecture.md, section 8).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ADDRESS_REWRITE_INTERVAL_MS, createAddressWriter } from "./address.ts";

beforeEach(() => {
  vi.useFakeTimers();
  window.history.replaceState(null, "", "/cat_coat/?v=1");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("the writer of the address", () => {
  test("sets a parameter at once, keeping the others, in place of the current entry", () => {
    const length = window.history.length;
    createAddressWriter().setParameter("lang", "es");
    expect(window.location.pathname).toBe("/cat_coat/");
    expect(window.location.search).toBe("?v=1&lang=es");
    expect(window.history.length).toBe(length);
  });

  test("rewrites at most once every 300 ms, with the last value of each parameter", () => {
    const replaceState = vi.spyOn(window.history, "replaceState");
    const writer = createAddressWriter();
    writer.setParameter("lang", "es");
    writer.setParameter("lang", "en");
    writer.setParameter("g", "1");
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe("?v=1&lang=es");

    vi.advanceTimersByTime(ADDRESS_REWRITE_INTERVAL_MS - 1);
    expect(replaceState).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    expect(replaceState).toHaveBeenCalledTimes(2);
    expect(window.location.search).toBe("?v=1&lang=en&g=1");
  });

  test("a rewrite that throws leaves the address as it was, and the next one tries again", () => {
    const replaceState = vi
      .spyOn(window.history, "replaceState")
      .mockImplementationOnce(() => {
        throw new DOMException("Too many calls.", "SecurityError");
      });
    const writer = createAddressWriter();
    expect(() => {
      writer.setParameter("lang", "es");
    }).not.toThrow();
    expect(window.location.search).toBe("?v=1");

    vi.advanceTimersByTime(ADDRESS_REWRITE_INTERVAL_MS);
    writer.setParameter("g", "1");
    expect(replaceState).toHaveBeenCalledTimes(2);
    expect(window.location.search).toBe("?v=1&lang=es&g=1");
  });
});
