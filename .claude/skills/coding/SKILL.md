---
name: coding
description: How code is written in cat_coat, the static web applications that teach genetics with the coat of the cat, in TypeScript with React, React Aria and SVG, built by Vite with one page per application. Use it before writing or changing any code, test or data file of cat_coat. It covers the layers and what each may import, the order of the work, dependencies and the checks to run before the work is called done, and it points to typescript.md, the rules of the language and of errors that every session reads with it, and to the topic file of each part, core.md (the genetics), render.md (the drawing of the cat), i18n.md (the two languages), react.md, css.md, testing.md and configs.md, beside it.
---

# Coding

cat_coat has a genetics core shared by several applications, a drawing
of the cat, and the screens of each application. The layers, as the
owner planned them on 1 December 2026 and as `docs/architecture.md` will
settle them:

- `src/core`, plain TypeScript: the model of the loci and their alleles,
  the genotype, the chain that turns a genotype and a sex into a
  phenotype and the steps of its explanation, the names of the
  registries, the cross, and the seeded random generator. No DOM, no
  React, no colour, no text in a language.
- `src/data`, JSON and nothing else: the loci with their sources, the
  naming tables of each registry, the texts in Spanish and in English,
  the presets, the colours of the fur.
- `src/render`, the drawing: from a phenotype and a seed, the plan of
  the drawing, which layers of the artwork show, the value of each
  custom property, the geometry of the masks; and the export of the cat
  as SVG and PNG.
- `src/ui`, the React shared by the applications: the widgets, the shell
  of a page, the language and the theme, the text of a message with its
  notation, and the component that draws the cat.
- `src/apps/<app>/`, the screens of each application, the builder first,
  the cross and the problems later.
- `assets/cat/`, the artwork of the cat as SVG, drawn by hand.

`src/core` is where a mistake teaches something false: a name that does
not match the cat, a ratio a student will not find in their Punnett
square, a step of the explanation in the wrong order. So it is the part
held to the strictest rules and tested most, and it has no DOM, no React
and no clock, so that Vitest tests it alone.

Most of what follows is enforced by the compiler and the linter, whose
configuration is in `configs.md`, beside this file. A rule a tool
enforces is given here with its reason and not repeated in detail. The
prose is for what no tool catches.

## What to read

Every session reads this file and `typescript.md`, the rules of the
language, the names and the errors, which hold in every layer; and then
the topic file of the part the change is in:

| part | topic file |
|---|---|
| `src/core`, and the data of the loci, the names and the presets | `core.md`: the model, the chain, the names, the cross, the generator, the sources |
| `src/render`, `assets/cat/`, the component that draws the cat | `render.md`: the layers, the masks, the custom properties, the export |
| any text a user reads, `src/data/i18n/` | `i18n.md`: the two languages, the keys, the notation, the numbers |
| `src/ui`, `src/apps` | `react.md` and `css.md`: React, React Aria, the styles, accessibility |
| any test, or running the app | `testing.md`: Vitest, Playwright, the screens, the deployment |
| a configuration file | `configs.md` |

A change that crosses layers reads the file of each. Nearly every change
of a screen changes a text, so `i18n.md` is read with `react.md`.

## The layers and what each may import

| layer | may import | must not import |
|---|---|---|
| `src/core` | itself; the JSON of `src/data` but the texts and the colours | `src/render`, `src/ui`, `src/apps`, React, any library, `src/data/i18n/`, `src/data/palette.json` |
| `src/render` | itself; `src/core`; the JSON of `src/data`; `assets/cat/` | `src/ui`, `src/apps`, React, any library |
| `src/ui` | everything above; React; React Aria | `src/apps` |
| `src/apps/<app>` | everything above, and its own folder | another application's folder |

The reasons:

- **The core imports no drawing and no screen**, so that it runs in a
  test with no browser, and so that the genetics can be checked against
  the naming tables and the Punnett squares alone. That the core gives
  no colour and no word is what lets the look and the texts change
  without touching a test of the genetics.
- **The core may read the data**, which is JSON, has no behaviour and
  runs anywhere; it validates what it reads (`core.md`, "The data").
  Not the texts and not the palette, which would let a word or a colour
  into the core (`docs/architecture.md`, section 6).
- **The drawing knows nothing of React.** It takes a phenotype and a
  seed and gives a plan, and its export takes an element; `src/ui` joins
  it to the screen. So the plan of the drawing is tested in node, and
  the same drawing serves the builder, the litter of the cross and the
  problems.
- **No application imports another.** What two need moves to the layer
  it belongs to: the genetics to `src/core`, the drawing to
  `src/render`, a widget or the shell to `src/ui`. An import from one
  application to another makes the second a hidden part of the first,
  and its page loads both.

The ESLint configuration of `configs.md` turns each row into a
`no-restricted-imports` rule, so a wrong import fails the lint. The
TypeScript configuration checks `src/core` with no DOM library at all, so
a `document` or a `window` in the core fails the type check.

Imports are relative, with the `.ts` extension, `import { resolve } from
"./resolve.ts"`: the path shows the layer, which is what the lint
matches, and the extension is the name of the file, since nothing
compiles it to `.js` but Vite. There are no path aliases, `@/core`, which
would need the same setting in Vite, in TypeScript and in Vitest, and no
barrel files, an `index.ts` that re-exports a folder, which make cycles
easy and hide which module a name comes from.

## Before the code

Code is written from a phase of the plan of a piece, as the `building`
skill describes, from the use case it serves, and from its spec, revised
and approved, as the `writing-specs` skill describes. Read the phase, the
spec, the part of `docs/architecture.md` it stands on, and the sections
of the research the spec names.

When the spec does not say what should happen in a case, the choice is
not made in silence. A choice that is one of the stops of the `building`
skill, a question of genetics, a default, the format of a data file,
goes back to the coordinator, who asks the owner. A smaller one is made,
named in the commit message, and sent back in the subagent's report, so
that the coordinator writes it in the plan and the report.

## The order of the work

1. **The types first.** The shape of the data the step adds, the
   interfaces, the unions of states and of errors, the signatures of the
   functions, written and type checked before any body. In TypeScript the
   types are the design: a state that cannot be written in them cannot
   happen, and a reviewer reads them before the code.
2. **The test**, which fails before the change. To make it compile, the
   new function gets a body that returns a wrong value, the phenotype of
   the wild type, an empty array, `{ ok: false, ... }`, and does not
   throw. Run it and see it fail on the assertion. When a change cannot
   have such a test, a rename, a move, say so in the commit message.
3. **The code**, as small as the step asks for.
4. **The checks** at the end of this file, all of them, with their real
   output. A check that could not be run is reported as not run.
5. **The commit**, with the message the `writing` skill describes.

## Dependencies

A library is taken only when it is the established standard of its
field, or too large to be written by us, because each one is a future
upgrade, a possible break and a possible abandonment. The rule is
popnei_web's, as its owner set it on 24 September 2026.

- **A new dependency is the owner's decision**, runtime or development
  alike, and a transitive one that a new version of a dependency brings
  in counts too. Propose it with what it gives, why a few lines of ours do
  not, its user base, its maintainer, its size, and what it pulls in
  (`npm view <name> dependencies`), and wait. The decisions go into
  `docs/architecture.md`.
- **Decided by the owner on 1 December 2026**: TypeScript, React 19 and
  react-dom, React Aria Components, Vite with `@vitejs/plugin-react`,
  Vitest, Playwright, ESLint with `@eslint/js`, typescript-eslint and
  `eslint-plugin-react-hooks`, Prettier, and the types of React and of
  node. No D3 and no three.js for now; the chart of the cross simulator
  is a decision of its own (`designing` skill).
- **Used by popnei_web and proposed here, not yet taken**:
  `fast-check` for the property tests of the core, `jsdom` for the tests
  of the drawing that need a DOM, `@axe-core/playwright` for the checks
  of accessibility, and `@react-aria/optimize-locales-plugin`, which
  keeps React Aria's words in the two languages of the site alone
  (`testing.md` and `configs.md` say what each is for). The scaffold asks
  the owner for them.
- **No library for the texts.** The formatter of the messages, with its
  plurals and its notation of genetics, is a few dozen lines of ours
  over `Intl.PluralRules` and `Intl.NumberFormat`, which every browser
  of the floor has (`i18n.md`); a library of internationalisation is a
  decision of the owner if it ever proves short.
- **Versions are exact** in `package.json`, `"vite": "8.3.0"`, by
  `save-exact=true` in `.npmrc`: an upgrade is then a change someone made
  and a commit can name, not what the day of the install gave.
  TypeScript in particular does not follow semantic versioning, and a
  minor version can break the build. The versions are set when the
  project is scaffolded and written in `configs.md`; popnei_web's, which
  that file lists, are where they start.
- **`package-lock.json` is committed** and changes only with a change of
  `package.json`, in the same commit. The continuous integration installs
  with `npm ci`, which installs exactly the lockfile and fails when it
  does not match. A lockfile that changed with nothing in `package.json`
  is a mistake of the machine it came from, and is not committed.
- **Upgrades are commits of their own**, one library at a time, with the
  checks run, never mixed into a feature.

## Tools

Vite, TypeScript, ESLint and Prettier, their scripts and their
configuration are in `configs.md`; Vitest and Playwright in `testing.md`.
Vite removes the types of each file and does not check them, so a page
that runs in the development server can still have type errors, and the
type check is a command of its own.

## Before the work is called done

```
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

The scripts are those of `configs.md`: `prettier --check .`, `tsc -b`,
`eslint --max-warnings=0 .`, `vitest run`, `vite build`, and the build
followed by `playwright test` in the three engines. All of them run for
every change to the code or to the data; a change to documents alone
needs none. The build is in the list because it is what finds a page, an
asset or an import that the bundler cannot resolve under the base
`/cat_coat/`, which neither the type check nor the unit tests load. The
tests in a browser run for a change to `src/core` too, because the core
reaches the screens; `testing.md` says how. A change to a text runs them
too: the tests of `i18n.md` that every key exists in both languages are
Vitest tests.

A layer or a script that does not exist yet is reported as not there, not
as passed. Report what each command printed when it failed and that it
passed when it passed. `--fix` of ESLint and `--write` of Prettier change
files; their changes are looked at before they are committed.

## When this skill is wrong

No code existed when this was written, on 1 December 2026. The layers,
the configuration of `configs.md` and the commands above are to be tried
on the scaffold and the first piece, and this file is corrected by what
they show: a rule that proves too noisy is changed with the count of what
it flagged, and a command that is not the right one is corrected here.

## Sources

- The coding skill of popnei_web,
  `/Users/jose/devel/popnei_web/.claude/skills/coding/`, from which the
  rules of the language, the React, the CSS, the tests and the
  configuration were carried over on 1 December 2026.
- typed linting and the shared configurations of typescript-eslint:
  https://typescript-eslint.io/getting-started/typed-linting/ and
  https://typescript-eslint.io/users/configs/
- Vite, multi-page builds: https://vite.dev/guide/build
