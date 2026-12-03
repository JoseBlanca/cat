/**
 * The full run of the chain: `reactionNorm` on every canonical genotype of the
 * v1 loci, 1,312,200 autosomal genotypes times the eight canonical
 * combinations of complement and O alleles, 10,497,600 in all, with the
 * properties of the spec's section 4, "Over many genotypes"
 * (`docs/specs/core/genotype-and-reaction-norm.md`), and with each step's
 * facts checked against the coat. Since every genotype it enumerates is
 * canonical, `reactionNorm(canonical(g))` equals `reactionNorm(g)` is checked on
 * each one's reversal, every pair and the two X in the other order,
 * which `canonical` turns back into it. At every locus, `hiddenBy` of
 * `allelesInView` is checked too (`docs/specs/core/inference.md`,
 * section 2). And the genotype finder's tables: for every genotype, each
 * question's answers and each locus's hiding equal those of the
 * genotype's combination of classes in its table, so they depend on the
 * genotype only through the units the table declares (`inference.md`,
 * section 4, "Every answer against every genotype"); and the finder
 * against brute force, every path of the tree of G′ over every
 * combination of classes, each explanation the product of its sets at
 * every point (`finderBruteForce.ts`), and the finder's state, its next
 * question, its look-ahead, its pictures and its kept lists checked
 * against it (`finderChecks.ts`). It takes minutes,
 * so it is a script of its own, run before a release, and not part of
 * `npm test`, which samples 100,000 genotypes instead.
 *
 * Run with `npm run test:full`. It exits with an error at the first
 * genotype that breaks a property, and prints the genotype.
 */

import { deepStrictEqual } from "node:assert/strict";
import { arch, cpus } from "node:os";
import {
  type Autosomes,
  canonical,
  type Genotype,
  type SexChromosomes,
} from "../src/core/genotype.ts";
import {
  type AlleleOf,
  ALLELES,
  type Alleles,
  type AutosomalLocus,
  LOCI,
  type LocusId,
} from "../src/core/loci.ts";
import {
  type AlleleInView,
  allelesInView,
  type ReactionNorm,
  reactionNorm,
} from "../src/core/reactionNorm.ts";
import {
  catAnswers,
  combinationOf,
  hidingOfView,
  makePiece,
  QUESTIONS,
  TABLE_PIECES,
  tableAnswers,
  tableHiding,
  type Tables,
  tablesFrom,
} from "../src/core/inference.ts";
import { checkFinder } from "./finderChecks.ts";

/** 3⁷ × 6 × 10 × 10 canonical autosomal genotypes, times 8 X combinations. */
const EXPECTED_GENOTYPES = 10_497_600;

/**
 * The white coats among them: W in 4 of the 10 KIT pairs, plus c/c, 1 of
 * the 10 C pairs, in the other 6: 0.4 + 0.6 × 0.1 = 46%.
 */
const EXPECTED_WHITE = 4_828_896;

const STEP_KINDS = [
  "kit",
  "albino",
  "orange",
  "pigments",
  "pattern",
  "patternVisibility",
  "silver",
  "colourpoint",
  "whiteSpotting",
  "hairLength",
  "eyes",
];

const STEP_LOCI = [
  ["KIT"],
  ["C"],
  ["O"],
  ["B", "D"],
  ["Ti", "T", "Sp"],
  ["A"],
  ["I", "A"],
  ["C"],
  ["KIT"],
  ["L"],
  ["C", "KIT"],
];

/** The pairs of a locus in order of dominance, each unordered pair once. */
function canonicalPairs<L extends AutosomalLocus>(
  locus: L,
): readonly Alleles<AlleleOf[L]>[] {
  const alleles = ALLELES[locus];
  return alleles.flatMap((first, i) =>
    alleles.slice(i).map((second): Alleles<AlleleOf[L]> => [first, second]),
  );
}

const PAIRS = {
  A: canonicalPairs("A"),
  B: canonicalPairs("B"),
  C: canonicalPairs("C"),
  D: canonicalPairs("D"),
  I: canonicalPairs("I"),
  T: canonicalPairs("T"),
  Ti: canonicalPairs("Ti"),
  Sp: canonicalPairs("Sp"),
  KIT: canonicalPairs("KIT"),
  L: canonicalPairs("L"),
} as const;

const SEX_CHROMOSOMES: readonly SexChromosomes[] = [
  { complement: "XY", x: [{ O: "O" }] },
  { complement: "XY", x: [{ O: "o" }] },
  ...(["XX", "XXY"] as const).flatMap((complement) => [
    { complement, x: [{ O: "O" }, { O: "O" }] } as const,
    { complement, x: [{ O: "O" }, { O: "o" }] } as const,
    { complement, x: [{ O: "o" }, { O: "o" }] } as const,
  ]),
];

/** Every canonical set of autosomes, one locus after another. */
function* everyAutosomes(): Generator<Autosomes> {
  for (const A of PAIRS.A)
    for (const B of PAIRS.B)
      for (const C of PAIRS.C)
        for (const D of PAIRS.D)
          for (const I of PAIRS.I)
            for (const T of PAIRS.T)
              for (const Ti of PAIRS.Ti)
                for (const Sp of PAIRS.Sp)
                  for (const KIT of PAIRS.KIT)
                    for (const L of PAIRS.L)
                      yield { A, B, C, D, I, T, Ti, Sp, KIT, L };
}

/**
 * The genotype with every pair, and the two X of a female or an XXY
 * cat, in the other order: not canonical wherever a pair is
 * heterozygous, so that `reactionNorm(canonical(g))` equals `reactionNorm(g)` is
 * checked on a genotype that `canonical` changes.
 */
function reversedOf({ autosomes, sexChromosomes }: Genotype): Genotype {
  const swap = <T>([first, second]: readonly [T, T]): [T, T] => [second, first];
  return {
    autosomes: {
      A: swap(autosomes.A),
      B: swap(autosomes.B),
      C: swap(autosomes.C),
      D: swap(autosomes.D),
      I: swap(autosomes.I),
      T: swap(autosomes.T),
      Ti: swap(autosomes.Ti),
      Sp: swap(autosomes.Sp),
      KIT: swap(autosomes.KIT),
      L: swap(autosomes.L),
    },
    sexChromosomes:
      sexChromosomes.complement === "XY"
        ? sexChromosomes
        : { complement: sexChromosomes.complement, x: swap(sexChromosomes.x) },
  };
}

/**
 * Throws when a step's facts are not the coat's, or, for a white coat,
 * those of the colour it hides; when the pattern step's classes do not
 * give its pattern by the rule of the spec's section 3, step 5; or when
 * the TYR class is albino other than on c/c.
 */
function stepsAgreeWithTheCoat(genotype: Genotype, norm: ReactionNorm): void {
  const { coat, eyes, complement, steps } = norm;
  const colour = coat.kind === "white" ? coat.hidden : coat;
  const tyr = coat.kind === "white" ? coat.hidden.tyr : coat.tyr;
  const isCC =
    genotype.autosomes.C[0] === "c" && genotype.autosomes.C[1] === "c";
  if (coat.kind === "white") {
    const causes = [
      ...(steps[0].stops ? ["kit"] : []),
      ...(steps[1].stops ? ["albino"] : []),
    ];
    deepStrictEqual(coat.causes, causes);
  }
  deepStrictEqual(steps[1].stops, isCC);
  deepStrictEqual(steps[2].complement, complement);
  deepStrictEqual(steps[2].orange, colour.orange.kind);
  deepStrictEqual(steps[3].eumelanin, colour.eumelanin);
  deepStrictEqual(steps[3].dilute, colour.dilute);
  const { pattern, ti, t, sp } = steps[4];
  deepStrictEqual(pattern, colour.pattern);
  const byRule =
    ti !== "none" ? ti : t === "mackerel" && sp === "spotted" ? "spotted" : t;
  deepStrictEqual(pattern, byRule);
  deepStrictEqual(steps[5].agouti, colour.agouti);
  deepStrictEqual(steps[5].hasOrangeArea, colour.orange.kind !== "none");
  deepStrictEqual(steps[6].silver, colour.silver);
  deepStrictEqual(steps[7].tyr, tyr);
  deepStrictEqual(tyr === "albino", isCC);
  deepStrictEqual(steps[8].whiteSpotting, colour.whiteSpotting);
  deepStrictEqual(steps[9].longHair, coat.longHair);
  deepStrictEqual(steps[10].eyes, eyes);
}

/**
 * Throws when a step's alleles are not the canonical pair of each locus
 * it read, and, for O, the alleles of the X chromosomes in canonical
 * order. The genotype is canonical, so its pairs are those.
 */
function stepsCarryTheirAlleles(
  { autosomes, sexChromosomes }: Genotype,
  norm: ReactionNorm,
): void {
  for (const step of norm.steps) {
    deepStrictEqual(
      step.alleles,
      Object.fromEntries(
        step.loci.map((locus) => [
          locus,
          locus === "O" ? sexChromosomes.x.map((x) => x.O) : autosomes[locus],
        ]),
      ),
    );
  }
}

/**
 * Throws when `hiddenBy` of an allele is not empty exactly when the
 * allele shows everywhere, or is hidden by dominance and by no other
 * rule, which is when another allele of its locus shows everywhere,
 * since every other rule hides every allele of a locus; or when it names
 * `kit` or `albino` outside a white coat of that cause, or a rule of an
 * area outside a coloured coat.
 */
function hiddenByHoldsItsProperty(
  norm: ReactionNorm,
  views: readonly (readonly AlleleInView<LocusId>[])[],
): void {
  const { coat } = norm;
  const causes: readonly string[] = coat.kind === "white" ? coat.causes : [];
  for (const [index, locus] of LOCI.entries()) {
    const inView = views[index] ?? [];
    const showsEverywhere = inView.some(
      ({ shows, hiddenIn }) => shows && hiddenIn === null,
    );
    for (const { allele, hiddenBy } of inView) {
      deepStrictEqual(
        hiddenBy.length === 0,
        showsEverywhere,
        `hiddenBy of ${allele} at ${locus}`,
      );
      for (const cause of hiddenBy) {
        deepStrictEqual(
          cause === "kit" || cause === "albino"
            ? causes.includes(cause)
            : coat.kind === "coloured",
          true,
          `the cause ${cause} of ${allele} at ${locus}`,
        );
      }
    }
  }
}

/**
 * Throws when a question's answers or a locus's hiding, read from the
 * genotype's reaction norm, are not those of its combination in the
 * finder's tables. The same answers and hidings are one object, so `!==`
 * finds a difference, and `deepStrictEqual` names it.
 */
function answersAgreeWithTheTables(
  genotype: Genotype,
  norm: ReactionNorm,
  views: readonly (readonly AlleleInView<LocusId>[])[],
): void {
  const combination = combinationOf(genotype);
  const answers = catAnswers(norm);
  for (const question of QUESTIONS) {
    const fromTable = tableAnswers(tables, question, combination);
    if (answers[question] !== fromTable) {
      deepStrictEqual(answers[question], fromTable, `answers to ${question}`);
    }
  }
  for (const [index, locus] of LOCI.entries()) {
    const hiding = hidingOfView(views[index] ?? []);
    const fromTable = tableHiding(tables, locus, combination);
    if (hiding !== fromTable) {
      deepStrictEqual(hiding, fromTable, `the hiding of ${locus}`);
    }
  }
}

/**
 * Whether the genotype's coat is white. Throws, naming the genotype, when
 * it breaks a property of section 4.
 */
function check(genotype: Genotype): boolean {
  try {
    const norm = reactionNorm(genotype);
    const { steps } = norm;
    const stops = steps[0].stops || steps[1].stops;
    const hidden = steps.map((_, index) => index >= 2 && index <= 8 && stops);
    deepStrictEqual(
      steps.map((step) => step.kind),
      STEP_KINDS,
    );
    deepStrictEqual(
      steps.map((step) => step.loci),
      STEP_LOCI,
    );
    deepStrictEqual(norm.coat.kind === "white", stops);
    deepStrictEqual(
      steps.map((step) => step.hidden),
      hidden,
    );
    deepStrictEqual(reactionNorm(genotype), norm);
    const reversed = reversedOf(genotype);
    deepStrictEqual(canonical(reversed), genotype);
    deepStrictEqual(reactionNorm(reversed), norm);
    stepsAgreeWithTheCoat(genotype, norm);
    stepsCarryTheirAlleles(genotype, norm);
    const views = LOCI.map((locus) => allelesInView(norm, locus));
    hiddenByHoldsItsProperty(norm, views);
    answersAgreeWithTheTables(genotype, norm, views);
    return norm.coat.kind === "white";
  } catch (error) {
    throw new Error(`full run: fails on ${JSON.stringify(genotype)}`, {
      cause: error,
    });
  }
}

/**
 * The finder's tables, made piece by piece as the page makes them, with
 * the time of each piece and of all; twice, the first cold.
 */
function timedTables(): { tables: Tables; text: string } {
  const start = performance.now();
  let longest = { ms: 0, id: "" };
  const results = TABLE_PIECES.map((piece) => {
    const pieceStart = performance.now();
    const result = makePiece(piece);
    const ms = performance.now() - pieceStart;
    if (ms > longest.ms) longest = { ms, id: piece.id };
    return result;
  });
  const made = tablesFrom(results);
  const ms = performance.now() - start;
  return {
    tables: made,
    text: `${String(TABLE_PIECES.length)} pieces in ${ms.toFixed(1)} ms, the longest ${longest.ms.toFixed(1)} ms (${longest.id})`,
  };
}

const cold = timedTables();
const warm = timedTables();
const tables = warm.tables;

const checks = checkFinder(tables);
const { tree } = checks;
console.log(
  `finder tree of G′: ${String(tree.points)} points, ${String(tree.paths)} paths of at most ${String(tree.longest)} answers; the walk and the checks of the state at every point, with ${String(checks.keptLists)} kept lists, in ${checks.seconds.toFixed(1)} s`,
);
console.log(
  `points under each answer the design did not measure: ${JSON.stringify(tree.under)}`,
);
deepStrictEqual(
  tree.notProduct,
  0,
  `finder tree: at ${String(tree.notProduct)} points an explanation is not the product of its sets; the first after ${JSON.stringify(tree.firstNotProduct)}`,
);
deepStrictEqual(
  tree.outOfOrder,
  0,
  `finder tree: ${String(tree.outOfOrder)} points whose answers are not in the order of G′`,
);
deepStrictEqual(
  [...checks.failures],
  [],
  "finder tree: the finder's state differs from the brute force",
);
console.log(`finder tables, cold: ${cold.text}`);
console.log(`finder tables, warm: ${warm.text}`);

const start = performance.now();
let numGenotypes = 0;
let numWhite = 0;
for (const autosomes of everyAutosomes()) {
  for (const sexChromosomes of SEX_CHROMOSOMES) {
    numGenotypes += 1;
    if (check({ autosomes, sexChromosomes })) {
      numWhite += 1;
    }
  }
}
const seconds = (performance.now() - start) / 1000;

deepStrictEqual(
  numGenotypes,
  EXPECTED_GENOTYPES,
  `full run: ${String(numGenotypes)} genotypes enumerated, expected ${String(EXPECTED_GENOTYPES)}`,
);
deepStrictEqual(
  numWhite,
  EXPECTED_WHITE,
  `full run: ${String(numWhite)} white coats, expected ${String(EXPECTED_WHITE)}`,
);

const machine = `${cpus()[0]?.model ?? "unknown CPU"} ${arch()}`;
console.log(
  `full run: ${String(numGenotypes)} genotypes, ${String(numWhite)} white, all properties hold; the finder's answers and hidings are those of the tables; every explanation of the tree of G′ is the product of its sets, and the finder's state is the brute force's at every point`,
);
console.log(`${seconds.toFixed(1)} s on ${machine}, Node ${process.version}`);
