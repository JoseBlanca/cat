/**
 * The timings of the genotype finder against the trigger of its design,
 * 50 ms (`docs/designs/genotype-finder.md`, section 8; the plan, work
 * package 5): on the built site, in WebKit and in Chromium slowed six
 * times,
 * - the load: the longest gap between two frames from the start of the
 *   page until its answers can be pressed, while the tables are made one
 *   piece per frame, and the gap of the readiness, the frame that ends
 *   with question 1's answers pressable, where the page makes its first
 *   inference with the tables;
 * - a click, from the press of an answer to the frame after the next
 *   question shows with its first picture drawn (or the last screen with
 *   its cat), for the first answer, the colour grid, the last answer, a
 *   change of an earlier answer, and the slowest click of a path of "I
 *   can't tell" answers.
 * Firefox does not launch on the owner's Mac and is left out. Run by hand,
 * after the build:
 *
 *     npm run build
 *     npx playwright test -c scripts/inferTimings.config.ts
 *
 * with `PREVIEW_PORT` and `PAGES_PORT` set when another worktree holds
 * 4173 and 4174. Each case runs `RUNS` times, 10 by default, and prints a
 * line "MEASURE engine case ms"; the last test of each engine prints the
 * median and the worst of each case.
 */
import { type Page, test } from "@playwright/test";
import {
  answeredQuestion,
  answerPath,
  CALICO,
  openInfer,
  questionHeading,
  said,
  type Step,
  WHITE_MALE,
} from "../e2e/infer.ts";

/** The runs of each case, from the environment variable `RUNS`. */
const RUNS = Number(process.env["RUNS"] ?? "10");

/** The slowing of Chromium's CPU, the design's six times. */
const SLOWING = 6;

/** The measures of each engine and case, for the summary. */
const measures = new Map<string, number[]>();

function record(engine: string, name: string, ms: number): void {
  const key = `${engine} ${name}`;
  measures.set(key, [...(measures.get(key) ?? []), ms]);
  console.log(`MEASURE ${key} ${ms.toFixed(1)}`);
}

/** Slows Chromium's CPU six times; WebKit runs as it is. */
async function slowDown(page: Page, engine: string): Promise<void> {
  if (engine !== "chromium") return;
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: SLOWING });
}

/** The timing of a press. */
interface Press {
  /** From the press to the second frame after it, as the cross is timed. */
  readonly painted: number;
  /** From the press to the frame after the next question shows with its first picture drawn. */
  readonly pictured: number;
  /** The longest gap between two frames until then. */
  readonly longest: number;
}

/**
 * Presses the button whose accessible name is `name`, in the region of
 * the question `region`, and times it in the page, until the frame after
 * the heading `next` shows with the first picture of its question drawn,
 * or none when it has none.
 */
async function timePress(
  page: Page,
  region: string,
  name: string,
  next: string,
): Promise<Press> {
  return page.evaluate(
    ({ region, name, next }) =>
      new Promise<Press>((resolve, reject) => {
        const section = [...document.querySelectorAll("main section")].find(
          (s) => s.querySelector("h2")?.textContent === region,
        );
        const button = [...(section?.querySelectorAll("button") ?? [])].find(
          (b) =>
            b.getAttribute("aria-label") === name || b.textContent === name,
        );
        if (!(button instanceof HTMLElement)) {
          reject(new Error(`no button ${name} under ${region}`));
          return;
        }
        const shown = (): boolean => {
          const heading = [...document.querySelectorAll("main h2")].find(
            (h) => h.textContent === next,
          );
          if (heading === undefined) return false;
          // The first picture, a place until drawn, then the drawing; a
          // question of words has none.
          const first = heading
            .closest("section")
            ?.querySelector("[role='img']");
          return first === null || first?.tagName.toLowerCase() === "svg";
        };
        const start = performance.now();
        button.click();
        let last = start;
        let frames = 0;
        let painted = 0;
        let longest = 0;
        let seen = false;
        const step = (now: number): void => {
          longest = Math.max(longest, now - last);
          last = now;
          frames += 1;
          if (frames === 2) painted = now - start;
          if (seen && frames >= 2) {
            resolve({ painted, pictured: now - start, longest });
            return;
          }
          seen = shown();
          if (now - start > 10_000) {
            reject(new Error(`${next} never shown`));
            return;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    { region, name, next },
  );
}

/** The heading of a question, as the page writes it. */
function heading(question: string): string {
  return said(
    `infer.q.${question}.heading` as Parameters<typeof said>[0],
    "en",
  );
}

/** The words of an answer, the button's name. */
function words(question: string, answer: string): string {
  return answer === "cannotTell"
    ? said("infer.cannotTell", "en")
    : said(`infer.a.${question}.${answer}` as Parameters<typeof said>[0], "en");
}

test.setTimeout(240_000);

/**
 * The load of a page, for the finder, the builder and the cross alike: the
 * longest gap between two frames in the 3 s after its heading of the
 * first level shows, and in Chromium the longest task then, as the
 * browser's long tasks report it; and the same before the heading, the
 * page's start.
 */
async function pageLoad(
  page: Page,
  engine: string,
  path: string,
): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as {
      load_: { frames: number[]; shown: number; tasks: [number, number][] };
    };
    const load = {
      frames: [] as number[],
      shown: -1,
      tasks: [] as [number, number][],
    };
    w.load_ = load;
    if (
      typeof PerformanceObserver !== "undefined" &&
      PerformanceObserver.supportedEntryTypes.includes("longtask")
    ) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          load.tasks.push([entry.startTime, entry.duration]);
        }
      }).observe({ type: "longtask", buffered: true });
    }
    const step = (now: number): void => {
      load.frames.push(now);
      if (load.shown < 0 && document.querySelector("h1") !== null) {
        load.shown = now;
      }
      if (load.shown < 0 || now - load.shown < 3000) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  });
  await slowDown(page, engine);
  await page.goto(path);
  await page.waitForFunction(
    () => {
      const load = (
        window as unknown as { load_: { frames: number[]; shown: number } }
      ).load_;
      const last = load.frames.at(-1) ?? 0;
      return load.shown >= 0 && last - load.shown >= 3000;
    },
    undefined,
    { timeout: 60_000 },
  );
  const load = await page.evaluate(
    () =>
      (
        window as unknown as {
          load_: { frames: number[]; shown: number; tasks: [number, number][] };
        }
      ).load_,
  );
  const gaps = load.frames
    .slice(1)
    .map((t, i): [number, number] => [t, t - (load.frames[i] ?? t)]);
  const after = gaps.filter(([t]) => t > load.shown).map(([, gap]) => gap);
  const name = path.split("/")[0] ?? path;
  record(engine, `${name} frame-after-heading`, Math.max(0, ...after));
  if (engine === "chromium") {
    const tasksAfter = load.tasks
      .filter(([start]) => start >= load.shown)
      .map(([, duration]) => duration);
    const tasksBefore = load.tasks
      .filter(([start]) => start < load.shown)
      .map(([, duration]) => duration);
    record(engine, `${name} task-after-heading`, Math.max(0, ...tasksAfter));
    record(engine, `${name} task-before-heading`, Math.max(0, ...tasksBefore));
  }
}

for (let run = 0; run < RUNS; run += 1) {
  for (const path of ["infer/?lang=en", "builder/?lang=en", "cross/?lang=en"]) {
    test(`page load ${path}, run ${String(run + 1)}`, async ({
      page,
    }, info) => {
      await pageLoad(page, info.project.name, path);
    });
  }
}

for (let run = 0; run < RUNS; run += 1) {
  test(`load, run ${String(run + 1)}`, async ({ page }, info) => {
    await page.addInitScript(() => {
      const frames: number[] = [];
      let ready = -1;
      const w = window as unknown as {
        frames_: number[];
        ready_: () => number;
        shown_: () => number;
      };
      w.frames_ = frames;
      w.ready_ = () => ready;
      let shown = -1;
      w.shown_ = () => shown;
      const step = (now: number): void => {
        frames.push(now);
        if (shown < 0 && document.querySelector("main h2") !== null) {
          shown = frames.length - 1;
        }
        if (ready < 0) {
          const buttons = document.querySelectorAll("main section button");
          if (
            buttons.length > 0 &&
            document.querySelector(
              "main section button[aria-disabled='true']",
            ) === null
          ) {
            ready = frames.length - 1;
          }
        }
        if (ready < 0 || frames.length < ready + 30) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    });
    await slowDown(page, info.project.name);
    await page.goto("infer/?lang=en");
    await page.waitForFunction(
      () => (window as unknown as { ready_: () => number }).ready_() >= 0,
      undefined,
      { timeout: 60_000 },
    );
    const { frames, ready, shown } = await page.evaluate(() => {
      const w = window as unknown as {
        frames_: number[];
        ready_: () => number;
        shown_: () => number;
      };
      return { frames: w.frames_, ready: w.ready_(), shown: w.shown_() };
    });
    const gaps = frames.slice(1).map((t, i) => t - (frames[i] ?? t));
    // The gap that ends with the answers pressable holds the readiness;
    // the tables are made in the frames from the first that shows the
    // page's question to it. The page's own start, its script and its
    // first drawing, comes before, and is the cost of any page.
    const readiness = gaps[ready - 1] ?? 0;
    const before = gaps.slice(Math.max(shown, 0), Math.max(ready - 1, 0));
    record(
      info.project.name,
      "page-start-longest-frame",
      Math.max(0, ...gaps.slice(0, Math.max(shown, 0))),
    );
    record(info.project.name, "load-longest-frame", Math.max(0, ...before));
    record(info.project.name, "readiness-frame", readiness);
    // The page's own measure of each piece of the tables
    // (src/apps/infer/tables.ts).
    const own = await page.evaluate(() => ({
      pieces: performance
        .getEntriesByName("infer:piece")
        .map((entry) => entry.duration),
    }));
    record(info.project.name, "longest-piece", Math.max(0, ...own.pieces));
  });

  /** A case of a click: what brings the page to it, and the press timed. */
  const CASES: readonly {
    readonly name: string;
    readonly before: readonly Step[];
    readonly then?: (page: Page) => Promise<void>;
    readonly presses: readonly (readonly [
      region: string,
      name: string,
      next: string,
    ])[];
  }[] = [
    {
      name: "first-answer",
      before: [],
      presses: [[heading("white"), words("white", "notWhite"), heading("sex")]],
    },
    {
      name: "colour-grid",
      before: CALICO.slice(0, 3),
      presses: [
        [heading("points"), words("points", "full"), heading("colour")],
      ],
    },
    {
      name: "last-answer",
      before: WHITE_MALE.slice(0, 3),
      presses: [
        [
          heading("hair"),
          words("hair", "short"),
          said("infer.last.heading", "en"),
        ],
      ],
    },
    {
      // The calico's colour changed to blue, its later answers kept, to
      // the white spotting.
      name: "change-answer",
      before: CALICO.slice(0, 8),
      then: async (page) => {
        await page
          .getByRole("button", {
            name: new RegExp(`^${answeredQuestion("colour", "en")}: `),
          })
          .click();
        await questionHeading(page, "colour", "en").waitFor();
      },
      presses: [
        [
          heading("colour"),
          `${words("colour", "blue")} and cream`,
          heading("whiteSpotting"),
        ],
      ],
    },
    {
      // "I can't tell" to every question asked: the slowest of the three.
      name: "cannot-tell-path",
      before: [],
      presses: [
        [heading("white"), words("white", "cannotTell"), heading("sex")],
        [heading("sex"), words("sex", "cannotTell"), heading("hair")],
        [
          heading("hair"),
          words("hair", "cannotTell"),
          said("infer.last.heading", "en"),
        ],
      ],
    },
  ];

  for (const kase of CASES) {
    test(`${kase.name}, run ${String(run + 1)}`, async ({ page }, info) => {
      await openInfer(page, "en");
      await answerPath(page, "en", kase.before);
      await kase.then?.(page);
      await slowDown(page, info.project.name);
      // Of a path of several presses, the slowest of each measure.
      let painted = 0;
      let pictured = 0;
      let longest = 0;
      for (const [region, name, next] of kase.presses) {
        // A student reads a question before pressing: a second, in which
        // the page makes the inferences of its answers ahead.
        await page.waitForTimeout(1000);
        const press = await timePress(page, region, name, next);
        painted = Math.max(painted, press.painted);
        pictured = Math.max(pictured, press.pictured);
        longest = Math.max(longest, press.longest);
      }
      // The inference of a click when it was not made ahead, and the
      // longest made ahead, each a task of its own while the page waits.
      const own = await page.evaluate(() => ({
        clicks: performance
          .getEntriesByName("infer:click")
          .map((entry) => entry.duration),
        ahead: performance
          .getEntriesByName("infer:ahead")
          .map((entry) => entry.duration),
      }));
      record(
        info.project.name,
        `${kase.name} infer`,
        Math.max(0, ...own.clicks),
      );
      record(
        info.project.name,
        `${kase.name} ahead`,
        Math.max(0, ...own.ahead),
      );
      record(info.project.name, `${kase.name} painted`, painted);
      record(info.project.name, `${kase.name} longest-frame`, longest);
      record(info.project.name, `${kase.name} with-picture`, pictured);
    });
  }
}

test.afterAll(({ browserName }) => {
  // The projects are named for their engines, chromium and webkit.
  const engine = browserName;
  for (const [key, values] of measures) {
    if (!key.startsWith(`${engine} `)) continue;
    const sorted = values.toSorted((a, b) => a - b);
    const median =
      sorted.length % 2 === 1
        ? (sorted[(sorted.length - 1) / 2] ?? 0)
        : ((sorted[sorted.length / 2 - 1] ?? 0) +
            (sorted[sorted.length / 2] ?? 0)) /
          2;
    const worst = sorted.at(-1) ?? 0;
    console.log(
      `SUMMARY ${key}: median ${median.toFixed(1)} ms, worst ${worst.toFixed(1)} ms of ${String(values.length)}${worst > 50 ? " — over 50 ms" : ""}`,
    );
  }
});
