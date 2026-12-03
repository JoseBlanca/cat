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
