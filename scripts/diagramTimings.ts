/**
 * The timing of a press of a toggle on the index of the gene pages, with
 * its diagram, against the trigger of its design
 * (`docs/designs/gene-diagram.md`, section 5, "The page frozen"): twenty
 * presses that pass through W, c/c, O/Y, S/S and a tortoiseshell a/a,
 * made once with the pointer and once with the arrow keys, each timed
 * from its `pointerdown` or `keydown` event to the second animation frame
 * after it, the frame in which the new cat and boxes are painted; on the
 * built site, in WebKit and in Chromium with the CPU slowed four times.
 * The trigger is a press over 50 ms. Firefox does not launch on the
 * owner's Mac (Playwright 1.63, "Could not find profile folder"), and is
 * tried and reported as not run when it fails. Run by hand, after the
 * build:
 *
 *     npm run build
 *     node scripts/diagramTimings.ts [runs]
 *
 * It serves `dist/` with `vite preview` on a port of its own, 4184 unless
 * `TIMINGS_PORT` says another, and
 * prints each press's time, the browser's long tasks during the presses
 * where it reports them (Chromium), and a summary per engine and way;
 * `ONLY_CHROMIUM=1` leaves WebKit out.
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

// Another worktree's run may hold the usual port: `TIMINGS_PORT` gives another.
const PORT = Number(process.env["TIMINGS_PORT"] ?? "4184");
const SITE = `http://127.0.0.1:${String(PORT)}/cat_coat/`;
const RUNS = Number(process.argv[2] ?? "3");

/**
 * The presses, each a toggle's label and how many times it is pressed:
 * O/Y; W/w+; W c/c; back to C/C; S/w+, then S/S; XX; a/a, a calico; a
 * tortoiseshell a/a; b. Twenty in all.
 */
const PRESSES: readonly (readonly [string, number])[] = [
  ["O (orange), allele on the X", 1],
  ["KIT (white), first allele", 2],
  ["C (colour), first allele", 3],
  ["C (colour), second allele", 3],
  ["C (colour), first allele", 1],
  ["C (colour), second allele", 1],
  ["KIT (white), first allele", 1],
  ["KIT (white), second allele", 3],
  ["Sex chromosomes", 1],
  ["A (agouti), first allele", 1],
  ["A (agouti), second allele", 1],
  ["KIT (white), first allele", 1],
  ["B (brown), first allele", 1],
];

/** Times each press from its event to the second frame after it. */
const PRESS_WATCH = `
  window.__presses = [];
  window.__longTasks = [];
  if (PerformanceObserver.supportedEntryTypes.includes("longtask")) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__longTasks.push(entry.duration);
      }
    }).observe({ type: "longtask" });
  }
  const time = (event) => {
    const start = event.timeStamp;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.__presses.push(performance.now() - start);
      });
    });
  };
  addEventListener("pointerdown", time, { capture: true });
  addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") time(event);
  }, { capture: true });
`;

declare global {
  interface Window {
    __presses: number[];
    __longTasks: number[];
  }
}

/** The toggle whose name starts with `label`. */
function toggleOf(page: Page, label: string): ReturnType<Page["locator"]> {
  return page.getByRole("button", {
    name: new RegExp(`^${label.replace(/[()]/g, "\\$&")}: `),
  });
}

/** The times of the twenty presses, by `pointer` or by the arrow key. */
async function pressAll(page: Page, by: "pointer" | "keys"): Promise<number[]> {
  await page.goto(`${SITE}genes/?lang=en`);
  await page.locator("main svg[role='img']").waitFor();
  await page.evaluate(() => {
    window.__presses = [];
    window.__longTasks = [];
  });
  for (const [label, times] of PRESSES) {
    const target = toggleOf(page, label);
    for (let press = 0; press < times; press += 1) {
      const before = await page.evaluate(() => window.__presses.length);
      if (by === "pointer") {
        await target.click();
      } else {
        await target.focus();
        await page.keyboard.press("ArrowRight");
      }
      await page.waitForFunction(
        (count) => window.__presses.length > count,
        before,
      );
    }
  }
  const longTasks = await page.evaluate(() => window.__longTasks);
  if (longTasks.length > 0) {
    console.log(
      `  long tasks during the presses: ${longTasks.map((time) => time.toFixed(0)).join(" ")} ms`,
    );
  }
  return page.evaluate(() => window.__presses);
}

/** Measures both ways in one engine, the CPU slowed `slowdown` times. */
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
    for (const by of ["pointer", "keys"] as const) {
      const all: number[] = [];
      for (let run = 0; run < RUNS; run += 1) {
        const context = await browser.newContext({
          viewport: { width: 1280, height: 900 },
        });
        const page = await context.newPage();
        await page.addInitScript(PRESS_WATCH);
        if (slowdown > 1) {
          const session = await context.newCDPSession(page);
          await session.send("Emulation.setCPUThrottlingRate", {
            rate: slowdown,
          });
        }
        all.push(...(await pressAll(page, by)));
        await context.close();
      }
      console.log(`  ${by}: ${all.map((time) => time.toFixed(0)).join(" ")}`);
      const sorted = all.toSorted((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
      const longest = sorted.at(-1) ?? 0;
      console.log(
        `${name}, ${by}: ${String(all.length)} presses, median ${median.toFixed(1)} ms, longest ${longest.toFixed(1)} ms, over 50 ms: ${String(all.filter((time) => time > 50).length)}`,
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
  if (process.env["ONLY_CHROMIUM"] === undefined)
    await measure("WebKit", webkit, 1);
  await measure("Chromium, CPU slowed ×4", chromium, 4);
  await measure("Firefox", firefox, 1);
} finally {
  server.kill();
}
