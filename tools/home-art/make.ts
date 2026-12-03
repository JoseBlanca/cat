/**
 * Makes the pictures of the cats of the home page's cards, in
 * `src/apps/home/pictures/` (`docs/specs/apps/home/cards.md`, sections 1
 * and 3; `docs/plans/home-cards.md`). Run it with `npm run art:home`,
 * again whenever the palette or an artwork changes. The pictures hold
 * the cats alone: the helices, the arrows and the × are drawn by the
 * page, in `HomePictures.tsx`.
 *
 * - builder: the calico, on the first cat, sitting face on;
 * - infer, the finder's: the same calico mirrored, so that its tail is
 *   away from the arrow the page draws beside it;
 * - cross: the first cat twice in one picture, a solid black female and
 *   an orange mackerel tabby male, with room between them for the ×;
 *   the female is mirrored, so the two tails are on the outside. One
 *   file is smaller than two (below, at `CROSS_GAP`).
 *
 * The plans of the cats come from the builder's own chain (`plans.ts`),
 * loaded through Vite's module runner. The pictures are drawn and encoded
 * as WebP by Chromium, through Playwright (`draw.ts`), so the script adds
 * no dependency. The same inputs give the same files with the same
 * Chromium; another version of its encoder may give other bytes.
 *
 * The first cat, which sat facing the viewer, was replaced on 1 December
 * 2026; it is read from the history of the repository, at commit 5b44e9b.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { runnerImport } from "vite";
import { drawPicture, type Picture } from "./draw.ts";
import type { CatSeeds, catPlans } from "./plans.ts";

const ROOT = join(import.meta.dirname, "..", "..");
const OUT = join(ROOT, "src", "apps", "home", "pictures");

/**
 * The seeds of the cats. The calico's, 102, was chosen among the seeds
 * 1 to 200 by counting the pixels of the drawn cat that are its black,
 * its orange and its white: its rarest colour is 31% of the three, more
 * than with any other seed, so all three show clearly; its white is the
 * chest, the belly, the front legs and the paws. The orange
 * male's, 7, draws the middle warmth, whose red is the palette's own
 * (`src/render/planCat.test.ts`).
 */
const SEEDS: CatSeeds = { calico: 102, orangeMale: 7 };

/**
 * The quality of the WebP encoder. The transparency of a picture is
 * encoded without loss whatever the quality; 0.45 showed no artefact
 * when the pictures were looked at, at their size and at half of it.
 */
const QUALITY = 0.45;

/** The part of the first cat's 440 × 460 artwork that holds the cat: x, y, width, height. */
const FIRST_CROP = [56, 18, 372, 432] as const;

/**
 * The pixels of a picture for each unit of the page's drawing, whose
 * `viewBox` is 400 × 240 (`src/apps/home/HomePictures.tsx`). The page
 * shows the drawing at most 260 CSS pixels wide, 0.65 of a pixel to the
 * unit, so 1.3 is twice that: sharp on a screen of density 2.
 */
const PIXELS_PER_UNIT = 1.3;

/** A length of the drawing, in pixels of a picture. */
function px(units: number): number {
  return Math.round(units * PIXELS_PER_UNIT);
}

/** The height of a cat in the drawing, 220 units; its width follows from the crop. */
const CAT_HEIGHT = px(220);

/**
 * The cats of the cross are a little smaller, 204 units, so that the
 * two, with 44 units between them for the × the page draws, fit in the
 * drawing's 400.
 */
const CROSS_CAT_HEIGHT = px(204);
const CROSS_GAP = px(44);

/** The width of a cat of a height, from the crop. */
function widthOf(height: number): number {
  return Math.round((height * FIRST_CROP[2]) / FIRST_CROP[3]);
}

/**
 * The cross's two cats in two files, at the quality above, measured on
 * 3 December 2026, 220 pixels high: 4,596 and 7,276 bytes, 11,872
 * together, against 11,128 for one file of both; one file is kept.
 */

interface PlansModule {
  readonly catPlans: typeof catPlans;
}

async function main(): Promise<void> {
  const { module } = await runnerImport<PlansModule>(
    join(import.meta.dirname, "plans.ts"),
    { configFile: false, root: ROOT, logLevel: "error" },
  );
  const plans = module.catPlans(SEEDS);
  const first = execFileSync("git", ["show", "5b44e9b:assets/cat/cat.svg"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  const cat = (
    plan: (typeof plans)["calico"],
    x: number,
    height: number,
    mirrored: boolean,
  ): Picture["parts"][number] => ({
    kind: "cat",
    artwork: first,
    plan,
    crop: FIRST_CROP,
    box: [x, 0, widthOf(height), height],
    mirrored,
  });
  const one = (part: Picture["parts"][number]): Picture => ({
    size: [widthOf(CAT_HEIGHT), CAT_HEIGHT],
    parts: [part],
    quality: QUALITY,
  });
  const crossWidth = widthOf(CROSS_CAT_HEIGHT);
  const pictures: Record<string, Picture> = {
    builder: one(cat(plans.calico, 0, CAT_HEIGHT, false)),
    infer: one(cat(plans.calico, 0, CAT_HEIGHT, true)),
    cross: {
      size: [2 * crossWidth + CROSS_GAP, CROSS_CAT_HEIGHT],
      parts: [
        cat(plans.blackFemale, 0, CROSS_CAT_HEIGHT, true),
        cat(plans.orangeMale, crossWidth + CROSS_GAP, CROSS_CAT_HEIGHT, false),
      ],
      quality: QUALITY,
    },
  };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const [name, picture] of Object.entries(pictures)) {
      const url = await page.evaluate(drawPicture, picture);
      const bytes = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
      const file = join(OUT, `${name}.webp`);
      writeFileSync(file, bytes);
      console.log(`${file}: ${String(bytes.length)} bytes`);
    }
  } finally {
    await browser.close();
  }
}

await main();
