/**
 * The finder's tables, made after the page shows (`docs/specs/core/inference.md`,
 * section 1, "The tables, made after the page shows"; the design,
 * `docs/designs/genotype-finder.md`, section 6): one piece of
 * `TABLE_PIECES` per frame of the browser, at most 1,200 combinations
 * each, then the tables put together in a frame of their own, and the
 * page's first `infer` with no answers, the readiness, `onReady`, in the
 * frame after that. Made at once they took 48 ms in Node, cold, about six times that on
 * a school laptop; the longest piece 6 to 9 ms, and the readiness 8 to
 * 11 ms (the plan's "What was done", work package 3).
 *
 * The pieces already made are kept here, outside React, so that a second
 * mount of the page, StrictMode's in development, goes on from where the
 * first stopped instead of making them again; they are the same for
 * every student and hold nothing the user chose.
 */
import {
  makePiece,
  type PieceResult,
  TABLE_PIECES,
  type Tables,
  tablesFrom,
} from "../../core/inference.ts";

/**
 * The value of `work`, its time recorded as the browser's measure `name`,
 * which the timing script reads (scripts/inferTimings.spec.ts).
 */
export function timed<T>(name: string, work: () => T): T {
  const start = performance.now();
  const value = work();
  performance.measure(name, { start });
  return value;
}

/** The pieces made so far, in the order of `TABLE_PIECES`. */
const made: PieceResult[] = [];

/** The tables once put together. */
let tables: Tables | null = null;

/** The tables, if they are made. */
export function madeTables(): Tables | null {
  return tables;
}

/**
 * Makes the tables one piece per frame, puts them together in the next,
 * and calls `onReady` with them in the frame after that. Each piece runs
 * in a task of its own, started by the frame but after it, so that it
 * never shares a task with the frame's other work: in Chromium slowed six
 * times a piece and the drawing of question 1's first cat in one frame
 * made a task of 87 ms (the plan, work package 5). Returns the function
 * that stops the work, which a later call takes up again. An error of the
 * core, a defect, is thrown from the task, where the window's error
 * listener of the shell sees it.
 */
export function makeTables(onReady: (tables: Tables) => void): () => void {
  let frame = requestAnimationFrame(later);
  let timer = 0;
  function later(): void {
    timer = window.setTimeout(step, 0);
  }
  function step(): void {
    if (tables !== null) {
      onReady(tables);
      return;
    }
    const piece = TABLE_PIECES[made.length];
    if (piece === undefined) {
      tables = tablesFrom(made);
      // The readiness, in a frame of its own.
      frame = requestAnimationFrame(later);
      return;
    }
    made.push(timed("infer:piece", () => makePiece(piece)));
    frame = requestAnimationFrame(later);
  }
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
  };
}
