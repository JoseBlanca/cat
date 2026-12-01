import { describe, expect, test } from "vitest";
import { createDefects, MAX_DEFECTS_KEPT } from "./defects.ts";

describe("the log of the errors", () => {
  test("is empty until an error is reported", () => {
    expect(createDefects().getState()).toEqual({ first: null, count: 0 });
  });

  test("keeps the first error and counts the ones after it", () => {
    const defects = createDefects();
    defects.report(new Error("cat_coat defect: first."), "event", null);
    defects.report("second", "rejection", null);
    const { first, count } = defects.getState();
    expect(first?.message).toBe("cat_coat defect: first.");
    expect(first?.origin).toBe("event");
    expect(count).toBe(2);
  });

  test("tells its listeners of each change, until they stop listening", () => {
    const defects = createDefects();
    let calls = 0;
    const stop = defects.subscribe(() => {
      calls += 1;
    });
    defects.report(new Error("one"), "event", null);
    defects.dismiss();
    stop();
    defects.report(new Error("two"), "event", null);
    expect(calls).toBe(2);
  });

  test("starts again empty when the bar is closed", () => {
    const defects = createDefects();
    defects.report(new Error("one"), "event", null);
    defects.dismiss();
    expect(defects.getState()).toEqual({ first: null, count: 0 });
    expect(defects.details()).toBe("");
  });

  test("gives the details of each error, with where it came from, its stack and its components", () => {
    const defects = createDefects();
    defects.report(new Error("one"), "boundary", "\n    at HomeApp");
    defects.report({ code: 7 }, "rejection", null);
    const details = defects.details();
    expect(details).toMatch(
      /^Error 1, thrown while React drew a screen, caught by its error boundary:\none\nError: one\n/,
    );
    expect(details).toContain("The components being drawn:\n    at HomeApp");
    expect(details).toContain(
      'Error 2, a promise rejected with nothing to handle it:\n{"code":7}',
    );
  });

  test(`keeps the details of ${String(MAX_DEFECTS_KEPT)} errors and counts the rest`, () => {
    const defects = createDefects();
    for (let index = 0; index < MAX_DEFECTS_KEPT + 3; index += 1) {
      defects.report(new Error(`error ${String(index)}`), "event", null);
    }
    expect(defects.getState().count).toBe(MAX_DEFECTS_KEPT + 3);
    expect(defects.details()).toMatch(
      /\n\n3 more errors followed, whose details were not kept\.$/,
    );
  });
});
