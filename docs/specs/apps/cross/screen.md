# Screen spec: the cross simulator

The cross simulator is a page where the user chooses the genotype of a
mother and of a father, chooses the loci to group their kittens by, and
sees the classes of kittens with a drawing of each, their expected
proportions and, on request, a random sample of kittens counted by
class beside the counts expected, for an exercise of chi-square.

Written on 2 December 2026. State: **draft**, 2 December 2026, not yet
revised. No code yet. The page is `cross/index.html` with
`src/apps/cross/`, at `jblanca.net/cat_coat/cross/` (the design's
Open 4). It serves the cases C1 to C4 of
[`docs/use-cases.md`](../../../use-cases.md). The argument for its
choices is the design
[`docs/designs/cross-simulator.md`](../../../designs/cross-simulator.md);
the genetics it shows comes from the module spec
[`docs/specs/core/cross.md`](../../core/cross.md), both drafts of the
same day. It reuses the genotype editor
([`docs/specs/ui/genotype-editor.md`](../../ui/genotype-editor.md)) and
the breed menu ([`docs/specs/ui/breed-menu.md`](../../ui/breed-menu.md)),
one of each per parent, and the drawing of a cat (`Cat` and
`describeCat` of `src/ui`).

The screen holds no rule of genetics: the classes, their probabilities,
the summaries, whether linkage matters, the representative kitten of a
class and the sample all come from `cross.ts` (`docs/architecture.md`,
invariant 10). The terms of the design are used: the **loci in focus**,
a **class**, the **phase**, a **summary**.

## 1. What it shows

In this order, top to bottom:

1. **The heading and one line** on what the page does (section 4,
   `cross.intro`), and a disclosure "How a cross works" with the help.
2. **The parents.** "The mother (XX)" and "The father (XY)", each with:
   - the genotype editor, with `complements: ["XX"]` for the mother and
     `["XY"]` for the father, so the complement is shown as text and
     cannot be changed, and an `instance` named "Mother's genotype" /
     "Father's genotype". No gene panel and no info buttons (section 8);
   - under it, a breed menu of its own. The breed entries are all males
     (`presets.json`); chosen for the mother, an entry's genotype is
     made XX by `withComplement`, which copies the X, so she is
     homozygous at O, and a line says so (`cross.breed.mother`);
   - when the parent is heterozygous at both KIT and L, the **phase
     line**: its two chromosomes B1 in words, "S and L on one
     chromosome, w⁺ and l on the other", and a button that swaps the two
     alleles of L between them. The swap reverses the order of the
     parent's L pair, which the editor's L row then shows; nothing else
     holds the phase (design, D4). A line says why the phase matters.
   The line under the parents says that the parents are XX and XY, and
   why an XXY cat is not offered (design, D3; `cross.parents.note`).
3. **Group the kittens by**: one checkbox for the sex and one per locus,
   named as the editor names its rows, "B (brown)", in the editor's
   order. Checking O checks the sex and disables its checkbox, with the
   line `cross.focus.oHasSex`.
4. **Classes**: two radio buttons, "By dominance", the default, and "By
   genotype".
5. **Show**: two radio buttons, "The expected proportions", the
   default, and "A random sample"; with the sample, the number of
   kittens, an integer field from 1 to 10,000, default 100, and the
   button "New sample".
6. **The table** of the classes, its caption naming the loci in focus,
   one row per class in the order the core gives:
   - the drawing of the class's representative kitten, about 96 CSS
     pixels wide, with its description in words as its name;
   - the class, its genotypes at the loci in focus in the notation
     (section 4, "The classes"); it is the row's header;
   - the expected proportion: for an exact fraction, the fraction and
     the percentage, "3/16 (18.75%)"; where linkage matters, the
     percentage to one decimal with "≈" and "approx.", "≈ 36.5%
     (approx.)", since its value rests on an estimated r (design, D2);
   - a bar whose length is the proportion;
   - with a sample: the observed count, the expected count n × p to one
     decimal, and two bars, observed and expected; where linkage matters,
     a column of the counts expected if KIT and L were inherited
     independently (design, Open 2);
   - with a sample, under the table, the button "Show the χ² test",
     which opens χ², its degrees of freedom and p (design, Open 2).
   Under the table, the line on the drawings (`cross.drawing.note`).
7. **The other loci**: one line per locus out of focus, and for the sex
   when out of focus, with its summary by genotype: "C (colour): every
   kitten C/C", "KIT: 1/2 S/w⁺, 1/2 w⁺/w⁺".
8. **The note on linkage** (`cross.linkage.note`), shown whenever a
   proportion is marked "approx.".

**First open**, so that the first screen shows a result a student knows:
both parents a/a B/b D/d and wild type at every other locus, o/o for
the mother and o/Y for the father; B and D in focus, by dominance; the
expected proportions. The table shows B/– D/– 9/16, B/– d/d 3/16, b/b
D/– 3/16 and b/b d/d 1/16, solid black, blue, chocolate and lilac
kittens (research, section 7, problem 2; domain spec, Cross mode, the
dihybrid preset). a/a in both parents keeps the stripes off every
kitten, so the four drawings differ only in colour. The sample seed is drawn at load by `randomSeeds`.

## 2. The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | the dihybrid cross of section 1, four rows, the four kittens drawn as they scroll into view | change anything |
| nothing in focus | one row, "All kittens", 1/1, and every locus and the sex in the summary, with `cross.focus.none` | check a locus |
| one class | one row with 1/1, as c<sup>b</sup>/c<sup>b</sup> × c<sup>s</sup>/c<sup>s</sup> by C: every kitten c<sup>b</sup>/c<sup>s</sup> | as any |
| alike by look | two rows whose drawings look the same, B/– W/– and b/b W/– both white; nothing says so: the drawings show it, the epistasis a teacher asks about (design, D6) | as any |
| X-linked | O in focus: the classes carry the Y, O/o, o/Y; the sex checkbox checked and disabled | as any |
| phase | a parent heterozygous at KIT and L: its phase line and button | swap |
| linked | KIT and L in focus and a parent heterozygous at both: "≈ … (approx.)" in those rows, the note on linkage; with a sample, the column of independent inheritance | swap a phase, see the proportions move |
| uncertain grade | a class with S is drawn with one grade of white of its range; the drawing note says every drawing shares one environment | — |
| sample | observed and expected counts and bars, "New sample" | change the size, draw a new sample, open the test |
| sample size not valid | the field empty, 0, over 10,000 or not whole: React Aria's number field keeps the last valid value and says the range (`cross.sample.size.range`) | type again |
| too many classes | over 256 classes: no table, `cross.tooMany` (or `.tooManyGenotype` when grouped by genotype) with the count | uncheck a locus, or group by dominance |
| drawing not yet made | the row's place for the drawing, reserved, already named by its description | scroll |
| XXY parent | cannot happen: the editors offer XX and XY only | — |
| narrow | at 320 CSS pixels the parents one under the other; the table keeps its columns and scrolls sideways in its own box, which WCAG 2.2, 1.4.10, allows for a data table | scroll the table |
| the other language | the same in Spanish: "18,75 %", "aprox." | — |
| error | none: the page reads no link and no data that can be wrong | — |

## 3. What it reads and keeps

It calls `phased`, `classCount`, `offspring`, `sampleCounts` and
`chiSquare` of `cross.ts`; `reactionNorm`, `phenotype` and `planCat`
for each drawing, with one fixed seed for every class; `withComplement`
for a breed entry given to the mother; `randomSeeds` of `src/ui`.

It keeps, once (`docs/architecture.md`, invariant 3): the two
genotypes, in the order that is their phase; the entry of each breed
menu; the loci in focus; the grouping; the view; the sample size; the
sample seed; whether the χ² test is open. The offspring, the sample
counts, the test, the drawings and their descriptions are derived on
each change and never stored. A change of a parent, of the focus or of
the grouping keeps the seed, so the same kittens are counted anew; only
"New sample" draws a new seed. Nothing is in the address but the
language, and closing the tab loses the cross (design, D10, Open 3).

## 4. Its words

Every text in `src/data/i18n/cross.json`, both languages in each entry.
`{…}` is a value filled in; a genotype is drawn by `AlleleSymbol`
(`.claude/skills/coding/i18n.md`, "The notation"); the names of the loci
are those of `genetics.json`. The sources are named after each group.

### The page

| key | es | en |
|---|---|---|
| `cross.title` | Simulador de cruces · Genética del pelaje del gato | Cross simulator · Cat coat genetics |
| `cross.heading` | Simulador de cruces | Cross simulator |
| `cross.intro` | Elige el genotipo de una madre y de un padre, y los loci por los que agrupar a sus crías: verás qué crías pueden tener y en qué proporción. | Choose the genotypes of a mother and a father, and the loci to group their kittens by: you will see which kittens they can have, and in what proportions. |
| `cross.mother.heading` | La madre (XX) | The mother (XX) |
| `cross.father.heading` | El padre (XY) | The father (XY) |
| `cross.mother.editor` / `.prefix` | Genotipo de la madre / Madre | Mother's genotype / Mother |
| `cross.father.editor` / `.prefix` | Genotipo del padre / Padre | Father's genotype / Father |
| `cross.parents.note` | La madre es XX y el padre XY. Un macho XXY no puede ser progenitor aquí, porque suele ser estéril. Las crías son XX o XY: una cría XXY nace de un error en la meiosis, que este simulador no modela. | The mother is XX and the father XY. An XXY male cannot be a parent here, because such males are usually sterile. The kittens are XX or XY: an XXY kitten comes from an error in meiosis, which this simulator does not model. |
| `cross.breed.mother` | Las variedades de cada raza están descritas como machos: la madre recibe su cromosoma X dos veces, así que es homocigota en O. Cambia O si la quieres heterocigota. | Each breed's varieties are described as males: the mother takes his X chromosome twice, so she is homozygous at O. Change O to make her heterozygous. |

Sources: XXY usually sterile, research, sections 2.1 (row 14) and 4.2.

### The phase

| key | es | en |
|---|---|---|
| `cross.phase.mother` | Los cromosomas B1 de la madre | The mother's chromosomes B1 |
| `cross.phase.father` | Los cromosomas B1 del padre | The father's chromosomes B1 |
| `cross.phase.value` | {kit1} y {l1} en un cromosoma; {kit2} y {l2} en el otro. | {kit1} and {l1} on one chromosome; {kit2} and {l2} on the other. |
| `cross.phase.swap.mother` | Intercambiar los alelos de L entre los dos cromosomas de la madre | Swap the alleles of L between the mother's two chromosomes |
| `cross.phase.swap.father` | Intercambiar los alelos de L entre los dos cromosomas del padre | Swap the alleles of L between the father's two chromosomes |
| `cross.phase.why` | KIT y L (<gene>FGF5</gene>) están en el mismo cromosoma, el B1. En un gato heterocigoto en los dos, qué alelos van juntos en cada cromosoma, la fase, cambia las proporciones de las crías. | KIT and L (<gene>FGF5</gene>) lie on the same chromosome, B1. In a cat heterozygous at both, which alleles sit together on each chromosome, the phase, changes the proportions among the kittens. |

Source: research, section 6.

### The choices

| key | es | en |
|---|---|---|
| `cross.focus.heading` | Agrupar las crías por | Group the kittens by |
| `cross.focus.sex` | Sexo | Sex |
| `cross.focus.oHasSex` | O está en el cromosoma X: sus genotipos ya dicen el sexo, y O/Y es un macho. | O is on the X chromosome: its genotypes already give the sex, and O/Y is a male. |
| `cross.focus.none` | No has elegido ningún locus, así que todas las crías van en una fila. Elige loci arriba para agruparlas. | No locus is chosen, so every kitten is in one row. Choose loci above to group them. |
| `cross.grouping.heading` | Clases | Classes |
| `cross.grouping.dominance` | Por dominancia: B/– es B con cualquier alelo al que domine | By dominance: B/– is B with any allele it dominates |
| `cross.grouping.genotype` | Por genotipo | By genotype |
| `cross.view.heading` | Mostrar | Show |
| `cross.view.expected` | Las proporciones esperadas | The expected proportions |
| `cross.view.sample` | Una muestra al azar | A random sample |
| `cross.sample.size` | Número de crías | Number of kittens |
| `cross.sample.size.range` | Un número entero de 1 a 10 000 | A whole number from 1 to 10,000 |
| `cross.sample.new` | Otra muestra | New sample |
| `cross.sample.note` | Cada muestra sale distinta, como saldrían dos grupos de camadas reales; las proporciones esperadas no cambian. | Each sample comes out different, as two real sets of litters would; the expected proportions do not change. |
| `cross.tooMany` | Agrupar por estos loci da {count} clases, más de las 256 que caben en la tabla. Quita algún locus. | Grouping by these loci gives {count} classes, more than the 256 the table can hold. Remove a locus. |
| `cross.tooManyGenotype` | Agrupar por estos loci da {count} clases, más de las 256 que caben en la tabla. Quita algún locus, o agrupa por dominancia. | Grouping by these loci gives {count} classes, more than the 256 the table can hold. Remove a locus, or group by dominance. |

### The classes

| key | es | en |
|---|---|---|
| `cross.table.caption` | Las crías, agrupadas por {items} | The kittens, grouped by {items} |
| `cross.col.cat` | Cría | Kitten |
| `cross.col.class` | Clase | Class |
| `cross.col.proportion` | Proporción esperada | Expected proportion |
| `cross.col.observed` | Crías en la muestra | Kittens in the sample |
| `cross.col.expected` | Crías esperadas | Kittens expected |
| `cross.col.independent` | Esperadas si KIT y L se heredaran por separado | Expected if KIT and L were inherited independently |
| `cross.class.all` | Todas las crías | All kittens |
| `cross.class.female` / `.male` | hembra / macho | female / male |
| `cross.class.either` | {a} o {b} | {a} or {b} |
| `cross.exact` | {fraction} ({percent}) | {fraction} ({percent}) |
| `cross.approx` | ≈ {percent} (aprox.) | ≈ {percent} (approx.) |
| `cross.drawing.name` | Una cría de esta clase: {description} | One kitten of this class: {description} |
| `cross.drawing.note` | Cada dibujo muestra una cría de su clase. En los loci por los que no se agrupa lleva el genotipo más frecuente del cruce, y todos se dibujan con el mismo azar y genes que no modelamos: dos dibujos solo se diferencian por su genotipo. | Each drawing shows one kitten of its class. At the loci not grouped by it has the commonest genotype of the cross, and all are drawn with the same chance and genes we don't model: two drawings differ only by their genotypes. |

A class is its labels, one per item in focus, in order, separated by a
space: "B/– d/d". When O is in focus the sex is not written apart, since
O/o and O/Y carry it. A percentage follows the writing skill: "18,75 %" in Spanish,
"18.75%" in English, to two decimals at most for an exact fraction, and
to one for an approximate one.

### The other loci

| key | es | en |
|---|---|---|
| `cross.others.heading` | Los demás loci | The other loci |
| `cross.others.same` | {locus}: todas las crías {genotype} | {locus}: every kitten {genotype} |
| `cross.others.parts` | {locus}: {parts} | {locus}: {parts} |
| `cross.others.sex` | Sexo: 1/2 hembras, 1/2 machos | Sex: 1/2 female, 1/2 male |

`{parts}` is "1/2 S/w⁺, 1/2 w⁺/w⁺", the fraction before each genotype.

### Linkage

| key | es | en |
|---|---|---|
| `cross.linkage.note` | Las proporciones marcadas «aprox.» dependen del ligamiento entre KIT y L (<gene>FGF5</gene>): están en el mismo cromosoma, el B1, a unos 22 millones de pares de bases, y tienden a heredarse juntos. Un progenitor transmite un cromosoma recombinante, con el alelo de KIT de uno de sus cromosomas y el de L del otro, con una probabilidad de 0,27. Ese valor se ha estimado a partir de la distancia entre los dos genes y la tasa media de recombinación del cromosoma B1; no se ha medido en cruces de gatos. | The proportions marked "approx." depend on the linkage of KIT and L (<gene>FGF5</gene>): they lie on the same chromosome, B1, about 22 million base pairs apart, and tend to be inherited together. A parent passes on a recombinant chromosome, with the KIT allele of one of its chromosomes and the L allele of the other, with a probability of 0.27. That value is estimated from the distance between the two genes and the average recombination rate of chromosome B1; it has not been measured in crosses of cats. |

Source: research, section 6: 21.7 Mb, 1.5 cM/Mb on B1, about 33 cM, r
0.25 to 0.29 (**Open 1**).

### The test (Open 2)

| key | es | en |
|---|---|---|
| `cross.chi.show` | Ver la prueba de χ² | Show the χ² test |
| `cross.chi.model` | Frente a las proporciones esperadas: χ² = {statistic}, con {df} grados de libertad; p = {p}. | Against the expected proportions: χ² = {statistic}, with {df} degrees of freedom; p = {p}. |
| `cross.chi.independent` | Frente a la herencia por separado de KIT y L: χ² = {statistic}, con {df} grados de libertad; p = {p}. | Against independent inheritance of KIT and L: χ² = {statistic}, with {df} degrees of freedom; p = {p}. |
| `cross.chi.meaning` | p es la probabilidad de una desviación al menos tan grande como esta si las crías siguieran esas proporciones. | p is the probability of a deviation at least this large if the kittens followed those proportions. |

χ² to two decimals, p to three, or "< 0,001" / "< 0.001".

### The help, "How a cross works"

| key | es | en |
|---|---|---|
| `cross.help.heading` | Cómo funciona un cruce | How a cross works |
| `cross.help.body` | Cada progenitor da a cada cría un alelo de cada locus, al azar. Los loci de cromosomas distintos se heredan por separado; KIT y L, que están en el mismo cromosoma, no del todo. O está en el cromosoma X: un hijo recibe el X de su madre y el Y de su padre, y una hija un X de cada uno. Por eso un padre rojo y una madre negra tienen hijas carey e hijos negros. | Each parent gives each kitten one allele of each locus, at random. Loci on different chromosomes are inherited independently; KIT and L, on the same chromosome, not quite. O is on the X chromosome: a son gets his mother's X and his father's Y, a daughter one X from each. So a red father and a black mother have tortoiseshell daughters and black sons. |

Sources: domain spec, Cross mode; research, sections 6 and 7 (problem 4).

### The announcements

| key | es | en |
|---|---|---|
| `cross.announce.classes` | {count} clases de crías. | {count} classes of kittens. |
| `cross.announce.one` | Una sola clase de crías. | One class of kittens. |
| `cross.announce.sample` | Nueva muestra de {n} crías. | New sample of {n} kittens. |
| `cross.announce.tooMany` | Demasiadas clases para la tabla: {count}. | Too many classes for the table: {count}. |

## 5. Accessibility

Beyond what React Aria gives:
- **The order of the keyboard** follows section 1: the mother's editor,
  her breed menu, her phase button; the father's; the checkboxes; the
  two radio groups; the size and "New sample"; the box of the table,
  which takes the focus so that its sideways scroll is reached by the
  arrow keys (WCAG 2.2, 2.1.1); "Show the χ² test".
- **The table** is a `<table>` with its caption; each class is the
  header of its row, so a screen reader says "B/– d/d, expected
  proportion, 3/16 (18.75%)". The bars are hidden from screen readers;
  the numbers are in the cells. "approx." is a word in the cell, not a
  colour or a sign alone (1.4.1).
- **A drawing** is an image named by `cross.drawing.name` and the
  description of `describeCat`, named before it is drawn.
- **Announcements**, one polite status line (4.1.3), at most one per
  action and 300 ms after the last change: the number of classes after a
  change of a parent, the focus or the grouping; the new sample; too
  many classes. The table itself is not read out.
- **The phase line** is a sentence, not "S L | w⁺ l", so it is read as
  meant; its button's name names the parent.
- **Checking O** disables the sex checkbox with `cross.focus.oHasSex`
  as its description, so a user who cannot see it checked learns why.
- **Two editors and two breed menus** on one page share no name: each
  has its instance (section 8).

## 6. How it is verified

In Playwright, on the built site, in Chromium, Firefox and WebKit, in
both languages and both themes, with axe:
- first open: four rows, 9/16, 3/16, 3/16, 1/16;
- red father × black mother, O in focus: O/o 1/2, o/Y 1/2; the
  reciprocal: O/o 1/2, O/Y 1/2;
- the mother S/w⁺ L/l, the father w⁺/w⁺ l/l, KIT and L in focus: four
  rows marked "approx.", 36.5% and 13.5%; the phase swapped, the
  percentages exchange;
- six loci of three classes by genotype: the "too many classes" state
  with 729;
- a fixed seed, given by an init script to `randomSeeds`, and a size of
  200: the same counts in all three engines, written in the test;
- the keyboard alone: every control reached, the table box scrolled;
- at 320 CSS pixels, no sideways scroll of the page;
- timed, as the design's section 4 asks: 10,000 kittens with four loci
  in focus, and a table of 256 rows before its drawings.

The screen is seen in a browser, in both languages and both themes,
before it is called done (CLAUDE.md).

## 7. Left for the running application

The layout of the parents and the choices on a wide screen, the size of
the drawings, the look of the bars, and whether the summaries sit beside
or under the table.

## 8. Changes to shared parts

- **The genotype editor** shows its info buttons only when it is given
  `onLocusActive`; the cross gives none, since it has no gene panel. An
  addition to `genotype-editor.md`, section 2.
- **The breed menu** gains an `instance`, as the editor has, so that
  two menus on one page have two names, "Mother's breed" / "Raza de la
  madre", and a line under it for the mother (`cross.breed.mother`).
  An addition to `breed-menu.md`, which left the cross open (its
  section 11).
- **The home page** links the cross simulator.

## 9. Open points

The design's open points, with what this screen does meanwhile:
1. **r = 0.27**: the note on linkage as written.
2. **The χ² test and the independent column**: shown as section 1 says.
3. **A cross in a link**: none.
4. **The address `/cat_coat/cross/`**: built there.

## 10. Not in this spec

- The litter of the domain spec, 4 to 6 kittens each drawn with a seed
  of its own: the sample counts kittens, and each class is drawn once.
- The teaching crosses of the domain spec as a menu ("Start from a
  classic cross"), a later piece.
- Linkage switched off by the user (design, D2).
- A gene panel beside the editors.
