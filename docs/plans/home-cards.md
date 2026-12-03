# Plan: the home page's cards

When it is done, the home page at `jblanca.net/cat/` shows three cards,
for the builder, the crosses and the gene pages. Each has a fixed
picture, a heading that is a link over the whole card, and a line, in
both languages and both themes. The finder's picture is made too, for
the finder's piece to use. Spec: `docs/specs/apps/home/cards.md`,
approved by the owner on 3 December 2026. Use case: the first moment
of every case of `docs/use-cases.md`. Written on 3 December 2026.

## What it stands on

- **As they are**: `src/render/planCat.ts` and `palette.ts`, the plan
  of the drawing of a cat and its colours; `src/data/palette.json`;
  `assets/cat/cat.svg`; the first cat, `git show 5b44e9b:assets/cat/cat.svg`,
  with the custom properties of its colours in its README of that
  commit; `src/ui/siteLinks.ts`; the shell and the language of
  `src/ui`.
- **Changed**: `src/apps/home/HomeApp.tsx` and its CSS;
  `src/data/i18n/home.json`; `e2e/home.spec.ts`; the screenshots'
  script, `e2e/screens.spec.ts`; `docs/architecture.md`, section 9 (a
  picture fetched by a page) and section 14 (the home page's load).
- **Added**: `tools/home-art/`, the script; `src/apps/home/pictures/`,
  four WebP files, `builder.webp`, `infer.webp`, `cross.webp`,
  `genes.webp`; a Vitest test of their size.

## The design

**How the pictures are made, with no new dependency.** The script runs
in Chromium through Playwright, which the project already has. It
composes each picture as one SVG, draws it on a canvas of 400 pixels
of width, and saves it with the canvas's own WebP encoder,
`canvas.toBlob(…, "image/webp", quality)`, which Chromium has. An
image library such as sharp would be a dependency, which is a stop for
the owner, and is not needed.

**The colours of the cats.** The present cat is drawn as the builder
draws it, through `planCat` and the palette, for the genotype of the
spec, so its colours and its patches are the builder's; a fixed seed
gives a fixed tortoiseshell pattern, and the seed is chosen for a
calico whose three colours all show on the visible side. The first cat
has no plan of drawing today: the script sets its custom properties of
colour to the palette's values for the two genotypes, black solid and
orange mackerel tabby, and shows the layers those genotypes need. Each
colour is read from `palette.json` by the script, never typed in.

**The cards.** The heading holds the link; the link's `::after` covers
the card, which is `position: relative`; the card is outlined when it
holds the focus (`:focus-within`), with the site's focus ring. The
picture is an `<img alt="">` with its `width` and `height`, so that
the card does not jump when it arrives, on a light panel of a fixed
colour in both themes. The pictures are imported by the page, so Vite
names them by their content; a picture under Vite's limit for inlining,
4 KB, would be put inside the script instead, which is checked in the
build.

## The phases

1. **The pictures.** The script and the four pictures, each at most
   12 KB and 400 pixels wide, the three shown at most 30 KB together;
   the Vitest test of the sizes. Seen: each picture opened and looked
   at, at its size and at half of it.
2. **The cards.** The page, its CSS, the words of the spec with
   `home.*.link` renamed `home.*.title`, the end-to-end test of
   section 5 of the spec, the screenshots of the states of section 2 in
   both languages and both themes at 1280 and 320 pixels, section 9 and
   14 of the architecture. The home page's first load measured against
   125 KB. Seen in Chromium and WebKit.

## Left out

The finder's card, its words and its link, which task 4.3 of
`docs/plans/genotype-finder.md` adds; that plan is changed on its
branch to say so, with the words of section 4 of the spec.

## What was done

On 3 December 2026. The owner approved the spec the same day, then
changed after seeing the first pictures: sitting cats in every card, a
soft shadow on the cards, the headings "De los genes al gato" / "From
genes to cat" (and the finder's "Del gato a los genes"), the genes
line "Los genes, su ADN, sus alelos y sus interacciones", the site's
name "Genética gatuna" / "Cat genetics" on every page, and the
helices, arrows and × drawn by the page, the images holding the cats
alone. Each change went into the spec first.

Phase 1, `89732bf` to `db60d25`, and phase 2, `961cdd4` to `88f5804`:
the WebP images are encoded by Chromium's canvas through Playwright,
with no new dependency; the cats come from `planCat` and the palette,
the calico with seed 102 and the first, sitting cat's patches made by
the builder's own function; the cross's two cats are one file, smaller
than two; a picture that fails is removed, since Chromium draws a
broken-image icon otherwise.

The review sent accessibility, ux, browser, react with i18n, and spec
with tests; bundle and errors were covered by them (the load measured
by two reviewers, the failed picture tried in both browsers). Eleven
findings held, fixed in `2a470d2` to `1fa2988` and by the session in
the specs: the panel kept in forced colours; the focus ring on the
keyboard alone, drawn on the link's `::after`, since `:has()` is newer
than Firefox 115; the drawings capped at 260 CSS pixels with the cats
at twice that, sharp on a phone; one column or three, never two and
one; a failed cat leaving the empty panel; tests that each card shows
its own picture, that the panel and the shadow are there, and that the
drawn cats have the spec's genotypes; the builder's and genes' specs
brought to the new name and keys. Not taken: the card's line cannot be
selected with the mouse under the stretched link, the spec's choice.

After the fixes: `npm test`, 1,394 passed; Chromium and WebKit, 482
passed and 6 skipped; the images 9,652 bytes (builder), 13,598
(cross), 9,494 (finder, in no page); the home page's first load 116.05
KB gzipped, against 125. Seen in Chromium and WebKit, in both
languages and both themes, at 1280, 600 and 320 pixels; Firefox does
not launch on the owner's Mac.
