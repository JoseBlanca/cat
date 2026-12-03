/**
 * The genotype finder's times in Node (`docs/plans/genotype-finder.md`,
 * work package 3, deliverable 4): the tables, each piece and all of them,
 * cold, as the first thing the process does, and warm; and a click,
 * `withAnswer` then `infer`, at each answer of the eleven worked paths of
 * the design, section 5, and of two paths of "I can't tell"; and `infer`
 * of no answers, which the page runs once the tables are made. The design's limits are 25 ms for the tables in
 * Node, about 5 ms a piece, and 0.2 to 1.2 ms a click; on the built site a
 * frame or a click over 50 ms in Chromium slowed six times sends the
 * design back (its section 8).
 *
 * Run with `node --import ./scripts/jsonImports.ts scripts/finderTimings.ts [runs]`,
 * 5 runs by default; each click is the median of the runs.
 */

import { arch, cpus } from "node:os";
import {
  type Answer,
  infer,
  makePiece,
  TABLE_PIECES,
  type Tables,
  tablesFrom,
  withAnswer,
} from "../src/core/inference.ts";

const runs = Number(process.argv[2] ?? "5");

/** The tables made piece by piece, with the time of each piece and of all. */
function timedTables(): { tables: Tables; pieces: number[]; all: number } {
  const start = performance.now();
  const pieces: number[] = [];
  const results = TABLE_PIECES.map((piece) => {
    const pieceStart = performance.now();
    const result = makePiece(piece);
    pieces.push(performance.now() - pieceStart);
    return result;
  });
  const tables = tablesFrom(results);
  return { tables, pieces, all: performance.now() - start };
}

const ms = (value: number): string => value.toFixed(2);

const median = (values: readonly number[]): number => {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
};

const cold = timedTables();
console.log(
  `tables, cold: ${ms(cold.all)} ms; pieces ${cold.pieces.map(ms).join(", ")}`,
);
let warm = timedTables();
for (let run = 1; run < runs; run += 1) warm = timedTables();
console.log(
  `tables, warm: ${ms(warm.all)} ms; pieces ${warm.pieces.map(ms).join(", ")}`,
);
TABLE_PIECES.forEach((piece, i) => {
  console.log(`  piece ${String(i + 1)}: ${piece.id}`);
});

const tables = warm.tables;

// The state the page shows once the tables are made: infer of no answers,
// cold, as the first call, then warm.
{
  const times: number[] = [];
  for (let run = 0; run <= runs; run += 1) {
    const start = performance.now();
    infer([], tables);
    times.push(performance.now() - start);
  }
  const [first = 0, ...rest] = times;
  console.log(
    `infer of no answers: ${ms(first)} ms cold, ${ms(median(rest))} ms warm`,
  );
}

/** An answer of the worked paths, written "question.answer". */
function parse(text: string): Answer {
  const [question = "", answer = ""] = text.split(".");
  // The worked paths below name only questions and answers of `ANSWERS`.
  return { question, answer } as Answer;
}

/** The eleven worked paths of the design, section 5. */
const PATHS: Readonly<Record<string, readonly string[]>> = {
  "white male, eyes not blue": [
    "white.white",
    "eyes.neitherBlue",
    "sex.male",
    "hair.short",
  ],
  "calico female": [
    "white.notWhite",
    "sex.female",
    "orange.patches",
    "points.full",
    "colour.black",
    "tabby.oneColour",
    "pattern.mackerel",
    "roots.notWhite",
    "whiteSpotting.half",
    "hair.short",
  ],
  "black male": [
    "white.notWhite",
    "sex.male",
    "orange.none",
    "points.full",
    "colour.black",
    "tabby.oneColour",
    "roots.notWhite",
    "whiteSpotting.none",
    "hair.short",
  ],
  "brown mackerel tabby female": [
    "white.notWhite",
    "sex.female",
    "orange.none",
    "points.full",
    "colour.black",
    "tabby.tabby",
    "pattern.mackerel",
    "roots.notWhite",
    "whiteSpotting.none",
    "hair.short",
  ],
  "seal point male": [
    "white.notWhite",
    "sex.male",
    "orange.none",
    "points.point",
    "colour.black",
    "tabby.oneColour",
    "roots.notWhite",
    "whiteSpotting.none",
    "hair.short",
  ],
  "silver blotched tabby with white, female": [
    "white.notWhite",
    "sex.female",
    "orange.none",
    "points.full",
    "colour.black",
    "tabby.tabby",
    "pattern.blotched",
    "roots.white",
    "whiteSpotting.half",
    "hair.short",
  ],
  "red male": [
    "white.notWhite",
    "sex.male",
    "orange.full",
    "points.full",
    "colour.red",
    "pattern.mackerel",
    "roots.notWhite",
    "whiteSpotting.none",
    "hair.short",
  ],
  "white female, blue eyes": [
    "white.white",
    "eyes.bothBlue",
    "sex.female",
    "hair.short",
  ],
  "albino male": ["white.white", "eyes.bothBlue", "sex.male", "hair.short"],
  "red silver tabby male": [
    "white.notWhite",
    "sex.male",
    "orange.full",
    "points.full",
    "colour.red",
    "pattern.mackerel",
    "roots.white",
    "whiteSpotting.none",
    "hair.short",
  ],
  "I can't tell to every question": [
    "white.cannotTell",
    "sex.cannotTell",
    "hair.cannotTell",
  ],
  "not white, then I can't tell to every question": [
    "white.notWhite",
    "sex.cannotTell",
    "orange.cannotTell",
    "points.cannotTell",
    "colour.cannotTell",
    "roots.cannotTell",
    "whiteSpotting.cannotTell",
    "hair.cannotTell",
  ],
  "tortoiseshell male": [
    "white.notWhite",
    "sex.male",
    "orange.patches",
    "points.full",
    "colour.black",
    "tabby.oneColour",
    "pattern.mackerel",
    "roots.notWhite",
    "whiteSpotting.none",
    "hair.short",
  ],
};

let longest = { ms: 0, where: "" };
for (const [name, path] of Object.entries(PATHS)) {
  const answers = path.map(parse);
  const clicks = answers.map(() => [] as number[]);
  for (let run = 0; run < runs; run += 1) {
    let list: readonly Answer[] = [];
    answers.forEach((answer, i) => {
      const start = performance.now();
      list = withAnswer(list, answer, tables);
      infer(list, tables);
      clicks[i]?.push(performance.now() - start);
    });
  }
  const medians = clicks.map(median);
  medians.forEach((value, i) => {
    if (value > longest.ms)
      longest = { ms: value, where: `${name}, ${path[i] ?? ""}` };
  });
  console.log(`${name}: ${medians.map(ms).join(" ")} ms`);
}
console.log(`the longest click: ${ms(longest.ms)} ms (${longest.where})`);
console.log(
  `${String(runs)} runs on ${cpus()[0]?.model ?? "unknown CPU"} ${arch()}, Node ${process.version}`,
);
