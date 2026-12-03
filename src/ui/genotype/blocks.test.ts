import { describe, expect, test } from "vitest";
import { LOCUS_ORDER } from "../../core/loci.ts";
import { LOCUS_BLOCKS } from "./blocks.ts";

describe("the blocks of the genotype editor", () => {
  test("hold every locus once, in the core's order of the editor", () => {
    expect(LOCUS_BLOCKS.flatMap((block) => block.loci)).toEqual(LOCUS_ORDER);
  });
});
