# The categories of a code review

A reviewer reads the section for its category, the files of the `coding`
skill it names, and the spec, the plan and the use case it was given. The
rules are in the `coding` skill with their reasons and are not repeated
here. What is here is what to look for, the evidence a finding needs, and
what is not a finding.

For every category, a finding has a place, a file and a line or a
screenshot and a state; what is wrong; and evidence that someone else
can repeat: a command and its output, a sequence of actions in the
browser and what happened, a line of a spec, a section of the research.
What could not be shown is reported as a suspicion, with what would
settle it. Style that Prettier and ESLint settle is never a finding.

## spec

Does the code do what the spec of the piece, its plan and its use case
say?

- Go through the spec part by part. For each statement find the code
  that makes it true and the test that would fail if it stopped being
  true. A statement with no code, or with code and no test, is a
  finding.
- The defaults: the genotype a screen opens with, the registry of the
  names, the alleles a locus offers. A default that the code gives
  otherwise than the spec shows a student a sound looking cat that is
  not the one the lesson was written for.
- Run the cases. The worked examples of the spec and two or three of
  your own: a white cat, a male at O, an XXY cat, a cross with a locus
  that does not segregate.
- Look for what the code does that the spec does not say: a default, an
  option, a step skipped. Each is a gap of the spec or a defect of the
  code, and the finding says which.

Evidence: the statement of the spec and the line that contradicts it, or
what the screen shows and what the spec says it should. Not a finding:
what the spec leaves open and the code settles in one of the ways the
spec allows.

## tests

Can each test fail, and are the numbers the change claims true?

- For every test of the change, break the code it guards and run it:
  swap two alleles in a dominance order, move a step of the chain, drop
  a key from one language, remove the `aria-label`. A test that still
  passes guards nothing. Before reporting one, show that your change did
  alter the behaviour.
- The expected values are literals from the spec, the domain spec or the
  research: a name of a naming table, a fraction worked by hand. A test
  that computes its expectation with the code under test is a finding.
- Fixtures that hide a defect: crosses where every locus segregates the
  same way, genotypes all wild type but one, a seed whose cat happens to
  have no patch on the edge of a leg, a text whose two languages are the
  same word.
- Playwright: a test that waits a fixed time and not for a state; that
  selects by CSS class where a role and a name exist; that runs in one
  engine where the plan says three; that runs in one language where the
  screen has two; that asserts that a cat appears and not that it is the
  right one.
- Every number that a comment, a test or the commit message gives about
  the change, how many tests, how many bytes, how many genotype classes,
  is computed again, not read again.
- Restore the code after each experiment and end with `git status`
  clean.

Evidence: the change you made, the command, and that it still passed.
Not a finding: a test that could be written more briefly.

## science

Is what the applications say about genetics true, and as sure as its
source? `.claude/skills/coding/core.md`, the research
`docs/research/cat-coat-genetics-research.md` and the domain spec
`docs/specs/cat-coat-genetics-spec.md`.

- Every claim of genetics the change adds or alters, in a text, a step
  of the explanation, a card, a badge, the help: find it in the section
  of the research its entry names. A claim with no source, a source that
  does not say it, or a claim stronger than its source, a frequency
  given as a rule, an explanation the research marks UNVERIFIED given as
  fact, is a finding.
- Where the research corrects the domain spec, the code follows the
  research: the order of the chain of section 2.3, the alleles of C and
  of KIT, the size of the W insertion, the Burmese not fixed for Ticked,
  the linkage of KIT with FGF5 and not with DKK4, the fertility of
  chimeric tortoiseshell males. A rule of the domain spec that the
  research corrected, still in the code, is a finding.
- The data of the loci: dominance orders, inheritance, status, against
  section 1.1 of the research, allele by allele.
- The names: take three genotypes the change reaches that its tests do
  not, work out their name by hand from section 3 of the research and the
  naming table of the registry, and compare with what the code gives.
- The ratios: take a cross the change reaches, work out its fractions
  with a Punnett square, by sex for O, and compare. A ratio drawn shown
  as exact is a finding.
- The notation, in both languages: gene symbols in italics, alleles with
  their superscripts as the research writes them, the same symbols in
  Spanish and in English.
- What a question of the research left to the owner is settled in the
  code without the owner's answer: a finding for the owner.

Evidence: the sentence or the value, and the section of the research
that contradicts it or that it lacks; the fraction worked by hand beside
the one the screen shows. Not a finding: a simplification the spec
decided and the screen says is one.

## state

Could the screen show a cat, a name, a step and a text that come from
two different choices of the user? `.claude/skills/coding/react.md`,
"What state goes where".

- What the user chose, the genotype with its sex chromosomes, the seed,
  the eye colour, the registry, is held once. A reaction norm, a
  phenotype, a name, a plan of the drawing or a list of
  steps kept in `useState`, in a ref or in a module, beside the choice it
  came from, is a finding: after the next change it shows the old one.
- A change made in an effect that watches a value, rather than in the
  handler of the action: the screen shows one frame of the state between,
  a male with two alleles at O, and the status region may announce it.
- A widget given `defaultValue` rather than `value`, which keeps its own
  copy and disagrees with the state after a preset is chosen.
- The same seed giving the same cat: a random number drawn outside the
  streams of `src/core/rng.ts`, a stream shared by two purposes, a draw
  that depends on the order of the renders.
- A link, if the architecture has one: does it give back the same
  choice, and does a change of language or theme keep the cat?

Evidence: the sequence of actions in the browser and the screenshot where
the two disagree, or the line and the sequence that would show it. Not a
finding: a value computed again on a render where it could have been
kept, unless it was measured to be slow; then it is `react`.

## errors

`.claude/skills/coding/typescript.md`, "Errors".

- For each way an input can be wrong, what does the user see? A link
  with an allele the locus does not have, a link of an older format, a
  seed that is not a number. The message says what happened and what to
  do, in the page's language.
- A data file that fails its check: is it found by a Vitest test before
  it ships, and is it a defect at run time, not an empty screen?
- The export: a canvas that the browser refuses, a size above 4,096
  pixels. Does the user learn why there is no file?
- A promise whose rejection nobody handles, a `catch` that drops the
  error or turns it into a default cat, an error boundary missing around
  a screen whose failure blanks the whole page.

Evidence: the input, the action, and a screenshot or the console. Not a
finding: an error that cannot happen, when you have shown why it
cannot.

## api

The TypeScript rules and the names of
`.claude/skills/coding/typescript.md`, and comments as
`.claude/skills/writing/SKILL.md` asks for them.

- Names: does each say what the value is, and is the same thing called
  the same in the data, the core, the drawing and the keys of the texts,
  with the names of the domain spec as the research corrected them?
- Types: `any`, a cast with `as` or a `!` that hides a case, a string
  where a union of its values belongs, an allele id that is a plain
  string, a `switch` over a union with no check that every case is
  handled.
- The reaction norm, the phenotype and the steps: a colour value or a sentence in what the
  core gives (`core.md`, "Pure, synchronous, and drawing-free").
- The format of a data file: a field added without its check in the
  reader, or without the test that reads every file.
- A number that changes what the user sees, hidden as a literal in the
  code rather than in the data or a named constant with its source.
- Dead code, the same rule in three places, a `TODO` with no issue.

Evidence: the line and what a reader would take it to mean. Not a
finding: a name you would choose differently that says the same.

## architecture

`docs/architecture.md`, and the table of the layers of
`.claude/skills/coding/SKILL.md`.

- The layers: `src/core` imports no drawing, no React, no library and
  touches no DOM; `src/render` imports no React; no application imports
  another. `grep` the imports.
- A rule of genetics written outside the core: an `if` on an allele in a
  screen or in the drawing, which the tests of the chain do not see.
- What the core gives is immutable: a push, a splice or an assignment
  into a reaction norm, a phenotype, a model or an offspring.
- A part two applications need, copied into both rather than moved to
  the layer it belongs to.
- The invariants of `docs/architecture.md`, each one the change touches.

Evidence: the import or the line, and the section it goes against. Not a
finding: a helper of `src/ui` used by one application alone.

## react

`.claude/skills/coding/react.md`, and "You Might Not Need an Effect" of
react.dev.

- An effect is for synchronizing with a system outside React: the focus,
  the status region, the language of `<html>`. An effect that computes a
  value from props or state, reacts to a user action that an event
  handler could handle, resets state when a prop changes, where a `key`
  would, or tells the parent of a change, is a finding.
- Every effect has the cleanup that undoes it, and doing it twice is
  harmless, since `StrictMode` runs it twice in development.
- Lists with the index as `key` where items can be reordered or removed,
  a context whose value is a new object on each render.
- The cat unmounted and mounted again on a change of the genotype, where
  its attributes should change.
- A widget of React Aria used directly rather than through its wrapper,
  or a hand-made one.

Evidence: the line, and the sequence that shows the bug, or for a cost
the number of renders or the milliseconds measured. Not a finding: a
`useMemo` or a `useCallback` that is missing where nothing was measured
to be slow.

## render

`.claude/skills/coding/render.md`.

- The layers: each kind of phenotype the change reaches shows the groups
  the plan says, and a step hidden by an earlier one draws nothing, not
  merely something covered: open the exported SVG of a white cat and
  look for a pattern in it.
- The masks: on both silhouettes, the short and the long hair, the point,
  the white and the patches stay inside the outline. Look at the
  screenshots of a long-haired calico pointed cat, if the chain allows
  one.
- The ids: draw two cats in one page and check that each mask and clip
  names its own cat's id.
- The colours: every value comes from `src/data/palette.json` through the
  plan, none is written in the code, none is left to the fallbacks of the
  artwork, and none comes from `tokens.css`.
- The ids and the custom properties the code names exist in
  `assets/cat/cat.svg`, as its README lists them.
- The seed: the same seed gives the same path data in the three engines;
  no `Math.random`, no function of `Math` an engine may round otherwise,
  between a seed and a shape.
- The export: no `var(` and no hidden layer left in the SVG, no `<foreignObject>`, the PNG of
  the size asked, refused above 4,096 pixels, the blob URL revoked.
- Nothing computed per pixel by our code: no canvas read, no image made
  in JavaScript. The filters of the artwork, the blurred maps and the
  threshold of the white, are the engine's to draw; check that the plan
  gives them the same threshold and seed in every engine, and look at
  the white of one cat in the three engines side by side.

Evidence: the screenshot and its state, the path data from two engines,
the exported file and the line of it. Not a finding: a shape of the
artwork you would draw otherwise; that is the owner's look.

## i18n

`.claude/skills/coding/i18n.md`, and "The text of the applications" of
the writing skill.

- Every text the change adds is in the data, in both languages, with the
  same placeholders and tags, and none is written in the code: a word in
  JSX, a literal `aria-label`, a string built in a variable.
- The two languages say the same thing, each as a teacher of that
  language would write it: a Spanish text that is a word-for-word
  translation, with English order or false friends, is a finding, and so
  is a term a Spanish textbook does not use.
- The keys the code builds from ids exist for every id: add a locus to
  a scratch copy of the model and see the test fail.
- Numbers through `Intl.NumberFormat` of the page's language, not
  `toFixed`; fractions from the core.
- `<html lang>`, the `<title>`, React Aria's `I18nProvider` and a name in
  another language wrapped with its `lang`.
- The screens in Spanish: nothing cut, overlapping or wrapping badly,
  at the narrow width too.
- A change of language that loses the cat, the seed or what was open.

Evidence: the entry or the line, the screenshot in the language that
breaks. Not a finding: a wording you would prefer that says the same in
good Spanish or English.

## accessibility

WCAG 2.2 at level AA, with `.claude/skills/coding/react.md` and
`css.md`. React Aria gives the roles, the keyboard and the focus of its
widgets, and what is left to check is what we add around them.

- The keyboard (2.1.1, 2.1.2, 2.4.3, 2.4.7). Walk every control of the
  screen with Tab, Shift+Tab, Enter, Space, the arrows and Escape, in
  Playwright, reading `document.activeElement` at each step. Every
  control is reached, in an order that follows the screen, its focus is
  visible, and nothing traps it. A dialog or a popover takes focus when
  it opens and gives it back when it closes.
- Focus not hidden (2.4.11): a focused element hidden under a fixed
  header or a popover.
- Names and roles (1.3.1, 3.3.2, 4.1.2): every control has a name that
  says what it is, an allele its symbol read sensibly, a button with an
  icon a text for it.
- The cat (1.1.1): `role="img"`, its name and its description in the
  page's language, and the steps of the explanation reachable as text.
- Status messages (4.1.3): the new name of the cat announced through the
  status region without taking the focus, once per action.
- Contrast (1.4.3, 1.4.11): the ratios of "Contrast and colour" in
  `css.md`, in both themes, computed from the tokens, the outline of the
  cat on the stage among them.
- Colour alone (1.4.1): a status badge, a selected allele, a class of a
  cross told apart only by colour.
- Target size (2.5.8): targets of 24 by 24 CSS pixels or spaced as the
  criterion allows.
- Zoom and reflow (1.4.4, 1.4.10): the page at 200% zoom and at 320 CSS
  pixels of width, in both languages.
- Headings and landmarks (1.3.1, 2.4.6): one `<h1>` per page, headings in
  order, `<main>` and `<nav>`.
- Language (3.1.1, 3.1.2): the page's `lang`, and a part in another
  language marked with its own.
- Motion: with reduced motion on, nothing animates that is not needed to
  understand it.

Evidence: the keys pressed and the element that had the focus, the two
colours and the ratio, the screenshot, or the output of the axe check
of `e2e/axe.ts`, which finds part of the problems and never proves their
absence. Not a finding: a criterion of level AAA; a pattern of React
Aria that follows the ARIA Authoring Practices, unless you show that it
fails in a browser.

## ux

The spec of the screen, its use case, and the writing skill's section on
the text of the applications. The reviewer looks at the screenshots of
every state, in both languages and themes, and at the running
application.

- Every state the screen spec lists is there and looks as it says: the
  first open, a masked choice and what the screen says about it, each
  kind of cat, an uncertain result with its mark, the narrow width, an
  error. A state missing from the screenshots is a finding, unless the
  plan said why.
- A choice that changes nothing visible says why: a student who picks
  b/b on a white cat and sees nothing change must learn that KIT hides
  it, not think the control is broken.
- The steps of the explanation follow the cat: a step for each locus
  that acts, in the order of the chain, the hidden ones under their
  heading.
- The words of the screen are those of the spec, the same thing named
  the same everywhere, in both languages.
- Numbers: fractions as fractions, percentages as the language writes
  them, a drawn ratio marked approximate.
- The status of each locus visible where the spec puts it.
- The light and the dark theme, and the narrow width: nothing cut,
  overlapping or unreadable; the cat's edge visible on the stage.

Evidence: the screenshot and its state, and the line of the spec. Not a
finding: a matter of taste that the spec does not decide. When the spec
is silent on something a student will stumble on, that is a finding about
the spec.

## browser

The floor is popnei_web's until `docs/architecture.md` sets this
project's: Chrome and Edge from 111, Firefox from 115, Safari from 16.4
on macOS and iOS. Playwright's WebKit is a recent WebKit, not Safari
16.4, so a test that passes there does not show that the floor works:
what the floor has is read in the compatibility table of MDN.

- Every browser API, CSS feature, SVG feature and syntax that the change
  uses: its first version in the three engines, against the floor. Vite
  lowers syntax to its `build.target` and does not add what an API
  lacks. The list of those easy to miss is in
  `.claude/skills/coding/typescript.md`, and the CSS allowed at the floor
  is the table of `css.md`. For SVG: a mask or a clip drawn otherwise in
  WebKit, a `paint-order`, a property set by CSS that an older Safari
  reads only as an attribute.
- The Playwright tests of the change pass in Chromium, Firefox and
  WebKit.
- Every file the site loads is served by the site, under `/cat_coat/`.
  `grep` for `http://`, `https://` and addresses starting with `/` in
  `src/`, the HTML and the CSS, and run the application with a listener
  on the requests of Playwright: a request to another origin, a font, a
  script, an analytics call, is a finding; an address with no base is a
  404 once deployed.
- What differs in Safari: a download made from a blob URL revoked too
  early, a canvas larger than iOS allows, `<foreignObject>` tainting the
  canvas of the export.

Evidence: the feature, its version from MDN and the floor, or the failing
run in one engine, or the request logged. Not a finding: a feature of
Baseline that every browser of the floor has.

## bundle

`docs/architecture.md`, its dependencies, and `.claude/skills/coding/render.md`
on the artwork.

- A dependency added to `package.json`: is it in `docs/architecture.md`?
  One that is not is a decision of the owner, and a finding until it is
  taken. A development dependency among the dependencies of the site.
- The size: the output of `npm run build` before and after, gzipped,
  for the files each page loads first. A class opens the page on one
  school network at once.
- The artwork: its size, whether a page loads the artwork it does not
  draw, whether the texts of an application are loaded by another's
  page.
- An import that pulls a whole library where a part is used, when the
  build shows it in the size.

Evidence: the two sizes, or the requests logged, or the line of
`package.json`. Not a finding: a dependency that `docs/architecture.md`
decided, at the size it was decided at.

## Sources

- The categories.md of popnei_web,
  `/Users/jose/devel/popnei_web/.claude/skills/code-review/categories.md`.
- W3C, "Web Content Accessibility Guidelines (WCAG) 2.2",
  w3.org/TR/WCAG22/, for the criteria by their numbers.
- React, "You Might Not Need an Effect",
  react.dev/learn/you-might-not-need-an-effect.
- MDN Web Docs, the browser compatibility tables of each feature,
  developer.mozilla.org, and web.dev/baseline for Baseline.
