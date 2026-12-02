/**
 * The timings of the lazy drawing of the gene pages, against the trigger
 * of their design (`docs/specs/apps/genes/page.md`, the design, "Lazy
 * drawing"): the first screen of the O and KIT pages, and a jump straight
 * to their section of the cats and to their interactions, on the built
 * site, in WebKit and in Chromium with the CPU slowed four times; the
 * trigger is a task over 50 ms. Firefox does not launch on the owner's
 * Mac (Playwright 1.63, "Could not find profile folder") and is tried and
 * reported as not run when it fails. It is run by hand, after the build:
 *
 *     npm run build
 *     node scripts/timings.ts [runs]
 *
 * It serves `dist/` with `vite preview` on a port of its own, 4183, and
 * measures each case `runs` times, 3 by default, from the start of the
 * navigation until the drawing has settled: the cats in view drawn and
 * 600 ms with no new one. In Chromium the tasks are the browser's own
 * long tasks (`PerformanceObserver`, "longtask"); WebKit has no such
 * observer, so there a task is the longest gap between two frames, less
 * one frame (16.7 ms). Each case gives the longest task of the whole
 * opening, and the longest once the drawing's code has come, when the
 * cats are drawn: the tasks before it are the start of any page, the
 * scripts, React's first render and the first layout, in which no cat is
 * drawn (page.md, the design, "Measured on the built site").
 */

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import {
  type Browser,
  type BrowserType,
  chromium,
  firefox,
  type Page,
  webkit,
} from "@playwright/test";

const PORT = 4183;
const SITE = `http://127.0.0.1:${String(PORT)}/cat_coat/`;
const FRAME = 1000 / 60;
const RUNS = Number(process.argv[2] ?? "3");

/** The cases: a page, and the anchor it is opened at. */
const CASES = [
  ["O", ""],
  ["KIT", ""],
  ["O", "#cats"],
  ["KIT", "#cats"],
  ["O", "#interactions"],
  ["KIT", "#interactions"],
] as const;

/**
 * Watches the tasks from the first script of the page, each as its start
 * and its length: the long tasks where the browser reports them, and
 * otherwise the gaps between frames, less one frame.
 */
const TASK_WATCH = `
  window.__tasks = [];
  if (PerformanceObserver.supportedEntryTypes.includes("longtask")) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__tasks.push([entry.startTime, entry.duration]);
      }
    }).observe({ type: "longtask", buffered: true });
  } else {
    let last = performance.now();
    const tick = (now) => {
      window.__tasks.push([last, now - last - ${String(FRAME)}]);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
`;

declare global {
  interface Window {
    __tasks: [number, number][];
  }
}

/** The longest task, in ms, of one opening of `address`, and the longest once the drawing's code has come. */
async function longestTask(
  page: Page,
  address: string,
): Promise<readonly [number, number]> {
  await page.goto(address);
  await page.waitForLoadState("load");
  // Settled: no place turned into a drawing for 600 ms.
  let drawn = -1;
  for (;;) {
    const now = await page.locator("main figure svg[role='img']").count();
    if (now === drawn) break;
    drawn = now;
    await sleep(600);
  }
  const tasks = await page.evaluate(() => window.__tasks);
  const codeCame = await page.evaluate((): number => {
    const code = performance
      .getEntriesByType("resource")
      .find((entry) => /\/assets\/Cat-[^/]*\.js$/.test(entry.name));
    return code instanceof PerformanceResourceTiming
      ? code.responseEnd
      : Number.POSITIVE_INFINITY;
  });

  const longest = (list: readonly [number, number][]): number =>
    Math.max(0, ...list.map(([, length]) => length));
  return [
    longest(tasks),
    longest(tasks.filter(([start]) => start >= codeCame)),
  ];
}

/** Measures every case in one engine, the CPU slowed `slowdown` times. */
async function measure(
  name: string,
  type: BrowserType,
  slowdown: number,
): Promise<void> {
  let browser: Browser;
  try {
    browser = await type.launch();
  } catch (error) {
    console.log(
      `${name}: not run, the browser did not launch: ${String(error).split("\n")[0] ?? ""}`,
    );
    return;
  }
  try {
    for (const [locus, anchor] of CASES) {
      const times: (readonly [number, number])[] = [];
      for (let run = 0; run < RUNS; run += 1) {
        const context = await browser.newContext({
          viewport: { width: 1280, height: 900 },
        });
        const page = await context.newPage();
        await page.addInitScript(TASK_WATCH);
        if (slowdown > 1) {
          const session = await context.newCDPSession(page);
          await session.send("Emulation.setCPUThrottlingRate", {
            rate: slowdown,
          });
        }
        times.push(
          await longestTask(page, `${SITE}gene/${locus}/?lang=en${anchor}`),
        );
        await context.close();
      }
      const shown = (index: 0 | 1): string =>
        times.map((time) => time[index].toFixed(0)).join(", ");
      const over = (index: 0 | 1): number =>
        times.filter((time) => time[index] > 50).length;
      console.log(
        `${name}: ${locus}${anchor === "" ? " first screen" : ` ${anchor}`}: longest task ${shown(0)} ms, over 50 in ${String(over(0))} of ${String(RUNS)}; once the drawing came ${shown(1)} ms, over 50 in ${String(over(1))}`,
      );
    }
  } finally {
    await browser.close();
  }
}

const server = spawn(
  "npx",
  [
    "vite",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    String(PORT),
    "--strictPort",
  ],
  { stdio: "ignore" },
);
try {
  for (let tries = 0; ; tries += 1) {
    try {
      if ((await fetch(SITE)).ok) break;
    } catch {
      // Not up yet.
    }
    if (tries > 150) throw new Error(`vite preview did not answer on ${SITE}`);
    await sleep(200);
  }
  await measure("WebKit", webkit, 1);
  await measure("Chromium, CPU slowed ×4", chromium, 4);
  await measure("Firefox", firefox, 1);
} finally {
  server.kill();
}
