# Plan: the warmth of the coat, and white that runs from chest to belly

This piece changes how the cat is drawn, as the owner decided on 2
December 2026. The white spotting of S runs from the chest along the
belly and down the legs without a break, where today a calico of grade
3 (O/o a/a S/w<sup>+</sup>, seed 1) shows a coloured band across its
belly and an S/w<sup>+</sup> cat a thin white strip. The warmth of the
coat, from a cool grey-brown to a warm rufous tone, is drawn by the
seed, so the builder's row of four other cats shows for the wild type
too. It serves the cases B1 and B2 of
[`docs/use-cases.md`](../use-cases.md). Its specs are the amendments of
2 December 2026 to [`phenotype.md`](../specs/core/phenotype.md) ("The
warmth of the coat"), [`plan-cat.md`](../specs/render/plan-cat.md)
(sections 2, 3, 5 and 7), the builder's
[`screen.md`](../specs/apps/builder/screen.md) (sections 7 and 9, "The
warmth of the coat") and [`gene-pages.md`](../specs/data/gene-pages.md)
(section 1, "The warmth of the coat"). Written on 2 December 2026, on
the branch `coat-art`, in `.claude/worktrees/coat-art`.

## What it stands on

- **Changed in `src/core`**: `rng.ts`, a purpose `"warmth"`;
  `phenotype.ts` and `phenotypeData.ts`, the draw of the level and its
  weights in `phenotype.json`, version 2.
- **Changed in `src/render`**: `palette.ts`, rows of five colours for
  the tan, the red and the cream, in `palette.json`, version 4;
  `planCat.ts`, the colours of the level and the seeded part
  `"warmth"`.
- **Changed in `src/ui` and `src/apps`**: `describeCat.ts` and its
  texts, a field for the warmth; the builder's `catNotes.ts` and
  `otherCats.ts`, the note and the part of a small cat's name; the
  gene pages' `data.ts` (`seedOf`, the seed 7) and `CatFigure.tsx` (no
  chance line for the warmth), and the seeds of
  `src/data/genePages/*.json` that do not draw warmth 3.
- **The artwork**: the map of the white in `tools/cat-art/gen.py`, then
  `assets/cat/cat.svg` and `preview.html` generated again, and the
  threshold table of `palette.json` calibrated again by the Playwright
  test of the calibration.
- **Research**: section 7, problem 12 (rufism is polygenic); section
  2.1, row 7 (silver acts more strongly on phaeomelanin).

## The design

`Phenotype` gains `warmth: { kind: "none" } | { kind: "drawn"; level:
1 | 2 | 3 | 4 | 5; certainty: "illustrative" }`, the one field that
crosses from `src/core` to `src/render`. The core gives a level, never a
colour, so invariant 1 holds; `planCat` maps the level to the colours of
the palette. The stream `"warmth"` is new and independent, so for a seed
already drawn the grade of white, the eyes and the patches stay as they
were; what changes for an existing seed is the colour of the ground and
the orange (unchanged at warmth 3), and, with the new map, the shape of
the white of every graded cat. Five levels and not a continuous value,
so that a screen reader can name the warmth of a small cat and a gene
page can hold it equal in every cat.

## The phases

1. **The warmth**, test first: the core's draw and its tests; the
   palette's rows and `planCat`; the description, the note, the small
   cat's part; the gene pages' seeds; the Playwright flows whose first
   cat now has a row.
2. **The map of the white**, in the generator: one region from paws to
   chest at every grade, smoother edge; `cat.svg` generated again; the
   threshold table calibrated again in Chromium and WebKit;
   `architecture.md`, section 9, and section 14 with the sizes.
3. **The pictures for the owner**: before and after, side by side, in
   `screens/coat-art-compare.html`: the wild type at several warmths, a
   silver tabby, an orange tabby, an S/w<sup>+</sup> bicolour, an S/S
   van, a calico and a W/w<sup>+</sup> white.

## What is left out

- Tarnish, the warm tinge of some silvers: left out by the domain spec.
- A warmth for the colourpoint's pale body beyond what its tan gives.

## What was done

(Filled in as the work goes.)
