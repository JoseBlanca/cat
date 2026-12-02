# Screen spec: the gene pages

The gene pages are a new application of cat_coat: one page per locus,
eleven in all, at `jblanca.net/cat_coat/gene/<LOCUS>/`, and an index
of them at `jblanca.net/cat_coat/genes/`. A page sets two things side
by side. The **molecular gene** is a stretch of DNA at one place on one
chromosome, a sequence that can be read and described in one cat. The
**Mendelian gene** is the Mendelian variation at that place, the
differences between cats whose segregation, one allele from each
parent into each kitten, gives the ratios among the kittens. The page
gives the gene's place, its protein, the change in the DNA behind each
allele, the cat of each genotype, why one allele is dominant over
another, and how the locus works with the other loci, with the cats
drawn by the builder's own drawing; and it marks every statement with
how sure it is, in the words of the research.

Written on 1 December 2026. State: **approved by the owner on 2
December 2026**, amended the same day at the owner's request with one
page of explanations (section 12), and with the address of a locus's page changed to
`/gene/<LOCUS>/`, singular, the index staying at `/genes/`; revised on 1
December 2026, after a spec-reviewer, a first-reader and
an architecture-reviewer; the design below is written into
`docs/architecture.md` on this branch (its sections 5 to 9 and 11 to
14). No code yet. It serves the cases G1, G2 and G3 of
[`docs/use-cases.md`](../../../use-cases.md). The content each page
reads, its texts in both languages with their sources and marks of
certainty, is in [`docs/specs/data/gene-pages.md`](../../data/gene-pages.md);
this spec says what the screen does with it. It reads the existing texts
of [`docs/specs/data/genes.md`](../../data/genes.md) and
[`docs/specs/data/glossary.md`](../../data/glossary.md), and draws its
cats with the builder's code
([`docs/specs/render/plan-cat.md`](../../render/plan-cat.md)). It
changes the builder's gene panel in one place, its heading
([`docs/specs/ui/genotype-editor.md`](../../ui/genotype-editor.md),
section 7), and adds a link to the home page.

The owner listed what a gene page holds on 1 December 2026: the name;
the place on the genome; the molecular gene, with links to NCBI Gene
and RefSeq; the alleles with their changes in the DNA and the protein,
the Mendelian variation that segregates; why each allele is dominant or
recessive, with its certainty; the interactions with other genes, each
with a pair of cats; the cats of each genotype class, everything else
wild type; glossary terms as popovers and links to Wikipedia as in the
builder; and, where something is not known, the part left out with a
sentence that says so. The owner's frame runs through the page: "the
molecular gene is a DNA sequence we can describe in one individual; the
Mendelian gene is the Mendelian variation between individuals, and the
ratios among offspring come from its segregation". No text of these
pages uses the word "factor" for Mendel's unit; it says "Mendelian
variation" / "variación mendeliana" (`gene-pages.md`, Decision 9, is about
the gene names that contain the word).

**Terms of this spec.**
- The **typical variation** of a locus is the set of cats that differ
  at that locus alone, one cat per class of genotypes that look the
  same, every other locus at the wild type.
- An **interaction** is a statement of how the genotype at one locus
  hides or changes what another locus shows (epistasis), or, once,
  how two loci are inherited together (linkage), with the cats that show
  it side by side.
- Two genotypes are **drawn alike** when the site draws them as the same
  cat although nobody has compared them in cats: c<sup>b</sup>/c and
  c<sup>b</sup>/c<sup>b</sup>.

**Words of the web, and the names of the code**, each said once here:
- a **static page** is an HTML file that the host sends as it is, the
  same to everyone; an **entry** is the TypeScript file a page loads
  first, which imports everything else the page needs;
- a **landmark** is a region of the page that a screen reader lists so
  that its user can jump to it, the header, the navigation, the main
  content;
- **lazy drawing** is drawing a cat only when it scrolls into the part
  of the page the user sees, with the browser's
  `IntersectionObserver`, which tells the page when an element enters
  the window;
- **the chain of the builder** turns a genotype into a cat in three
  steps, each a function of the code: what the genes give
  (`reactionNorm`), one cat with what chance decides, from a number
  called the **seed** (`phenotype`), and the plan of its drawing
  (`planCat`); the component `Cat` draws the plan. Two plans are
  compared by `samePlan`. A plan lists its **seeded parts**, what the
  seed changed in that cat: the white of S, the eyes of a white cat,
  the patches of a tortoiseshell;
- `describeCat` writes the description of a cat in words for a screen
  reader; `AlleleSymbol` draws an allele in its notation, c<sup>s</sup>,
  and `GenotypeText` a genotype;
- the **tests**: Vitest runs the tests that need no browser, under node,
  or under jsdom, an imitation of a page; Playwright opens the built
  site in real browsers, Chrome's, Firefox's and Safari's engines
  (WebKit is Safari's); axe checks a page for accessibility faults;
  React Aria is the library of accessible controls the site uses.

## The design

A design is needed when a piece adds a kind of page the architecture
does not have, or something hard to undo (the designing skill). This
piece does both. The design is written into `docs/architecture.md` on
this branch; this section is its argument.

**The problem.** `docs/architecture.md` (section 7) had one page per
application, each with its own entry. The gene pages are one
application with twelve pages, eleven of them the same screen for a
different locus. Each needs an address of its own that a teacher can
say aloud and that keeps working once shared (case G2), and a title of
its own when the address is pasted into a class's tools. A page draws
up to 24 cats (section 2); the builder draws one.

**The options.**

| | a. One page per locus, `/gene/C/` | b. One page, the locus in the query, `/genes/?locus=C` | c. Pages written as HTML at build time, with no script |
|---|---|---|---|
| address a teacher says aloud | "cat_coat, genes, C" | "genes, question mark, locus equals C" | as a |
| title of a pasted link | the locus's own, in English (`docs/architecture.md`, section 8) | one title for all eleven | the locus's own |
| files | twelve HTML files of six lines, eleven entries of a few lines | one HTML file, one entry | a build step that runs React in node, a kind of module the architecture does not have |
| what a page downloads | the shared code once, and its own locus's data | every locus's data | its own HTML |
| a locus added later | one more HTML file and entry, which the build refuses to forget | nothing | as a |

**The choice: a.** It gives the address and the title that case G2
needs, at the cost of twelve small HTML files and eleven small entries,
and uses Vite's multi-page build as it is. Option b would win if the
addresses could change later at no cost; they cannot, once teachers
have shared them. Option c would win if the pages had to work without
JavaScript; the builder already needs it, and the pages draw their cats
with the same code.

**The files.** `genes/index.html` is the index, with its entry
`src/apps/genes/index.tsx`. For each id of `LOCI`, `O`, `A`, `B`, `C`,
`D`, `I`, `T`, `Ti`, `Sp`, `KIT`, `L`, `gene/<LOCUS>/index.html` loads
its entry `src/apps/genes/loci/<LOCUS>.tsx`, a few lines that import
that locus's data and texts alone (`gene-pages.md`, section 1) and hand
them to the shared page component. So a page downloads the shared code
once, cached for the whole site, and the data of its own locus. The
files are written by hand and kept in the repository; `vite.config.ts`
makes its list of gene pages from `LOCI`, so that a locus with no HTML
file stops the build, and a test checks that each file names its own
entry and has its English title.

**Every link between the site's pages** is built from
`import.meta.env.BASE_URL`, the site's base `/cat_coat/`, so that the
same build works on the host and under `vite preview`, and carries
`?lang=` with the page's language (`docs/architecture.md`, section 8).

**The case of the address.** The locus ids keep their capitals,
`/gene/KIT/`, `/gene/Ti/`, as the builder writes them (Decision 1).
GitHub Pages is case-sensitive, so `/gene/c/` is a missing file. The
site gains its own `404.html` at the base, which GitHub Pages sends for
any missing address under `/cat_coat/`: its script compares the part
after `/gene/`, or after `/genes/`, the index's address with an id
typed after it, with the ids of `LOCI` ignoring case, and, when one
matches, replaces the address with that locus's page, keeping the
query, `?lang=es`; otherwise it shows a short page, in the language of
the query or the browser, that says the page does not exist and links
to the home page and the index. An id retired later is redirected by the
same script to its new page. The development server on the owner's Mac
reads file names without regard to case and would serve `/gene/c/`
directly, so the case is checked by a Vitest test over the code, not by
a request: every link to a gene page the code builds uses an id of
`LOCI`, written as `LOCI` writes it.

**Lazy drawing, and the measurements behind it.** Each cat is a copy of
the 128 KB drawing, and a cat with white spotting is drawn by the
browser's filters (`docs/architecture.md`, section 9). The first
drawing of a page with many cats was timed on 1 December 2026 by the
architecture-reviewer, on the owner's Mac, with Playwright 1.63, from
the start of drawing to the end of the browser's first paint:

| engine | cats | time |
|---|---|---|
| WebKit 26 | 1 | 18 ms |
| WebKit 26 | 8 | 28–35 ms |
| WebKit 26 | 24, mixed | 76 ms |
| WebKit 26 | 24, all S/S | 102 ms |
| Chromium | 24, mixed | 30 ms |
| Chromium, CPU slowed ×4 | 24, mixed | 106–124 ms |
| Chromium, CPU slowed ×6 | 24, mixed | 177–190 ms |
| Firefox | — | not measured |

Twenty-four cats at once pass 50 ms, the length of a long task, in
WebKit on the Mac and in Chromium on a CPU four times slower, about a
school's laptop. So lazy drawing is part of the design: a cat is drawn
when its place scrolls within one screen of the window. The cats the
observer reports together are drawn one per frame of the browser, each
in a task of its own, never all in one task. Before a cat is drawn, its
place is an image of the same size, with `role="img"`, its name and its
description (`describeCat`, joined by `aria-describedby`) from the
start, so the page does not jump and a screen reader finds every cat
with what it shows. Eight
cats, about what one screen shows, took 28–35 ms in WebKit. **The
trigger** that sends this back: the first screen of the O page, on the
built site, over 50 ms in WebKit on the owner's Mac, or in Chromium with
the CPU slowed ×4; or Firefox, once measured, over 50 ms on the Mac; or
a jump straight to the section of the cats, or to the interactions, of
the O or KIT page, with a task over 50 ms in the same browsers.

**Measured on the built site, 2 December 2026**, on the owner's Mac,
three runs each, with the drawing loaded apart (the Download paragraph
below): in WebKit, the first screen of O 34–40 ms and of KIT 35–41 ms,
a jump to the cats 9–13 ms, to the interactions 7–19 ms; in Chromium
with the CPU slowed ×4, the first screen 69–95 ms (O) and 58–129 ms
(KIT), a jump to the cats 23–49 ms, to the interactions 32–58 ms, over
50 ms in two of three runs on O. Firefox does not launch on this Mac and
was not measured. The first screen at ×4 passes the trigger, but its
long tasks are the start of any page, loading the scripts, React's first
render and the first layout, and no cat is drawn in them: the builder,
published, took 50–65 ms in the same session. So the session did not
send the design back for it; it is recorded here, and goes to the
review with the jump to O's interactions, which is cat drawing and
passes 50 ms by a few milliseconds.

**The invariants** of `docs/architecture.md`, section 11:
- 2. The description of a cat in words, `describeCat`, is in
  `src/apps/builder/`, and no application imports another. It moves to
  `src/ui/cat/` with `eyeColourName`, which `catNotes.ts` of the builder
  imports from it; their texts, the `builder.describe.*` and `eyes.*`
  entries of `builder.json`, move unchanged to a new file,
  `src/data/i18n/catDescription.json`, and the check of the `eyes.*`
  keys in `src/data/i18n/texts.test.ts` (about line 239) reads that
  file. Nothing else of the builder changes.
- 3. A gene page holds no choice of the user: what it shows is fixed by
  its locus and its language.
- 4. Each cat has a fixed seed, written in the data, so the page shows
  the same cats in every browser and at every visit.
- 5. **Revised**: every text a user reads is in the data in both
  languages, but the official name of a gene, which NCBI gives in
  English, is shown as it is on both pages, in brackets after its
  Spanish name on the Spanish page, with `lang="en"` (`gene-pages.md`, Decision 12).
- 6. Every statement has its source and its mark of certainty
  (`gene-pages.md`).
- 7. The links to NCBI, OMIA and Wikipedia are links the user follows,
  not requests the page makes; nothing is fetched from another origin.
- 10. Every cat is drawn and described from its phenotype, through the
  chain, never from its genotype. A caption names the genotypes and what
  the cat looks like in a sentence of the data, as the builder's gene
  panel does (`genes.md`, `.looks`); a test ties every caption to the
  phenotype it captions (section 8).

**Hard to undo**: the addresses `jblanca.net/cat_coat/genes/` and
`jblanca.net/cat_coat/gene/<LOCUS>/`, and the redirects of `404.html`
for the wrong case and for retired ids. The data files are read by this
application alone, and their format can change with it.

**Download.** A page loads the shared code, cached across the site:
React, React Aria and the shell, 86.60 KB gzipped (the builder, 1
December 2026, `docs/architecture.md`, section 14); the chain, the
`Cat` component and the artwork, of which the artwork is 35 KB. Then its
texts: the common texts of the gene pages, the glossary, `genes.json`,
`sources.json` (11.7 KB gzipped, measured by the architecture-reviewer
on 1 December 2026), and its own locus's file, the largest the C page's.
Not measured: no code. The estimate is 165 to 185 KB gzipped for a
locus page. **The budget is 200 KB gzipped per page**, the builder's;
the first phase of the plan measures the C, KIT and O pages, and a page
over it comes back here, with a subset of `sources.json` per locus as
the first remedy.

Measured on 2 December 2026, on the built site, gzipped, Vite's count
of the HTML and every script and style sheet it names: with every
cat's code in the first load, the C page was 214.56 KB, KIT 213.87 and
O 213.30, over the budget. The first screen of a page shows no cat, so
the remedy taken was the drawing's: the `Cat` component and the
artwork, 36.91 KB, come by a dynamic import, started when the first
cat's place comes within one screen of the window, or once the page
has loaded, and no cat is drawn before they have come. The chain,
`planCat` and `describeCat` stay in the first load, so a place has its
name and description from the start. The first load is then C 177.75
KB, KIT 177.06, O 176.48 and the index 136.84; the builder's is 180.67
KB (178.97 before the gene pages, 180.93 when they first shared its
code). `sources.json` stays whole.

**The browsers**: nothing beyond what the builder uses but
`IntersectionObserver` (Safari 12.1, Firefox 55, Chrome 58: inside the
floor of section 10). **GitHub Pages**: static files, and its rule
that `404.html` is sent for a missing address, which the custom 404
uses. **Accessibility**: section 7. **What is lost when the tab is
closed**: nothing; the pages hold no choice.

**What would prove it wrong**: the trigger above; a page over its
budget; a test of the case of the links that finds a link the 404 must
repair, which would mean the code writes addresses by hand.

## 1. The pages and their addresses

| page | address | its files |
|---|---|---|
| the index | `/cat_coat/genes/` | `genes/index.html`, `src/apps/genes/index.tsx` |
| a locus | `/cat_coat/gene/<LOCUS>/`, `<LOCUS>` one of `O`, `A`, `B`, `C`, `D`, `I`, `T`, `Ti`, `Sp`, `KIT`, `L` | `gene/<LOCUS>/index.html`, `src/apps/genes/loci/<LOCUS>.tsx` |
| the site's 404 | any missing address under `/cat_coat/` | `404.html` |

The language is the site's: the `lang` parameter of the address, then
the browser's storage, then the browser's languages, then English
(`docs/architecture.md`, section 8). The static `<title>` of each file
is English, `Locus C (colour) · Genes · Cat coat genetics`, and the page
sets it, and `<html lang>`, to the chosen language on load.

## 2. A gene page

### What it shows, in order

The owner's order, with the cats of the typical variation moved up to
follow the allele table, as the owner decided (Decision 3). The
texts, the data and the marks come from `gene-pages.md`, which gives
the content of each part.

0. **The header**: a navigation landmark with three links, to the
   home page, to the index of the genes, and to the coat builder.
1. **The name.** The heading of the page, level 1, "Locus C (colour)" /
   "Locus C (color)", the locus's label of `genetics.json` with the word
   "Locus" (`genes.panel.locus`). Under it, the two meanings of
   "gene", the builder's text (`genes.panel.intro`), since section 12
   the link to the page of explanations. (A line on what is known of
   the locus, "What is known: gene and variant known", was removed by
   the owner on 2 December 2026: the sections below say it, the
   molecular gene or the sentence that none is known.)
2. **Where it is.** Heading level 2. For a locus with a gene: the
   chromosome, the first and last base of the gene on the cat's
   reference genome, and the strand the gene is read from, with a link
   to the RefSeq record of the chromosome. For I: the interval of the
   2009 mapping, on an earlier assembly, and that it has not been
   carried over. For Sp: that nobody has mapped it. Numbers are written
   by `Intl.NumberFormat` of the page's language, "43.917.548" /
   "43,917,548".
3. **The molecular gene.** Heading level 2. For a locus with a gene:
   - the gene's symbol in italics and its name: on the English page the
     official name NCBI gives, "*TYR*, tyrosinase"; on the Spanish page
     its Spanish name and the official one in brackets, "*TYR*,
     tirosinasa (tyrosinase)", the bracket with `lang="en"`;
   - what its protein does, a few statements, each with its marks;
   - the length of its protein in amino acids;
   - the links: NCBI Gene; RefSeq, the mRNA and the protein; OMIA, the
     page of each trait of the locus, where its variants are listed; and
     a sentence that says what kind of RefSeq record the mRNA is: read
     from cat mRNA, or predicted from the genome, since four of the nine
     genes have no record read from mRNA (research, section 10, "Terms
     used below").

   For I and Sp, which have no molecular gene: a sentence that says so,
   and that the page therefore has no sequence, no protein and no links
   to NCBI (I keeps the links to its two OMIA pages, which describe the
   trait); then what is known instead, with its marks. The heading
   stays, so that every page has the same outline.
4. **The Mendelian gene: its alleles.** Heading level 2. The frame: the
   Mendelian gene is the variation that segregates. Then a table, one
   row per allele, in the builder's order of dominance, then the
   alleles the builder does not offer, each marked "not in the builder"
   / "no está en el constructor" (`gene-pages.md`, Decision 7). Its columns:
   - **Allele**: the symbol and its name (`genetics.json`,
     `allele.<locus>.<id>.name`);
   - **Change in the DNA**: the plain sentence (`genes.<locus>.allele.<id>.dna`),
     then each molecular variant of the allele, one per line: its HGVS
     name on the RefSeq mRNA and on the chromosome, in a monospaced font,
     the name it was published under when that differs, its OMIA variant
     number, and "the reference genome carries this allele" where it
     does. For the wild type: "None: this is the wild type". For I and
     Sp: "Not known";
   - **Effect on the protein**: the HGVS protein name and its kind in
     words, "frameshift", "stop codon", "one amino acid changed",
     "none: the protein is unchanged; where it is made changes";
   - **What the cat looks like**: `genes.<locus>.allele.<id>.looks`.

   Under the table: the explanation of the notation; and, where the
   locus has one, the note on several DNA changes that are one allele
   (C, T, Ti, L), or two that are two alleles (KIT), and the note that
   the site treats Sp as one locus with a dominant allele by
   assumption.
5. **The cat of each genotype.** Heading level 2. A sentence on what is
   held fixed: every other locus at the wild type, a short-haired tabby
   male with black stripes, but at O, whose cats need both sexes. Then
   one drawing per class of the typical variation, in order of
   dominance; under each, every genotype of the class and what the cat
   looks like. A class with a genotype drawn alike has a line that says
   so. A cat whose seed drew something has a line that says what chance
   decided, except the warmth of the coat, which is the same middle
   level in every cat of the gene pages (`gene-pages.md`, section 1,
   "The warmth of the coat", 2 December 2026).
6. **Why one allele is dominant over another.** Heading level 2. A
   paragraph shared by every page, the general principle (research,
   section 11.1), then the locus's statements, one paragraph each, with
   their marks.
7. **How it works with other loci.** Heading level 2. A sentence on
   epistasis (Decision 4), then each interaction that names this locus,
   under a heading level 3 that states it, "Orange hides the A locus",
   with its statements and marks and its cats side by side. Then, for a
   locus whose colour or pattern a white cat hides, one line with links
   to the KIT and C pages, where those cats are drawn.
8. **How sure each statement is.** Heading level 2. The marks used on
   the page, each with its words and one sentence.
9. **Sources.** Heading level 2. The references the page's statements
   cite, from `sources.json`, as their citation text, in English
   (`lang="en"`), the `*…*` of a journal's name in italics; and the
   date the molecular data were read, 1 December 2026.
10. **The way back**: a link, "Open the coat builder",
    to the builder in the page's language. It opens the builder's first
    cat: the builder's address does not yet hold a genotype.

### The cats

Each cat is drawn from a genotype of the data through the chain, with
the seed of the data, and drawn lazily (the design). It is a `<figure>`
whose `<figcaption>` is its visible caption, the genotypes and the
look, "C/C, C/c<sup>b</sup>, C/c<sup>s</sup>, C/c: tabby with black
stripes". The drawing inside is one image (`role="img"`) whose name is
not the caption again, which a screen reader would read twice, but
"Drawing" / "Dibujo" with its position, "Drawing 2 of 5", and whose
description is `describeCat` of its phenotype, what is drawn, read on
demand. The cats of an interaction are a list, side by side on a wide
screen and one under the other below 30em. The drawings are about 12em
wide; the layout is found in the running application.

Cats per page, the typical variation and the interactions together
(`gene-pages.md`): O 24, A 18, C 17, KIT 16, Ti 15, T 14, B 13, D 8,
Sp 8, I 7, L 2. That is 142 drawings over the eleven pages, of 91 cats
in the data, 32 of them in the typical variation: an interaction is
drawn on the page of each locus it names.

## 3. The index

Since 2 December 2026 the index also holds the genotype toggles, a
small cat and the diagram of the order in which the loci act, between
its opening and the list, and the list sits under a heading level 2,
"The eleven pages", its blocks' headings at level 3:
[`diagram.md`](diagram.md) specifies them. What follows is the index
before that.

At `/cat_coat/genes/`:
- the header, as on a locus page, its link to the index omitted;
- the heading, level 1, "The genes of the coat" / "Los genes del
  pelaje", and two paragraphs: the two meanings of "gene"
  (`genes.panel.intro`), and what a page holds (`genePages.index.intro`);
- the loci in the blocks of the builder's editor, each under its block's
  heading, level 2 (`genotypeEditor.block.*`): pigment colour (O, B, C,
  D, I), pattern (A, T, Ti, Sp), white (KIT), hair (L). Each locus is a
  list item: a link named by the locus, "Locus C (colour)", then its
  gene line, "Gene TYR, chromosome D1." or "Gene unknown; mapped to
  chromosome D2." (`genePages.index.item` with `genes.line.*`). What is
  known of the locus is not on the index: the owner removed it on 2
  December 2026, and each locus page keeps its own line under its
  heading;
- no cat.

## 4. In the builder, and on the home page

- **The heading of a gene summary becomes the link to its page**, in the
  panel and under a row (`genotype-editor.md`, section 7, "What a
  summary shows"). The link is the heading's text, "Locus A (agouti)",
  to `gene/<LOCUS>/?lang=<language>` from the base; the heading keeps
  its level and still takes the focus when an info button is pressed.
  The link opens the page in a new tab, so the student's cat stays in
  the builder, whose address does not hold it yet (Decision 2). It follows
  the rule of every link of the site that opens a tab
  (`genotype-editor.md`, section 7, Accessibility): underlined, a small
  external-link icon after it, hidden from screen readers, and "(opens
  in a new tab)" / "(se abre en una pestaña nueva)" for screen readers
  only. The locus's label in a row of the editor stays text.
- **The home page** gains a link to the index, "The genes of the coat"
  / "Los genes del pelaje", with a line on what is there
  (`home.genes.link`, `home.genes.about`).
- **The builder's texts**: c<sup>b</sup> becomes "sepia (burmés)" in
  Spanish in `genetics.json` and `genes.json` (`gene-pages.md`, Decision 6).

The test of the builder's summary that its heading is plain text, not a
link (`genotype-editor.md`, section 7, How it is verified), is turned
round.

## 5. The states

| state | what the user sees | what they can do |
|---|---|---|
| a locus with a molecular gene (C) | every section; the location with a link to the chromosome's RefSeq record; the gene, its protein, the links to NCBI Gene, RefSeq and OMIA; a table of six alleles, four in the builder and c<sup>2</sup> and c<sup>m</sup> marked "not in the builder"; five cats of the typical variation; six statements of dominance; six interactions with twelve cats | read; open a term's popover; follow a link to NCBI, OMIA or Wikipedia in a new tab; go to another gene through the index; open the builder |
| a locus without a molecular gene (I, Sp) | the section "The molecular gene" with its heading and the sentence that no molecular gene is known, then what is known instead; no links to NCBI; the alleles' DNA "Not known"; Sp's location "nobody has mapped it", I's the 2009 interval; the marks "classical breeding data" (I) and "an assumption of this site" (Sp) on their dominance | as above |
| a locus with four alleles in the builder (KIT) | four rows in the builder's order, W, S, w<sup>+</sup>, w<sup>g</sup>, and w<sup>sal</sup> not in the builder; the note that W and S are two insertions at one site; six cats of the typical variation, W/W apart from the other W genotypes since its eyes are drawn otherwise; the caption of S/w<sup>+</sup>, S/w<sup>g</sup> with the mark that S has not been crossed with w<sup>g</sup>; the white of the S cats said to be illustrative | as above |
| X-linked (O) | the cats of O in both sexes: O/Y with O/O, O/o with the XXY male O/o/Y, o/Y with o/o; the line on what an XXY male is | as above |
| a cat that chance drew | under the cat, the line on what chance decided: the white of S, the eyes of a white cat, the patches of a tortoiseshell | |
| a cat not yet drawn | its place, of the size of the drawing, an image with its name and its description; drawn when it scrolls within one screen of the window, one cat per frame | scroll |
| uncertain | at every statement its marks in words, "[by analogy]", "[not confirmed]"; the legend of the marks before the sources | read the legend |
| narrow, 320 px | one column; the cats of an interaction one under the other; the allele table shown as one block per allele, its column names written before each value, so that nothing scrolls sideways; an HGVS name, which has no spaces, breaks anywhere | as above |
| the other language | every text in Spanish or in English; the official gene names, the citations and the HGVS names the same in both, the first two marked as English | |
| the index | the loci in four blocks, each a link with its gene line, and no status (the owner, 2 December 2026) | open a locus's page |
| a wrong case, `/gene/c/?lang=es`, or the index's address with an id, `/genes/C/` | the site's 404 sends the browser to `/gene/C/?lang=es`, `/gene/C/`; the page of C | |
| an address that does not exist, `/gene/X/` | the site's 404 page: that the page does not exist, with links to the home page and the index | follow a link |
| an error of the code | the error bar every page has, at the top; the rest of the page stays | reload |

## 6. Its words

The fixed texts of the screen, in `src/data/i18n/genePages.json`, the
common file of the gene pages (`gene-pages.md`, section 1). They state
no fact of genetics but the frames and the legend, whose sources
`gene-pages.md` gives. The Spanish speaks to the reader with "tú", as
the builder does.

| key | es | en |
|---|---|---|
| `genePages.page.title` | Locus {locus} · Genes · Genética del pelaje del gato | Locus {locus} · Genes · Cat coat genetics |
| `genePages.nav.label` | Navegación del sitio | Site navigation |
| `genePages.nav.home` | Inicio | Home |
| `genePages.nav.index` | Todos los genes | All the genes |
| `genePages.nav.builder` | Constructor de pelajes | Coat builder |
| `genePages.location.heading` | Dónde está | Where it is |
| `genePages.molecular.heading` | El gen molecular | The molecular gene |
| `genePages.mendelian.heading` | El gen mendeliano: sus alelos | The Mendelian gene: its alleles |
| `genePages.drawings.heading` | El gato de cada genotipo | The cat of each genotype |
| `genePages.dominance.heading` | Por qué un alelo domina sobre otro | Why one allele is dominant over another |
| `genePages.interactions.heading` | Cómo actúa con otros loci | How it works with other loci |
| `genePages.certainty.heading` | Cuán seguro es cada dato | How sure each statement is |
| `genePages.sources.heading` | Fuentes | Sources |
| `genePages.sources.intro` | Lo que dice esta página viene de estas publicaciones y bases de datos. Los datos moleculares se leyeron el 1 de diciembre de 2026. | What this page says comes from these papers and databases. The molecular data were read on 1 December 2026. |
| `genePages.builderLink` | Abre el constructor de pelajes | Open the coat builder |
| `genePages.molecular.length` | Su proteína tiene {length} aminoácidos. | Its protein is {length} amino acids long. |
| `genePages.links.heading` | En las bases de datos | In the databases |
| `genePages.links.gene` | NCBI Gene: ficha del gen {gene} | NCBI Gene: the record of {gene} |
| `genePages.links.mrna` | RefSeq: ARN mensajero {accession} | RefSeq: mRNA {accession} |
| `genePages.links.protein` | RefSeq: proteína {accession} | RefSeq: protein {accession} |
| `genePages.links.chromosome` | RefSeq: cromosoma {chromosome}, {accession} | RefSeq: chromosome {chromosome}, {accession} |
| `genePages.links.omia` | OMIA: {phene} | OMIA: {phene} |
| `genePages.alleles.col.allele` | Alelo | Allele |
| `genePages.alleles.col.dna` | Cambio en el ADN | Change in the DNA |
| `genePages.alleles.col.protein` | Efecto en la proteína | Effect on the protein |
| `genePages.alleles.col.looks` | Cómo es el gato | What the cat looks like |
| `genePages.alleles.caption` | Los alelos del locus {locus} | The alleles of locus {locus} |
| `genePages.alleles.notInBuilder` | no está en el constructor | not in the builder |
| `genePages.alleles.wildType` | Ninguno: es el {term:wildType}. | None: this is the {term:wildType}. |
| `genePages.alleles.unknown` | No se conoce. | Not known. |
| `genePages.alleles.published` | publicado como {name} | published as {name} |
| `genePages.alleles.omiaVariant` | variante {number} de OMIA | OMIA variant {number} |
| `genePages.alleles.inReference` | el {term:referenceGenome}, que es de un solo gato, lleva este alelo | the {term:referenceGenome}, which comes from one cat, carries this allele |
| `genePages.drawings.cat` | {genotypes}: {look} | {genotypes}: {look} |
| `genePages.drawings.image` | Dibujo {n} de {total} | Drawing {n} of {total} |
| `genePages.drawings.background` | Cada gato difiere de los demás solo en este locus. En todos los otros loci lleva el {term:wildType}: es un macho atigrado de pelo corto, con rayas negras. | Each cat differs from the others at this locus alone. At every other locus it carries the {term:wildType}: a short-haired tabby male with black stripes. |
| `genePages.drawings.backgroundO` | Cada gato difiere de los demás solo en este locus y en sus cromosomas sexuales. En todos los otros loci lleva el {term:wildType}: un atigrado de pelo corto con rayas negras. | Each cat differs from the others at this locus and in its sex chromosomes alone. At every other locus it carries the {term:wildType}: a short-haired tabby with black stripes. |
| `genePages.drawings.one` | Un dibujo vale por todos los genotipos escritos debajo de él: dan el mismo gato. | One drawing stands for every genotype written under it: they give the same cat. |
| `genePages.interactions.pair` | Cada gato difiere de los demás de su fila solo en los loci que se nombran; todo lo demás es el {term:wildType}. | Each cat differs from the others in its row only at the loci named; everything else is the {term:wildType}. |
| `genePages.interactions.alike` | Estos gatos se ven iguales: la diferencia de genotipo solo se vería en sus crías. | These cats look the same: the difference in genotype would show only in their kittens. |
| `genePages.interactions.hiddenBy` | Como todo el color y el dibujo, este locus no se ve en un gato blanco por {W}, ni en un albino, {cc}: lo muestran las páginas de {kitPage} y de {cPage}. | Like all colour and pattern, this locus does not show in a cat white by {W}, nor in an albino, {cc}: the {kitPage} and {cPage} pages show it. |
| `notFound.title` | Página no encontrada · Genética del pelaje del gato | Page not found · Cat coat genetics |
| `notFound.text` | Esta página no existe. Puedes ir al inicio, a la lista de los genes o al constructor de pelajes. | This page does not exist. You can go to the home page, to the list of the genes or to the coat builder. |

In `genePages.interactions.hiddenBy`, `{W}` and `{cc}` are the allele W
and the genotype c/c, drawn in their notation, and `{kitPage}` and
`{cPage}` are links to the KIT and C pages, named by the locus's label;
they are not allele ids, so the test of the allele placeholders does
not read them as alleles. `genePages.interactions.alike` is shown under
a row of cats that look alike in an interaction where only the kittens
would tell them apart; `tickedOnSolid` says in its own words what a
real cat would show. The 404 page's two texts, `notFound.title` and `.text`, are in a small
file of their own, `src/data/i18n/notFound.json`, which is all its
script imports, so that it stays a few kilobytes. The marks of certainty, their words and their
sentences, are `gene-pages.md`'s, section 3.

The index and the home page:

| key | es | en |
|---|---|---|
| `genePages.index.title` | Genes · Genética del pelaje del gato | Genes · Cat coat genetics |
| `genePages.index.heading` | Los genes del pelaje | The genes of the coat |
| `genePages.index.intro` | Una página por locus: dónde está su gen, qué hace su proteína, qué cambio del ADN da cada alelo, cómo es el gato de cada genotipo, por qué un alelo domina sobre otro y cómo actúa con los demás loci. | One page per locus: where its gene is, what its protein does, which change in the DNA makes each allele, what the cat of each genotype looks like, why one allele is dominant over another, and how it works with the other loci. |
| `genePages.index.item` | {gene}. | {gene}. |
| `home.genes.link` | Los genes del pelaje | The genes of the coat |
| `home.genes.about` | Una página por gen: su ADN, sus alelos y los gatos que dan. | A page per gene: its DNA, its alleles and the cats they give. |

## 7. Accessibility

What these pages ask beyond what React Aria gives, at WCAG 2.2 AA:
- **Landmarks and headings.** A header with the navigation, named "Site
  navigation"; the main content; the headings in order, one level 1, the
  sections at level 2, each interaction at level 3, with no level
  skipped (1.3.1, 2.4.6).
- **The allele table** is a table with a caption, "The alleles of locus
  C", and column headers; the allele's cell is the row's header
  (`<th scope="row">`), so a screen reader names the allele with every
  cell. At 320 px it is shown as blocks by the style sheet alone, and
  keeps its table semantics.
- **The cats.** Each is a figure whose caption is read once; the image
  inside is named "Drawing 2 of 5" and described by `describeCat`
  (1.1.1). A cat not yet drawn has the same name and description. Nothing in a caption
  leans on the colour of the drawing: the look is said in words (1.4.1).
- **The marks of certainty** are words in brackets, never a colour or
  an icon alone (1.4.1).
- **The glossary terms** are the builder's buttons with their popovers
  (`glossary.md`, section 1), at every appearance.
- **The links** are underlined and say where they go, "NCBI Gene: the
  record of TYR", never "here" (2.4.4). Every link to another site, NCBI,
  OMIA, Wikipedia, opens a new tab, with the external-link icon and the
  text for screen readers only; the links between the site's own pages
  open in the same tab, with no icon, but the builder's link to a gene
  page (Decision 2).
- **The language.** A text in English on the Spanish page, the official
  gene name and the citations, has `lang="en"` (3.1.2).
- **The focus** follows the order of the page; every link and term is
  reached by the Tab key, and nothing traps it. A target is at least
  24 × 24 CSS pixels (2.5.8).
- **At 320 CSS pixels** nothing scrolls sideways (1.4.10).
- **Nothing is announced**: the page does not change what it says after
  it loads; a cat drawn lazily replaces an image of the same name.

## 8. How it is verified

- **In Vitest, under node**: the data, as `gene-pages.md`, section 7,
  says. The twelve HTML files: one per id of `LOCI` and the index, each
  naming its entry and with its English `<title>`; `vite.config.ts`'s
  inputs include all twelve and `404.html`.
- **The case of the links**, in Vitest: every link to a gene page that
  the code builds, the builder's headings, the index, the header, the
  `hiddenBy` line, is made from an id of `LOCI` and `BASE_URL`, and no
  source file writes `gene/` followed by a locus id by hand. The 404's
  function that finds the locus of a wrong address is tested alone:
  `/cat_coat/gene/c/?lang=es` gives `/cat_coat/gene/C/?lang=es`,
  `/cat_coat/gene/kit/` gives `/cat_coat/gene/KIT/`,
  `/cat_coat/genes/C/` gives `/cat_coat/gene/C/`, `/cat_coat/gene/x/`
  gives nothing.
- **Every caption against its cat**, in Vitest under node, for every
  cat of `drawings.json`, through the chain with its seed. Each `look`
  key states facts that the test reads from the phenotype: the colour of
  the coat or of each area (black, chocolate, cinnamon, blue, lilac,
  red, cream, white), the pattern and whether it shows (mackerel,
  blotched, spotted, ticked, ticked with bars, none), the restriction
  of TYR (none, sepia, mink, point, albino), silver or smoke, the class
  of white (none, gloves, low, bicolour, high, all white), the hair, and
  the eyes where the look names them. The table of those facts per
  `look` is in the test, one row per key (`gene-pages.md`, section 4,
  gives the words). Then: every genotype written under a drawing gives
  the same plan as the drawn one with the same seed (`samePlan`); two
  drawings of different classes give different plans; the cats of an
  interaction's row give different plans, except in a row marked alike;
  a cat whose plan has seeded parts names its seed in the data.
- **The accessible name**, under jsdom: no cat's image has a name equal
  to its caption.
- **Under jsdom**: a page of a locus with a gene shows the nine
  sections in order with their headings, the links to NCBI and RefSeq
  and one per OMIA trait, each with `target="_blank"` and its text for
  screen readers; the I page shows no link to NCBI and the sentence that
  no molecular gene is known; the table's rows follow the builder's
  order, then the alleles not in the builder, marked; the builder's
  summary heading is a link to its gene page with `?lang=`.
- **In Playwright, on the built site**, in both languages, with axe: the
  C, I, Sp, KIT and O pages and the index load with no error and no
  violation; the headings are in order; scrolling the C page draws its
  seventeen cats, each an image with a name; a term opens its popover;
  a link to NCBI has `target="_blank"`, the icon, and an accessible name
  ending "(opens in a new tab)" with no visible text that says so; at
  320 px nothing scrolls sideways on the KIT page; the builder's panel
  heading opens the gene page in a new tab, in the builder's language,
  and the builder's cat is unchanged; the home page links to the index.
- **The 404, before release**: `vite preview` does not answer a missing
  file with `404.html`, as GitHub Pages does, so Playwright serves
  `dist/` with a small static server of the tests that answers a missing
  file with `404.html` and status 404, as GitHub Pages does. Through it:
  `/cat_coat/gene/kit` and `/cat_coat/gene/kit/?lang=es` arrive at the
  KIT page, the second in Spanish; `/cat_coat/gene/X/` shows the 404
  page with its links. `vite.config.ts`'s function `page()` gains a case
  for `404.html` at the base, beside `index.html`.
- **The timings** of the design, on the built site, in WebKit, in
  Chromium slowed ×4 and in Firefox, before the report: the first screen
  of the O and KIT pages, and a jump straight to their section of the
  cats and to their interactions; no task over 50 ms.
- **Screenshots** of `npm run screens` (`testing.md`): the C, I, KIT and
  O pages and the index, in both languages and both themes, wide and at
  320 px, which the session looks at before the report.

## 9. Left for the running application

The size of the cats, how many fit on a row, the look of the marks of
certainty and of the HGVS names, the spacing of the table and of its
blocks at 320 px, and whether a long section gets a table of contents.

## 10. Decided by the owner

The owner approved the session's recommendation on each of these four
points on 2 December 2026, with one change to the first. The points of
the content are in `gene-pages.md`, section 8, numbered on from these.

**Decision 1. The address of a gene page** (hard to undo): one page per
locus at `/cat_coat/gene/<LOCUS>/`, the id with the capitals the builder
writes, and the index at `/cat_coat/genes/`, the owner's change to the
recommended `/genes/<LOCUS>/`. The site's 404 sends a wrong case, and
`/genes/<LOCUS>/`, to the right page. Not taken: the ids in lower case,
and one page with the locus in the query.

**Decision 2. The link from the builder opens a new tab**, so the student's
cat stays in the builder, whose address does not hold it yet; decided
again with the builder's link (`docs/architecture.md`, section 8). Not
taken: the same tab.

**Decision 3. The cats of the typical variation come right after the allele
table.** Not taken: after the interactions.

**Decision 4. The interactions are introduced by the rule of blocks**: "A
block at an early step hides the steps after it: no pigment cells (W)
hides every pigment gene; no working enzyme (c/c) hides B and D", with
the late switches, a/a over the tabby pattern and orange over B, after
it (`gene-pages.md`, section 4). Not taken: the order of action alone.

## 11. Not in this spec

- The content of each page, its texts, sources and marks:
  [`gene-pages.md`](../../data/gene-pages.md).
- A link from each drawn cat to the builder with its genotype: it needs
  the builder's link, piece 3, and comes with it.
- The loci of the "more genes" panel (research, section 5): no page
  until the builder offers them.
- A page on eye colour (`docs/use-cases.md`, Later).
- A language switch on the page: the site's, when it comes.

## 12. Amendment of 2 December 2026: one page of explanations

**State: the owner asked for it on 2 December 2026, after reading the
built pages, and chose its address the same day (Decision 13, below);
the other details are the session's.** It changes sections 2, 3 and
6 where they speak of the texts below; what is not named here stays.

**Why.** Every locus page repeated the same explanations: the two
meanings of "gene", the HGVS notation under the allele table, the
legend of the marks of certainty, the general paragraph on dominance
and the one on epistasis. A student reading two pages read them twice,
and the locus's own content came after them. They move to one page,
and each locus page links to it where it needs them.

**The page of explanations**, at `/cat_coat/guide/`, file
`guide/index.html`, entry `src/apps/genes/guide.tsx`; its title
`How to read the gene pages · Genes · Cat coat genetics`. Under the
site's header, the heading level 1, then five sections, each a heading
level 2 with an `id` that a link can reach, in this order:

| `id` | heading es / en | text, unchanged (`gene-pages.md`) |
|---|---|---|
| `gene` | Las dos acepciones de «gen» / The two meanings of "gene" | `genes.panel.intro` |
| `notation` | Cómo se nombran los cambios del ADN / How the changes in the DNA are named | `genePages.alleles.notation` |
| `certainty` | Cuán seguro es cada dato / How sure each statement is | the legend of section 2, item 8: every mark of `gene-pages.md`, section 3, with its words and its sentence |
| `dominance` | Por qué un alelo domina sobre otro / Why one allele is dominant over another | `genePages.dominance.intro`, with its marks |
| `epistasis` | Cómo actúan los loci entre sí / How the loci work together | `genePages.interactions.intro`, with its mark |

The texts keep their sources and marks; only where they are shown
changes. The page lists the sources its texts cite, as a locus page
does, and ends with the links to the index and to the builder. It draws
no cat, so it loads no drawing and no locus data.

**On each locus page:**
- Item 1: the two meanings of "gene" go; in their place one line, "How
  to read this page: what a gene is, the names of the changes in the
  DNA, and how sure each statement is" / "Cómo leer esta página: qué es
  un gen, los nombres de los cambios del ADN y cuán seguro es cada
  dato", a link to the page of explanations.
- Item 4: under the table, the explanation of the notation gives way to
  a link, "How the changes in the DNA are named" / "Cómo se nombran los
  cambios del ADN", to `/cat_coat/guide/#notation`. The notes of the locus stay.
- Item 6: the general paragraph gives way to a link, "Why an allele that
  loses its function is usually recessive" / "Por qué un alelo que
  pierde su función suele ser recesivo", to `/cat_coat/guide/#dominance`; the
  locus's statements follow.
- Item 7: the paragraph on epistasis gives way to a link, "How one
  locus hides another" / "Cómo un locus oculta a otro", to
  `/cat_coat/guide/#epistasis`; the interactions follow.
- Item 8 goes. Each statement keeps its marks in words, "[by analogy]",
  which say what they are; the first mark on the page is followed by a
  link, "what the marks mean" / "qué significan las marcas", to
  `/cat_coat/guide/#certainty`.
- The glossary's popovers are unchanged.

**On the index:** the two meanings of "gene" give way to the same link
as item 1, to the page of explanations.

**Links** to the page are built by one function beside `genePageHref`,
from `BASE_URL`, with `?lang=` and the fragment, so no file writes
`guide/` by hand. A link with a fragment lands on its heading,
which is not hidden under anything fixed at the top of the page.

**Its words**, in `genePages.json`:

| key | es | en |
|---|---|---|
| `genePages.guide.title` | Cómo leer las páginas de los genes · Genes · Genética del pelaje del gato | How to read the gene pages · Genes · Cat coat genetics |
| `genePages.guide.heading` | Cómo leer las páginas de los genes | How to read the gene pages |
| `genePages.guide.link` | Cómo leer esta página: qué es un gen, los nombres de los cambios del ADN y cuán seguro es cada dato | How to read this page: what a gene is, the names of the changes in the DNA, and how sure each statement is |
| `genePages.guide.gene` | Las dos acepciones de «gen» | The two meanings of "gene" |
| `genePages.guide.notation` | Cómo se nombran los cambios del ADN | How the changes in the DNA are named |
| `genePages.guide.certainty` | Cuán seguro es cada dato | How sure each statement is |
| `genePages.guide.dominance` | Por qué un alelo domina sobre otro | Why one allele is dominant over another |
| `genePages.guide.epistasis` | Cómo actúan los loci entre sí | How the loci work together |
| `genePages.guide.toDominance` | Por qué un alelo que pierde su función suele ser recesivo | Why an allele that loses its function is usually recessive |
| `genePages.guide.toEpistasis` | Cómo un locus oculta a otro | How one locus hides another |
| `genePages.guide.toMarks` | qué significan las marcas | what the marks mean |

`genePages.certainty.heading` and `genePages.drawings.background`
stay as they are; `genePages.guide.gene`, `.notation`, `.certainty`,
`.dominance` replace the headings of the locus page that went.

**How it is verified**, added to section 8: the page of explanations
has its five sections in order, each with its `id` and its text, in
both languages, with axe in Playwright; no locus page shows
`genes.panel.intro`, `genePages.alleles.notation`,
`genePages.dominance.intro`, `genePages.interactions.intro` or the
legend; each shows the four links, with `?lang=` and the right
fragment; a link followed in the browser lands on its heading, in view;
the HTML file and its entry are in `vite.config.ts`'s inputs.

**Decision 13, the address** (hard to undo, as Decision 1 was).
Decided by the owner on 2 December 2026: `/cat_coat/guide/`, at the
base of the site, beside the builder, so that the later applications,
the crosses and the problems, can link to it as well. Not taken:
`/cat_coat/genes/guide/`, proposed by the session, `/genes/how-to-read/`
and `/genes/about/`.

## 13. Amendment of 2 December 2026: what the code review changed

**State: the fixes of the code review of 2 December 2026 that hold,
decided by the session or by the owner as the plan, phase 4, says.**
They change the sections named; the texts are in `genePages.json`
unless said.

**The sections of a locus page.** Under the heading, a navigation named "On this page" / "En esta página"
(`genePages.sections.label`) lists the sections of the page as links to
their headings, since a page is 9,400 to 10,000 px tall on a wide
screen and 18,500 to 19,600 at 320 px. An address with a section's
anchor, `/gene/O/#cats`, lands on that heading once the page is drawn,
in Chromium, WebKit and Firefox, as do the links of the page of
explanations.

**The location.** The strand is said in words, "It is read from the
minus (−) strand" / "Se lee en la cadena menos (−)"
(`genePages.strand.plus`, `.minus`, `gene-pages.md`, section 4); I's
location has its mark, `[shown in cats]`.

**The allele table.** A g. name on an assembly other than Fca126, O's
deletion, is followed by "on the previous assembly, felCat9" / "en el
ensamblaje anterior, felCat9" (`genePages.alleles.assembly`, with
`{assembly}`).

**The cats.** The sentence above the typical variation is the locus's,
from its data (`gene-pages.md`, section 1): `.background`, O's
`.backgroundO`, C's `.backgroundC` (Decision 15). A look with marks,
the W/W cat's, is followed by them. Each row of cats of an interaction
begins with what its cats differ at, made from their genotypes, "These
differ at O." / "Estos gatos difieren en O."; at two loci, "at O and
A" / "en O y en A" (`genePages.interactions.differ`,
`genePages.interactions.and`); the line "These cats look the same"
stays under its own row. The description of a cat not yet drawn is in
an element hidden from everyone, so that a screen reader reads it once,
as the image's description, and not again as text of the page.

**The line on white**, `genePages.interactions.hiddenBy`, is shown
where the core says that a W/w<sup>+</sup> cat and a c/c cat both hide
the locus, and carries the marks of `common.json`: `[shown in cats]`,
and on O `[shown in cats, inferred]`.

**The sources** list the references in the order of their first
citation on the page, as a reader's citation, with no working notes of
the research (`gene-pages.md`, section 1).

**Numbers** in the texts are written as `Intl.NumberFormat` of the
language writes them: "95.000" in Spanish.

**A glossary term and the punctuation after it** stay on one line, so
that ": desde ahí…" does not begin a line.

**The way back** is "Open the coat builder" (section 6). **The 404**
gains a third link, to the builder (`notFound.builder`, "Constructor de
pelajes" / "Coat builder"), and accepts `/Gene/C/`, `/GENES/`, a
trailing `index.html` and a doubled slash, `/gene//C/`, sending each to
its page with the query kept; an address it would send to itself is
the 404 page, never a loop.

**When the drawing fails to download.** The code that draws a cat comes
apart from the page (the design, Download). When it fails to come, the
next cat to come near tries again, since the failure is not kept; the
loading started after the page has loaded catches its own failure. The
page says it once, above the first section, as a download that failed,
not as an error of the site's code: "No se han podido descargar los
dibujos de los gatos. Vuelve a cargar la página para verlos." / "The
drawings of the cats could not be downloaded. Reload the page to see
them." (`genePages.drawings.failed`), and the error bar is not shown
for it.

**Errors.** The data files are read while the page is drawn, under its
error boundary, not while its modules load, so that a refused file
shows the error bar and the page's heading, not a blank page; the same
holds for the builder's own files, `loci.json`, `palette.json` and
`phenotype.json` (the owner's word of 2 December 2026). A locus page has
one boundary per section and one per cat, so that a failure loses that
section, its heading kept, or that cat, and the rest of the page stays.
The start-up of a page, the error bar, the status region, the language
and the boundary, is one function of `src/ui/shell` that the home page,
the builder and the gene pages share.

**Printing.** A printed page, or one saved as a PDF, draws every cat
still waiting before it prints, on the browser's `beforeprint`, so that
a teacher's handout has no empty boxes.

**The builder's summary heading.** The link's name is the locus's name
alone, "Locus A (agouti)"; "(opens in a new tab)" is its description,
read after it, so that the heading is announced by its name.

**Links** between the site's pages are made by the functions of
`src/ui/siteLinks.ts`, the home page's and the builder's among them,
with `?lang=`.

**Its words**:

| key | es | en |
|---|---|---|
| `genePages.sections.label` | En esta página | On this page |
| `genePages.alleles.assembly` | en el ensamblaje anterior, {assembly} | on the previous assembly, {assembly} |
| `genePages.interactions.differ` | Estos gatos difieren en {loci}. | These differ at {loci}. |
| `genePages.interactions.and` | {first} y en {second} | {first} and {second} |
| `genePages.drawings.failed` | No se han podido descargar los dibujos de los gatos. Vuelve a cargar la página para verlos. | The drawings of the cats could not be downloaded. Reload the page to see them. |
| `notFound.builder` (in `notFound.json`) | Constructor de pelajes | Coat builder |

**How it is verified**, added to section 8: under jsdom, no locus page
and no item of the index shows "What is known" / "Qué se sabe"; the section
list links to every section's id; a row of an interaction names the
loci its cats differ at; the 404's function takes the new addresses
and gives nothing for an address it would send to itself; a failed
download is said once and the next cat tries again; a refused data
file shows the error bar's heading; a section that throws leaves the
others; under Playwright, `/gene/O/#cats` lands on its heading, the
printed page has every cat drawn, and a link of the page of
explanations lands on its heading.
