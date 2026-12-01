# Plan: the scaffold and the genetics core's chain

This piece builds the project's tooling and the first three modules of
the genetics core. Started 1 December 2026, on the branch `core-chain`,
in the worktree `.claude/worktrees/core-chain`.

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

Spec: [`docs/specs/core/genotype-and-resolve.md`](../specs/core/genotype-and-resolve.md),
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

(Filled in as the phases are done.)
