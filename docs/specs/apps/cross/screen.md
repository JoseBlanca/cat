# Screen spec: the cross simulator

The cross simulator is a page where the user chooses the genotype of a
mother and of a father, chooses the loci to group their kittens by, and
sees the classes of kittens with a drawing of each, their expected
proportions and, on request, a random sample of kittens counted by
class beside the counts expected, for an exercise of chi-square.

Written on 2 December 2026. State: **approved by the owner on 2
December 2026**, after revision the same day by an
architecture-reviewer, a spec-reviewer and a first-reader; the rounding
of linked results, the mark of small expected counts, the χ² test behind
its button, no cross in a link, and the address decided by the owner the
same day (design, section 8, decisions 5 to 9). The page is
`cross/index.html` with `src/apps/cross/`, at
`jblanca.net/cat_coat/cross/`. It serves the cases
C1 to C4 of [`docs/use-cases.md`](../../../use-cases.md). The argument for
its choices is the design
[`docs/designs/cross-simulator.md`](../../../designs/cross-simulator.md),
whose terms it uses: the **loci in focus**, a **class**, the **phase**,
a **summary**, chromosome **B1**, **r**. The genetics it shows comes
from the module spec [`docs/specs/core/cross.md`](../../core/cross.md).

It reuses parts the builder already has: the **genotype editor**, the
rows of toggles with which a user sets the two alleles of each locus
([`docs/specs/ui/genotype-editor.md`](../../ui/genotype-editor.md)),
which shows each pair in the order of parent of origin, the mother's
allele first; the **breed menu**, which sets a whole genotype from a
breed ([`docs/specs/ui/breed-menu.md`](../../ui/breed-menu.md)); and the
**drawing of a cat** with its **description in words**, which a screen
reader says in its place. One editor and one breed menu per parent.

The screen holds no rule of genetics: the classes, their probabilities
and marks, the summaries, whether linkage matters, the kitten that draws
each class, the sample and the test all come from the core module
`cross.ts` (`docs/architecture.md`, invariant 10: the names and the
drawings come from the core, so a rule of genetics is never written
twice).

## 1. What it shows

In this order, top to bottom:

1. **The heading and one line** on what the page does
   (`cross.intro`), and a disclosure, "How a cross works", with the help.
2. **The parents.** "The mother (XX)" and "The father (XY)", each with:
   - the genotype editor. Its sex chromosomes are fixed, XX for the
     mother and XY for the father, and shown as text; its name is
     "Mother's genotype" or "Father's genotype". No gene panel and no
     info buttons (section 8);
   - under it, a breed menu of its own. The breed entries are all males
     (`presets.json`); given to the mother, an entry is made XX by the
     core's change of sex chromosomes, which copies the X, so she is
     homozygous at O, and a line says so (`cross.breed.mother`);
   - when the parent is heterozygous at both KIT and L, the **phase
     line**: its two chromosomes B1 in a sentence, "S and L on one
     chromosome; w⁺ and l on the other", and a button that swaps the
     alleles of L between them. The swap reverses the order of the
     parent's L pair, which the editor's L row then shows; nothing else
     holds the phase (design, D4). A line says why the phase matters.

   Under both parents, the line that says they are XX and XY and why an
   XXY cat is not offered (`cross.parents.note`; design, D3).
3. **Group the kittens by**: one checkbox for the sex and one per locus,
   named as the editor names its rows, "B (brown)", in the editor's
   order. Checking O checks the sex and disables its checkbox, with the
   line `cross.focus.oHasSex`.
4. **Classes**: two radio buttons, "By dominance", the default, and "By
   genotype", with the line that says what B/– means.
5. **Show**: two radio buttons, "The expected proportions", the
   default, and "A random sample"; with the sample, the number of
   kittens, a whole number from 1 to 10,000, default 100, and the button
   "New sample". Then a link, "See the kittens", to the table, which on
   a phone lies far below.
6. **The table** of the classes, its caption naming the loci in focus,
   one row per class in the order the core gives:
   - the drawing of the class's kitten, about 96 CSS pixels wide, named
     by its description;
   - the class, its genotypes at the loci in focus; it is the row's
     header. A class with a mark carries a numbered note mark, "B/–¹",
     and the notes, in words, are under the table (`cross.mark.*`);
   - the expected proportion: for an exact fraction, the fraction and
     the percentage, "3/16 (18.75%)"; where linkage matters, the
     percentage rounded to a whole number with "≈" and "approx.", "≈ 37%
     (approx.)", since it rests on an estimated r (decided by the owner
     on 2 December 2026; design, section 8, decision 5). The whole
     percentage is rounded from the exact fraction by `wholePercent` of
     the core, in integer arithmetic, half away from zero, so 73/200
     shows as 37 % and 27/200 as 14 %; floating point would round 29/200,
     14.5 %, down to 14;
   - a bar whose length is the proportion; a bar of a small share is
     still drawn, the outlined one never narrower than a hollow box of 10
     CSS pixels and the filled one 3, so that the two kinds stay apart;
   - with a sample: the observed count and its bar, filled; the expected
     count n × p to one decimal and its bar, outlined. Each bar is in the
     column of its number, so the two are told apart by their column and
     their fill as well as by colour. Where linkage matters, a column of
     the counts expected if KIT and L were inherited independently
     (design, section 8, decision 7);
   - with a sample of two or more classes, under the table, the button
     "Show the χ² test", which opens χ², its degrees of freedom and p,
     and the warning when an expected count is under 5 (design, section
     8, decisions 6 and 7).

   Under the table, the notes of the marks and the line on the drawings
   (`cross.drawing.note`).
7. **The other loci**: one line per locus out of focus, and for the sex
   when out of focus, with its summary: "C (colour): every kitten C/C",
   "KIT: 1/2 S/w⁺, 1/2 w⁺/w⁺".
8. **The note on linkage** (`cross.linkage.note`), shown whenever a
   proportion is marked "approx.".

**First open**, so that the first screen shows a result a student
knows: both parents a/a B/b D/d and wild type at every other locus, o/o
for the mother and o/Y for the father; B and D in focus, by dominance;
the expected proportions. The table shows B/– D/– 9/16, B/– d/d 3/16,
b/b D/– 3/16 and b/b d/d 1/16, solid black, blue, chocolate and lilac
kittens (research, section 7, problem 2; domain spec, Cross mode, the
dihybrid preset). a/a in both parents keeps the stripes off every
kitten, so the four drawings differ only in colour. The seed of the
sample is drawn when the page loads.

## 2. The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | the cross of section 1, four rows, the kittens drawn as they come near the window | change anything |
| nothing in focus | one row, "All kittens", 1/1, every locus and the sex in the summary, and `cross.focus.none` | check a locus |
| one class | one row with 1/1, as c<sup>b</sup>/c<sup>b</sup> × c<sup>s</sup>/c<sup>s</sup> by C: every kitten c<sup>b</sup>/c<sup>s</sup>; with a sample, no χ² button, since a test needs two classes | as any |
| alike by look | two rows whose drawings look the same, B/– W/– and b/b W/– both white; nothing says so: the drawings show it, the epistasis a teacher asks about (design, D6) | as any |
| marked | a class of Sp, of KIT with S/w<sup>g</sup>, or of I with I/i: its note mark and the note in words | — |
| X-linked | O in focus: the classes carry the Y, O/o, o/Y; the sex checkbox checked and disabled | as any |
| phase | a parent heterozygous at KIT and L: its phase line and button | swap |
| linked | the core says linkage matters: "≈ … (approx.)" in the rows, the note on linkage; with a sample, the column of independent inheritance. A parent heterozygous at both with a grouping that hides the recombinants, KIT by dominance with w⁺/w<sup>g</sup>, shows exact fractions. Rounded, the rows need not add up to 100 %: the test cross by genotype shows 37, 14, 14 and 37, 102 %, and the note on linkage says why | swap a phase, see the proportions move |
| uncertain grade | a class with S is drawn with one grade of white of its range; the drawing note says every drawing shares one environment | — |
| sample | observed and expected counts and bars, "New sample" | change the size, draw a new sample, open the test |
| counting | a sample of more than 1,000 kittens being drawn, 1,000 a frame: the table has no column of a sample and no χ² test, since the counts of the last sample would stand against the new proportions; `cross.sample.drawing` stands in their place; "New sample" is inactive; the table is busy until its last row has the new counts, and a row not yet reached has empty cells, never the last sample's counts (phase 3 of the plan; amended after the review of the screen, 2 December 2026) | wait |
| filling | a table of many classes: its first 16 rows at once, then 24 a frame, the table busy meanwhile (phase 3) | scroll |
| small expected | the test open, an expected count under 5: `cross.chi.small` | a larger sample |
| sample size not valid | the field empty, 0, over 10,000 or not whole. An empty field keeps the last valid size and says `cross.sample.size.kept`; a number out of range is set to the nearest of 1 and 10,000, and the page says so, `cross.sample.size.set`, under the field and in the status region (amended after the review of the screen, 2 December 2026) | type again |
| too many classes | over 256 classes: no table, `cross.tooMany` (or `.tooManyGenotype` when grouped by genotype) with the count | uncheck a locus, or group by dominance |
| drawing not yet made | the place of the drawing, kept at its size and already named by its description | scroll |
| XXY parent | cannot happen: the editors offer XX and XY only | — |
| narrow | at 320 CSS pixels the parents one under the other; the table keeps its columns and scrolls sideways in its own box, which the accessibility standard allows for a data table (WCAG 2.2, 1.4.10, reflow) | scroll the table |
| the other language | the same in Spanish: "18,75 %", "aprox." | — |
| error | none: the page reads no link and no data that can be wrong | — |

## 3. What it reads and keeps

From `cross.ts`: `phased`, which marks a held genotype as one whose
order is its phase; `classCount`, `offspring`, `sampleCounts`,
`chiSquare`. For each drawing, the chain, `reactionNorm`, `phenotype`
and `planCat`, with one fixed seed for every class, and `describeCat`,
the description in words. `withComplement`, the core's change of sex
chromosomes, for a breed entry given to the mother. `randomSeeds`, the
site's one reader of the browser's random source, for the seed.

It keeps, once (`docs/architecture.md`, invariant 3: what the user chose
is held once and everything shown is computed from it): the two
genotypes, in the order that is their phase; the entry of each breed
menu; the loci in focus; the grouping; the view; the last valid sample
size; the sample seed; whether the χ² test is open. The offspring, the
counts, the test, the drawings and their descriptions are computed on
each change and never stored. A change of a parent, of the focus or of
the grouping keeps the seed, so the same kittens are counted again; only
"New sample" draws a new seed. Nothing is in the address but the
language, and closing the tab loses the cross (design, D10; section 8,
decision 8).

## 4. Its words

Every text in `src/data/i18n/cross.json`, both languages in each entry.
`{…}` is a value filled in. A genotype is written by the site's one
component for alleles, with superscripts, c<sup>s</sup>
(`.claude/skills/coding/i18n.md`, "The notation"). The names of the loci
are those of `genetics.json`. A term in `<term>` opens its definition
from the glossary, `glossary.json`, as in the builder; the new entries
are at the end of this section. The sources are named after each group.

### The page

| key | es | en |
|---|---|---|
| `cross.title` | Simulador de cruces · Genética del pelaje del gato | Cross simulator · Cat coat genetics |
| `cross.heading` | Simulador de cruces | Cross simulator |
| `cross.intro` | Elige el genotipo de una madre y de un padre, y los <term>loci</term> por los que agrupar a sus crías: verás qué crías pueden tener y en qué proporción. | Choose the genotypes of a mother and a father, and the <term>loci</term> to group their kittens by: you will see which kittens they can have, and in what proportions. |
| `cross.mother.heading` | La madre (XX) | The mother (XX) |
| `cross.father.heading` | El padre (XY) | The father (XY) |
| `cross.mother.editor` / `.prefix` | Genotipo de la madre / Madre | Mother's genotype / Mother |
| `cross.father.editor` / `.prefix` | Genotipo del padre / Padre | Father's genotype / Father |
| `cross.mother.breed` / `cross.father.breed` | Raza de la madre / Raza del padre | Mother's breed / Father's breed |
| `cross.parents.note` | La madre es XX y el padre XY. Un macho XXY no puede ser progenitor aquí, porque suele ser estéril. Las crías son XX o XY: una cría XXY nace de un error en la <term>meiosis</term>, que este simulador no modela. | The mother is XX and the father XY. An XXY male cannot be a parent here, because such males are usually sterile. The kittens are XX or XY: an XXY kitten comes from an error in <term>meiosis</term>, which this simulator does not model. |
| `cross.breed.mother` | Las variedades de raza están descritas como machos: la madre recibe el cromosoma X del macho dos veces, así que tiene el mismo alelo en sus dos X, es <term>homocigota</term> en O. Cambia uno de sus alelos de O si quieres otra cosa. | Breed varieties are described as males: the mother takes the male's X chromosome twice, so she has the same allele on both her X, <term>homozygous</term> at O. Change one of her O alleles for anything else. |

| `cross.breed.hint` | Si eliges una raza, cambian todos sus alelos; la madre sigue siendo XX y el padre XY. | Choosing a breed replaces every allele; the mother stays XX and the father XY. |
| `cross.home` | Inicio | Home |

Sources: XXY usually sterile, research, sections 2.1 (row 14) and 4.2.

Added in phase 2 of the plan, 2 December 2026: `cross.breed.hint`,
since the breed menu's own line says a breed changes the sex
chromosomes, which a parent of the cross keeps; and `cross.home`, the
link to the home page. The term χ² moved from the button that opens the
test, where a term's own button inside the summary of a disclosure is a
control inside a control (axe, nested-interactive), to the first
sentence of `cross.chi.meaning`. The page adds `cross.results.heading`,
"Las crías" / "The kittens", the heading of the table's section;
`cross.table.captionAll`, the caption with nothing in focus; and
`cross.mark.link`, "Nota {number}" / "Note {number}", the name of a note
mark. The Spanish of `cross.breed.mother` ends "y su genotipo en O es
<term>homocigoto</term>", so that the glossary's word agrees.

### The phase

| key | es | en |
|---|---|---|
| `cross.phase.mother` | Los dos cromosomas B1 de la madre | The mother's two chromosomes B1 |
| `cross.phase.father` | Los dos cromosomas B1 del padre | The father's two chromosomes B1 |
| `cross.phase.value` | {kit1} y {l1} en un cromosoma; {kit2} y {l2} en el otro. | {kit1} and {l1} on one chromosome; {kit2} and {l2} on the other. |
| `cross.phase.swap.mother` | Intercambiar los alelos de L entre los dos cromosomas de la madre | Swap the alleles of L between the mother's two chromosomes |
| `cross.phase.swap.father` | Intercambiar los alelos de L entre los dos cromosomas del padre | Swap the alleles of L between the father's two chromosomes |
| `cross.phase.why` | KIT y L (<gene>FGF5</gene>) están en el mismo cromosoma, el B1. En un gato <term>heterocigoto</term> en los dos, qué alelos van juntos en cada cromosoma, la <term>fase</term>, cambia las proporciones de las crías. | KIT and L (<gene>FGF5</gene>) lie on the same chromosome, B1. In a cat <term>heterozygous</term> at both, which alleles sit together on each chromosome, the <term>phase</term>, changes the proportions among the kittens. |

Source: research, section 6.

### The choices

| key | es | en |
|---|---|---|
| `cross.focus.heading` | Agrupar las crías por | Group the kittens by |
| `cross.focus.sex` | Sexo | Sex |
| `cross.focus.oHasSex` | O está en el cromosoma X, así que sus genotipos ya dicen el sexo: una cría O/Y tiene un solo X, con O, y un Y, y es macho. | O is on the X chromosome, so its genotypes already give the sex: an O/Y kitten has one X, carrying O, and a Y, and is male. |
| `cross.focus.none` | No has elegido ningún locus, así que todas las crías van en una fila. Elige loci arriba para agruparlas. | No locus is chosen, so every kitten is in one row. Choose loci above to group them. |
| `cross.grouping.heading` | Clases | Classes |
| `cross.grouping.dominance` | Por dominancia | By dominance |
| `cross.grouping.genotype` | Por genotipo | By genotype |
| `cross.grouping.dash` | B/– quiere decir B con cualquier alelo al que domine: B/B, B/b o B/b<sup>l</sup>, que dan el mismo gato. | B/– means B with any allele it dominates: B/B, B/b or B/b<sup>l</sup>, which give the same cat. |
| `cross.view.heading` | Mostrar | Show |
| `cross.view.expected` | Las proporciones esperadas | The expected proportions |
| `cross.view.sample` | Una muestra al azar | A random sample |
| `cross.sample.size` | Número de crías | Number of kittens |
| `cross.sample.size.range` | Escribe un número entero de 1 a {max}. | Type a whole number from 1 to {max}. |
| `cross.sample.size.set` | El número de crías tiene que estar entre 1 y {max}: se ha puesto en {size}. | The number of kittens must be from 1 to {max}: it was set to {size}. |
| `cross.sample.size.kept` | Sin un número, la muestra sigue siendo de {size} crías. | With no number, the sample stays at {size} kittens. |
| `cross.results.link` | Ver las crías | See the kittens |
| `cross.sample.new` | Otra muestra | New sample |
| `cross.sample.drawing` | Contando las crías de la muestra… | Counting the kittens of the sample… |
| `cross.sample.note` | Cada muestra es un reparto al azar distinto, como lo serían las crías de otros cruces iguales; las proporciones esperadas no cambian. | Each sample is a different chance outcome, as the kittens of another, identical cross would be; the expected proportions do not change. |
| `cross.tooMany` | Agrupar por estos loci da {count} clases, y la tabla muestra 256 como mucho. Desmarca algún locus. | Grouping by these loci gives {count} classes, and the table shows at most 256. Uncheck a locus. |
| `cross.tooManyGenotype` | Agrupar por estos loci da {count} clases, y la tabla muestra 256 como mucho. Desmarca algún locus o elige «Por dominancia». | Grouping by these loci gives {count} classes, and the table shows at most 256. Uncheck a locus, or choose "By dominance". |

### The classes

| key | es | en |
|---|---|---|
| `cross.table.caption` | Las crías, agrupadas por {items} | The kittens, grouped by {items} |
| `cross.table.region` | Tabla de las crías | Table of the kittens |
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
| `cross.drawing.note` | Cada dibujo muestra el genotipo más frecuente entre las crías de su clase, también en los loci por los que no se agrupa; por el ligamiento entre KIT y L, puede que esos loci no sean los mismos en todas las clases. Todos se dibujan con el mismo azar y genes que no modelamos, así que dos dibujos solo se diferencian por su genotipo. | Each drawing shows the commonest genotype among the kittens of its class, at the loci not grouped by too; because KIT and L are linked, those loci may differ between classes. All are drawn with the same chance and genes we don't model, so two drawings differ only by their genotypes. |

A class is its labels, one per item in focus, in order, separated by a
space: "B/– d/d". With O in focus the sex is not written apart, since
O/o and O/Y carry it. A percentage follows the writing skill: "18,75 %"
in Spanish, "18.75%" in English; for an exact fraction, to two decimals
at most; for an approximate one, a whole number.

### The marks

| key | es | en |
|---|---|---|
| `cross.mark.dominanceAssumed` | Que Sp domine sobre sp se supone; no está demostrado. | That Sp is dominant over sp is assumed; it has not been demonstrated. |
| `cross.mark.pairAssumed` | Que S domine sobre w<sup>g</sup> se supone; no está demostrado. | That S is dominant over w<sup>g</sup> is assumed; it has not been demonstrated. |
| `cross.mark.dosageUnshown` | I/I e I/i se dibujan iguales: no se ha demostrado ninguna diferencia entre ellos. | I/I and I/i are drawn alike: no difference between them has been demonstrated. |
| `cross.mark.independenceAssumed` | No se conocen ni el gen ni el cromosoma de Sp. Aquí se modela como un solo locus que se hereda con independencia de los demás, aunque el moteado puede depender de más de un locus. | Neither the gene nor the chromosome of Sp is known. It is modelled here as one locus, inherited independently of the others, though spotting may depend on more than one locus. |

Sources: research, sections 1.2 (Sp, "one or more modifier loci"; I)
and executive summary, items 9 (Sp) and 12 (S over w<sup>g</sup>); `loci.json`, the dominance of Sp and KIT. The
first two say what the gene pages say (`genotypeEditor.dominanceAssumed`
and `.pairAssumed`, `genePages.json`).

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
| `cross.linkage.note` | Las proporciones «aprox.» dependen del <term>ligamiento</term> entre KIT y L (<gene>FGF5</gene>), que están en el mismo cromosoma, el B1. Un progenitor transmite un cromosoma <term>recombinante</term>, con el alelo de KIT de uno de sus cromosomas y el de L del otro, con una probabilidad estimada de 0,27, que podría estar entre 0,14 y 0,38: se ha calculado a partir de la distancia entre los dos genes, no se ha medido en cruces de gatos. Como están redondeados, estos porcentajes pueden no sumar 100. | The proportions marked "approx." depend on the <term>linkage</term> of KIT and L (<gene>FGF5</gene>), which lie on the same chromosome, B1. A parent passes on a <term>recombinant</term> chromosome, with the KIT allele of one of its chromosomes and the L allele of the other, with an estimated probability of 0.27, which could be anywhere from 0.14 to 0.38: it was worked out from the distance between the two genes, not measured in crosses of cats. Being rounded, these percentages need not add up to 100. |

Source: research, section 6: 21.7 Mb at 1.5 cM/Mb on B1, about 33 cM,
r 0.24 to 0.29; ±50% on the cM, so r 0.14 to 0.31 by Haldane and 0.16
to 0.38 by Kosambi (decided by the owner, 2 December 2026).

### The test

| key | es | en |
|---|---|---|
| `cross.chi.show` | Ver la prueba de χ² | Show the χ² test |
| `cross.chi.model` | Frente a las proporciones esperadas: χ² = {statistic}, con {df} grados de libertad; p = {p}. | Against the expected proportions: χ² = {statistic}, with {df} degrees of freedom; p = {p}. |
| `cross.chi.independent` | Frente a la herencia por separado de KIT y L: χ² = {statistic}, con {df} grados de libertad; p = {p}. | Against independent inheritance of KIT and L: χ² = {statistic}, with {df} degrees of freedom; p = {p}. |
| `cross.chi.meaning` | <term>χ²</term> mide cuánto se apartan las crías contadas de las esperadas. <term>p</term> es la probabilidad de obtener una diferencia al menos tan grande entre lo observado y lo esperado si las crías siguieran esas proporciones. | <term>χ²</term> measures how far the kittens counted are from those expected. <term>p</term> is the probability of a difference between observed and expected at least this large if the kittens followed those proportions. |
| `cross.chi.small` | Alguna clase espera menos de 5 crías, y con recuentos esperados tan pequeños la prueba se considera poco fiable. Prueba con una muestra mayor. | Some class expects fewer than 5 kittens, and with expected counts that small the test is considered unreliable. Try a larger sample. |

χ² to two decimals, p to three, or "< 0,001" / "< 0.001". Source of
`cross.chi.small`: research, section 7, and R94, Cochran 1954 (decided
by the owner, 2 December 2026).

### The help, "How a cross works"

| key | es | en |
|---|---|---|
| `cross.help.heading` | Cómo funciona un cruce | How a cross works |
| `cross.help.body` | Cada progenitor da a cada cría un alelo de cada locus, al azar. Los loci de cromosomas distintos se heredan por separado; KIT y L, que están en el mismo cromosoma, no del todo. Ti (<gene>DKK4</gene>) también está en el cromosoma B1, pero tan lejos de L que se hereda como si estuviera en otro. O está en el cromosoma X: un hijo recibe el X de su madre y el Y de su padre, y una hija un X de cada uno. Por eso un padre rojo y una madre negra tienen hijas carey e hijos negros. | Each parent gives each kitten one allele of each locus, at random. Loci on different chromosomes are inherited independently; KIT and L, on the same chromosome, not quite. Ti (<gene>DKK4</gene>) is on chromosome B1 too, but so far from L that it is inherited as if it were on another. O is on the X chromosome: a son gets his mother's X and his father's Y, a daughter one X from each. So a red father and a black mother have tortoiseshell daughters and black sons. |

Sources: domain spec, Cross mode; research, section 6 (*DKK4* 99 Mb from
*FGF5*, r ≈ 0.5) and section 7 (problems 2 and 4).

### The announcements

| key | es | en |
|---|---|---|
| `cross.announce.classes` | {count} clases de crías. | {count} classes of kittens. |
| `cross.announce.after` | {action}. {result} | {action}. {result} |
| `cross.announce.one` | Una sola clase de crías. | One class of kittens. |
| `cross.announce.sample` | Nueva muestra de {n} crías. | New sample of {n} kittens. |
| `cross.announce.tooMany` | Demasiadas clases para la tabla: {count}. | Too many classes for the table: {count}. |

### New entries of the glossary

| term | es | en |
|---|---|---|
| meiosis / meiosis | La división celular que forma los gametos: cada gameto recibe un solo cromosoma de cada par. | The cell division that makes the gametes: each gamete gets one chromosome of each pair. |
| homocigoto / homozygous | Con el mismo alelo en los dos cromosomas de un par. | With the same allele on both chromosomes of a pair. |
| heterocigoto / heterozygous | Con dos alelos distintos en los dos cromosomas de un par. | With two different alleles on the two chromosomes of a pair. |
| fase / phase | En un individuo heterocigoto en dos loci del mismo cromosoma, qué alelo de uno va en el mismo cromosoma que qué alelo del otro. | In an individual heterozygous at two loci on one chromosome, which allele of one sits on the same chromosome as which allele of the other. |
| recombinante / recombinant | Un cromosoma que sale de la meiosis con alelos de los dos cromosomas del progenitor, porque se cruzaron entre los dos loci. | A chromosome that leaves meiosis with alleles from both of the parent's chromosomes, because they crossed over between the two loci. |
| χ² / χ² | Una medida de cuánto se apartan los recuentos observados de los esperados: la suma, en cada clase, de (observado − esperado)² / esperado. | A measure of how far observed counts are from expected ones: the sum, over the classes, of (observed − expected)² / expected. |
| p / p | La probabilidad de una diferencia al menos tan grande como la observada si la hipótesis fuera cierta; una p pequeña, por convención menor que 0,05, lleva a dudar de ella. | The probability of a difference at least as large as the one observed if the hypothesis were true; a small p, by convention under 0.05, casts doubt on it. |

`linkage` and `locus` exist already. Sources: these are definitions of
the textbook, not claims of the research; the glossary's own entries
carry their sources as `glossary.json` does.

## 5. Accessibility

Beyond what React Aria gives:
- **The order of the keyboard** follows section 1: the mother's editor,
  her phase button, her breed menu; the father's; the checkboxes; the
  two radio groups; the size and "New sample"; the link "See the
  kittens", which takes a phone's user past the controls to the table;
  the box of the table; "Show the χ² test". (Corrected on 2 December
  2026 after the review of the screen: the phase line is drawn under the
  editor, before the breed menu.)
- **The box of the table**, which scrolls sideways on a narrow screen,
  is a named region, "Table of the kittens", that takes the focus, so a
  user of the keyboard alone can scroll it with the arrow keys (WCAG 2.2,
  2.1.1, everything works from the keyboard).
- **The table** is an HTML table with its caption; each class is the
  header of its row, so a screen reader says "B/– d/d, expected
  proportion, 3/16 (18.75%)". The bars are hidden from screen readers,
  which read the numbers in the cells. "approx." and the note marks are
  words, not a colour or a sign alone (1.4.1, nothing told by colour
  alone); a note mark is a link to its note.
- **A drawing** is an image named by `cross.drawing.name` and its
  description, named before it is drawn.
- **Announcements**: one polite line of status, said without moving the
  focus (4.1.3, status messages), at most one per action and 300 ms after
  the last change: the number of classes after a change of a parent, of
  the focus or of the grouping; the new sample, when it has been
  counted, not when "New sample" is pressed; too many classes. The
  table itself is not read out. As the builder does, the line starts
  with what the user did: after a toggle, the toggle's new name, "Mother:
  B (brown), first allele: b, chocolate. 4 classes of kittens."; after
  the swap of a phase, the parent's new phase sentence; after a breed,
  the breed's name (amended on 2 December 2026 after the review of the
  screen).
- **The class stays in sight**: on a narrow screen, where the table
  scrolls sideways in its box, the column of the classes and its header
  stay at the box's start, on the page's background, and the caption
  stays above, so that a count is never seen without its class.
- **The phase line** is a sentence, so it is read as meant; its
  button's name names the parent.
- **Checking O** disables the sex checkbox with `cross.focus.oHasSex`
  as its description, so a user who cannot see it learns why.
- **Two editors and two breed menus** on one page share no name: each
  has its parent's name (section 8).

## 6. How it is verified

In Playwright, the site's tests in real browsers, on the built site, in
Chromium, Firefox and WebKit, in both languages and both themes, with
axe, which checks the page for accessibility faults:
- first open: four rows, 9/16, 3/16, 3/16, 1/16;
- red father × black mother, O in focus: O/o 1/2, o/Y 1/2; the
  reciprocal: O/o 1/2, O/Y 1/2;
- the mother S/w⁺ L/l, the father w⁺/w⁺ l/l, KIT and L in focus by
  genotype: four rows "≈ 37%" and "≈ 14%" marked "approx."; the phase
  swapped, they exchange;
- the mother w⁺/w<sup>g</sup> L/l, the father w⁺/w⁺ l/l, KIT and L by
  dominance: exact fractions, no note on linkage;
- Sp in focus: its note marks and their notes;
- six loci of three classes by genotype: "too many classes" with 729;
- a fixed seed, given to the page's reader of the random source by a
  script the test runs first, and a size of 200: the same counts in all
  three engines, written in the test; a size of 8 on 3:1: the warning
  of small expected counts;
- the size field emptied: the last size stays and the range is said;
- the keyboard alone: every control reached, the table's box scrolled;
- at 320 CSS pixels, no sideways scroll of the page;
- timed, as the design's section 4 asks: 10,000 kittens with four loci
  in focus; a table of 256 rows before its drawings; the same table
  scrolled from end to end.

The screen is seen in a browser, in both languages and both themes,
before it is called done (CLAUDE.md).

## 7. Left for the running application

The layout of the parents and the choices on a wide screen, the size of
the drawings, the look of the bars, and whether the summaries sit beside
or under the table.

## 8. Changes to shared parts

- **The genotype editor** shows its info buttons only when the page
  listens for the locus the user is on, which opens the gene panel; the
  cross has no gene panel. An addition to `genotype-editor.md`, section
  2.
- **The breed menu** gains a name per instance, as the editor has, so
  two menus on one page have two names, and the line for the mother
  (`cross.breed.mother`). An addition to `breed-menu.md`, which left the
  cross open (its section 11).
- **`loci.json`** gains, for I, the mark that no difference between I/I
  and I/i has been shown (module spec, Marks).
- **The glossary** gains the entries of section 4.
- **The home page** links the cross simulator.

## 9. Decided points

Decided by the owner on 2 December 2026 (design, section 8, decisions 5
to 9): linked results as whole percentages, with the range of r in the
note; the warning on small expected counts, from Cochran 1954 (R94); the
χ² test computed by the page behind its button, with the column of
independent inheritance where linkage matters, as section 1 says; no
cross in a link until the builder's link has its format; the address
`/cat_coat/cross/`.

## 10. Not in this spec

- The litter of the domain spec, 4 to 6 kittens each drawn with a seed
  of its own: the sample counts kittens, and each class is drawn once.
- The teaching crosses of the domain spec as a menu, "Start from a
  classic cross", a later piece.
- Linkage switched off by the user (design, D2).
- A gene panel beside the editors.
