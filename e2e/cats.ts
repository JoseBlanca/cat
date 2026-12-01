/**
 * The named cats of the plan-cat spec (section 7) and the states of the
 * builder's screen spec (section 3), as genotypes the flows set through
 * the editor: the complement, the alleles at O, and the autosomal pairs
 * that differ from the wild type.
 */
import type { Page } from "@playwright/test";
import type { Language } from "../src/ui/language.ts";
import { setComplement, setPair, setX } from "./builder.ts";

/** A genotype as the flows set it. */
export interface NamedCat {
  /** The name of the file of its screenshot, and of its test. */
  readonly name: string;
  /** The sex chromosomes. */
  readonly complement: "XX" | "XY" | "XXY";
  /** The alleles at O, one per X. */
  readonly x: readonly string[];
  /** The pairs that are not wild type, by locus. */
  readonly pairs: Readonly<Record<string, readonly [string, string]>>;
}

const MALE = { complement: "XY", x: ["o"] } as const;
const TORTIE = { complement: "XX", x: ["O", "o"] } as const;

/** The named cats of the plan-cat spec, in its order. */
export const NAMED_CATS: readonly NamedCat[] = [
  { name: "wild-type", ...MALE, pairs: {} },
  { name: "black-aa", ...MALE, pairs: { A: ["a", "a"] } },
  { name: "chocolate", ...MALE, pairs: { A: ["a", "a"], B: ["b", "b"] } },
  {
    name: "lilac",
    ...MALE,
    pairs: { A: ["a", "a"], B: ["b", "b"], D: ["d", "d"] },
  },
  { name: "red", complement: "XY", x: ["O"], pairs: {} },
  { name: "tortoiseshell", ...TORTIE, pairs: { A: ["a", "a"] } },
  {
    name: "calico",
    ...TORTIE,
    pairs: { A: ["a", "a"], KIT: ["S", "wwt"] },
  },
  { name: "van", ...MALE, pairs: { KIT: ["S", "S"] } },
  { name: "gloves", ...MALE, pairs: { KIT: ["wg", "wg"] } },
  { name: "seal-point", ...MALE, pairs: { A: ["a", "a"], C: ["cs", "cs"] } },
  {
    name: "blue-mink",
    ...MALE,
    pairs: { A: ["a", "a"], C: ["cb", "cs"], D: ["d", "d"] },
  },
  { name: "sepia", ...MALE, pairs: { A: ["a", "a"], C: ["cb", "cb"] } },
  { name: "silver-tabby", ...MALE, pairs: { I: ["I", "i"] } },
  { name: "black-smoke", ...MALE, pairs: { A: ["a", "a"], I: ["I", "i"] } },
  {
    name: "long-blotched",
    ...MALE,
    pairs: { T: ["tb", "tb"], L: ["l", "l"] },
  },
  { name: "spotted", ...MALE, pairs: { Sp: ["Sp", "Sp"] } },
  { name: "ticked", ...MALE, pairs: { Ti: ["TiA", "TiA"] } },
  { name: "ticked-residual", ...MALE, pairs: { Ti: ["TiA", "Tiwt"] } },
  { name: "white-W", ...MALE, pairs: { KIT: ["W", "wwt"] } },
  { name: "albino", ...MALE, pairs: { C: ["c", "c"] } },
  { name: "xxy-tortie", complement: "XXY", x: ["O", "o"], pairs: {} },
];

/** The states of the screen spec that are not among the named cats. */
export const STATE_CATS: readonly NamedCat[] = [
  {
    name: "white-W-cscs",
    ...MALE,
    pairs: { KIT: ["W", "wwt"], C: ["cs", "cs"] },
  },
  {
    name: "white-W-cbcs",
    ...MALE,
    pairs: { KIT: ["W", "wwt"], C: ["cb", "cs"] },
  },
  {
    name: "white-W-cbcb",
    ...MALE,
    pairs: { KIT: ["W", "wwt"], C: ["cb", "cb"] },
  },
  {
    name: "white-xxy",
    complement: "XXY",
    x: ["O", "o"],
    pairs: { KIT: ["W", "W"] },
  },
  {
    name: "calico-long-tabby",
    ...TORTIE,
    pairs: { KIT: ["S", "S"], L: ["l", "l"] },
  },
  { name: "smoke-tortie", ...TORTIE, pairs: { A: ["a", "a"], I: ["I", "I"] } },
  { name: "long-van", ...MALE, pairs: { KIT: ["S", "S"], L: ["l", "l"] } },
];

/** Sets a genotype through the editor: the complement, the X, then each pair. */
export async function setCat(
  page: Page,
  language: Language,
  cat: NamedCat,
): Promise<void> {
  await setComplement(page, language, cat.complement);
  await setX(page, language, cat.x);
  for (const [locus, [first, second]] of Object.entries(cat.pairs)) {
    await setPair(page, language, locus, first, second);
  }
}
