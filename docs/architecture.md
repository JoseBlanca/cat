# Architecture of cat_coat

This document says how the cat_coat applications are built. It covers:
- the layers of the code and what each may import;
- how a genotype becomes the cat on the screen;
- the data files;
- how the pages are built and published;
- how the language and the cat a user chose are kept;
- the dependencies, and the browsers supported.

Every spec is written against it. It is the first design of the project,
written on 1 December 2026 before any code, from three sources:
- the domain spec, [`docs/specs/cat-coat-genetics-spec.md`](specs/cat-coat-genetics-spec.md);
- the research that corrected it, [`docs/research/cat-coat-genetics-research.md`](research/cat-coat-genetics-research.md);
- the decisions the owner took in conversation on 1 December 2026, each marked "decided by the owner" below.

State: **draft**, on the branch `design/architecture`, not yet reviewed
or approved.

cat_coat is a set of static web applications that teach genetics with
the coat of the domestic cat, in Spanish and in English. The first is
the **coat builder**: the user chooses two alleles at each locus and the
sex, and sees the cat drawn, its name, and the steps that explain how the
genotype gives that cat. Two more are planned:
- the **cross simulator**: two parents give the offspring ratios and a litter;
- the **problems**: genetics exercises for class.

They share one genetics core and one drawing of the cat.

## 1. The path from a genotype to the cat on the screen

Every application does the same thing at its centre: it turns a
genotype into a cat that can be named, explained and drawn. The
architecture is built around the four values on that path. Each is
plain data, and each is made from the one before by a pure function: a
function whose result depends only on its arguments, and that reads no
clock, no global and no page.

```
Genotype ──resolve──▶ Phenotype ──realize(seed)──▶ Individual ──planCat(seed)──▶ CatPlan ──▶ SVG on the page
                          │                            │
                          ├─ steps of the explanation   └─ name (naming table of a registry)
                          └─ class name (for grouping the offspring of a cross)
```

- **Genotype**: the alleles of one cat at every locus, and its sex
  chromosomes. Section 2 gives its shape.
- **Phenotype**: everything the genotype decides, and only that. For
  example: the coat is white because of KIT; the coat is a tortoiseshell
  of chocolate and red; the pattern is mackerel and visible; the cat has
  one copy of S, so it has some white. With the phenotype, `resolve`
  also gives the steps of the explanation. Each step is a kind of rule
  with its facts, `{ kind: "kitWhite", allele: "W", stops: true }`,
  never a sentence. `resolve` takes no seed: the same genotype always
  gives the same phenotype. That is the domain spec's first principle,
  "deterministic genetics" (Purpose and scope).
- **Individual**: one cat with that phenotype, with what the genotype
  leaves to chance drawn from a seed. The seed is a 32-bit integer the
  page shows, and the re-roll button changes it. Two traits are drawn:
  - the grade of white of a cat with S. The research says it is a
    "noisy, overlapping" function of the genotype (research, section
    4.5).
  - the colour of the eyes, when no locus forces it. Under W it is drawn
    with weights that depend on the genotype (research, section 2.1, row
    1). When no locus has a say, as for most coloured cats, the colour
    is the user's choice (domain spec, Colour palette, Eyes).

  `realize` lives in the core, because the name depends on the grade: a
  cat with S and grade 2 is a bicolour, and with grade 8 a van.
- **CatPlan**: which layers of the artwork show, the value of every
  colour, and the shapes of the tortoiseshell patches. `planCat` in
  `src/render` makes it from the individual, the seed and the palette
  (`.claude/skills/coding/render.md`). Where the patches fall is the
  drawing's business, not the genetics', so their geometry is drawn
  here, from the same seed.

The cross simulator uses the same path. It works on genotypes alone: it
makes the offspring genotypes and their probabilities (section 2, "The
cross"). It groups them by the **class name** of their phenotype, a name
made without the seed: "black and white", not "black van". The domain
spec asks that what is random in the drawing does not split a class of
offspring (Cross mode, Computing ratios, step 4). The kittens of its
litter are individuals, each with its own seed.

Why four values and not one function from genotype to drawing:
- **The genetics is tested alone.** The phenotype is checked against the
  naming table of the domain spec and the corrected rules of the
  research, with no browser.
- **The look changes without touching the genetics.** A colour tuned by
  eye changes no test of the chain.
- **The split mirrors the biology.** What the genotype fixes
  (phenotype), what varies between cats with the same genotype
  (individual) and how it is drawn (plan) are three different things.
  The builder can teach the difference. Variable expressivity is the
  white of two S/w+ siblings, one mitted and one bicolour.

The other option was the domain spec's sketch: a `resolve` that also
draws the grade of white and gives colour values. It is one function
fewer, but the name of a cat would change with its seed inside the
chain, the cross would need a special case to stop the grade from
splitting its classes, and a colour change would break the tests of the
genetics.

## 2. The genotype

Decided by the owner on 1 December 2026, after a discussion of the
options in TypeScript.

**One type per locus, whose values are its alleles.** In Python or
Rust this would be an enum. In TypeScript it is a union of string
literals, made from a constant array that also gives the list at run
time:

```ts
export const B_ALLELES = ["B", "b", "bl"] as const;   // in order of dominance
export type BAllele = (typeof B_ALLELES)[number];     // "B" | "b" | "bl"
```

TypeScript's `enum` is not used. It emits code, which the compiler
setting `erasableSyntaxOnly` refuses (`.claude/skills/coding/configs.md`).
And the data files hold plain strings, which a union of literals checks
directly.

**Allele ids are ASCII; the symbol is drawn apart.** An allele's id is
its symbol with the superscript run together, `"cs"`, `"tb"`, `"TiA"`,
and `"wt"` where the symbol is `+`. The id is what a data file, a link
and a test use, and it never changes. The symbol as a reader sees it,
c<sup>s</sup>, is made from the id by the texts
(`.claude/skills/coding/i18n.md`, "The notation").

**The sex chromosomes are their own structure.** O is the only locus of
the coat on the X chromosome (research, section 1.1). The X chromosomes
are therefore modelled as chromosomes, and the number of them follows
the karyotype, so that a male with two alleles at O cannot be written:

```ts
type XChromosome = { readonly O: OAllele };   // the X-linked loci; today only O

type SexChromosomes =
  | { readonly karyotype: "XX";  readonly x: readonly [XChromosome, XChromosome] }
  | { readonly karyotype: "XY";  readonly x: readonly [XChromosome] }
  | { readonly karyotype: "XXY"; readonly x: readonly [XChromosome, XChromosome] };

type Genotype = {
  readonly autosomes: { readonly A: Pair<AAllele>; readonly B: Pair<BAllele>; /* … one per autosomal locus */ };
  readonly sexChromosomes: SexChromosomes;
};
```

The sex is not stored, but read from the karyotype: a Y makes a male.
So the XXY tortoiseshell male needs no special case (domain spec, Edge
cases). The X chromosomes are also what the chain uses for
X-inactivation. Each distinct X is one line of pigment cells, so a cat
with two different alleles at O, XX or XXY, is a tortoiseshell
(section 4).

**A pair is ordered by parent of origin**: the first allele came from
the mother and the second from the father, for the autosomes and for the
two X of a female. The order keeps the phase, meaning which alleles sit
on the same chromosome. Two later needs depend on it:
- linkage of KIT and FGF5 in a cross, about 33 cM apart (research,
  section 6);
- the problems that ask which allele came from which parent.

When phase does not matter, a function `canonical` puts each pair in its
order of dominance, B/b and never b/B. That is how a genotype is shown,
compared and grouped. In the builder, the user's choice has no phase,
and the pair is kept in the order the user chose it.

**Left out**: chimeras and XO cats. A chimera, the commonest cause of a
tortoiseshell male (research, section 4.2), is two genotypes in one
cat. It can later be an `Individual` with two cell lines without
changing `Genotype`. XO would be one more member of `SexChromosomes`.

**The cross works on chromosomes.** A gamete holds one allele at each
autosomal locus and one sex chromosome: an X from the mother, an X or a
Y from the father. A zygote is two gametes. The X-linked inheritance of
O follows from that with no rule of its own: sons take their mother's X
alone, and a red father with a black mother gives tortoiseshell
daughters and black sons. An XXY cat is sterile in a cross (domain spec,
Edge cases).

## 3. The loci: types in the code, descriptions in the data

The alleles of each locus and their order of dominance are written in
TypeScript, in `src/core/loci.ts`, because the types above are made from
them. TypeScript cannot take a union of literals from a JSON file: it
reads `"B"` in a JSON file as `string`. Everything else about a locus is
data, in `src/data/loci.json`, keyed by the same ids:
- its gene, chromosome and position;
- how it is inherited;
- its status: gene and variant known, gene known, or mapped only;
- its sources.

A Vitest test checks that the ids of the JSON and of the TypeScript are
the same sets.

**The rules of dominance within a locus are tables checked by the
compiler.** Each table maps a genotype of one locus to its class, written
with `satisfies Record<…>`, so adding an allele makes every table that
does not cover it fail the type check. Examples: B to the type of
eumelanin, the TYR genotype to its restriction class (research, section
2.2), KIT to none, some white, or white. This is the step where the
alleles of one gene interact: dominance, the allelic series of B and C,
and the codominance of c<sup>b</sup>/c<sup>s</sup>. The chain of section
4 combines the classes of different loci, which is epistasis. The code
keeps the two apart because a student must learn to keep them apart,
and the explanation shows both.

The other option, `.claude/skills/coding/core.md` as first written, kept
the alleles in the JSON as well and read them with a checking function
at the start of the page. That leaves `AlleleId` as `string` in the
code, and an allele misspelt in a table of the chain is found by a test,
or by a student, instead of by the compiler. That file is aligned with
this section in the same branch.

Which alleles each locus offers follows the research's corrections and
the owner's answers to its open questions. Until those answers, the
module spec of the genotype lists what is offered, with each open
question named there.

## 4. The chain, and why it is one module

`resolve` evaluates the loci in the order of the research, section 2.3:
1. sex and the orange state;
2. the TYR class, and the eye colour it forces;
3. KIT;
4. albino;
5. the pigments from B and D;
6. the pattern from Ti, T and Sp;
7. whether the pattern shows, from A, in each area;
8. silver or smoke from I;
9. the colourpoint;
10. the white spotting;
11. the length of the hair.

The interactions between genes are many and run one way, from earlier
steps to later ones, so the chain is one module, with each step a
function of its own called in order. A step reads the classes of a few
loci and what the steps before it gave. A step that stops the coat,
white by KIT or albino, does not hide what comes after: the later steps
are still computed and given, marked hidden, because what a white cat
carries is what it passes on (`.claude/skills/coding/core.md`, "The
chain").

**One run per X chromosome.** The pigment steps run once for each
distinct X chromosome of the cat: once for a male or a homozygous
female, twice for an O/o female. The two runs are the two **clones**,
the lines of pigment cells with one or the other X active. A
tortoiseshell is a phenotype with two clones, and no step needs a rule
for it. Calico and the XXY male follow from the same rule.

## 5. Layers and folders

The layers are those of `.claude/skills/coding/SKILL.md`, confirmed
here:

| folder | what it holds | may import |
|---|---|---|
| `src/core` | `loci.ts` (the alleles), `genotype.ts` (the genotype, `canonical`, reading a genotype from a link), `resolve.ts` (the chain), `realize.ts` (the individual), `naming.ts` (names and FIFe's EMS codes), `cross.ts`, `fraction.ts`, `rng.ts` (the seeded generator), `result.ts` | itself; the JSON of `src/data` |
| `src/data` | JSON only: `loci.json`, `palette.json`, `naming/<registry>.json`, `ems.json`, `presets.json`, `sources.json`, `i18n/*.json` | nothing |
| `src/render` | `planCat`, the colours mixed from the palette, the patches of a tortoiseshell, the export as SVG and PNG | `src/core`, `src/data`, `assets/cat/` |
| `src/ui` | the React shared by the applications: the shell of a page, the language switch, the widgets, the text of a message with its notation, the component that draws a cat | all of the above, React, React Aria |
| `src/apps/<app>/` | the screens of one application and its page | all of the above, never another application |
| `assets/cat/` | the artwork, `cat.svg`, generated by `tools/cat-art/` | — |
| `tools/` | scripts run by hand, never shipped | — |

The core holds no React, no DOM, no colour value and no sentence. The
TypeScript settings of the core leave out the DOM library, and ESLint
turns each row of the table into a rule (`.claude/skills/coding/configs.md`).

## 6. Data files, and who reads them

| file | holds | read by |
|---|---|---|
| `loci.json` | for each locus: gene, chromosome, position, inheritance, status, sources; for each allele: its symbol as drawn | core (checked against `loci.ts`), the texts of the screens |
| `sources.json` | the references of the research, `R1` onwards | the cards and help of the screens; a test that every source named exists |
| `naming/<registry>.json` | the words of each part of a name in one registry; CFA first | `naming.ts` |
| `ems.json` | the letters and numbers of FIFe's EMS codes (research, section 3.2) | `naming.ts` |
| `palette.json` | the colours of the fur, the eyes, the nose and the pads (domain spec, Colour palette) | `src/render` only |
| `presets.json` | named genotypes: the breeds and the teaching cases of the domain spec | the applications, through the core's reader of genotypes |
| `i18n/*.json` | every text a user reads, both languages in each entry, with its sources | `src/ui`, `src/apps` |

The JSON files are imported by the code, so Vite bundles them into the
JavaScript of the page. Nothing is fetched at run time. A test parses
every file at build time, so a broken file fails the build, not a
class.

## 7. Pages, the build, and publishing

- **One page per application**, made by Vite's multi-page build
  (`appType: "mpa"`). Each page is an `index.html` with its own entry
  module, and the files are built from what each entry imports. The
  addresses are `jblanca.net/cat_coat/`, a short home page that links
  the applications, and `jblanca.net/cat_coat/builder/`. Later come
  `…/cross/` and `…/problems/`. Code shared by two pages, React and the
  core, goes into chunks that the browser caches once for the whole
  site.
- **The base is `/cat_coat/`.** Every address in the built site is
  relative to it, so the same build runs at the host and under
  `vite preview`.
- **Publishing.** The owner's GitHub user site has the custom domain
  `jblanca.net`, so a project site of the account is served at
  `jblanca.net/<repository>/`. The repository is `JoseBlanca/cat_coat`;
  it has no GitHub remote yet. A GitHub Actions workflow runs the checks
  of `.claude/skills/coding/SKILL.md`, builds, and publishes `dist/` to
  GitHub Pages on a push to `main`. So **a push to `main` is a release**,
  made only when the owner orders it. There is no `CNAME` file in the
  repository, because the domain belongs to the user site.

## 8. The language, and the cat in the link

**The language** is `es` or `en`, chosen in this order:
1. the `lang` parameter of the address, `?lang=es`;
2. the user's last choice, kept in the browser's storage;
3. the first of the browser's languages that starts with `es` or `en`;
4. English.

The switch on every page changes the address with the history API, so
that a teacher who copies the address shares the language too, and
writes the choice to storage. A read of the storage that throws, as in
some private windows, falls back to step 3. Changing the language
changes nothing else on the page (`.claude/skills/coding/i18n.md`, "The
language of the page").

**The builder's cat goes in the address**: the genotype, the karyotype,
the seed and the chosen eye colour, as parameters of the query, for
example `?v=1&g=…&s=…`. A teacher sends a cat to a class by sending a
link, and a reload keeps the cat. The query string is used, not the
part after `#`, because GitHub Pages serves the same `index.html`
whatever the query, and the query is the part a teacher's tools keep
when a link is pasted. `v` is the version of the format. A link with a
version the page does not know, or with an allele the locus does not
have, draws the default cat and says why, in the words of the writing
skill's section on errors.

The format of `g` is **hard to undo**: once teachers have sent links, a
change of format must keep reading the old one. So it gets a module spec
of its own, `docs/specs/core/genotype-link.md`, approved before the
builder is published. It is not part of the first module spec.

**What is lost when the tab is closed**: nothing that the address does
not hold. The builder keeps no other state. The cross and the problems
will decide theirs in their own designs.

## 9. The artwork on the page

`assets/cat/cat.svg` is imported by `src/render` as a text string, with
Vite's `?raw`, so it is part of the JavaScript of the page and is never
fetched alone. The component of `src/ui` that draws a cat parses it once
into a template. For each cat, it makes a copy whose ids get a suffix of
their own; two cats on one page with the same ids would cut each other's
masks. Then it sets the attributes and colours that the `CatPlan` gives.
A new phenotype changes attributes on the same copy. It does not make a
new one (`.claude/skills/coding/render.md`, "On the screen").

`cat.svg` is 90,942 bytes, 26,424 bytes when gzipped at level 9. Both
were measured on 1 December 2026 on the file of commit `5b44e9b`. Its
contract, the ids, the custom properties and the order of the layers, is
`assets/cat/README.md`. The white of a spotted cat is drawn with SVG
filters, a blurred map cut at a threshold, and so may differ by a pixel
between browser engines (`.claude/skills/coding/render.md`). The owner
was asked whether to keep this or move to fixed vector shapes, one set
per grade (Open 4).

## 10. Dependencies and browsers

Decided by the owner on 1 December 2026: TypeScript, React 19 and
react-dom, React Aria Components, Vite with `@vitejs/plugin-react`,
Vitest, Playwright, ESLint with `@eslint/js`, typescript-eslint and
`eslint-plugin-react-hooks`, Prettier, and the types of React and node.
The versions are exact, set when the project is scaffolded
(`.claude/skills/coding/configs.md`).

Proposed, not yet taken (Open 5):
- `fast-check`: property tests of the core, for example that every
  genotype gets exactly one name;
- `jsdom`: tests of the component that draws the cat;
- `@axe-core/playwright`: accessibility checks of the screens;
- `@react-aria/optimize-locales-plugin`: keeps only React Aria's Spanish
  and English words in the build.

No library for the texts, none for charts yet, no web worker. A chart
for the cross and a worker are each a design of their own
(`.claude/skills/designing/SKILL.md`, the expected cases).

**Browsers**: Chrome and Edge 111, Firefox 115, Safari 16.4, the floor of
popnei_web, until the owner sets this project's own (Open 6). Every
API the code uses is checked against it in MDN's compatibility tables.

## 11. The invariants

The code relies on these without checking them again. The first seven
are those of `.claude/skills/designing/SKILL.md`, confirmed. The last
three are added by this design.

1. **The genetics is pure and draws nothing.** `src/core` gives plain
   data: no DOM, no React, no colour value, no sentence.
2. **The layers import as section 5 allows**, and no application imports
   another.
3. **One source of truth.** A page holds what the user chose (the
   genotype, the seed, the eye colour) once. The phenotype, individual,
   name, steps and plan are derived from it on each change and never
   stored. A stored copy could show the cat of one genotype with the
   name of another.
4. **The same seed gives the same cat in every browser.** Chance comes
   from the core's seeded generator, with one stream per purpose, and
   from nothing else. The one known exception is the edge of the white,
   drawn by the browser's filters (section 9).
5. **Every text a user reads is in the data, in Spanish and English.**
6. **Every claim of genetics a user reads has its source** in the
   research, and what the research holds uncertain is shown as
   uncertain.
7. **A static site served whole by its host**: no server, nothing
   fetched from another origin, every address under `/cat_coat/`.
8. **The phenotype depends on the genotype alone.** `resolve` takes no
   seed. What varies between cats with the same genotype comes in at
   `realize` and `planCat`.
9. **An impossible karyotype cannot be written.** The number of alleles
   at O follows from the karyotype, in the types.
10. **The names and the steps are made from the phenotype or the
    individual, never from the genotype.** A rule of genetics written in
    a screen or in the naming code is a second copy of the chain, which
    the tests of the chain do not see.

## 12. How this design is tested, and what would prove it wrong

- The naming table of the domain spec (Phenotype naming), row by row, at
  the name of the individual. A row that needs the seed to get its name
  right, other than the grade of white, shows that something random
  leaked into the phenotype.
- The teaching crosses of the domain spec, with their fractions worked
  by hand, at the cross.
- A property test over every genotype: one class name each; `resolve`
  never throws; two runs give equal results.
- Performance. The cross makes every combination of the segregating loci
  and runs `resolve` on each. If a cross that the screen allows (up to
  10⁵ classes, domain spec, Cross mode) takes more than 50 ms on the
  built site in Safari, it needs a worker, and that comes back here as a
  design. Not measured yet: no code.

## 13. What is hard to undo

- **The format of the link** (section 8): teachers' links must keep
  working.
- **The allele ids** (section 2): they are in the links and the data.
- **The seeded generator and its streams**: a change gives a different
  cat for every seed a teacher has shown a class.
- **The addresses** `jblanca.net/cat_coat/` and `…/builder/`.

## 14. The costs of the web

- **Download.** The builder's first load is React and react-dom, the
  React Aria components it uses, the core, the texts of both languages
  and the artwork, which is 26 KB gzipped. React 19 with react-dom is
  near 60 KB gzipped by its published figures, not measured here. The
  total is measured on the first build and written here. A class of
  thirty on one school network loads it thirty times. The shared chunks
  are cached once for the whole site.
- **A frozen page.** `resolve` is one pass over twelve loci and runs on
  every click. The cross is the only computation whose cost grows with
  its input (section 12).
- **The browsers**: section 10.
- **What GitHub Pages does not allow**: code on the server, custom HTTP
  headers, and fetching from another origin. The design needs none of
  them.
- **Accessibility**, WCAG 2.2 AA. The cat is an image with its name and
  a plain description in words. The steps of the explanation are text.
  Every allele is chosen with React Aria widgets that work from the
  keyboard. No information is carried by colour alone, which matters in
  an application about colours: a pattern or a colour is always also
  named.
- **What is lost when the tab is closed**: section 8.

## 15. Open points for the owner

Each has a recommendation, and what is done meanwhile.

1. **The alleles offered in v1** (research, open questions 1, 3 and 4).
   Recommended, and done meanwhile:
   - one Ticked allele, Ti<sup>A</sup>, with the two molecular alleles in
     the help;
   - gloving, w<sup>g</sup>, as a fourth allele of KIT;
   - mocha and salmiak only in a later "more genes" panel.

   This changes the types of section 2 and the spec of the genotype.
2. **Eye colour under W** (research, open question 5). Recommended, and
   done meanwhile: forced by TYR when TYR forces it, otherwise drawn
   with weights that depend on the KIT genotype.
3. **Linkage of KIT and FGF5 in the cross** (research, open question 2).
   Recommended: an option, off by default, so the ratios stay exact
   fractions. It is a design of its own when the cross is built. The
   order by parent of origin, section 2, already makes it possible.
4. **The white of a spotted cat**: keep the artwork's filtered map,
   smooth and following any grade but able to differ by a pixel between
   engines, or move to vector shapes, one per grade, identical
   everywhere but with fewer steps. Recommended: keep the map.
5. **The proposed development tools** of section 10, and the React
   Compiler, a build step that removes the need to write some
   optimisations by hand. Recommended: take all of them, and the
   compiler on, as popnei_web does.
6. **The oldest browsers to support.** Recommended: popnei_web's floor.
   An older Safari would be needed only if the schools that will use the
   site have iPads that cannot update past iPadOS 16.
7. **The default registry for names, and names in Spanish** (research,
   open question 6). Recommended: CFA-style English names, with FIFe's
   EMS code shown beside them; on a Spanish page, a Spanish name with the
   registry's English name beside it.
