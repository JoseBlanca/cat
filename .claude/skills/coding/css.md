# CSS

How the styles of `src/ui` and `src/apps` are written. Read it before
writing or changing a style. The components are in `react.md`, beside
this file; the colours of the cat, which are not the page's, are in
`render.md`. The rules are popnei_web's, carried over on 1 December 2026.

The styles are plain CSS: the design tokens are custom properties in
`src/ui/tokens.css`, and each component has a CSS Module beside it.
There is no Tailwind, no Sass and no CSS in JavaScript.

## Which CSS the browsers have

The floor is popnei_web's until `docs/architecture.md` sets this
project's: Chrome and Edge 111, Firefox 115 and Safari 16.4. A feature a
browser lacks does not fail loudly: the rule, or the whole block, is
ignored, and the page looks broken only in that browser. The Playwright
tests run current engines, so nothing tests the floor; this table is the
check.

| feature | Chrome, Firefox, Safari | here |
|---|---|---|
| custom properties, grid, flex with `gap`, `clamp()`, `min()`, `max()`, `:is()`, `:where()`, `:focus-visible`, `aspect-ratio`, logical properties (`margin-inline`, `inset`), `prefers-color-scheme`, `prefers-reduced-motion`, `forced-colors`, `@supports selector()` | all at the floor | allowed |
| container queries, `@container`, `cqi` | 105, 110, 16 | allowed |
| media range syntax, `(width >= 40em)` | 104, 102, 16.4 | allowed |
| `dvh` and the other dynamic viewport units | 108, 101, 15.4 | allowed |
| `@layer` | 99, 97, 15.4 | allowed, and not needed while every style is a CSS Module of low and equal specificity; a style outside a layer wins over every layer, so if one is used, all the global CSS goes in layers |
| `color-mix()`, `oklch()` | `color-mix()` 111, 113, 16.2; `oklch()` 111, 113, 15.4 | allowed by the floor, and not used: a colour is written only in `tokens.css` or in the palette of the cat, and written out, since the tests of contrast read the values as they are written |
| nesting, `&` | 120, 117, 17.2 | **not used**. The build flattens it for the floor, but the flattened styles are seen only in the old browsers, which no test opens, so a mistake in them would go unseen |
| `:has()` | 105, 121, 15.4 | **not used** for anything that must work. A selector list that holds it is dropped whole where it is unknown. Where its absence is harmless it goes inside `@supports selector(:has(*))` |
| `subgrid` | 117, 71, 16 | only as an improvement over a layout that works without it |
| `light-dark()` | 123, 120, 17.5 | **not used**. The tokens hold every colour written out |
| relative colours, `rgb(from …)` | 122, 128, 18 | **not used** |
| `@property` | 85, 128, 16.4 | **not used** |
| `@scope`; `@starting-style`; `transition-behavior` | 118, 146, 26.4; 117, 129, 17.5; 117, 129, 17.4 | **not used** |
| `text-wrap: balance` | 114, 121, 17.5 | allowed: where it is missing the text wraps as usual |

The versions are those of MDN's browser compatibility data, 8.1.2, read
on 24 September 2026 for popnei_web. When the floor changes, this table
is revised first.

## The tokens

`src/ui/tokens.css` is the one place where a colour of the page, a
length of the spacing, a size of type, a radius or a duration is written
as a value. Every other file uses the tokens, so that a change of the
look is a change there, and the dark theme is the same tokens with other
values. The look of the site is not chosen yet; popnei_web's tokens of 16
October 2026, `/Users/jose/devel/popnei_web/src/ui/tokens.css`, are the
starting point, with these names:

```css
:root,
[data-theme="light"] {
  color-scheme: light dark;

  /* colours of the page: named by their role, never by their hue */
  --color-background: …;
  --color-surface: …;
  --color-text: …;
  --color-text-muted: …;
  --color-text-disabled: …;
  --color-border: …;
  --color-accent: …;
  --color-on-accent: …;
  --color-focus: …;
  /* the ground the cat stands on, and the badges of what is known */
  --color-stage: …;
  --color-badge-variant: …;
  --color-badge-gene: …;
  --color-badge-mapped: …;

  /* spacing: a scale of 0.25rem */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;

  /* type */
  --font-body: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.5rem;
  --leading-body: 1.5;
  --leading-heading: 1.25;

  /* shape, focus, size, motion */
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-full: 999rem;
  --focus-ring: 2px solid var(--color-focus);
  --focus-offset: 2px;
  --target-min: 1.5rem;
  --duration-fast: 120ms;
  --duration-base: 200ms;
}
```

- **Colours are named by their role**, `--color-text-muted`, not
  `--grey-600`. A component asks for the role; the theme decides the
  value.
- **The colours of the cat are not tokens.** They are the colours of fur,
  data of `src/data/palette.json`, the same in both themes, set on each
  cat as its own custom properties, `--ground`, `--pattern` and the
  others that `assets/cat/README.md` lists (`render.md`). A token never
  takes one of those names, so nothing in `tokens.css` reaches inside the
  cat, and nothing of the cat's is read by the page.
- **Lengths are in `rem`**, which follows the size of text the user set
  in the browser; a layout in `px` ignores it, and WCAG 1.4.4 asks for
  text that can be doubled. `px` is for borders and the focus ring, which
  should stay thin. Media queries are in `em`, which every browser
  resolves against the user's size.
- **No magic numbers.** A length in a component is a token, a
  `calc()` of tokens, `0`, `100%` or an `fr`. A value that is truly
  particular, the aspect ratio of the cat, is written with a comment that
  says where it comes from. A number repeated in two files is a missing
  token.

## Light and dark

The user's system chooses the theme, and the site offers a setting,
system, light or dark, that overrides it. The dark theme is the same
tokens redefined:

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
    --color-background: …;
    /* every colour of the light block, with its dark value */
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
  /* the same declarations as the block above */
}

:root[data-theme="light"] {
  color-scheme: light;
}
```

- **The dark values are written twice**, in the media query and under
  `[data-theme="dark"]`, because the floor lacks `light-dark()`, the one
  way to write them once. A test reads `tokens.css` and checks that the two
  blocks declare the same values, so that they cannot drift.
- **The setting is an attribute of `<html>`**, `data-theme`, absent for
  "system". It is kept in `localStorage`, and a few lines of script in the
  `<head>` of each page set it before the first paint, so that a user who
  chose dark does not see a white page flash. Reading `localStorage` can
  throw, in a private window among others, so the script catches that and
  keeps the system's theme. The same script sets `<html lang>` (`i18n.md`).
- **`color-scheme`** makes the browser draw its own parts, scrollbars and
  the native parts of form fields, in the same theme.
- A dark theme is not the light one inverted. Surfaces that sit higher
  are lighter, not darker; pure black and pure white are avoided, because
  their contrast is tiring to read; and every pair is measured again,
  since a colour that passes on white may fail on grey.
- **The stage, the ground behind the cat, is the one place where the
  theme meets the cat.** A white cat on a white page, or a black one on a
  dark page, would lose its edge. So the outline of the cat, a colour of
  its palette, keeps 3:1 against `--color-stage` in both themes (WCAG
  1.4.11, for the parts of a graphic needed to understand it), and a test
  checks the pair.

## CSS Modules

Each component has its styles in a module of the same name,
`RadioGroup.module.css` beside `RadioGroup.tsx`, imported as
`import styles from "./RadioGroup.module.css"`. Vite renames every class
to a name of its own, so a class of one component cannot reach another,
and a style can be changed while knowing every place it applies.

- **Only classes, in a module.** No element selectors, `button`, `p`,
  no ids, no `:global`. An element selector in a module reaches the
  elements of every child component, which is the leak the modules are
  there to stop.
- **Class names in camelCase**, `.stepList`, like the other names of the
  code, and named by what the element is, `.statusBadge`, not by how it
  looks, `.yellowBadge`, which is false after the next change of design.
- **A class is read as `classOf(styles, "stepList")`**, of
  `src/ui/classOf.ts`. Vite types a module as an object of any name, so
  the compiler cannot tell a class that is in the file from a misspelt
  one: `styles.stepList` is refused by `noPropertyAccessFromIndexSignature`
  of `configs.md`, and `styles["stepList"]` has the type
  `string | undefined`, which the `className` of React Aria's components
  does not take. `classOf` gives the class, and throws a defect for a
  name the module does not have, so a misspelt class fails the first
  drawing of its component rather than leaving the element with no
  style. Found by tasks 7.1 and 7.3 of popnei_web's walking skeleton.
- **Flat and short selectors**, a class, a class with a state,
  `.radio[data-selected]`, or a class inside a class of the same module.
  Specificity stays low and equal, so that the order in the file decides,
  and no `!important`, which would win over the user's own styles.
- **Words for a screen reader alone** take one class of the site for
  them, in `src/ui/widgets/`, never a copy of its rule in each component;
  popnei_web made eight copies one on 11 October 2026.
- **Global CSS is two files**: `tokens.css`, and `src/ui/base.css`,
  which holds a small reset, the styles of `body`, the default focus
  ring, and the `@font-face` if a typeface is chosen. Both are imported
  once, in the entry of each page.

## Layout

- **Grid for two dimensions**, the page, the cat beside its controls, a
  litter; **flex for one**, a row of buttons, a label and its control.
- **Space between siblings is `gap` on the parent**, not a margin on the
  child. A child with a margin carries its spacing into every place it is
  used; a gap belongs to the layout, which is where the spacing is
  decided. This is also why the widgets take no `className` (`react.md`).
- **Layouts bend, not break.** `repeat(auto-fill, minmax(…, 1fr))` and
  `flex-wrap` make a layout that fits the width it has, with a media
  query only where the structure of the page changes, the controls going
  under the cat on a phone. At 320 CSS px wide, which is a phone and also
  a desktop at 400% zoom, nothing scrolls sideways (WCAG 1.4.10).
- **No fixed widths or heights on anything that holds text.** A
  translation longer than the English, which Spanish usually is, or a
  user who enlarges the spacing of text, would see the text cut (WCAG
  1.4.12, `i18n.md`).
- **The cat** gets its size from CSS, a width from its container and the
  `aspect-ratio` of its `viewBox`; the drawing reads it and never sets
  it.
- **Logical properties**, `margin-inline`, `padding-block`, `inset`,
  where the direction is not physical, which costs nothing and is ready
  for a language written right to left.

## Styling the widgets of React Aria

The components of React Aria have no styles. They expose their state as
data attributes on the element they render, and the CSS selects on them
as it would on `:hover` or `:checked`:

```css
.radio {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--target-min);
}

.radio[data-selected] .indicator {
  border-color: var(--color-accent);
  background: var(--color-accent);
}

.radio[data-focus-visible] .indicator {
  outline: var(--focus-ring);
  outline-offset: var(--focus-offset);
}

.radio[data-disabled] {
  color: var(--color-text-disabled);
}
```

- **Data attributes first.** `[data-selected]`, `[data-focus-visible]`,
  `[data-hovered]`, `[data-pressed]`, `[data-disabled]`, `[data-invalid]`,
  `[data-open]`, `[data-expanded]`; each component's page lists its own.
- **`className` as a function**, which React Aria also accepts, only for
  what no attribute says.
- **`[data-hovered]` rather than `:hover`**, because React Aria sets it
  only for a mouse, and not after a tap, where `:hover` sticks on touch
  screens, the tablets of a class among them.
- **The variables React Aria gives** are used where they exist,
  `--trigger-width` on the popover of a `Select`.
- **Overlays animate with `[data-entering]` and `[data-exiting]`**, which
  React Aria sets for the length of the animation, and only under the
  rules of motion below.

## Focus

- **The focus ring is never removed.** `outline: none` appears only on
  the same rule that draws another ring. A keyboard user without a ring
  does not know where they are (WCAG 2.4.7).
- **`[data-focus-visible]` on the widgets of React Aria, `:focus-visible`
  on native elements**, links and the headings that take focus. Both show
  the ring for the keyboard and not after a click.
- **The ring is an `outline`**, 2px, with an offset, in `--color-focus`,
  which is at least 3:1 against the background in both themes. An outline
  is kept in the forced colours of Windows, where a `box-shadow` or a
  change of background is erased.
- **Nothing covers what has focus.** A header that sits over the page
  leaves room, `scroll-padding-block-start` on the scrolling element, so
  that a control reached by Tab is not hidden under it (WCAG 2.4.11).
- **What is fixed at the top stays short and wraps.** In popnei_web a
  fixed band whose height grew with an error covered the whole window at
  400% zoom, with its Close out of reach, and a row of it that did not
  wrap pushed a button 109 px past a window of 320 px (the reviews of 10
  and 12 October 2026). A line fixed at the top wraps, and one that can
  grow scrolls with the page; a line of words beside buttons is measured
  with its longest words, in both languages, before its breakpoint is
  chosen.

## Contrast and colour

The values of WCAG 2.2 at level AA, in both themes:

| what | against what is next to it | criterion |
|---|---|---|
| text | 4.5:1 | 1.4.3 |
| large text, 24px, or 18.66px bold | 3:1 | 1.4.3 |
| the parts of a control that show it is one, a border, a thumb, and its states | 3:1 | 1.4.11 |
| the outline of the cat against the stage | 3:1 | 1.4.11 |
| the focus ring | 3:1 | 1.4.11 |

- **A test computes the ratios** of the pairs of tokens that are used
  together, text on each ground it stands on, border and focus on theirs,
  the outline of the cat on the stage, in both themes, with the formula
  of WCAG, and fails below the limit. A pair is added to the test when a
  component starts to use it. It is a Vitest test in node,
  `src/ui/tokens.test.ts` (`testing.md`).
- **Colour is never the only sign** (WCAG 1.4.1), which matters most in
  an application about colours. A status badge has its words, a selected
  allele its state for assistive technology and a mark that is not only
  a colour, a disabled control its muted text. In the forced colours of
  Windows every background is erased, and what was colour alone is gone.
- **The cat's colours are its content**, not a sign: they are said in
  words by its name and its steps, which is what WCAG asks of an image.
- **The disabled state is exempt** from contrast in WCAG, but its text,
  `--color-text-disabled`, still has 4.5:1 against the background, so
  that a user can read what they cannot use and why; and it has 3:1
  against `--color-text`, so that the two states are told apart at a
  glance, as popnei_web's owner decided on 26 September 2026.

## Size of the targets

A control that a pointer or a finger aims at is at least 24 by 24 CSS px,
or has that much space around it clear of other targets (WCAG 2.5.8),
`--target-min`. Small targets are missed by users with a tremor and on
touch screens, and a class may use tablets.

## Motion

- Transitions are short, `--duration-fast` or `--duration-base`, and
  change colour or opacity, not the layout.
- **With reduced motion on, the durations are zero.** In `tokens.css`:

  ```css
  @media (prefers-reduced-motion: reduce) {
    :root {
      --duration-fast: 0ms;
      --duration-base: 0ms;
    }
  }
  ```

  Every transition takes its duration from a token, so this one rule
  covers them.
- Nothing moves by itself for more than five seconds unless the user can
  stop it (WCAG 2.2.2).

## Fonts

The first version uses the fonts of the system, `system-ui`: no file to
download, the look each platform's users know, and nothing to license. If
the owner chooses a typeface later, it is served by the site, with no
request to any other domain:

- `woff2` files in the repository, with the licence of the font, the OFL
  for most open fonts, beside them, and the glyphs of Spanish in them;
- declared in `base.css` with `@font-face` and `font-display: swap`, so
  that the text shows at once in the fallback and changes when the font
  arrives, instead of staying invisible;
- only the weights used, two at most, since each is a file.

Numbers in a table of ratios use `font-variant-numeric: tabular-nums`, so
that the digits of a column line up.

## When this file is wrong

No style existed when it was written, on 1 December 2026. The first
piece will try the tokens, the two themes, the switch of theme before
the first paint and the widgets wrapped. What proves wrong is corrected
here, with what showed it; the table of features is revised whenever the
floor of the browsers changes.

## Sources

- The css.md of popnei_web,
  `/Users/jose/devel/popnei_web/.claude/skills/coding/css.md`.
- MDN Web Docs and its browser compatibility data (the package
  `@mdn/browser-compat-data` 8.1.2, read on 24 September 2026) for the
  versions of the table of features.
- React Aria, react-aria.adobe.com, "Styling": the data attributes, the
  `className` function, the variables of the popover.
- WCAG 2.2, w3.org/TR/WCAG22, and its Understanding documents for 1.4.1,
  1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.12, 2.2.2, 2.4.7, 2.4.11 and 2.5.8.
- Vite, vite.dev, "Features: CSS Modules" and "Build Options".
