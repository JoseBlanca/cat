# Screen spec: the gene pages

The gene pages are a new application of cat_coat: one page per locus,
eleven in all, at `jblanca.net/cat_coat/genes/<locus>/`, and an index
of them at `jblanca.net/cat_coat/genes/`. A page sets two things side
by side. The **molecular gene** is a stretch of DNA at one place on one
chromosome, a sequence that can be read and described in one cat. The
**Mendelian gene** is the Mendelian variation at that place, the
differences between cats whose segregation, one allele from each
parent into each kitten, gives the ratios among the kittens. The page
gives the gene's place, its protein, the change in the DNA behind each
allele, why one allele is dominant over another, how the locus works
with the other loci, and the cat of each genotype, drawn by the
builder's own drawing; and it marks every statement with how sure it
is, in the words of the research.

Written on 1 December 2026. State: **draft**, not yet revised by the
spec-reviewer and the first-reader. No code yet. It serves the cases
G1, G2 and G3 of [`docs/use-cases.md`](../../../use-cases.md). The
content each page reads, its texts in both languages with their sources
and marks of certainty, is in
[`docs/specs/data/gene-pages.md`](../../data/gene-pages.md); this spec
says what the screen does with it. It reads the existing texts of
[`docs/specs/data/genes.md`](../../data/genes.md) and
[`docs/specs/data/glossary.md`](../../data/glossary.md), and draws cats
with `reactionNorm`, `phenotype`, `planCat` and the component `Cat`
([`docs/specs/render/plan-cat.md`](../../render/plan-cat.md), section
6). It changes the builder's gene panel in one place, its heading
([`docs/specs/ui/genotype-editor.md`](../../ui/genotype-editor.md),
section 7), and adds a link to the home page.

The owner listed what a gene page holds on 1 December 2026, in this
order: the name; the place on the genome; the molecular gene, with
links to NCBI Gene and RefSeq; the alleles with their changes in the
DNA and the protein, the Mendelian variation that segregates; why each
allele is dominant or recessive, with its certainty; the interactions
with other genes, each with a pair of cats; the cats of each genotype
class, everything else wild type; glossary terms as popovers and links
to Wikipedia as in the builder; and, where something is not known, the
part left out with a sentence that says so. The owner's frame runs
through the page: "the molecular gene is a DNA sequence we can describe
in one individual; the Mendelian gene is the Mendelian variation
between individuals, and the ratios among offspring come from its
segregation". No text of these pages uses the word "factor" for
Mendel's unit; it says "Mendelian variation" / "variación mendeliana"
(Open 4 is about the protein names that contain the word).

Words of the web used here: a **static page** is an HTML file that the
host sends as it is, the same to everyone; an **entry** is the
TypeScript module a page loads first; a **landmark** is a region of the
page that a screen reader lists so that its user can jump to it (the
header, the navigation, the main content); **lazy drawing** is drawing a
cat only when it comes near the part of the page the user sees.

## The design

The designing skill asks for a design when a piece adds a kind of
module or page the architecture does not have, or something hard to
undo. This piece does both, so it has this short design; on approval,
`docs/architecture.md` is revised in sections 6, 7, 13 and 14 to match,
in the branch of the piece.

**The problem.** `docs/architecture.md` (section 7) has one page per
application, each an `index.html` in a folder of its own, with its own
entry. The gene pages are one application with twelve pages, eleven of
them the same screen for a different locus. Each needs an address of its
own that a teacher can say aloud and that keeps working once shared
(case G2), and a title of its own when the address is pasted into a
class's tools. A page draws up to 24 cats (section 2, "The cost of the
drawings"); the builder draws one.

**The options.**

| | a. One page per locus, `/genes/C/` | b. One page, the locus in the query, `/genes/?locus=C` | c. Pages written as HTML at build time, with no script |
|---|---|---|---|
| address a teacher says aloud | "cat_coat, genes, C" | "genes, question mark, locus equals C" | as a |
| title of a pasted link | the locus's own, in English (`docs/architecture.md`, section 8) | one title for all eleven | the locus's own |
| files | twelve HTML files of six lines, one entry module | one HTML file, one entry | a build step that runs React in node, a kind of module the architecture does not have |
| what the browser downloads for a second locus | nothing new but the HTML: the eleven pages share one script, cached | nothing new | a page of its own, about the size of its text |
| a locus added later | one more HTML file, which the build refuses to forget (below) | nothing | as a |

**The choice: a.** It gives the address and the title that case G2
needs at the cost of twelve small files, and needs nothing the
architecture lacks: the pages are Vite's multi-page build as it is, and
the eleven locus pages load one entry, `src/apps/genes/main.tsx`, which
reads the locus from its HTML, `<div id="root" data-locus="C">`.
Option b would win if the addresses could change later at no cost; they
cannot, once teachers have shared them. Option c would win if the pages
had to work without JavaScript; the builder already needs it, and the
pages draw their cats with the same code.

**The files.** `genes/index.html` is the index; `genes/<locus>/index.html`
is a locus's page, for each id of `LOCI` (`src/core/loci.ts`): `O`, `A`,
`B`, `C`, `D`, `I`, `T`, `Ti`, `Sp`, `KIT`, `L`. They are written by
hand and kept in the repository. `vite.config.ts` makes its list of
gene pages from `LOCI`, so that a locus with no HTML file stops the
build, and a test checks that each file names its own locus and has its
English title.

**The invariants** of `docs/architecture.md`, section 11, all hold:
- 2. The function that describes a cat in words for a screen reader,
  `describeCat`, is in `src/apps/builder/` and the gene pages need it.
  No application imports another, so it moves to `src/ui/cat/`, with
  its texts, the `builder.describe.*` and `eyes.*` entries of
  `builder.json`, moved unchanged to a new file,
  `src/data/i18n/catDescription.json`. The builder imports it from
  there; nothing else of the builder changes.
- 3. A gene page holds no choice of the user: what it shows is fixed by
  its locus and its language.
- 4. Each cat drawn on a page has a fixed seed, written in the data, so
  the page shows the same cats in every browser and at every visit.
- 6. Every statement a page shows has its source and its mark of
  certainty, from the research (`gene-pages.md`).
- 7. The links to NCBI, OMIA and Wikipedia are links the user follows,
  not requests the page makes; nothing is fetched from another origin.
- 10. The drawing and the description of every cat are made from its
  phenotype, through `reactionNorm`, `phenotype` and `planCat`, never
  from its genotype. A caption names a genotype and what its cat looks
  like in a sentence of the research, as the builder's gene panel
  already does (`genes.md`, `.looks`); the tests check each caption's
  class against the drawing (section 8).

**Hard to undo**: the addresses `jblanca.net/cat_coat/genes/` and
`jblanca.net/cat_coat/genes/<locus>/`, with the locus ids as `loci.ts`
writes them (Open 1). They join `docs/architecture.md`, section 13. A
locus renamed later keeps its old folder, with a page that links to the
new one. The new data files are read by this application alone, and
their format can change with it.

**The costs of the web.**
- **Download.** A page loads React and the shared shell, cached across
  the site (86.60 KB gzipped, measured for the builder on 1 December
  2026, `docs/architecture.md`, section 14), the core, `planCat`, the
  artwork (35 KB gzipped), and the texts: the gene pages' texts of all
  eleven loci in both languages, the glossary, `genes.json` and
  `sources.json` (8.7 KB gzipped when it left the builder). Not measured:
  no code. The estimate is about 180 KB gzipped, under the site's budget
  of 200 KB; it is measured in the first phase of the plan, and a page
  over the budget comes back here, with one text file per locus as the
  first remedy.
- **The page frozen.** The O page draws 24 cats, the C page 17, and
  the KIT page 15, four of them with white spotting, whose white the
  browser computes with filters (`docs/architecture.md`, section 9).
  Each cat is a copy of a 128 KB drawing. Not measured. The first phase
  of the plan times the first drawing of the O and KIT pages on the
  built site, in Safari and Firefox; when a task of the main thread
  passes 50 ms, the cats are drawn lazily, each when it comes within one
  screen of the window, with `IntersectionObserver` (Safari 12.1,
  Firefox 55, Chrome 58: inside the floor of section 10).
- **The browsers**: nothing beyond what the builder uses, but for
  `IntersectionObserver` if the lazy drawing is needed.
- **GitHub Pages**: static files only, as now. A mistyped address, a
  locus in lower case, `/genes/c/`, gets GitHub's page "404, file not
  found", since the site has no 404 page of its own.
- **Accessibility**: section 7.
- **What is lost when the tab is closed**: nothing; the pages hold no
  choice.

**How it is tested, and what would prove it wrong**: the test of the
twelve files, and the timings above. A first drawing of the O page over
50 ms in Safari, with lazy drawing on, would send the design back, to
fewer cats per page.

## 1. The pages and their addresses

| page | address | its file |
|---|---|---|
| the index | `/cat_coat/genes/` | `genes/index.html` |
| a locus | `/cat_coat/genes/<locus>/`, `<locus>` one of `O`, `A`, `B`, `C`, `D`, `I`, `T`, `Ti`, `Sp`, `KIT`, `L` | `genes/<locus>/index.html` |

The language is the site's: the `lang` parameter of the address, then
the browser's storage, then the browser's languages, then English
(`docs/architecture.md`, section 8). Every link between the site's pages
carries `?lang=` with the page's language, so that a teacher who sends
any of these addresses sends its language too. The static `<title>` of
each file is English, `Locus C (colour) · Genes · Cat coat genetics`,
and the page sets it, and `<html lang>`, to the chosen language on load.

## 2. A gene page

### What it shows, in order

The page is the locus's sections in the order the owner gave, under a
header. The texts, the data and the marks come from `gene-pages.md`,
whose section of the same name gives the content of each part.

0. **The header**: a navigation landmark with three links, to the
   home page, to the index of the genes, and to the coat builder.
1. **The name.** The heading of the page, level 1, "Locus C (colour)" /
   "Locus C (color)", the locus's label of `genetics.json` with the word
   "Locus" (`genes.panel.locus`). Under it, what is known of the locus,
   in words: "What is known: gene and variant known"
   (`genePages.status` with `genes.status.<status>`); then the two
   meanings of "gene", the builder's text (`genes.panel.intro`).
2. **Where it is.** Heading level 2. For a locus with a gene: the
   chromosome, the first and last base of the gene on the cat's
   reference genome, its name, and the strand the gene is read from,
   with a link to the RefSeq record of the chromosome. For I: the
   interval of the 2009 mapping, on an earlier assembly, and that it has
   not been carried over. For Sp: that nobody has mapped it. Numbers are
   written by `Intl.NumberFormat` of the page's language, "43.917.548"
   / "43,917,548".
3. **The molecular gene.** Heading level 2. For a locus with a gene:
   - the gene's symbol in italics and its official name, as NCBI gives
     it, in English on both pages (`lang="en"`), "*TYR*, tyrosinase";
   - what its protein does, a few statements, each with its marks;
   - the length of its protein in amino acids;
   - the links: NCBI Gene; RefSeq, the mRNA and the protein; OMIA, the
     page of each trait of the locus, where its variants are listed; and
     a sentence that says what kind of RefSeq record it is, based on cat
     mRNA (NM_) or predicted from the genome (XM_), since four of the
     nine genes have no NM_ record (research, section 10, "Terms used
     below").

   For I and Sp, which have no molecular gene: a sentence that says so,
   and that the page therefore has no sequence, no protein and no links
   to NCBI (I keeps the links to its two OMIA pages, which describe the
   trait); then what is known instead, with its marks
   (`gene-pages.md`, I and Sp). The heading stays, so that the page has
   the same outline for every locus.
4. **The Mendelian gene: its alleles.** Heading level 2. The frame:
   the Mendelian gene is the variation that segregates. Then a table,
   one row per allele, in order of dominance as `loci.ts` gives it, the
   alleles the builder offers first and then those it does not, each
   marked "not in the builder" / "no está en el constructor". Its
   columns:
   - **Allele**: the symbol, by `AlleleSymbol`, and its name
     (`genetics.json`, `allele.<locus>.<id>.name`);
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

   Under the table: a line that explains the notation, c., g. and p.;
   and, where the locus has one, the note on several DNA changes that
   are one allele (C, T, Ti, L) or two that are two alleles (KIT), and
   the note that the site treats the locus as one locus with a dominant
   allele by assumption (Sp).
5. **Why one allele is dominant over another.** Heading level 2. A
   paragraph shared by every page, the general principle (research,
   section 11.1), then the locus's statements, one paragraph each, each
   with its marks: which allele hides which, and what in the molecular
   gene makes it so, where known.
6. **How it works with other loci.** Heading level 2. A sentence that
   defines epistasis, then each interaction that names this locus, under
   a heading level 3 that states it, "Orange hides the agouti locus",
   with its paragraph and marks and its cats side by side. Then, for a
   locus whose colour or pattern a white cat hides, one line with links
   to the KIT and C pages, where those cats are drawn. For KIT and L,
   the line on their linkage, which changes the ratios of a cross and
   not the look of a cat.
7. **The cat of each genotype.** Heading level 2. A sentence on what is
   held fixed: every other locus at the wild type, the alleles of a
   short-haired tabby with black stripes, XY, but at O, whose cats need
   both sexes. Then one drawing per genotype class, in order of
   dominance; under each, every genotype of the class, by
   `GenotypeText`, and what the cat looks like. Where the site draws two
   genotypes alike that nobody has compared in cats, c<sup>b</sup>/c with
   c<sup>b</sup>/c<sup>b</sup>, the caption says so. A cat whose seed
   drew something, the white of S, the eyes of W, the patches of a
   tortoiseshell, has a line that says what chance decided.
8. **How sure each statement is.** Heading level 2. The marks of
   certainty used on the page, each with its words and one sentence.
9. **Sources.** Heading level 2. The references the page's statements
   cite, from `sources.json`, as their citation text, in English
   (`lang="en"`), the `*…*` of a journal's name in italics; and the
   date the molecular data were read, 1 December 2026.
10. **The way back**: a link, "Try these alleles in the coat builder",
    to the builder in the page's language. It opens the builder's first
    cat: the builder's address does not yet hold a genotype.

### The cats

Each cat is drawn by `Cat` (`plan-cat.md`, section 6), from a genotype
of the data, with `reactionNorm`, then `phenotype` with the seed of the
data as its environment, then `planCat`. Its name for a screen reader is
its caption's genotype and look, "C/C, C/c: full colour"; its
description is `describeCat` of its phenotype. The cats of an
interaction are a row, side by side on a wide screen, one under the
other below 30em; the cats of the typical variation are a grid. The
drawings are smaller than the builder's, about 12em wide, and the layout
is found in the running application.

### The cost of the drawings

Cats per page, the typical variation and the interactions together, from
`gene-pages.md`: O 24, A 18, C 17, Ti 15, KIT 15, B 13, T 12, D 8, I 7,
Sp 6, L 2: 137 drawings over the eleven pages, of 89 cats in the data,
31 of them in the typical variation, since an interaction is drawn on
the page of each locus it names.

## 3. The index

At `/cat_coat/genes/`:
- the header, as on a locus page, its link to the index omitted;
- the heading, level 1, "The genes of the coat" / "Los genes del
  pelaje", and two sentences: the two meanings of "gene"
  (`genes.panel.intro`), and what a page holds (`genePages.index.intro`);
- the loci in the blocks of the builder's editor, each under its block's
  heading, level 2 (`genotypeEditor.block.*`): pigment colour (O, B, C,
  D, I), pattern (A, T, Ti, Sp), white (KIT), hair (L). Each locus is a
  list item: a link named by the locus, "Locus C (colour)", then its
  gene and chromosome (`genes.line.*`) and what is known of it
  (`genes.status.*`);
- no cat.

## 4. In the builder, and on the home page

- **The heading of a gene summary becomes the link to its page**, in the
  panel and under a row (`genotype-editor.md`, section 7, "What a
  summary shows", which says it becomes a link when the pages exist).
  The link is the heading's text, "Locus A (agouti)"; the heading keeps
  its level and still takes the focus when an info button is pressed.
  The link opens the page in a new tab, so the student's cat stays in
  the builder, whose address does not hold it yet (Open 2). It follows
  the rule of every link of the site that opens a tab
  (`genotype-editor.md`, section 7, Accessibility): underlined, a small
  external-link icon after it, hidden from screen readers, and "(opens
  in a new tab)" / "(se abre en una pestaña nueva)" for screen readers
  only, with no visible text that says so. The locus's label in a row of
  the editor stays text.
- **The home page** gains a link to the index, "The genes of the coat"
  / "Los genes del pelaje", with a line on what is there
  (`home.genes.link`, `home.genes.about`).

The test of `GeneSummary` that its heading is plain text, not a link
(`genotype-editor.md`, section 7, How it is verified), is turned round.

## 5. The states

| state | what the user sees | what they can do |
|---|---|---|
| a locus with a molecular gene (C) | every section; the location with a link to the chromosome's RefSeq record; the gene, its protein, the links to NCBI Gene, RefSeq and OMIA; a table of six alleles, four in the builder and c<sup>2</sup> and c<sup>m</sup> marked "not in the builder"; six statements of dominance; six interactions with twelve cats; five cats of the typical variation | read; open a term's popover; follow a link to NCBI, OMIA or Wikipedia in a new tab; go to another gene through the index; open the builder |
| a locus without a molecular gene (I, Sp) | the section "The molecular gene" with its heading and the sentence that no molecular gene is known, then what is known instead; no links to NCBI; the alleles' DNA "Not known"; Sp's location "nobody has mapped it", I's the 2009 interval; the marks "classical breeding data" (I) and "an assumption of this site" (Sp) on their dominance | as above |
| a locus with four alleles in the builder (KIT) | four rows in the builder's order, W, S, w<sup>+</sup>, w<sup>g</sup>, and w<sup>sal</sup> not in the builder; the note that W and S are two insertions at one site; five cats of the typical variation, four of them on one row on a wide screen; the caption of S/w<sup>+</sup>, S/w<sup>g</sup> with the mark that S has not been crossed with w<sup>g</sup>; the white of the S cats said to be illustrative | as above |
| X-linked (O) | the cats of O in both sexes: O/Y with O/O, O/o with the XXY male O/o/Y, o/Y with o/o; the line on what an XXY male is | as above |
| a cat that chance drew | under the cat, the line on what chance decided: the white of S, the eyes of W, the patches of a tortoiseshell | |
| uncertain | at every statement its marks in words, "[general principle, by analogy]", "[not confirmed]"; the legend of the marks before the sources | open the legend by its heading |
| narrow, 320 px | one column; the cats of an interaction one under the other; the table of alleles becomes one block per allele, its column names written before each value, so that nothing scrolls sideways; an HGVS name, which has no spaces, breaks anywhere (`overflow-wrap: anywhere`) | as above |
| the other language | the same page, every text in Spanish or in English; the official gene name, the citations and the HGVS names the same in both, the first two marked as English | |
| the index | the loci in four blocks, each a link with its gene line and status | open a locus's page |
| an address that does not exist, `/genes/c/` | GitHub's page "404, file not found" (the design, "The costs of the web") | correct the address, or go to the home page |
| an error of the code | the error bar every page has, at the top; the rest of the page stays | reload |

## 6. Its words

The fixed texts of the screen, in `src/data/i18n/genePages.json` beside
the texts of the content, which `gene-pages.md` gives. The texts state
no fact of genetics but the frames and the legend, whose sources are
given with them in `gene-pages.md`. The Spanish speaks to the reader
with "tú", as the builder does.

| key | es | en |
|---|---|---|
| `genePages.page.title` | Locus {locus} · Genes · Genética del pelaje del gato | Locus {locus} · Genes · Cat coat genetics |
| `genePages.nav.label` | Navegación del sitio | Site navigation |
| `genePages.nav.home` | Inicio | Home |
| `genePages.nav.index` | Todos los genes | All the genes |
| `genePages.nav.builder` | Constructor de pelajes | Coat builder |
| `genePages.status` | Qué se sabe: {status} | What is known: {status} |
| `genePages.location.heading` | Dónde está | Where it is |
| `genePages.molecular.heading` | El gen molecular | The molecular gene |
| `genePages.mendelian.heading` | El gen mendeliano: sus alelos | The Mendelian gene: its alleles |
| `genePages.dominance.heading` | Por qué un alelo domina sobre otro | Why one allele is dominant over another |
| `genePages.interactions.heading` | Cómo actúa con otros loci | How it works with other loci |
| `genePages.drawings.heading` | El gato de cada genotipo | The cat of each genotype |
| `genePages.certainty.heading` | Cuán seguro es cada dato | How sure each statement is |
| `genePages.sources.heading` | Fuentes | Sources |
| `genePages.sources.intro` | Lo que dice esta página viene de estas publicaciones y bases de datos. Los datos moleculares se leyeron el 1 de diciembre de 2026. | What this page says comes from these papers and databases. The molecular data were read on 1 December 2026. |
| `genePages.builderLink` | Prueba estos alelos en el constructor de pelajes | Try these alleles in the coat builder |
| `genePages.molecular.officialName` | Nombre oficial del gen en NCBI: {name} | Official gene name at NCBI: {name} |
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
| `genePages.drawings.background` | Cada gato difiere de los demás solo en este locus. En todos los otros loci lleva el {term:wildType}: es un macho atigrado de pelo corto, con rayas negras. | Each cat differs from the others at this locus alone. At every other locus it carries the {term:wildType}: a short-haired tabby male with black stripes. |
| `genePages.drawings.backgroundO` | Cada gato difiere de los demás solo en este locus y en sus cromosomas sexuales. En todos los otros loci lleva el {term:wildType}: un atigrado de pelo corto con rayas negras. | Each cat differs from the others at this locus and in its sex chromosomes alone. At every other locus it carries the {term:wildType}: a short-haired tabby with black stripes. |
| `genePages.drawings.one` | Un dibujo vale por todos los genotipos escritos debajo de él: dan el mismo gato. | One drawing stands for every genotype written under it: they give the same cat. |
| `genePages.interactions.pair` | Cada gato difiere de los demás de su fila solo en los loci que se nombran; todo lo demás es el {term:wildType}. | Each cat differs from the others in its row only at the loci named; everything else is the {term:wildType}. |
| `genePages.interactions.alike` | Estos gatos se ven iguales: la diferencia de genotipo solo se vería en sus crías. | These cats look the same: the difference in genotype would show only in their kittens. |
| `genePages.interactions.hiddenBy` | Como todo el color y el dibujo, este locus no se ve en un gato blanco por {W}, ni en un albino, {cc}: lo muestran las páginas de {kitPage} y de {cPage}. | Like all colour and pattern, this locus does not show in a cat white by {W}, nor in an albino, {cc}: the {kitPage} and {cPage} pages show it. |

In `genePages.interactions.hiddenBy`, `{W}` and `{cc}` are the allele
W and the genotype c/c, drawn by `AlleleSymbol`, and `{kitPage}` and
`{cPage}` are links to the KIT and C pages, named by the locus's label;
they are not allele ids, so that the test of allele placeholders does
not read them as alleles. The marks of certainty, their
words and their sentences, are `gene-pages.md`'s, section 3.

The index and the home page:

| key | es | en |
|---|---|---|
| `genePages.index.title` | Genes · Genética del pelaje del gato | Genes · Cat coat genetics |
| `genePages.index.heading` | Los genes del pelaje | The genes of the coat |
| `genePages.index.intro` | Una página por locus: dónde está su gen, qué hace su proteína, qué cambio del ADN da cada alelo, por qué uno domina sobre otro, cómo actúa con los demás loci y cómo es el gato de cada genotipo. | One page per locus: where its gene is, what its protein does, which change in the DNA makes each allele, why one is dominant over another, how it works with the other loci, and what the cat of each genotype looks like. |
| `genePages.index.item` | {gene}. {status}. | {gene}. {status}. |
| `home.genes.link` | Los genes del pelaje | The genes of the coat |
| `home.genes.about` | Una página por gen: su ADN, sus alelos y los gatos que dan. | A page per gene: its DNA, its alleles and the cats they give. |

## 7. Accessibility

What these pages ask beyond what React Aria gives, at WCAG 2.2 AA:
- **Landmarks and headings.** A header with the navigation, named "Site
  navigation"; the main content; the headings in order, one level 1, the
  sections at level 2, each interaction at level 3, with no level
  skipped (1.3.1, 2.4.6). A screen-reader user moves from section to
  section by heading.
- **The allele table** is a table with a caption, "The alleles of locus
  C", and column headers; the allele's cell is the row's header
  (`<th scope="row">`), so a screen reader names the allele with every
  cell. At 320 px it is shown as blocks by CSS alone, and keeps its table
  semantics.
- **The cats.** Each is one image, named by its caption's words and
  described by `describeCat` (`plan-cat.md`, section 6; 1.1.1). Each
  is in a `<figure>` whose `<figcaption>` is the visible caption; the
  cats of an interaction are a list, so a screen reader says how many
  there are. Nothing in a caption leans on the colour of the drawing:
  the look is said in words (1.4.1).
- **The marks of certainty** are words in brackets, never a colour or
  an icon alone (1.4.1).
- **The glossary terms** are the builder's buttons with their popovers
  (`glossary.md`, section 1), at every appearance.
- **The links** are underlined and say where they go, "NCBI Gene: the
  record of TYR", never "here" (2.4.4). Every link to another site, NCBI,
  OMIA, Wikipedia, opens a new tab, so a page of the site stays where it
  was, with the external-link icon and the text for screen readers only;
  the links between the site's own pages open in the same tab, with no
  icon.
- **The language.** A text in English on the Spanish page, the official
  gene name and the citations, has `lang="en"` (3.1.2).
- **The focus** follows the order of the page; every link and term is
  reached by the Tab key, and nothing traps it. A target is at least
  24 × 24 CSS pixels (2.5.8).
- **At 320 CSS pixels** nothing scrolls sideways (1.4.10).
- **Nothing is announced**: the page does not change after it loads.

## 8. How it is verified

- **In Vitest, under node**: the data, as `gene-pages.md`, section 5,
  says. The twelve HTML files: one per id of `LOCI` and the index, each
  with its `data-locus` and its English `<title>`; `vite.config.ts`'s
  inputs include all twelve.
- **In Vitest, at the cats** (node, with `planCat`): in each locus's
  typical variation, every genotype written under a drawing gives the
  same plan as the drawn one with the same seed (`samePlan`), the eyes
  left out in the class W/-, where the KIT pair weighs them
  (`phenotype.md`); two drawings of different classes give different
  plans; a drawing whose data names a class of white, S/w<sup>+</sup>
  "bicolour", S/S "high", draws a grade of that class (`phenotype.json`,
  `nameClass`); a cat whose plan has seeded parts names its seed in the
  data. In each interaction, the cats of a row give different plans,
  except in a row marked alike, where they give the same.
- **In Vitest, under jsdom**: a page of a locus with a gene shows the
  nine sections in order with their headings, the three links to NCBI
  and RefSeq and one per OMIA trait, each with `target="_blank"` and
  its text for screen readers; the I page shows no link to NCBI and the
  sentence that no molecular gene is known; the table's rows follow
  `ALLELES`, then the alleles not in the builder, marked; `GeneSummary`'s
  heading is a link to `genes/<locus>/?lang=<language>`.
- **In Playwright, on the built site**, in both languages, with axe: the
  C, I, Sp, KIT and O pages and the index load with no error and no
  violation; the headings are in order; the C page draws its seventeen
  cats, each an image with a name; a term opens its popover; a link to
  NCBI has `target="_blank"`, the icon, and an accessible name ending
  "(opens in a new tab)" with no visible text that says so; at 320 px
  nothing scrolls sideways on the KIT page, the allele table included;
  the builder's panel heading opens the gene page in a new tab, in the
  builder's language, and the builder's cat is unchanged; the home page
  links to the index; `/genes/c/` is not served.
- **The timings** of the design: the first drawing of the O and KIT
  pages in WebKit and Firefox on the built site.
- **Screenshots** of `npm run screens` (`testing.md`): the C, I, KIT and
  O pages and the index, in both languages and both themes, wide and at
  320 px, which the session looks at before the report.

## 9. Left for the running application

The size of the cats, how many fit on a row, the look of the marks of
certainty and of the HGVS names, the spacing of the table and of its
blocks at 320 px, and whether a long section gets a table of contents.

## 10. Open points

**Open 1. The address of a gene page** (hard to undo). Teachers will
share these addresses, so they cannot change once published.
- (a) `/cat_coat/genes/C/`, the locus id as the builder writes it:
  `KIT`, `Ti`, `Sp` keep their capitals. Reads as the notation; a
  student who types `/genes/c/` gets GitHub's "404" page.
- (b) The same in lower case, `/genes/c/`, `/genes/kit/`, `/genes/ti/`:
  easier to type, and the eleven ids stay distinct in lower case; the
  address no longer matches the symbol, and a capital typed by habit
  gets the 404.
- (c) One page with the locus in the query, `/genes/?locus=C` (the
  design, option b).

Recommended: (a), the session's recommendation given to the owner on 1
December 2026, since the address then says the locus as a slide or a
textbook writes it; a page "404" of the site's own, which could send
`/genes/c/` to `/genes/C/`, is a small later piece. Meanwhile: (a).

**Open 2. Whether the link from the builder opens a new tab.** The
builder's address does not hold the cat yet (its link is piece 3 of the
builder, `docs/architecture.md`, section 8), so a link that opens the
gene page in the same tab loses the student's cat on the way back.
- (a) A new tab, with the icon and the text for screen readers: the cat
  stays; a student on a phone ends with two tabs.
- (b) The same tab: one tab; the cat is lost until the builder's link
  exists, after which the way back can carry it.

Recommended: (a) until the builder's address holds the cat, then (b),
decided again with that piece. Meanwhile: (a).

**Open 3. Where the cats of the typical variation go.** The owner's
order puts them after the interactions, near the end of the page. A
student who reads the allele table and then the dominance meets the
words "A/a looks like A/A" before seeing either cat.
- (a) The owner's order: name, place, molecular gene, alleles,
  dominance, interactions, cats.
- (b) The cats right after the allele table, so that the dominance and
  the interactions are read beside the cats they explain; the rest in
  the owner's order.

Recommended: (b). Meanwhile: (a), the order the owner gave.

**Open 4** is a point of the content: the protein names that contain
the word "factor" (`gene-pages.md`, Open 6).

## 11. Not in this spec

- The content of each page, its texts, sources and marks:
  [`gene-pages.md`](../../data/gene-pages.md).
- A link from each drawn cat to the builder with its genotype: it needs
  the builder's link, piece 3, and comes with it.
- A 404 page of the site's own (Open 1).
- The loci of the "more genes" panel (research, section 5): no page
  until the builder offers them.
- A page on eye colour (`docs/use-cases.md`, Later).
- A language switch on the page: the site's, when it comes
  (`docs/specs/apps/builder/screen.md`, the other language).
