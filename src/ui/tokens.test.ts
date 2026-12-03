/**
 * The tokens of `tokens.css` (css.md, "Contrast and colour"): the two
 * blocks of the dark theme declare the same values, and every pair of
 * colours the components use together has the contrast WCAG 2.2 asks at
 * level AA, in both themes, the outline of the cat against the stage
 * among them.
 */
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import palette from "../data/palette.json";

const CSS = readFileSync(new URL("tokens.css", import.meta.url), {
  encoding: "utf8",
});

/** The colour tokens declared in the block that starts with `opening`. */
function colours(opening: string): Map<string, string> {
  const start = CSS.indexOf(opening);
  if (start < 0) throw new Error(`tokens.css has no block ${opening}`);
  const end = CSS.indexOf("}", start);
  const block = CSS.slice(start, end);
  return new Map(
    [...block.matchAll(/(--color-[\w-]+):\s*(#[0-9a-f]{6});/gi)].map(
      ([, name, value]) => [name ?? "", (value ?? "").toLowerCase()],
    ),
  );
}

const LIGHT = colours(':root,\n[data-theme="light"] {');
const DARK_MEDIA = colours(':root:not([data-theme="light"]) {');
const DARK = colours(':root[data-theme="dark"] {');

/** The relative luminance of a colour `#rrggbb`, by the formula of WCAG. */
function luminance(hex: string): number {
  const channel = (offset: number): number => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** The contrast ratio of two colours, from 1 to 21. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

/** The pairs the components use, each with the least contrast it needs. */
const PAIRS: readonly [string, string, number][] = [
  // text on each ground it stands on
  ["--color-text", "--color-background", 4.5],
  ["--color-text", "--color-surface", 4.5],
  ["--color-text-muted", "--color-background", 4.5],
  ["--color-text-muted", "--color-surface", 4.5],
  ["--color-text-disabled", "--color-background", 4.5],
  ["--color-text", "--color-badge-variant", 4.5],
  ["--color-text", "--color-badge-gene", 4.5],
  ["--color-text", "--color-badge-mapped", 4.5],
  ["--color-text", "--color-badge-unknown", 4.5],
  ["--color-text", "--color-alert", 4.5],
  // the blocks of the genotype editor: their headings, the text of their
  // rows, and the border and focus ring of the menus on them
  ...["complement", "pigment", "pattern", "white", "hair"].flatMap(
    (block): [string, string, number][] => [
      ["--color-text", `--color-block-${block}`, 4.5],
      ["--color-text-muted", `--color-block-${block}`, 4.5],
      ["--color-border", `--color-block-${block}`, 3],
      ["--color-focus", `--color-block-${block}`, 3],
    ],
  ),
  // links, in the accent
  ["--color-accent", "--color-background", 4.5],
  ["--color-accent", "--color-surface", 4.5],
  ["--color-accent", "--color-alert", 4.5],
  // the label of a button on the accent
  ["--color-on-accent", "--color-accent", 4.5],
  // the parts of a control, and the focus ring
  ["--color-border", "--color-background", 3],
  ["--color-border", "--color-surface", 3],
  ["--color-accent", "--color-surface", 3],
  ["--color-focus", "--color-background", 3],
  ["--color-focus", "--color-surface", 3],
  ["--color-focus", "--color-alert", 3],
  // the focus ring of a small cat of the builder's row, on the stage
  ["--color-focus-stage", "--color-stage", 3],
  // the disabled text told apart from the text
  ["--color-text-disabled", "--color-text", 3],
  // a locus hidden in the diagram of the gene pages' index: its label, a
  // link, its gene and its state on the darkest stripe of its hatching,
  // and its dashed border on the box (diagram.md, section 7)
  ["--color-accent", "--color-hatch", 4.5],
  ["--color-text", "--color-hatch", 4.5],
  ["--color-text-muted", "--color-hatch", 4.5],
  ["--color-border", "--color-hatch", 3],
  // the link "what the marks mean" in KIT's stage of that diagram
  ["--color-accent", "--color-block-white", 4.5],
  // what the home page draws on the light panel of its pictures: the
  // strands, the arrows, the × and the rungs, each a graphic part
  ...["line", "line-back", "rung-1", "rung-2", "rung-3", "rung-4"].map(
    (part): [string, string, number] => [
      `--color-art-${part}`,
      "--color-picture-panel",
      3,
    ],
  ),
];

describe("tokens.css", () => {
  test("the two blocks of the dark theme declare the same colours", () => {
    expect(DARK.size).toBeGreaterThan(10);
    expect([...DARK_MEDIA]).toEqual([...DARK]);
  });

  test("the dark theme redefines every colour of the light one", () => {
    expect([...DARK.keys()].toSorted()).toEqual([...LIGHT.keys()].toSorted());
  });

  test.each([
    ["light", LIGHT],
    ["dark", DARK],
  ] as const)(
    "in the %s theme, every pair used together has its contrast",
    (_, theme) => {
      for (const [foreground, background, least] of PAIRS) {
        const a = theme.get(foreground);
        const b = theme.get(background);
        expect(a, foreground).toBeDefined();
        expect(b, background).toBeDefined();
        expect(
          contrast(a ?? "", b ?? ""),
          `${foreground} on ${background}`,
        ).toBeGreaterThanOrEqual(least);
      }
    },
  );

  test.each([
    ["light", LIGHT],
    ["dark", DARK],
  ] as const)(
    "in the %s theme, the cat's outline keeps 3:1 against the stage",
    (_, theme) => {
      const stage = theme.get("--color-stage") ?? "";
      expect(
        contrast(palette.artwork.outline.value.toLowerCase(), stage),
      ).toBeGreaterThanOrEqual(3);
    },
  );

  test("the contrast of black on white is 21 and of a colour on itself 1", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#777777")).toBe(1);
  });
});
