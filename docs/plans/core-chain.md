# Plan: the scaffold and the genetics core's chain

This piece builds the project's tooling and the first three modules of
the genetics core. Started 1 December 2026, on the branch `core-chain`,
in the worktree `.claude/worktrees/core-chain`.

**Note of 1 December 2026, after the piece.** The owner renamed the
concepts (`docs/architecture.md`, section 1). This plan is a record and
keeps the names it was built with; today they are:
- `resolve` in `resolve.ts`, and its `Phenotype`, are `reactionNorm` in
  `reactionNorm.ts` and its `ReactionNorm`, the reaction norm;
- `Karyotype`, and the field `karyotype` of `SexChromosomes`, are
  `Complement` and `complement`, the sex-chromosome complement;
- `realize` and its individual, named below as left out, are
  `phenotype` and the phenotype (`docs/specs/core/phenotype.md`);
- the spec is `docs/specs/core/genotype-and-reaction-norm.md`, renamed
  from `genotype-and-resolve.md`.

The code built here still has the old names until it is renamed.

## What it gives when it is done

No screen yet. When the piece is done:
- the project builds, type checks, lints and tests with the commands of
  `.claude/skills/coding/SKILL.md`, "Before the work is called done";
- a home page at `/cat_coat/` says the site's name in Spanish or
  English;
- `resolve` turns any genotype of the v1 loci into its phenotype and the
  eleven steps of its explanation, tested against the research and the
  domain spec.

Every later piece stands on it. The first screen, the builder, is the
next piece, and `docs/use-cases.md` is written with it, since a core
with no screen serves no use case directly.

Spec: [`docs/specs/core/genotype-and-reaction-norm.md`](../specs/core/genotype-and-reaction-norm.md),
approved on 1 December 2026. Architecture: `docs/architecture.md`,
sections 1 to 7, 10 and 11.

The building skill would call the chain "large", since a mistake in it
gives a wrong cat in cases no screen shows. It gets this short plan
rather than one of work packages, because its spec is already a full
module spec with literal test expectations, reviewed twice and approved.

## What it stands on

Nothing in `src/` exists. It reads:
- `docs/research/cat-coat-genetics-research.md`: sections 1.1 and 1.2
  for the loci; 2.1 to 2.3 for the chain; the reference list, `R1`
  onwards, for `sources.json`;
- the domain spec, `docs/specs/cat-coat-genetics-spec.md`: Locus
  reference, Phenotype naming;
- the skills `coding` (with `typescript.md`, `core.md`, `testing.md`,
  `configs.md`, `i18n.md`, `react.md`, `css.md`) and `writing`.

## Decisions taken for this piece

Decided by the owner on 1 December 2026, in the architecture's section
15: take `fast-check`, `jsdom`, `@axe-core/playwright` and
`@react-aria/optimize-locales-plugin`, and turn the React Compiler on
(`babel-plugin-react-compiler`, the package that implements it). With
the stack of the architecture's section 10, these are the whole list of
dependencies. Any other package is a stop.

Versions: exact, those `configs.md` lists from popnei_web where it lists
one, otherwise the current release on 1 December 2026, checked with
`npm view <name> version`.

## The phases

### Phase 1: the scaffold

Builds:
- `package.json` with the scripts of `configs.md`, `.npmrc` with
  `save-exact=true`, `package-lock.json`;
- the TypeScript, ESLint, Prettier, Vite, Vitest and Playwright
  configurations of `configs.md`. The TypeScript project of `src/core`
  has no DOM library, and the ESLint rules enforce the layer table of
  `coding/SKILL.md`;
- the pages: `index.html` only, the home page, with its entry
  `src/apps/home/main.tsx`. It shows the site's name from
  `src/data/i18n/shell.json` in the page's language. The language is
  read from `?lang=`, then from storage, then from the browser
  (`docs/architecture.md`, section 8). No switch yet: that comes with
  the builder;
- `.github/workflows/ci.yml`: on every push and pull request, the checks
  of the coding skill. On a push to `main`, it also publishes `dist/`
  to GitHub Pages (`docs/architecture.md`, section 7). The workflow is
  written but not run: the repository has no remote yet;
- one Playwright test: the home page loads under `/cat_coat/` in the
  three engines, with its title in English and, with `?lang=es`, in
  Spanish.

Checked: every command of "Before the work is called done" passes.

### Phase 2: the loci and the genotype

Builds, as the spec's sections 1 and 2 say:
- `src/core/loci.ts`: the allele arrays and types, `ALLELES`, the class
  tables of the spec's section 1;
- `src/core/genotype.ts`: `Pair`, `Alleles`, `Karyotype`, `Genotype` and
  its parts, `sexOf`, `canonical`, `wildType`, `sameGenotype`;
- `src/core/result.ts`, if `typescript.md` asks for it by then;
- `src/data/loci.json`: for each locus its gene, chromosome and position
  (research, section 6), inheritance, status and sources; for each
  allele its symbol and whether it is the wild type. Sp's dominance is
  marked assumed;
- `src/data/sources.json`: the research's references, by their ids.

Tests:
- every row of the class tables;
- `canonical` and `wildType`, as the spec's section 4 lists them;
- the ids of `loci.json` and of `loci.ts` are the same sets;
- every source named in `loci.json` exists in `sources.json`.

### Phase 3: the chain

Builds `src/core/resolve.ts` as the spec's section 3 says: `resolve`,
`areas`, and the types of the phenotype and the steps.

Tests, all those of the spec's section 4:
- the first test;
- the classes through `resolve`;
- the table of the research's rows;
- the domain spec's naming table at the level of the phenotype;
- the eight combinations of the X chromosomes, also under W;
- the property tests, with fast-check, 100,000 runs from a fixed seed.

Plus the full run of every canonical genotype, timed once and written
into "What was done". Its place follows the spec: every run if under a
minute, a script of its own otherwise.

## Left out

- `realize`, names, the cross, the link format, `rng.ts`: their own
  specs and pieces.
- The builder screen and `docs/use-cases.md`: the next piece.
- Publishing: the repository has no remote. A push is the owner's to
  order.

## What was done

### Phase 1, the scaffold

Commits `6e1ff8c` (scaffold and home page) and `897ea60` (CI). Checks:
format, typecheck and lint clean; Vitest 9/9; build 69.86 KB gzipped;
Playwright in Chromium and WebKit. Firefox does not launch on this Mac,
as `testing.md` records.

Different from the plan:
- **No React Compiler.** It needs `@babel/core` and a Babel plugin for
  Vite, which the owner has not approved. It goes in the report.
- **A playwright-core override.** `@axe-core/playwright` pulled in a
  newer Playwright that broke the type check.

Reviewed by `architecture`, `tests`, `i18n` and `browser`. Every finding
held. Fixed in `03c5f88`..`23eeb28`:
- the rule against one application importing another, rewritten as a
  small ESLint rule of our own, since a pattern could not express it;
- no JSX, `.tsx`, library or dynamic `import()` in the core or the
  drawing;
- no texts or palette in the core;
- the rule against text written in code, extended to `{}` forms, eight
  attributes and `toFixed`;
- the texts test refuses unknown tags, attributes and malformed
  placeholders;
- `?lang=` read like the browser's tags;
- e2e flows for the browser language, the stored choice, and a storage
  that throws;
- `typescript.md` lists the DOM APIs above the floor.

The lint rules are tested by a Vitest file that runs ESLint. Finding not
taken: `eslint-plugin-compat` would make the lint refuse APIs above the
floor, but it is a new dependency, so it goes to the owner.

### Phase 2, the loci and the genotype

Commits `3d9afd2`, `3843346` and `463e0bc`. Vitest 119/119. Reviewed by
`science` and `api`. Every finding held except one, which belongs to the
cross spec and is recorded in the spec's section 6 until that spec exists: a canonical genotype cannot be told
from a phased one. Fixed in `4dd1ab0`..`6889a57`:
- KIT's S/w<sup>g</sup> marked an assumed pair;
- R6 and R7 cited for C;
- I's 2009 interval "notLiftedOver" rather than "unverified";
- a table test of every position;
- the fourth status "unknown", for Sp, with the location fields checked
  against each other, and `inheritance` dropped as redundant;
- the chromosome pattern corrected;
- the class tables typed per locus;
- `Alleles` used throughout;
- unused exports removed.

Vitest 241/241 after the fixes. Documents brought into line: the
architecture's section 3, the badge texts of the writing skill, and the
spec's citation for S/w<sup>g</sup>.

The categories not yet sent (spec, errors, react, accessibility, bundle,
and tests and architecture over the core) go to one review of the whole
piece after phase 3, rather than reviewing the scaffold twice.

### Phase 3, the chain

Commit `6d50a77` builds `resolve`, `areas` and the types of the
phenotype and the steps; `2e4c883` adds `scripts/full-run.ts`
(`npm run test:full`).

Different from the spec, recorded here:
- **Class types reused.** `resolve.ts` reuses the class types of
  `loci.ts` where the values are the same: `Eumelanin = BClass`,
  `TyrClass = CClass`, `WhiteSpotting = Exclude<KitClass, "white">`,
  and the classes of Ti, T and Sp in the pattern step. `Silver` keeps
  its three values, since I's class has two.
- **`Alleles` is declared in `loci.ts`**, which uses it too.
- **Interfaces for plain shapes.** `WhiteCoat`, `Base` and `AlleleOf`
  are interfaces, as the lint requires; the spec's examples now match.

The full run: 100.7 s at first, then 119.5 s once the step facts and
the reversed pairs were checked too. It runs 10,497,600 genotypes and
finds 4,828,896 white coats, on an Apple M5 Pro with Node 26.13.1. It
is over a minute, so it is a script of its own.

Reviewed by `science` (no findings), `tests` and `spec`:
- **tests:** ten changes to `resolve.ts` that the suite let through,
  in seven findings. All now fail a named test, in `2161829`..`3e38742`;
  `resolve.ts` itself was right and is unchanged. Vitest 322/322.
- **spec:** the documents brought up to date. The CI workflow gets a job
  that runs the full run before a deploy.


### The review of the whole piece

After phase 3, the categories not yet sent went over the whole piece:
`spec`, `errors`, `api` (of the chain), `react`, `accessibility` and
`bundle`. The `science` review of the chain found nothing.

Taken and fixed, `a06bf55`..`ee42005`:
- **Spec:** a CI job runs the full run before any deploy.
- **Errors:**
  - the page has an error boundary, window listeners and an alert bar,
    with its own root and its words in both languages, linking to the
    repository's issues;
  - data errors name both fields that contradict each other;
  - the full run names the genotype that throws.
- **API**, a spec change decided by the session within the owner's
  delegation:
  - one field `tyr` for the TYR class;
  - patch sizes `small` and `large`;
  - a white coat typed by its cause;
  - the KIT pair of a white cat's eyes starts with W;
  - every step carries the canonical pairs of its loci;
  - named types for the hidden white spotting and the forced eye colours.
- **React:** the language is one store shared by both roots, with
  `setLanguage` rewriting the address (throttled, failures caught);
  "copied" is tied to the error count; the bar's root comes first.
- **Accessibility:** the English details are marked `lang="en"`; the
  alert's words come a moment after its region; the boundary keeps a
  `<main>`.
- **Bundle:** the build fails when React Aria's words in other
  languages reach it.

Not taken:
- **A landmark check with axe on a failed screen.** It needs a test
  hook, so the check is in jsdom instead.
- **Vite's `input` placement.** The reviewer suspected it is ignored;
  the bundle review showed that a missing page fails the build.

Decided by the session:
- Spanish addresses the reader as "tú".
- Errors are reported through the repository's GitHub issues.

Final checks at `ee42005`:
- format, typecheck and lint clean;
- Vitest 350/350;
- build 84.12 KB gzipped, with the locale check;
- Playwright 24/24 in Chromium and WebKit;
- the full run, 10,497,600 genotypes, all properties hold, 180 s on a
  loaded machine.

For the owner:
- **The React Compiler** needs `@babel/core` and a Babel plugin.
- **`eslint-plugin-compat`** would make the lint refuse browser APIs
  above the floor.
- **For the builder's plan:** check whether React shares a chunk with
  the application's code.
