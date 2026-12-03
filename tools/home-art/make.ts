/**
 * Makes the four pictures of the home page's cards,
 * `src/apps/home/pictures/{builder,infer,cross,genes}.webp`
 * (`docs/specs/apps/home/cards.md`, sections 1 and 3;
 * `docs/plans/home-cards.md`, phase 1). Run it with `npm run art:home`,
 * again whenever the palette or an artwork changes.
 *
 * - builder: a helix, an arrow, the calico on the present cat;
 * - infer, the finder's: the same reversed, the calico mirrored to face
 *   the arrow, an arrow, a helix;
 * - cross: the first cat twice, a solid black female and an orange
 *   mackerel tabby male, with a × between them; the female is mirrored,
 *   so the two tails are on the outside;
 * - genes: three helices, the same but for one rung, the base pair, of a
 *   different colour in each.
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
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { runnerImport } from "vite";
import { drawPicture, type Picture, type PicturePart } from "./draw.ts";
import type { CatSeeds, catPlans, lineColour } from "./plans.ts";

const ROOT = join(import.meta.dirname, "..", "..");
const OUT = join(ROOT, "src", "apps", "home", "pictures");

/**
 * The seeds of the cats. The calico's, 100, was chosen among the seeds
 * 1 to 200 by counting the pixels of the drawn cat that are its black,
 * its orange and its white: its rarest colour is a third of the three,
 * more than with any other seed, so all three show clearly. The orange
 * male's, 7, draws the middle warmth, whose red is the palette's own
 * (`src/render/planCat.test.ts`).
 */
const SEEDS: CatSeeds = { calico: 100, orangeMale: 7 };

/** The size of every picture in pixels: 400 wide, shown about 200 CSS pixels wide. */
const SIZE = [400, 240] as const;

/**
 * The quality of the WebP encoder for the pictures of cats. Their
 * transparency is encoded without loss whatever the quality, and takes
 * about 4 KB of each; 0.5 keeps the builder's, the cross's and the genes'
 * pictures under 30 KB together (0.6 did not), and showed no artefact
 * when the pictures were looked at, 400 and 200 pixels wide. The genes
 * picture, only lines and flat colours, is smaller encoded without loss,
 * at 1.
 */
const CAT_QUALITY = 0.5;
const LINES_QUALITY = 1;

/** The part of the present cat's 520 × 420 artwork that holds the cat: x, y, width, height. */
const PRESENT_CROP = [66, 62, 444, 346] as const;

/** The part of the first cat's 440 × 460 artwork that holds the cat. */
const FIRST_CROP = [56, 18, 372, 432] as const;

/** The colours of the rungs, the base pairs; which is which carries no meaning. */
const RUNG_COLOURS = ["#E07A5F", "#3D85C6", "#F2C14E", "#6BAA75"] as const;

/** The base pairs of every helix, as indices of RUNG_COLOURS, top to bottom. */
const RUNGS = [0, 2, 1, 3, 2, 0, 1, 0, 3, 1, 2, 3] as const;

/**
 * The rung that differs between the helices of the genes picture, and
 * its colour in each: none is the colour of the rung above or below it.
 */
const CHANGED_RUNG = 6;
const CHANGED_COLOURS = [1, 2, 3] as const;

/** A number written with two decimals at most, for the markup. */
function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/**
 * A colour `#rrggbb` mixed halfway toward white, for the strand behind:
 * opaque, since a strand half transparent costs the transparency of the
 * picture more than a paler one.
 */
function paler(colour: string): string {
  const channels = [1, 3, 5].map((start) =>
    Math.round((Number.parseInt(colour.slice(start, start + 2), 16) + 255) / 2),
  );
  return `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * A double helix, upright: two strands that wind round each other, the
 * strand behind paler, and the rungs between them in their colours.
 * `rungs` gives the colour of each rung, top to bottom, spread over the
 * height away from the crossings of the strands.
 */
function helix(
  centre: number,
  top: number,
  height: number,
  radius: number,
  rungs: readonly string[],
  line: string,
): string {
  const turns = 2;
  const steps = 96;
  /** The phase at a height, and the x of each strand there. */
  const at = (t: number): [number, number, number] => {
    const phase = t * turns * 2 * Math.PI;
    const dx = radius * Math.sin(phase);
    return [top + t * height, centre + dx, centre - dx];
  };
  // A strand is in front while it goes from the left to the right, where
  // the cosine of its phase is positive, and behind on its way back; so
  // each strand is cut into pieces where it is farthest out, and each
  // piece is drawn in front or behind.
  const front: string[] = [];
  const back: string[] = [];
  for (const side of [1, -1]) {
    let piece: string[] = [];
    let inFront: boolean | null = null;
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const [y, x1, x2] = at(t);
      const point = `${n(side === 1 ? x1 : x2)},${n(y)}`;
      const nowInFront = side * Math.cos(t * turns * 2 * Math.PI) > 0;
      if (inFront !== null && nowInFront !== inFront) {
        piece.push(point);
        (inFront ? front : back).push(`M${piece.join("L")}`);
        piece = [];
      }
      piece.push(point);
      inFront = nowInFront;
    }
    (inFront === true ? front : back).push(`M${piece.join("L")}`);
  }
  const rungMarkup = rungs.map((colour, index) => {
    // Six rungs to a turn, none where the strands cross.
    const t = (index + 0.5) / rungs.length;
    const [y, x1, x2] = at(t);
    return `<line x1="${n(x1)}" y1="${n(y)}" x2="${n(x2)}" y2="${n(y)}" stroke="${colour}" stroke-width="5" stroke-linecap="round"/>`;
  });
  return [
    `<path d="${back.join("")}" fill="none" stroke="${paler(line)}" stroke-width="5" stroke-linecap="round"/>`,
    ...rungMarkup,
    `<path d="${front.join("")}" fill="none" stroke="${line}" stroke-width="6" stroke-linecap="round"/>`,
  ].join("");
}

/** An arrow pointing right, from x1 to x2 at height y. */
function arrow(x1: number, x2: number, y: number, line: string): string {
  const head = 14;
  return [
    `<path d="M${n(x1)},${n(y)}H${n(x2 - 4)}" stroke="${line}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
    `<path d="M${n(x2 - head)},${n(y - head)}L${n(x2)},${n(y)}L${n(x2 - head)},${n(y + head)}" stroke="${line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  ].join("");
}

/** A × of half-size `r` centred at (x, y). */
function cross(x: number, y: number, r: number, line: string): string {
  return `<path d="M${n(x - r)},${n(y - r)}L${n(x + r)},${n(y + r)}M${n(x + r)},${n(y - r)}L${n(x - r)},${n(y + r)}" stroke="${line}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
}

/** The colours of the rungs of a helix, with the changed rung given its own. */
function rungColours(changed: number | null): string[] {
  return RUNGS.map((colour, index) => {
    const chosen =
      RUNG_COLOURS[
        index === CHANGED_RUNG && changed !== null ? changed : colour
      ];
    if (chosen === undefined) {
      throw new Error(`no colour of rung ${String(changed)}`);
    }
    return chosen;
  });
}

interface PlansModule {
  readonly catPlans: typeof catPlans;
  readonly lineColour: typeof lineColour;
}

async function main(): Promise<void> {
  const { module } = await runnerImport<PlansModule>(
    join(import.meta.dirname, "plans.ts"),
    { configFile: false, root: ROOT, logLevel: "error" },
  );
  const plans = module.catPlans(SEEDS);
  const line = module.lineColour();
  const present = readFileSync(join(ROOT, "assets", "cat", "cat.svg"), {
    encoding: "utf8",
  });
  const first = execFileSync("git", ["show", "5b44e9b:assets/cat/cat.svg"], {
    cwd: ROOT,
    encoding: "utf8",
  });

  const [width, height] = SIZE;
  const middle = height / 2;
  const presentHeight = 206;
  const presentWidth = (presentHeight * PRESENT_CROP[2]) / PRESENT_CROP[3];
  const presentTop = (height - presentHeight) / 2;
  const helixHeight = 200;
  const helixTop = (height - helixHeight) / 2;
  const plain = rungColours(null);

  const builder: PicturePart[] = [
    {
      kind: "markup",
      markup: helix(40, helixTop, helixHeight, 26, plain, line),
    },
    { kind: "markup", markup: arrow(84, 134, middle, line) },
    {
      kind: "cat",
      artwork: present,
      plan: plans.calico,
      crop: PRESENT_CROP,
      box: [width - presentWidth, presentTop, presentWidth, presentHeight],
      mirrored: false,
    },
  ];
  const infer: PicturePart[] = [
    {
      kind: "cat",
      artwork: present,
      plan: plans.calico,
      crop: PRESENT_CROP,
      box: [0, presentTop, presentWidth, presentHeight],
      mirrored: true,
    },
    { kind: "markup", markup: arrow(width - 134, width - 84, middle, line) },
    {
      kind: "markup",
      markup: helix(width - 40, helixTop, helixHeight, 26, plain, line),
    },
  ];
  const firstHeight = 210;
  const firstWidth = (firstHeight * FIRST_CROP[2]) / FIRST_CROP[3];
  const firstTop = (height - firstHeight) / 2;
  const crossing: PicturePart[] = [
    {
      kind: "cat",
      artwork: first,
      plan: plans.blackFemale,
      crop: FIRST_CROP,
      box: [0, firstTop, firstWidth, firstHeight],
      mirrored: true,
    },
    {
      kind: "cat",
      artwork: first,
      plan: plans.orangeMale,
      crop: FIRST_CROP,
      box: [width - firstWidth, firstTop, firstWidth, firstHeight],
      mirrored: false,
    },
    { kind: "markup", markup: cross(width / 2, middle + 20, 11, line) },
  ];
  const genes: PicturePart[] = CHANGED_COLOURS.map((changed, index) => ({
    kind: "markup",
    markup: helix(
      width / 2 + (index - 1) * 110,
      helixTop,
      helixHeight,
      30,
      rungColours(changed),
      line,
    ),
  }));

  const pictures: Record<string, Picture> = {
    builder: { size: SIZE, parts: builder, quality: CAT_QUALITY },
    infer: { size: SIZE, parts: infer, quality: CAT_QUALITY },
    cross: { size: SIZE, parts: crossing, quality: CAT_QUALITY },
    genes: { size: SIZE, parts: genes, quality: LINES_QUALITY },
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
