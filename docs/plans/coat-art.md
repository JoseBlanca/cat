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

- **Specs and plan** (2 December 2026): `7ae2532` phenotype, `e519669`
  plan-cat, `d56cae5` builder screen, `0318969` gene pages, `15b938f`
  architecture, `d88e151` this plan, `2e44531` the long-haired white
  may lie up to 2 points above the short one (session's decision).
- **Phase 1, the warmth**: `fb7713f` core, `947ad7d` data test,
  `3222f9a` render, builder, gene pages (seed 7 by default, twelve
  chosen seeds chosen again), `9a26ea2` the Playwright flows. Colours
  of levels 1 and 5 matched by eye to the two reference photographs the
  owner chose; the photographs are not in the repository.
- **Phase 2, the map**: `58a6c8c` and `9371a00`. Thresholds 8, 15, 28,
  38, 49, 58, 63, 68, 78, 89 hundredths. Smoothing the edge further was
  measured and dropped: a blur after the threshold drew 2.6% to 4.9%
  half-white in WebKit 26.6 (twice Chromium's width), a gentler slope a
  grey ring on the legs; the note is in `gen.py`.
- **Checks**: format, lint, typecheck, 966 unit tests, `test:full`
  (10,497,600 genotypes, all properties hold), Playwright Chromium and
  WebKit 300 passed and 4 skipped; Firefox not run (does not launch on
  this Mac). The builder's first load is 183.3 KB gzipped at level 9.
- **After the render review** (2 December 2026): `3200b74` specs,
  `f70dc79` artwork (the belly whitens with the upper legs from grade
  2; grade 1 paws and a chest locket; a van's back keeps a patch deeper
  than a stripe until grade 10; thresholds 10, 18, 22, 34, 50, 59, 65,
  73, 85, 92), `438e4a7` Why? names what the seed sets in this cat and
  grade 1's description, then the flows. The reference photographs are
  not committed. Builder, genes and gene-panel flows: 264 passed and 4
  skipped in Chromium and WebKit; 970 unit tests.
- **Not yet**: the code review of the `code-review` skill; the screens
  seen in a running browser in both languages and themes beyond the
  flows; the owner's approval of the pictures,
  `screens/coat-art-compare.html`.
