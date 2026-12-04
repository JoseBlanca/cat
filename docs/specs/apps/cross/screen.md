# Screen spec: the cross simulator

The cross simulator is a page where the user chooses the genotype of a
mother and of a father and sees the kittens they can have: one class of
kittens per row, by **phenotype**, how the kitten looks as its genes
decide it, or by **genotype**, each class drawn, with its exact
proportion and, on request, a random sample of kittens counted by class.
The table holds only the loci at which the kittens can differ; the
others are listed under it. A cross of more than 16 classes is not
shown as a table: the page gives the number of classes and a file to
download.

Written on 2 December 2026. State: approved by the owner on 2 December
2026, after revision the same day by an architecture-reviewer, a
spec-reviewer and a first-reader; **amended on 2 December 2026 after the
owner tried the page**, revised 2 December 2026 by a spec-reviewer, an
architecture-reviewer and a first-reader, and approved by the owner on
3 December 2026: the loci found and not chosen, the
views by phenotype and by genotype, the χ² test off the page, and the
download (section 10, decisions 10 to 13); **amended on 3 December
2026 after the code review of phase 4**, to the owner's two decisions of
that day, the cap of 512 in both views and the proportions of a table
over one common denominator, and to the findings of the review: the
words of sections 4 and 5, the order under the table, the two choices
one above the other, the error states and the announcements of a
sample; and on 3 December 2026, for the genotype finder, the words of
the phenotype classes and the four notes of an assumption moved, unchanged,
to `phenotypeClass.json` as `pheno.*`, the sex before a description as
`pheno.ofSex.*` (`docs/specs/apps/infer/screen.md`, section 4). The page exists,
`cross/index.html` with `src/apps/cross/`, at
`jblanca.net/cat/cross/`, and is not deployed. It serves the cases
C1 to C4 of [`docs/use-cases.md`](../../../use-cases.md). The argument
for its choices is the design
[`docs/designs/cross-simulator.md`](../../../designs/cross-simulator.md),
whose section 9 records the amendment and whose terms it uses: a
**class**, the **phase**, chromosome **B1**, **r**. The genetics it
shows comes from the module spec
[`docs/specs/core/cross.md`](../../core/cross.md), whose terms it uses
too: the **loci in the table**, those the kittens can differ at; the
**fixed loci**, at which every kitten has the same genotype; a
**phenotype class**; and the core spec's **decisions 5 to 7**, made by
the owner on 3 December 2026, which settle three rules of the phenotype
classes: a white kitten with c/c is albino, a red silver and a red
smoke are one class, and one copy of S and two are two classes.

It reuses parts the builder already has: the **genotype editor**, the
rows of toggles with which a user sets the two alleles of each locus
([`docs/specs/ui/genotype-editor.md`](../../ui/genotype-editor.md)),
which shows each pair in the order of parent of origin, the mother's
allele first; the **breed menu**, which sets a whole genotype from a
breed ([`docs/specs/ui/breed-menu.md`](../../ui/breed-menu.md)); and the
**drawing of a cat** with its **description in words**, which a screen
reader says in its place. One editor and one breed menu per parent.

The screen holds no rule of genetics: the loci in the table, the
classes, their probabilities and marks, whether linkage matters, the
kitten that draws each class and the sample all come from the core
module `cross.ts` (`docs/architecture.md`, invariant 10: the names and
the drawings come from the core, so a rule of genetics is never written
twice). The screen makes the words and the file from them.

## 1. What it shows

In this order, top to bottom:

1. **The heading and one line** on what the page does
   (`cross.intro`), and a disclosure, "How a cross works", with the help.
2. **The parents**, as in the approved version: "The mother (XX)" and
   "The father (XY)", each with the genotype editor, its sex chromosomes
   fixed and shown as text; under it, a breed menu of its own, with the
   line for the mother (`cross.breed.mother`); and, when the parent is
   heterozygous at both KIT and L, the **phase line**, "S and L on one
   chromosome; w⁺ and l on the other", with the button that swaps the
   alleles of L between the two chromosomes (design, D4). Under both
   parents, `cross.parents.note`.
3. **Classes of kittens**: two radio buttons, "By phenotype", the
   default, and "By genotype", and right under them the line that says
   what each groups (`cross.view.phenotype.about`,
   `cross.view.genotype.about`). The checkboxes "Group the kittens by"
   are gone: the loci in the table are found by the core (decided by the
   owner, section 10).
4. **Show**, under the first choice at every width: two radio buttons,
   "The expected proportions", the default, and "A random sample"; with
   the sample, under them, the number of kittens, a whole number from 1
   to 10,000, default 100, and the button "New sample". The two choices
   stand one above the other, each with its lines under it, so that
   choosing "A random sample" moves nothing above it: side by side, they
   wrapped at about 1,000 CSS pixels and the second jumped about 660 CSS
   pixels when its controls appeared (review of phase 4). Then the link
   "See the kittens", to the results, which on a phone lie far below.
5. **The results**, under the heading "The kittens":
   - with **16 classes or fewer**, the table of the classes, its caption
     naming the view, one row per class in the order the core gives:
     - the drawing of the class's kitten, about 96 CSS pixels wide, 64
       below a window of 400, so that the proportion fits beside the
       class at 320, named by its description;
     - the class, the row's header: by phenotype its description in
       words (section 4, "The phenotype classes"), with the sex first
       when O is in the table, "female: tortoiseshell, black and orange";
       by genotype its genotypes at the loci in the table, "B/b d/d". A
       class with a mark carries a numbered note mark after a space,
       "black ¹", so that a screen reader says the word and the note
       apart, and the notes, in words, are under the table;
     - the expected proportion: for an exact fraction, the fraction and
       the percentage, "3/16 (18.75%)", every row of the table over one
       common denominator, the least common multiple of the table's
       denominators, so that W/w⁺ B/b × W/w⁺ B/b reads 12/16, 3/16, 1/16
       and not 3/4, 3/16, 1/16, the ratio 12:3:1 a student finds in a
       Punnett square of sixteen cells (decided by the owner on 3
       December 2026; core spec, section 1, "The proportions of one
       table"); where linkage matters, the whole
       percentage with "≈" and "approx.", "≈ 37% (approx.)", rounded by
       `wholePercent` of the core (design, section 8, decision 5);
     - a bar whose length is the proportion;
     - with a sample: the observed count and its bar, filled; the
       expected count n × p to one decimal and its bar, outlined; where
       linkage matters, the column of the counts expected if KIT and L
       were inherited independently, kept without the test it was made
       for, since a student can compare the counts by eye or compute χ²
       by hand from them;
   - with **more than 16 classes**, in either view, no table: one
     sentence with the number of classes (`cross.many`), in place of the
     table (decided by the owner, section 10); in the view by genotype,
     the sentence that ends by pointing to the view by phenotype
     (`cross.many.genotype`), which never has more classes, since each
     genotype has one phenotype. 16 rows fit a projected
     screen and a Punnett square of two loci; the exercises a teacher
     sets usually have one to three loci in the table, 3 to 27 classes
     by genotype and 2 to 8 by phenotype;
   - in both cases, the button **"Download the table (CSV)"**, with
     its line on what opens the file (`cross.download.hint`), which
     saves the classes as a file a spreadsheet reads (section 5);
   - when the drawing of the cats could not be downloaded, above the
     table, the line `cross.drawing.failed`, as the gene pages say it
     (state "drawing failed", section 2).
6. **Under the table**, or under the sentence that stands for it, in
   this order (review of phase 4, so that what a student reads to
   understand the rows comes before what explains the drawings):
   - **the fixed loci**: one sentence that says why they are not in the
     table, and the genotype every kitten has at each, "Every kitten:
     C/C, D/D, w⁺/w⁺, …", in the editor's order (`cross.fixed`,
     `cross.fixed.list`); fixed O as "o/o in the daughters and o/Y in
     the sons" (`cross.fixed.o`), alone when O is the only fixed locus,
     since the father is not homozygous but has one X. Not shown when
     every locus is in the table;
   - the notes of the marks, numbered;
   - the note on Sp when Sp is in the table
     (`cross.mark.independenceAssumed`);
   - **the note on linkage** (`cross.linkage.note`), shown whenever a
     proportion is marked "approx.";
   - a disclosure, closed at first, whose summary names what it holds
     (`cross.about.both`, `.drawings` or `.classes`): the line on the
     drawings (`cross.drawing.note`), when the table is shown, and in
     the phenotype view the line on chance (`cross.view.chance`).

The χ² test is no longer on the page, nor its button, its warning of
small expected counts and its texts (decided by the owner, section 10).

**First open**, so that the first screen shows a result a student
knows: both parents a/a B/b D/d and wild type at every other locus, o/o
for the mother and o/Y for the father; by phenotype; the expected
proportions. B and D are in the table and the other nine loci fixed.
The table shows black 9/16, blue 3/16, chocolate 3/16 and lilac 1/16,
solid kittens (research, section 7, problem 2; domain spec, Cross mode,
the dihybrid preset); by genotype, the nine classes 1:2:1:2:4:2:1:2:1.
The seed of the sample is drawn when the page loads.

## 2. The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | the cross of section 1, four rows, the kittens drawn as they come near the window | change anything |
| by phenotype | one row per phenotype class; the line on chance | switch to genotype |
| by genotype | one row per genotype at the loci in the table | switch to phenotype |
| epistasis | by phenotype, kittens that differ at a locus another hides share a row: with W/w⁺ B/b × W/w⁺ B/b, one row white, 12/16, then black and chocolate; by genotype, the same white kittens are several rows drawn alike, B/B W/w⁺ and b/b W/w⁺ both white (research, section 7, problems 6 and 7) | switch view, see the rows join or part |
| nothing in the table | both parents homozygous everywhere and O fixed: one row, "All kittens", 1/1; every locus in the sentence of the fixed loci | change an allele |
| one class | by phenotype, one row with 1/1 although loci are in the table: O/O B/b × O/Y B/b gives orange kittens whatever B, and B's hiding is marked (core spec, section 4) | switch to genotype |
| X-linked | O in the table: by genotype, the classes carry the Y, O/o, o/Y; by phenotype, each class starts with "female" or "male" | — |
| marked | a class whose kittens differ at a locus hidden by a rule the research does not show in cats, or that holds Sp/sp, S/w<sup>g</sup> or I/i: its note mark and the note in words | — |
| Sp in the table | the note that Sp is modelled as one locus inherited independently | — |
| phase | a parent heterozygous at KIT and L: its phase line and button | swap |
| linked | the core says linkage matters: "≈ … (approx.)" in the rows, the note on linkage; with a sample, the column of independent inheritance. By phenotype the linkage can vanish: S/w⁺ L/l × w⁺/w⁺ L/L gives only short-haired kittens, so exact halves. Rounded, the rows need not add up to 100 % | swap a phase, see the proportions move |
| uncertain grade | a class with white spotting is drawn with one grade of white; the drawing note says so, and by phenotype the note `pheno.mark.whiteOverlaps` says the amounts of one and two copies of S overlap | — |
| sample | observed and expected counts and bars, "New sample"; choosing "A random sample", changing its size and "New sample" each say the sample in the status region (section 6) | change the size, draw a new sample |
| counting | a sample of more than 1,000 kittens being drawn, 1,000 a frame: no column of a sample; `cross.sample.drawing` stands in its place; "New sample" is inactive; a row not yet reached has empty cells, never the last sample's counts (phase 3 of the plan) | wait |
| many classes | more than 16 classes: `cross.many` with the count, by genotype `cross.many.genotype`, which points to the view by phenotype; the button to download, the notes; no drawings | download; switch to phenotype, which may have 16 or fewer |
| too many classes | past the core's cap of 512, the same in both views (decided by the owner on 3 December 2026), counted as the view computes it, classes by genotype or combinations by phenotype (core spec, section 1, "The count"): no table and no file, `cross.tooMany` or `.tooMany.phenotype` with the count. The largest cross the model allows gives 559,872 classes by genotype and 27,648 combinations | make both parents homozygous at some locus; by genotype, switch to phenotype |
| downloading | the button pressed: the browser saves the file, or asks where; the status region says `cross.announce.download` | open the file |
| download refused | the browser did not let the page make the file: making the block of data or its temporary address failed. Under the button, `cross.download.failed`, and the status region says the same; nothing else changes, and the next press tries again | press again; use another browser |
| sample size not valid | as in the approved version: an empty field keeps the last valid size and says `cross.sample.size.kept`; a number out of range is set to the nearest of 1 and 10,000, `cross.sample.size.set` | type again |
| drawing not yet made | the place of the drawing, kept at its size and already named by its description | scroll |
| XXY parent | cannot happen: the editors offer XX and XY only | — |
| narrow | at 320 CSS pixels the parents one under the other; the table keeps its columns and scrolls sideways in its own box (WCAG 2.2, 1.4.10, reflow); a long description wraps in its cell | scroll the table |
| the other language | the same in Spanish: "18,75 %", "aprox.", the descriptions in Spanish, and the file with `;` and a decimal comma | — |
| drawing failed | the code that draws the cats could not be downloaded, a connection lost after the page came: above the table, `cross.drawing.failed`, a line the screen reader says at once; each drawing keeps its place and its description; the disclosure under the table leaves out the line on the drawings. The table, its numbers and the download work as before. Gone when a later try draws a cat | reload the page |
| error | no other: the page reads no link and no data that can be wrong; a defect of the code is shown by the site's error bar | — |

The state "filling" of the approved version, the rows of a table of up
to 256 made in pieces, goes: 16 rows are made at once.

## 3. What it reads and keeps

From `cross.ts`: `phased`, which marks a held genotype as one whose
order is its phase; `hasPhase`, whether that order matters, for the
phase line; `classCount`, `offspring` with the view,
`sampler`. From `fraction.ts`, `overCommonDenominator`, which writes the
proportions of a table over one denominator for the table and the file
alike. For each drawing, the chain, `reactionNorm`, `phenotype` and
`planCat`, with one fixed seed for every class, and `describeCat`, the
description in words. `withComplement`, the core's change of sex
chromosomes, for a breed entry given to the mother. `randomSeeds`, the
site's one reader of the browser's random source, for the seed. The
words of a phenotype class and the file are made in `src/apps/cross/`
from the class the core gives, never from a genotype.

It keeps, once (`docs/architecture.md`, invariant 3): the two
genotypes, in the order that is their phase; the entry of each breed
menu; the view, phenotype or genotype; what to show, proportions or a
sample; the last valid sample size; the sample seed. The loci in focus,
the grouping and whether the χ² test is open are no longer kept. The
offspring, the counts, the drawings, their descriptions and the file
are computed from these and never stored; the file is made when the
button is pressed. A change of a parent or of the view keeps the seed,
so the same kittens are counted again; only "New sample" draws a new
seed. Nothing is in the address but the language, and closing the tab
loses the cross (design, D10).

## 4. Its words

Every text in `src/data/i18n/cross.json`, both languages in each entry.
`{…}` is a value filled in. A genotype is written by the site's one
component for alleles, with superscripts, c<sup>s</sup>
(`.claude/skills/coding/i18n.md`, "The notation"). The names of the loci
are those of `genetics.json`. A term in `<term>` opens its definition
from the glossary. The entries of the approved version not listed here
keep their words: the page, the parents, the phase, the sample size,
the columns, `cross.exact`, `cross.approx`, the marks of an assumption,
the note on linkage. These go: `cross.focus.*`, `cross.grouping.*`,
`cross.tooManyGenotype`, `cross.class.either`, `cross.class.female`,
`cross.class.male` (replaced below), `cross.others.*`, `cross.chi.*`.

### The page and the views

| key | es | en |
|---|---|---|
| `cross.intro` | Elige el genotipo de una madre y de un padre: verás qué crías pueden tener y en qué proporción. | Choose the genotypes of a mother and a father: you will see which kittens they can have, and in what proportions. |
| `cross.view.classes` | Clases de crías | Classes of kittens |
| `cross.view.phenotype` | Por fenotipo | By phenotype |
| `cross.view.phenotype.about` | Cómo se ve la cría según sus genes: van juntas las crías que se ven iguales, aunque sus genotipos sean distintos. | How the kitten looks, as its genes decide it: kittens that look alike go together, though their genotypes differ. |
| `cross.view.genotype` | Por genotipo | By genotype |
| `cross.view.genotype.about` | Los alelos de la cría en cada locus que aparece en la tabla. | The kitten's alleles at each locus shown in the table. |
| `cross.view.chance` | El azar y los genes que no modelamos no separan las clases. Por eso dos crías de una fila pueden diferir en la cantidad exacta de blanco, en el color de los ojos de la mayoría de los gatos blancos, en si el color es más frío o más cálido, o en el dibujo de las manchas de una carey. Una fila de crías blancas junta también crías cuyos ojos no los decide el azar sino el locus C: azules con c<sup>s</sup>/c<sup>s</sup> y aguamarina con c<sup>b</sup>/c<sup>s</sup>. | Chance and the genes we don't model do not split the classes. So two kittens of one row can differ in the exact amount of white, the eye colour of most white cats, how warm or cool the colour is, or where the patches of a tortoiseshell fall. A row of white kittens also holds kittens whose eyes are set by the C locus, not by chance: blue with c<sup>s</sup>/c<sup>s</sup>, aqua with c<sup>b</sup>/c<sup>s</sup>. |
| `cross.table.caption.phenotype` | Las crías, por fenotipo | The kittens, by phenotype |
| `cross.table.caption.genotype` | Las crías, por genotipo en {loci} | The kittens, by genotype at {loci} |
| `cross.table.captionAll` | Todas las crías: sus genotipos solo se diferencian en los cromosomas sexuales | All the kittens: their genotypes differ only in the sex chromosomes |

`{loci}` is the loci in the table, "B y D" / "B and D". Sources of
`cross.view.chance`: `docs/specs/core/phenotype.md`, section 1, what the
environment draws; research, sections 4.5, 2.1 (row 1), 7 (problem 12)
and 11.3 (O, S enlarges the patches); its last sentence, research,
executive summary, item 15 ("W plus c^s/c^s always gives blue eyes"),
and section 2.1, row 1 ("W + c^b/c^s gives aqua"). The caption of a
table with no locus in it, `cross.table.captionAll`, names the sex
chromosomes because O can be fixed with daughters o/o and sons o/Y.

The terms, with the two new entries of the glossary (below), sit where
the words are: "genotypes" in `cross.view.phenotype.about`, and
"phenotype" in `cross.help.views`; the two `about` lines hold no
"phenotype" (amended to the code after the review of phase 4).

### The phenotype classes

A description is made of parts, in this order, joined as the language
writes them; a part at its usual value is not written, so a solid,
short-haired, full-coloured cat with no white is its colour alone,
"black". The colour and the pattern come first, then each other part
after a comma: "black mackerel tabby, silver, with some white, long
hair" / "negro atigrado rayado, plateado, con algo de blanco, de pelo
largo". "Some white" is one copy of S, "a lot of white" two, as the core
spec's decision 7 has it.

In Spanish a row of daughters, "hembra: …", writes each part that has a
feminine form in it, since the words describe the kitten, a "gata":
"hembra: negra atigrada rayada, plateada", "hembra: carey negra y naranja",
"hembra: blanca". The words of the colour inside "solo en las manchas
de color {p}" stay masculine, since they follow "color". English has
one form. The feminine entries carry `.female` after the key, and only
the parts whose Spanish changes have one; a test writes every class in
a row of daughters and finds no masculine form outside "de color".

A dense black under a restriction of TYR has the name the breeds give
it (research, executive summary, item 17; table 2.2; section 2.1, row
11): **seal** under point, c<sup>s</sup>/c<sup>s</sup> and
c<sup>s</sup>/c, "seal, colourpoint", as the gene page of C says "seal
point"; **sable** under sepia, c<sup>b</sup>/c<sup>b</sup> and
c<sup>b</sup>/c, "sable, sepia"; **natural** under mink,
c<sup>b</sup>/c<sup>s</sup>, "natural, mink". Sable is CFA's word, where
FIFe and GCCF say brown; the site writes sable, as its breed menu names
the Burmese, since "brown" is also CFA's name of a black tabby and would
be read as chocolate. The dilute and the other colours keep their names:
blue point, chocolate point.

The colour words orange and light orange were changed by the owner on
4 December 2026: everyday colour words for students, where the
breeders, and the research, say red and cream.

The words of the phenotype classes and the four notes of an
assumption, `pheno.*`, are in `src/data/i18n/phenotypeClass.json`,
shared with the genotype finder; the other keys of this section are in
`cross.json`.

| part | key | es | en |
|---|---|---|---|
| a white coat by W | `pheno.white` | blanco | white |
| an albino | `pheno.albino` | albino | albino |
| colour, not orange | `pheno.colour.{black,blue,chocolate,lilac,cinnamon,fawn}` | negro, azul, chocolate, lila, canela, <en>fawn</en> | black, blue, chocolate, lilac, cinnamon, fawn |
| dense black under a restriction | `pheno.colour.{seal,sable,natural}` | <en>seal</en>, <en>sable</en>, natural | seal, sable, natural |
| colour, orange all over | `pheno.colour.{red,cream}` | naranja, naranja claro | orange, light orange |
| tortoiseshell | `pheno.tortie` | carey {e} y {p} | tortoiseshell, {e} and {p} |
| pattern | `pheno.pattern.{mackerel,blotched,spotted,ticked,tickedResidual}` | atigrado rayado; atigrado clásico; atigrado moteado; atigrado <en>ticked</en>; atigrado <en>ticked</en> con barras en las patas y la cola | mackerel tabby; classic tabby; spotted tabby; ticked tabby; ticked tabby with bars on the legs and tail |
| colour and pattern | `pheno.patterned` | {colour} {pattern} | {colour} {pattern} |
| tortoiseshell with pattern | `pheno.tortiePatterned` | {tortie}, {pattern} | {tortie}, {pattern} |
| tortoiseshell a/a | `pheno.tortieOrangeOnly` | {tortie}, {pattern} solo en las manchas de color {p} | {tortie}, {pattern} in the {p} patches only |
| silver | `pheno.silver` / `.smoke` | plateado / humo | silver / smoke |
| silver on a coat orange or light orange all over (the core spec's decision 6) | `pheno.silverOrSmoke` | plateado o humo | silver or smoke |
| restriction | `pheno.tyr.{sepia,mink,point}` | sepia; <en>mink</en>; colorpoint | sepia; mink; colourpoint |
| white spotting | `pheno.white.{spottingLow,spottingHigh,gloves}` | con algo de blanco; con mucho blanco; con guantes | with some white; with a lot of white; with gloves |
| hair | `pheno.longHair` | de pelo largo | long hair |
| the sex, with O in the table | `pheno.ofSex.{female,male}` | hembra: {d} / macho: {d} | female: {d} / male: {d} |
| the parts joined | `pheno.join` | {a}, {b} | {a}, {b} |

The feminine forms, in a row of daughters:

| key | es | en |
|---|---|---|
| `pheno.white.female` | blanca | white |
| `pheno.albino.female` | albina | albino |
| `pheno.colour.black.female` | negra | black |
| `pheno.pattern.{mackerel,blotched,spotted,ticked,tickedResidual}.female` | atigrada rayada; atigrada clásica; atigrada moteada; atigrada <en>ticked</en>; atigrada <en>ticked</en> con barras en las patas y la cola | as the masculine |
| `pheno.silver.female` | plateada | silver |
| `pheno.silverOrSmoke.female` | plateada o humo | silver or smoke |

`{e}` is the colour of the dark pigment, `{p}` orange or light orange:
a dilute tortoiseshell is "carey azul y naranja claro" / "tortoiseshell,
blue and light orange". A white or albino class adds only the hair, "white, long hair".
Examples, each a class of section 4 of the core spec: black; white;
albino; black mackerel tabby, with some white; orange mackerel tabby;
female: tortoiseshell, black and orange, mackerel tabby in the orange
patches only / hembra: carey negra y naranja, atigrada rayada solo en
las manchas de color naranja; black ticked tabby with bars on the legs and tail; seal,
colourpoint.

Sources: the colours, research, section 3.2 (the colour letters of
FIFe's EMS: black, blue, chocolate, lilac, cinnamon, fawn, red, cream)
and 3.1 (tortoiseshell, blue-cream), section 10.6 and section 7,
problem 2 (b/b d/d lilac); the tabby patterns, section 3.2 (blotched,
mackerel, spotted, ticked), "classic" being the allele name of
t<sup>b</sup> in `genetics.json`, and Ti<sup>A</sup>/Ti⁺ "obscures
tabby markings except on the legs and the tail" (section 1.2, Ti);
the tortoiseshell a/a with "solid black patches, striped red patches"
(section 11.3, A); silver and smoke, section 2.1, row 7, and 11.3, A;
sepia, mink and point, table 2.2, and the allele names of
`genetics.json`; some and much white, the incomplete dominance of S
(research, section 11.2) and the overlapping, illustrative weights of
`phenotype.json` ("The grade of white" of `phenotype.md`): the ranges
by genotype are a breeders' hypothesis, not data (executive summary,
item 11; section 4.5);
gloves, the allele name of w<sup>g</sup> in `genetics.json` (research,
section 1.2, KIT); albino, section 11.3, C; long hair, section 1.2, L;
seal, sable and natural, executive summary, item 17, and table 2.2.

### The notes of a hiding

Each is a note under the table, numbered with the notes of an
assumption, when a class carries the hidden mark of the core
(core spec, section 1, "The marks of a hiding").

| key | es | en |
|---|---|---|
| `cross.hidden.B.inferred` | En estas crías O oculta B: B solo cambia el pigmento oscuro, y el pelo de un gato todo naranja fabrica pigmento naranja. Se deduce de lo que se sabe de la enzima; no se encontró ningún estudio que compare gatos naranja b/b con gatos naranja B/B. | In these kittens O hides B: B changes only the dark pigment, and the hair of a cat orange all over makes orange pigment. This is inferred from what is known of the enzyme; no study was found that compares orange b/b cats with orange B/B ones. |
| `cross.hidden.O.inferred` | En estas crías c/c oculta O: sin tirosinasa no se fabrica ni el pigmento oscuro ni el naranja. Se deduce del papel de la enzima; no se encontró ninguna observación en gatos. | In these kittens c/c hides O: without tyrosinase neither the dark nor the orange pigment is made. This is inferred from the enzyme's role; no observation in cats was found. |
| `cross.hidden.T.stated` | En estas crías Ti<sup>A</sup>/Ti<sup>A</sup> oculta T: el atigrado rayado o clásico solo se ve en un gato sin <en>ticked</en>. Lo afirman Kaelin y colaboradores a partir de razas y pedigríes, sin contar las crías de un cruce. | In these kittens Ti<sup>A</sup>/Ti<sup>A</sup> hides T: mackerel or classic tabby shows only on a cat that is not ticked. Kaelin and colleagues state it from breeds and pedigrees, without counting the kittens of a cross. |
| `cross.hidden.T.assumed` | En estas crías Ti<sup>A</sup>/Ti<sup>+</sup> oculta T: solo quedan barras en las patas y la cola, y este sitio las dibuja iguales sea cual sea T. Es una suposición de este sitio para dibujar el gato. | In these kittens Ti<sup>A</sup>/Ti<sup>+</sup> hides T: only bars on the legs and tail are left, and this site draws them alike whatever T is. This is an assumption of this site, made to draw the cat. |
| `cross.hidden.Sp.assumed` | En estas crías no se ve Sp: este sitio supone que Sp solo convierte en motas las rayas del atigrado rayado, así que no lo dibuja sobre el clásico ni sobre un <en>ticked</en> con barras. Los criadores describen motas que salen del clásico, pero no está comprobado. | In these kittens Sp does not show: this site assumes that Sp only breaks the stripes of a mackerel tabby into spots, so it does not draw it on a classic tabby or on a ticked one with bars. Breeders describe spots that come from a classic tabby, but this has not been checked. |
| `cross.hidden.Sp.classical` | En estas crías Ti<sup>A</sup>/Ti<sup>A</sup> oculta Sp. Viene de estudios de cría clásicos, en los que el abisinio dominaba al moteado; no se ha comprobado con los loci que se conocen hoy. | In these kittens Ti<sup>A</sup>/Ti<sup>A</sup> hides Sp. This comes from classical breeding studies, in which Abyssinian was dominant over spotted; it has not been tested with the loci known today. |

Sources: research, section 11.3 (O, "cat, inferred"; C, "cat,
inferred"; T, "cat, stated by [R14]"; Ti, "classical; not tested with
mapped loci (UNVERIFIED)"), section 2.1, row 5, and section 11.4, Sp
("on T^M only: UNVERIFIED"); the wording of the marks, `genePages.json`,
`genePages.mark.*.about`. The notes of an assumption,
`pheno.mark.dominanceAssumed`, `.pairAssumed` and `.dosageUnshown`,
keep their words, and `cross.mark.independenceAssumed` becomes the
note on Sp of the table. One more note of an assumption:

| key | es | en |
|---|---|---|
| `pheno.mark.whiteOverlaps` | Con una copia del alelo S el gato suele tener menos blanco que con dos, pero no siempre: un gato S/w<sup>+</sup> puede tener tanto blanco como uno S/S. El dibujo muestra una cantidad posible. | With one copy of the S allele a cat usually has less white than with two, but not always: an S/w<sup>+</sup> cat can have as much white as an S/S one. The drawing shows one possible amount. |
| `cross.mark.whiteOverlaps.file` | Con una copia del alelo S el gato suele tener menos blanco que con dos, pero no siempre: un gato S/w<sup>+</sup> puede tener tanto blanco como uno S/S. | With one copy of the S allele a cat usually has less white than with two, but not always: an S/w<sup>+</sup> cat can have as much white as an S/S one. |

Source: research, section 4.5 (Górska et al. 2022, R18) and section 7,
problem 12. The note leaves out "the ranges are illustrative", which no
other text of the page explains; the file has its own wording, without
the drawing, which the file does not hold. The note is a note of the
phenotype view, as `whiteOverlaps` is a mark of that view alone (core
spec, section 1): by genotype, S/S and S/w⁺ are two rows named by their
genotypes, and a reader compares genotypes, not amounts of white. A
superscript plus is written `<sup>+</sup>`, not the character ⁺, in
every text of `cross.json`, so that it is drawn as the other
superscripts are.

### The results, the fixed loci and the download

| key | es | en |
|---|---|---|
| `cross.class.all` | Todas las crías | All kittens |
| `cross.many` | Este cruce da {count} clases de crías, demasiadas para una tabla en la página. Descarga la tabla para abrirla en una hoja de cálculo. | This cross gives {count} classes of kittens, too many for a table on the page. Download the table to open it in a spreadsheet. |
| `cross.many.genotype` | Este cruce da {count} clases de crías, demasiadas para una tabla en la página. Descarga la tabla para abrirla en una hoja de cálculo, o elige Por fenotipo, que junta las crías que se ven iguales. | This cross gives {count} classes of kittens, too many for a table on the page. Download the table to open it in a spreadsheet, or choose By phenotype, which puts together the kittens that look alike. |
| `cross.tooMany` | Este cruce da demasiadas clases para calcularlas aquí: {count}. Un locus sale de la tabla cuando los dos progenitores son <term>homocigotos</term> en él: haz que lo sean en algún locus, o elige Por fenotipo. | This cross gives too many classes to work out here: {count}. A locus leaves the table when both parents are <term>homozygous</term> at it: make both parents homozygous at some locus, or choose By phenotype. |
| `cross.tooMany.phenotype` | Este cruce da demasiadas combinaciones de los alelos de los progenitores para calcularlo aquí: {count}. Un locus sale de la tabla cuando los dos progenitores son <term>homocigotos</term> en él: haz que lo sean en algún locus. | This cross gives too many combinations of the parents' alleles to work out here: {count}. A locus leaves the table when both parents are <term>homozygous</term> at it: make both parents homozygous at some locus. |
| `cross.download` | Descargar la tabla (CSV) | Download the table (CSV) |
| `cross.download.hint` | Un archivo CSV, que se abre con Excel, LibreOffice Calc o Google Sheets. | A CSV file, which opens in Excel, LibreOffice Calc or Google Sheets. |
| `cross.fixed` | En estos loci los dos progenitores son <term>homocigotos</term>, así que todas las crías tienen el mismo genotipo en ellos, y estos loci no aparecen en la tabla. | At these loci both parents are <term>homozygous</term>, so every kitten has the same genotype there, and these loci are left out of the table. |
| `cross.fixed.list` | Todas las crías: {list}. | Every kitten: {list}. |
| `cross.fixed.o` | En O, la madre es homocigota y el X del padre lleva el mismo alelo: {daughters} en las hembras y {sons} en los machos. | At O, the mother is homozygous and the father's X carries the same allele: {daughters} in the daughters and {sons} in the sons. |
| `cross.drawing.failed` | No se han podido descargar los dibujos de los gatos. Vuelve a cargar la página para verlos. | The drawings of the cats could not be downloaded. Reload the page to see them. |
| `cross.download.failed` | Este navegador no ha dejado que la página prepare el archivo. Vuelve a pulsar el botón, o prueba con otro navegador. | This browser did not let the page make the file. Press the button again, or try another browser. |
| `cross.about.both` | Sobre las clases y los dibujos | About the classes and the drawings |
| `cross.about.drawings` | Sobre los dibujos | About the drawings |
| `cross.about.classes` | Sobre las clases | About the classes |
| `cross.drawing.note` | Cada dibujo muestra el genotipo más frecuente entre las crías de su clase. Todos se dibujan con el mismo resultado del azar y de los genes que no modelamos, así que dos dibujos solo se diferencian por su genotipo; un gato con manchas blancas se dibuja con una de las cantidades de blanco posibles. | Each drawing shows the commonest genotype among the kittens of its class. All are drawn with the same outcome of chance and of the genes we don't model, so two drawings differ only by their genotypes; a cat with white spotting is drawn with one of the amounts of white it could have. |
| `cross.help.views` | Por <term>fenotipo</term>, la tabla junta las crías que se ven iguales. Un gato con W es blanco tenga los alelos que tenga en B: W oculta B, una <term>epistasia</term>, y por eso W/w<sup>+</sup> B/b × W/w<sup>+</sup> B/b da blanco, negro y chocolate en 12:3:1. Por genotipo, cada combinación de alelos tiene su fila, aunque dos se vean iguales. | By <term>phenotype</term>, the table puts together the kittens that look alike. A cat with W is white whatever its alleles at B: W hides B, an <term>epistasis</term>, and so W/w<sup>+</sup> B/b × W/w<sup>+</sup> B/b gives white, black and chocolate in 12:3:1. By genotype, each combination of alleles has its row, even when two look alike. |

`{list}` is the fixed autosomal loci, "C/C, D/D, w⁺/w⁺", in the
editor's order. `cross.fixed` and `cross.fixed.list` are shown when an
autosomal locus is fixed; `cross.fixed.o` follows when O is fixed, and
stands alone when O is the only fixed locus, since "both parents are
homozygous" would be wrong there: the father has one X. Sources of
`cross.fixed` and `cross.fixed.o`: research, section 7, problems 3 and
4. `cross.many.genotype` points to the view by phenotype, which never
has more classes than the view by genotype; the two sentences on too
many classes name the radio button, "By phenotype", by its label.
`cross.download.failed` is said under the button and in the status
region (section 6); `cross.drawing.failed` has the words of the gene
pages' `genePages.drawings.failed`. The summary of the disclosure under
the table names what it holds: `cross.about.both` with the line on the
drawings and the line on chance, `.drawings` with the first alone, by
genotype, and `.classes` with the second alone, by phenotype past 16
classes, where no drawing is shown. Sources of
`cross.help.views`: research, section 11.3, KIT ("W hides every coat
colour locus", shown in cats) and section 7, problem 6; the ratio is
worked in the core spec, section 4. The help keeps `cross.help.body`.

### The announcements

| key | es | en |
|---|---|---|
| `cross.announce.classes` | {count} clases de crías. | {count} classes of kittens. |
| `cross.announce.one` | Una sola clase de crías. | One class of kittens. |
| `cross.announce.many` | {count} clases de crías: demasiadas para la tabla; puedes descargarla. | {count} classes of kittens: too many for the table; you can download it. |
| `cross.announce.tooMany` | Demasiadas clases para calcularlas: {count}. | Too many classes to work out: {count}. |
| `cross.announce.tooMany.phenotype` | Demasiadas combinaciones de alelos para calcularlas: {count}. | Too many combinations of alleles to work out: {count}. |
| `cross.announce.download` | Tabla preparada para descargar: {file}. | Table made for download: {file}. |
| `cross.announce.sample.one` | Nueva muestra de {n} cría. | New sample of {n} kitten. |
| `cross.announce.sample.other` | Nueva muestra de {n} crías. | New sample of {n} kittens. |
| `cross.sample.size.kept.one` | Sin un número, la muestra sigue siendo de {size} cría. | With no number, the sample stays at {size} kitten. |
| `cross.sample.size.kept.other` | Sin un número, la muestra sigue siendo de {size} crías. | With no number, the sample stays at {size} kittens. |

`cross.announce.after` keeps its words. The two plurals replace
`cross.announce.sample` and `cross.sample.size.kept`, which said "1
crías" and "1 kittens" for a sample of one; the form is chosen by
`Intl.PluralRules` of the page's language (`i18n.md`, "Plurals").

### The glossary

The cross's own file of the glossary, `i18n/glossary/cross.json`,
loses χ² and p, which no text of the page uses now, and gains:

| term | es | en |
|---|---|---|
| fenotipo / phenotype | Lo que se ve de un individuo, que sale de su genotipo y del ambiente. Aquí, el ambiente es el azar y genes que no modelamos. | What can be seen of an individual, which comes from its genotype and its environment. Here, the environment is chance and genes we don't model. |
| genotipo / genotype | Los alelos que lleva un individuo en cada locus. | The alleles an individual carries at each locus. |

Sources: definitions of the textbook, in the terms of the site
(`docs/architecture.md`, section 1: phenotype = reaction norm +
environment). The problems for class, which will use χ² and p, bring
their entries back.

## 5. The download

The button "Download the table (CSV)" saves the classes of the cross
as they are on the page, in the view and with the sample shown, as a
**CSV file**, a text file of rows whose fields are separated by a sign,
which every spreadsheet opens. Offered with any number of classes up
to the cap, also when the table is shown (decided by the owner,
section 10; CSV is the owner's suggestion).

**The rows.** The first row holds the names of the columns; then one
row per class, in the order of the table:

| column | es | en | holds |
|---|---|---|---|
| number | N.º | No. | 1, 2, … in the order of the table |
| phenotype, by phenotype | Fenotipo | Phenotype | the description of section 4, with the sex first when O is in the table |
| one per locus in the table, by genotype | O, B, C… | O, B, C… | the genotype at that locus, "B/b", "o/Y" |
| numerator | Numerador | Numerator | of the exact fraction over the table's common denominator, an integer: 12 for 12/16 |
| denominator | Denominador | Denominator | the table's common denominator, the same in every row: 16 |
| proportion | Proporción | Proportion | the fraction as a decimal of 1, rounded to 12 places, with no trailing zeros: 0,1875 / 0.1875. Twelve places keep the smallest class a cross can give under the cap, about 7 in 100 million, from showing as 0 |
| with a sample | Crías en la muestra | Kittens in the sample | the count |
| with a sample | Crías esperadas | Kittens expected | n × p, to 2 decimals |
| where linkage matters | Numerador si KIT y L se heredaran por separado; Denominador si KIT y L se heredaran por separado; Proporción si KIT y L se heredaran por separado; and with a sample, Esperadas si KIT y L se heredaran por separado | Numerator if KIT and L were inherited independently; Denominator if KIT and L were inherited independently; Proportion if KIT and L were inherited independently; Expected if KIT and L were inherited independently | the same for the probability under independent assortment, over its own common denominator |
| notes | Notas | Notes | the numbers of the class's notes, "1 3" |

After the rows, one empty row, then rows of two fields that say what
the table is: "Madre" / "Mother" and her genotype at every locus, each
pair in the order the editor shows, her allele from her mother first;
"Padre" / "Father" and his; for each parent heterozygous at KIT and
L, "Fase de la madre" / "Mother's phase" or "Fase del padre" /
"Father's phase" and the parent's phase sentence, so that the linked
proportions can be worked again from the file; "Todas las crías" /
"Every kitten" and the fixed autosomal loci; with O fixed, a row "O"
with `cross.fixed.o`, the daughters' genotype and the sons'; with a
sample, "Muestra" / "Sample" and its size; then one row per note,
"Nota 1" / "Note 1" and its text, numbered as on the page, then the note
on Sp when Sp is in the table and the note on linkage when linkage
matters, numbered after them (amended to the code after the review of
phase 4). Two notes have words of their own in the file: the note on
the amounts of white, `cross.mark.whiteOverlaps.file`, without the
drawing, and the note on linkage, `cross.linkage.note.file`, which does
not speak of proportions marked "approx.", since the file writes every
proportion exactly:

| key | es | en |
|---|---|---|
| `cross.linkage.note.file` | Las proporciones de esta tabla dependen del <term>ligamiento</term> entre KIT y L (<gene>FGF5</gene>), que están en el mismo cromosoma, el B1. Un progenitor transmite un cromosoma <term>recombinante</term>, con el alelo de KIT de uno de sus cromosomas y el de L del otro, con una probabilidad estimada de 0,27, que podría estar entre 0,14 y 0,38: se ha calculado a partir de la distancia entre los dos genes, no se ha medido en cruces de gatos. | The proportions of this table depend on the <term>linkage</term> of KIT and L (<gene>FGF5</gene>), which lie on the same chromosome, B1. A parent passes on a <term>recombinant</term> chromosome, with the KIT allele of one of its chromosomes and the L allele of the other, with an estimated probability of 0.27, which could be anywhere from 0.14 to 0.38: it was worked out from the distance between the two genes, not measured in crosses of cats. |

Its source is that of `cross.linkage.note`, research, section 6. A text with
markup, a note or a description, is written as plain text: a
superscript in the caret form below, a term or a gene symbol as its
word, a word kept in English as it is.

**The fraction in two columns.** A spreadsheet reads a field "3/16" as
a date, 16 March in Spanish Excel and an error or a date in English
Excel, and keeps the date when the file is saved again. Two columns of
integers are read as numbers by every spreadsheet, keep the exact
fraction, and let a student compute with it. The other forms were
weighed: a text form, `'3/16`, shows its apostrophe in LibreOffice and
Google Sheets; a formula, `="3/16"`, shows as a formula outside Excel,
and a field that starts with `=` is how a CSV file runs a formula, which
the file must not do.

**The notation.** A genotype in the file is written in the plain form
with a caret that `.claude/skills/coding/i18n.md` gives where markup
cannot go, "c^s/c", made by the one function beside the component for
alleles. No field starts with `=`, `+`, `-` or `@`, the signs with which
a spreadsheet starts a formula: a field of the file is a description, a
genotype, which starts with an allele's letter, or a number not below
0.

**The language of the file** is the page's:
- Spanish: fields separated by `;` and a decimal comma, as Excel set to
  Spanish of Spain reads them. Excel set to Spanish of Mexico and of
  much of Latin America expects `,` and a decimal point, as in English:
  a reader there switches the page to English or imports the file;
- English: fields separated by `,` and a decimal point.
A field that holds the separator, a double quote or a line break is
enclosed in double quotes, a double quote inside it doubled (RFC 4180):
an English description with commas, "black mackerel tabby, long hair",
is quoted. No number has a thousands separator. A reader whose
spreadsheet expects the other convention switches the page's language,
or opens the file with the spreadsheet's import, which asks for the
separator. A first line `sep=;`, which Excel reads as the separator,
is not written: with it Excel ignores the mark below and shows the
accents wrongly.

**The encoding.** UTF-8 with the byte-order mark, the three bytes that
tell Excel the file is UTF-8, without which it shows "crías" as
"crÃ­as"; lines end in CR LF (RFC 4180).

**The name of the file**, in ASCII, by language, view and sample:
`cruce-por-fenotipo.csv`, `cruce-por-genotipo.csv`,
`cruce-por-fenotipo-muestra-200.csv`, `cruce-por-genotipo-muestra-200.csv`;
`cross-by-phenotype.csv`, `cross-by-genotype.csv`,
`cross-by-phenotype-sample-200.csv`, `cross-by-genotype-sample-200.csv`;
200 is the size of the sample.

**How it is made.** When the button is pressed, the page builds the text
from the offspring it already has, wraps it in a **Blob**, a block of
data the browser holds, gives it a temporary address with
`URL.createObjectURL`, and follows a link to that address marked with
the `download` attribute and the file's name, which makes the browser
save it rather than open it; the address is released a few seconds
later, since releasing it at once can stop the download in some
browsers. While a sample is being counted (the state "counting"), the
button is inactive, as "New sample" is, so the file never holds a
sample half counted. Nothing
leaves the browser, no dependency is added, and the three are in every
browser of the site's floor, Chrome and Edge 111, Firefox 115, Safari
16.4: the `download` attribute since Chrome 14, Edge 18, Firefox 20,
Safari 10.1 and Safari on iOS 13 (MDN's browser compatibility data, read
on 2 December 2026). On an iPhone or an iPad, Safari offers to open the
file or save it to Files, as it does with any download.

**Its cost.** Built from 4,374 classes the text took under 1 ms in Node
on the owner's Mac and weighed 0.4 MB; at the cap of 512 classes the
file is under 0.1 MB. Measured in phase 4 on the built site, the press
of the download at 512 took 4 to 36 ms in WebKit and 11 to 32 ms in
Chromium slowed six times (core spec, section 1, "The count").

**When the browser refuses.** Making the Blob or its address can throw,
in a browser whose settings or whose host app forbid it; the page then
says `cross.download.failed` under the button and in the status region,
and does not show the site's error bar, which is for a defect of the
code.

## 6. Accessibility

Beyond what React Aria gives:
- **The order of the keyboard** follows section 1: the mother's editor,
  her phase button, her breed menu; the father's; the two radio groups;
  the size and "New sample"; the link "See the kittens", which takes a
  phone's user past the controls to the results; the box of the table,
  when there is one; the button to download; the links of the notes and
  of the terms under the table; the summary of the disclosure.
- **The box of the table**, which scrolls sideways on a narrow screen,
  is a named region, "Table of the kittens", that takes the focus, so a
  user of the keyboard alone can scroll it with the arrow keys (WCAG 2.2,
  2.1.1).
- **The table** is an HTML table with its caption; each class is the
  header of its row, so a screen reader says "black, expected
  proportion, 9/16 (56.25%)". The bars are hidden from screen readers,
  which read the numbers. "approx." and the note marks are words, not a
  colour or a sign alone (1.4.1); a note mark is a link to its note.
- **A drawing** is an image named by `cross.drawing.name` and its
  description, named before it is drawn.
- **The download** is a button, reached with Tab and pressed with Enter
  or Space (2.1.1), whose name says what it saves and in what format,
  "Download the table (CSV)" (2.4.6, headings and labels), with
  `cross.download.hint` as its description, so a screen reader says what
  opens the file. It is at least 24 by 24 CSS pixels (2.5.8, target
  size). Pressing it moves no focus and changes nothing on the page
  (3.2.2); the status region then says `cross.announce.download` with
  the file's name (4.1.3), since the browser's own sign of a download
  is not always read out. It says the file was made, not that it was
  saved: in the browser inside another app, a link opened from a class
  platform's app on an iPad, a download can do nothing, which phase 4
  tries. The file is a table with one row of column
  names, which a screen reader in a spreadsheet reads as headers.
- **With more than 16 classes**, `cross.many` stands where the table
  would be, and "See the kittens" leads to it and to the button.
- **Announcements**: one line in the **status region**, a part of the
  page that a screen reader reads out when its text changes, after what
  it is saying ("polite"), without moving the **focus**, the place where
  the keyboard acts (4.1.3), at most one per action and 300 ms after the last
  change: the number of classes after a change of a parent or of the
  view, `cross.announce.many` past 16, `cross.announce.tooMany` past the
  cap; the download, or `cross.download.failed`. As the builder does,
  the line starts with what the user did (amended after the review of
  the screen, 2 December 2026).
- **The sample is announced**, `cross.announce.sample`, after each of
  the three actions that show a new one: "New sample"; choosing "A
  random sample"; and a valid size typed while the sample is shown. A
  sample of up to 1,000 kittens is there at once and said at once; a
  larger one is said when its last piece has been counted, and only if
  it is still the sample asked for: a sample whose counting was
  abandoned, by going back to the proportions or by another change, is
  never said later (amended after the review of phase 4). A size set to
  the nearest of 1 and 10,000, or kept for an empty field, says its own
  line, `cross.sample.size.set` or `.kept`, and not the sample. Going
  back to "The expected proportions" says nothing: the classes have not
  changed, and the status region said their number when they did.
- **The class stays in sight**: on a narrow screen the column of the
  classes and its header stay at the box's start, and the caption above.
- **The phase line** is a sentence; its button's name names the parent.
- **Two editors and two breed menus** share no name: each has its
  parent's name (section 9).

## 7. How it is verified

In Playwright, on the built site, in Chromium, Firefox and WebKit, in
both languages and both themes, with axe:
- first open: by phenotype four rows, black 9/16, blue 3/16, chocolate
  3/16, lilac 1/16; nine fixed loci in the sentence; by genotype nine
  rows;
- W/w⁺ B/b × W/w⁺ B/b, a/a in both: by phenotype white 12/16, black
  3/16, chocolate 1/16; by genotype nine rows, the six with W drawn
  white;
- C/c B/b × C/c B/b, a/a: black 9/16, albino 4/16, chocolate 3/16;
- orange father × black mother, a/a: by phenotype "female: tortoiseshell…"
  1/2 and "male: black" 1/2; by genotype O/o 1/2, o/Y 1/2; the
  reciprocal: O/o 1/2, O/Y 1/2;
- B/B × b/b at B and nothing else differing: "All kittens", 1/1, and B/b
  in the sentence of the fixed loci;
- the mother S/w⁺ L/l, the father w⁺/w⁺ l/l: four rows "≈ 37%" and
  "≈ 14%" marked "approx.", in both views; the phase swapped, they
  exchange; its file writes 73, 27, 27 and 73 over 200;
- Ti<sup>A</sup>/Ti⁺ T<sup>M</sup>/t<sup>b</sup> in both: the notes of a
  hiding on T;
- a/a B/b D/d L/l in both: by genotype 27 classes, no table,
  `cross.many`, the button; by phenotype eight rows and the table;
- A, D, I, T, Ti, Sp and L heterozygous in both: by genotype
  `cross.tooMany` with 2,187, three genotypes at each of seven loci; by
  phenotype, `cross.many` with the count of classes, and the download;
- a/a B/b D/d L/l × a/a B/b D/d L/l by genotype: `cross.many.genotype`
  with 27 and the pointer to the view by phenotype;
- the download, in each language and view, with and without a sample:
  the file's name, its first bytes the byte-order mark, its separator
  and decimal mark, its header row, the fraction in two columns, read
  back and compared with the table; no field starting with `=`, `+`,
  `-` or `@`, checked over every file of the flows; opened by hand once
  in Excel and
  in LibreOffice Calc, in Spanish and in English, before the piece is
  called done;
- a fixed seed and a size of 200: the same counts in all three engines;
- the keyboard alone: every control reached, the table's box scrolled,
  the download pressed;
- at 320 CSS pixels, no sideways scroll of the page;
- timed in phase 4, cold and with a sample, from the click to the screen
  painted: a cross at the cap, 512 classes by genotype and 512
  combinations by phenotype, and its file, in WebKit and in Chromium
  slowed six times, against 50 ms (`scripts/crossTimings.spec.ts`, as
  the plan says how to run it);
- a cross of exactly 16 classes shows the table, and one of 18, the
  fewest past 16 that a cross by genotype can give, shows `cross.many`;
- W/w⁺ B/b × W/w⁺ B/b shows 12/16, 3/16, 1/16, and its file writes 12,
  3 and 1 over 16;
- the code that draws the cats refused by the network: the line
  `cross.drawing.failed` and the table with its numbers;
- the browser refusing to make the file: `cross.download.failed` under
  the button and in the status region, and no error bar;
- the status region after choosing "A random sample", after a valid
  size, and after going back to the proportions while a large sample
  was being counted (nothing is said of it later);
- the female rows in Spanish, "hembra: carey negra y naranja", and the
  linked and the white flows in both languages; axe once in the dark
  theme.

The screen is seen in a browser, in both languages and both themes,
before it is called done (CLAUDE.md).

## 8. Left for the running application

The layout of the parents on a wide screen, the look of the bars. The
two choices one above the other, the size of the drawings and where the
sentence of the fixed loci sits were settled by the review of phase 4
(section 1).

## 9. Changes to shared parts

As in the approved version: the genotype editor's info buttons only
with a gene panel; a name per instance of the breed menu and the line
for the mother; `loci.json`'s mark on I; the home page's link. And now:
the glossary's file of the cross loses χ² and p and gains phenotype and
genotype (section 4).

## 10. Decided points

Decided by the owner on 2 December 2026, before the code (design,
section 8, decisions 5 to 9): linked results as whole percentages, with
the range of r in the note; no cross in a link until the builder's link
has its format; the address `/cat/cross/`. Decisions 6 and 7, the
χ² test with its warning on small expected counts, are withdrawn by
decision 12.

Decided by the owner on 2 December 2026, after trying the page (design,
section 9):
10. **The loci in the table are found by the core**: those at which the
    kittens can differ; the others are listed in a sentence. Not taken:
    the checkboxes "Group the kittens by", whose purpose the owner did
    not see.
11. **By phenotype or by genotype.** By phenotype is the coat as the
    kitten looks, with the epistasis applied, as the core spec's
    phenotype class decides. Not taken: "By dominance", labels per
    locus such as B/– d/d.
12. **No χ² test on the page**, "at least for now"; the core keeps it
    for the problems for class. Not taken: the test behind its button.
13. **More than 16 rows, a download instead of the table**, and the
    download offered with the table too, as a CSV file. Not taken: a
    table of up to 256 rows. The file's form, its columns, encoding,
    separators and the fraction in two columns, decided in this
    amendment (section 5).

Decided by the owner on 3 December 2026, after the code review of
phase 4:
14. **The cap is 512 in both views**, as phase 4 measured it (core spec,
    section 1, "The count"). Not taken: a second cap of 1,024 for the
    view by genotype.
15. **The exact proportions of a table over one common denominator**,
    12/16, 3/16, 1/16, in the table and in the file; the linked rows
    keep "≈ … (approx.)". Not taken: each fraction reduced on its own,
    3/4, 3/16, 1/16.

## 11. Not in this spec

- The litter of the domain spec, 4 to 6 kittens each drawn with a seed
  of its own: the sample counts kittens, and each class is drawn once.
- The teaching crosses of the domain spec as a menu, a later piece.
- Linkage switched off by the user (design, D2).
- A gene panel beside the editors.
- The χ² test and a file of the sample kitten by kitten: the problems
  for class.
