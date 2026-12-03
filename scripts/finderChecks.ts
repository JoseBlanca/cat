/**
 * The finder's state against the brute force of `finderBruteForce.ts`
 * (`docs/specs/core/inference.md`, section 4): at every point of the tree
 * of G′,
 * - the sets of each explanation equal those found by filtering every
 *   combination with the answers kept;
 * - the next question and the answers it offers are the brute force's,
 *   so no offered answer is a dead end;
 * - a unit is `notYetAsked` exactly when some point below changes its
 *   genotypes, whether it is hidden, or drops its explanation, the full
 *   search, and it names the question that search finds;
 * - every picture's genotype is a cat still possible that gives its
 *   answer, at a seed that draws it, and so is the last screen's cat for
 *   every answer kept about chance;
 * and, at one point in `SAMPLE`, every list `withAnswer` makes from it,
 * with any offered answer of any question kept, is itself a point and
 * holds the answer it was given.
 */

import {
  type Answer,
  catAnswers,
  combinationOf,
  explanationSets,
  infer,
  type Inference,
  MERGED,
  QUESTIONS,
  questionAt,
  type Tables,
  withAnswer,
} from "../src/core/inference.ts";
import type { Genotype } from "../src/core/genotype.ts";
import { phenotype } from "../src/core/phenotype.ts";
import { reactionNorm } from "../src/core/reactionNorm.ts";
import {
  COATS,
  indexOfCombination,
  NUM_REPORT_UNITS,
  type Point,
  type TreeResult,
  walkFinderTree,
} from "./finderBruteForce.ts";

/** One point in this many has its kept lists checked: each check runs `withAnswer` some 20 times. */
const SAMPLE = 97;

/** What the checks found. */
export interface ChecksResult {
  readonly tree: TreeResult;
  /** The failures of each check, by its name, with the first answers that fail it. */
  readonly failures: ReadonlyMap<string, { count: number; first: string }>;
  /** The kept lists checked. */
  readonly keptLists: number;
  /** The seconds of the walk with its checks, and of the kept lists. */
  readonly seconds: number;
}

/** The answers as one line: "white.notWhite sex.female". */
function keyOf(answers: readonly Answer[]): string {
  return answers.map((a) => `${a.question}.${a.answer}`).join(" ");
}

/** Whether a sorted list holds a value. */
function holds(list: Int32Array, value: number): boolean {
  let low = 0;
  let high = list.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const found = list[middle] ?? -1;
    if (found === value) return true;
    if (found < value) low = middle + 1;
    else high = middle - 1;
  }
  return false;
}

/**
 * Whether a cat drawn at a seed gives an answer, read from its phenotype
 * where chance draws it: the eyes under W and the amount of white.
 */
function drawsAnswer(
  genotype: Genotype,
  seed: number,
  answer: Answer,
): boolean {
  const norm = reactionNorm(genotype);
  const gives: readonly string[] = catAnswers(norm)[answer.question].answers;
  if (answer.answer === "cannotTell") return true;
  const cat = phenotype(norm, { seed });
  if (answer.question === "eyes" && cat.eyes.kind === "drawnUnderW") {
    return cat.eyes.outcome === answer.answer;
  }
  if (
    answer.question === "whiteSpotting" &&
    cat.white.kind === "graded" &&
    ["little", "half", "mostly"].includes(answer.answer)
  ) {
    const amount = { low: "little", bicolour: "half", high: "mostly" }[
      cat.white.nameClass
    ];
    return amount === answer.answer;
  }
  const merged: Readonly<Partial<Record<string, readonly string[]>>> =
    MERGED[answer.question];
  const pictures = merged[answer.answer] ?? [answer.answer];
  return pictures.some((picture) => gives.includes(picture));
}

/** Walks the tree and checks the finder's state at each point. */
export function checkFinder(tables: Tables): ChecksResult {
  const start = performance.now();
  const failures = new Map<string, { count: number; first: string }>();
  const fail = (
    check: string,
    answers: readonly Answer[],
    detail = "",
  ): void => {
    const found = failures.get(check);
    if (found === undefined) {
      failures.set(check, { count: 1, first: `${keyOf(answers)} ${detail}` });
    } else {
      found.count += 1;
    }
  };
  const points = new Set<string>();
  const sampled: (readonly Answer[])[] = [];

  const atPoint = (point: Point): void => {
    const { answers, list, sets, next, changedBelow, named } = point;
    points.add(keyOf(answers));
    if (points.size % SAMPLE === 0) sampled.push(answers);
    const result: Inference = infer(answers, tables);

    // The sets of each explanation.
    const held = explanationSets(answers, tables);
    const coats = COATS.filter((_, c) =>
      Array.from({ length: 11 }, (_u, u) => sets[c * 11 + u] ?? 0).every(
        (bits) => bits !== 0,
      ),
    );
    const sameSets =
      held.length === coats.length &&
      held.every(
        (e, i) =>
          e.coat === coats[i] &&
          e.sets.every(
            (bits, u) => bits === sets[COATS.indexOf(e.coat) * 11 + u],
          ),
      );
    if (!sameSets) fail("sets", answers);

    // The next question and what it offers.
    const offered: readonly string[] = result.next?.offered ?? [];
    if (
      (result.next?.question ?? null) !== (next?.question ?? null) ||
      offered.join() !== (next?.offered ?? []).join()
    ) {
      fail(
        "next",
        answers,
        `${String(result.next?.question)} ${offered.join()}`,
      );
    }

    // Not yet asked, against the full search.
    for (const explanation of result.explanations) {
      const c = COATS.indexOf(explanation.coat);
      explanation.units.forEach((report, r) => {
        const notYetAsked = report.state.kind === "notYetAsked";
        const below = (changedBelow[c * NUM_REPORT_UNITS + r] ?? 0) !== 0;
        if (notYetAsked !== below) {
          fail(
            "notYetAsked",
            answers,
            `${explanation.coat} ${report.unit}: ${report.state.kind}, ${below ? "changed below" : "never changed below"}`,
          );
        } else if (
          report.state.kind === "notYetAsked" &&
          QUESTIONS.indexOf(report.state.question) !==
            named[c * NUM_REPORT_UNITS + r]
        ) {
          fail(
            "named",
            answers,
            `${explanation.coat} ${report.unit}: ${report.state.question}, expected ${String(QUESTIONS[named[c * NUM_REPORT_UNITS + r] ?? 0])}`,
          );
        }
      });
    }

    // The pictures and the cat.
    if (
      (result.next?.pictures ?? []).some(
        (picture) =>
          result.next?.merged.some((merged) => merged === picture.answer) ===
          true,
      )
    ) {
      fail("mergedPicture", answers);
    }
    for (const picture of result.next?.pictures ?? []) {
      const answer = {
        question: result.next?.question,
        answer: picture.answer,
      };
      if (
        !holds(list, indexOfCombination(combinationOf(picture.genotype))) ||
        // An answer of the next question, built from it.
        !drawsAnswer(picture.genotype, picture.seed, answer as Answer)
      ) {
        fail("picture", answers, picture.answer);
      }
    }
    if (
      !holds(list, indexOfCombination(combinationOf(result.cat.genotype))) ||
      !answers.every((a) =>
        drawsAnswer(result.cat.genotype, result.cat.seed, a),
      )
    ) {
      fail("cat", answers);
    }
  };

  const tree = walkFinderTree(atPoint);

  // Every kept list a point, from a sample of the points.
  let keptLists = 0;
  for (const answers of sampled) {
    answers.forEach((kept) => {
      const asked = questionAt(answers, kept.question, tables);
      const options: readonly string[] = [...asked.offered, "cannotTell"];
      for (const option of options) {
        // An answer `questionAt` offers for that question.
        const answer = { question: kept.question, answer: option } as Answer;
        const changed = withAnswer(answers, answer, tables);
        keptLists += 1;
        if (!points.has(keyOf(changed)) || !changed.includes(answer)) {
          fail("keptList", answers, `${kept.question}.${option}`);
        }
      }
    });
  }
  return {
    tree,
    failures,
    keptLists,
    seconds: (performance.now() - start) / 1000,
  };
}
