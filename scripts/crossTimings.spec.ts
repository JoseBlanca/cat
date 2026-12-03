/**
 * The timings of the cross simulator at its cap, against the trigger of
 * its design (`docs/designs/cross-simulator.md`, section 4 and D12): on
 * the built site, in WebKit and in Chromium slowed six times, a click
 * that makes a cross at the cap, 512 classes by genotype or 512
 * combinations by phenotype, cold, with and without a sample of 10,000,
 * and the press of the download; each from the click to the second frame
 * after it, with the longest gap between two frames in the 1.5 s after
 * the click. The trigger is 50 ms. Firefox does not launch on the owner's
 * Mac and is left out. Run by hand, after the build:
 *
 *     npm run build
 *     npx playwright test -c scripts/crossTimings.config.ts
 *
 * with `PREVIEW_PORT` and `PAGES_PORT` set when another worktree holds
 * 4173 and 4174. Each case runs `RUNS` times, 10 by default, and prints a
 * line "MEASURE engine view sample click … longest … | file … longest …".
 * Measured in phase 4 of the plan, 3 December 2026.
 */
import { type Locator, type Page, test } from "@playwright/test";
import { locusLabel, text, toggle } from "../e2e/builder.ts";
import {
  choose,
  openCross,
  said,
  setParent,
  setParentX,
  setSize,
} from "../e2e/cross.ts";

/** The runs of each case, from the environment variable `RUNS`. */
const RUNS = Number(process.env["RUNS"] ?? "10");

/** The slowing of Chromium's CPU, the design's six times. */
const SLOWING = 6;

/** How long after a click its frames are watched, in ms. */
const WATCHED_MS = 1500;

interface Timing {
  /** From the click to the second frame after it, in ms. */
  readonly painted: number;
  /** The longest gap between two frames while watched, in ms. */
  readonly longest: number;
}

/** Clicks `target` in the page and times the frames after it. */
async function timeClick(target: Locator): Promise<Timing> {
  return target.evaluate(
    (element, watched) =>
      new Promise<Timing>((resolve) => {
        const start = performance.now();
        let last = start;
        let frames = 0;
        let painted = 0;
        let longest = 0;
        if (element instanceof HTMLElement) element.click();
        const step = (now: number): void => {
          longest = Math.max(longest, now - last);
          last = now;
          frames += 1;
          if (frames === 2) painted = now - start;
          if (now - start < watched) requestAnimationFrame(step);
          else resolve({ painted, longest });
        };
        requestAnimationFrame(step);
      }),
    WATCHED_MS,
  );
}

/** Slows Chromium's CPU six times; WebKit runs as it is. */
async function slowDown(page: Page, engine: string): Promise<void> {
  if (engine !== "chromium") return;
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: SLOWING });
}

/** The toggle of a parent's second allele at `locus`. */
function secondAllele(
  page: Page,
  role: "mother" | "father",
  locus: string,
): Locator {
  const prefix = said(
    role === "mother" ? "cross.mother.prefix" : "cross.father.prefix",
    "en",
  );
  const name = text("genotypeEditor.allele2", "en", {
    locus: locusLabel(locus, "en"),
  });
  return toggle(page, `${prefix}: ${name}`);
}

/**
 * By genotype, 256 classes but for the mother's L, L/L, which the timed
 * click makes L/l: O, B, C and KIT of four genotypes each, and L of two,
 * 4⁴ × 2 = 512, KIT and L linked.
 */
async function genotypeCap(page: Page): Promise<Locator> {
  await setParentX(page, "en", "mother", ["O", "o"]);
  await setParentX(page, "en", "father", ["O"]);
  await setParent(page, "en", "mother", [
    ["B", "B", "b"],
    ["C", "C", "cb"],
    ["D", "D", "D"],
    ["KIT", "W", "S"],
  ]);
  await setParent(page, "en", "father", [
    ["B", "B", "bl"],
    ["C", "cs", "c"],
    ["D", "D", "D"],
    ["KIT", "wwt", "wg"],
  ]);
  await choose(page, "cross.view.genotype", "en");
  return secondAllele(page, "mother", "L");
}

/**
 * By phenotype, 256 combinations but for the mother's L, L/L, which the
 * timed click makes L/l: the mother heterozygous at nine loci, the father
 * homozygous recessive, two classes of dominance each, 2⁹ = 512.
 */
async function phenotypeCap(page: Page): Promise<Locator> {
  await setParent(page, "en", "mother", [
    ["A", "A", "a"],
    ["B", "B", "b"],
    ["C", "C", "c"],
    ["D", "D", "d"],
    ["I", "I", "i"],
    ["T", "TM", "tb"],
    ["Ti", "TiA", "Tiwt"],
    ["Sp", "Sp", "sp"],
    ["L", "L", "L"],
  ]);
  await setParent(page, "en", "father", [
    ["A", "a", "a"],
    ["B", "b", "b"],
    ["C", "c", "c"],
    ["D", "d", "d"],
    ["I", "i", "i"],
    ["T", "tb", "tb"],
    ["Ti", "Tiwt", "Tiwt"],
    ["Sp", "sp", "sp"],
    ["L", "l", "l"],
  ]);
  return secondAllele(page, "mother", "L");
}

test.setTimeout(240_000);

for (const view of ["genotype", "phenotype"] as const) {
  for (const sample of [false, true]) {
    for (let run = 0; run < RUNS; run += 1) {
      test(`${view}, sample ${String(sample)}, run ${String(run + 1)}`, async ({
        page,
      }, info) => {
        await openCross(page, "en");
        if (sample) {
          await choose(page, "cross.view.sample", "en");
          await setSize(page, "en", "10000");
        }
        const target =
          view === "genotype"
            ? await genotypeCap(page)
            : await phenotypeCap(page);
        await slowDown(page, info.project.name);
        const click = await timeClick(target);
        const button = page.getByRole("button", {
          name: said("cross.download", "en"),
        });
        await button.waitFor();
        // A sample of 10,000 is counted over frames before the download.
        await page.waitForTimeout(sample ? 4000 : 200);
        const file = await timeClick(button);
        const many = await page
          .getByText(/classes of kittens, too many/)
          .textContent();
        console.log(
          `MEASURE ${info.project.name} ${view} sample=${String(sample)} click ${click.painted.toFixed(0)} longest ${click.longest.toFixed(0)} | file ${file.painted.toFixed(0)} longest ${file.longest.toFixed(0)} | ${many ?? ""}`,
        );
      });
    }
  }
}
