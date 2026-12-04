# Screen spec: the coat builder, piece 1

The first piece of the coat builder: a page where the user chooses a
genotype at every v1 locus and the sex chromosomes, and sees the cat
drawn at once, with a button that draws another cat of the same
genotype. The button stands for what the builder leaves to chance and
to the genes it does not model: the environment.

Written on 1 December 2026. State: **revised** on 1 December 2026, after
the spec-reviewer and first-reader passes, and **approved** by the owner on 1
December 2026. On 1 December 2026 the owner renamed the concepts
(`docs/architecture.md`, section 1): the reaction norm (once
"phenotype"), the environment and the phenotype (once "individual"),
and the sex-chromosome complement (once "karyotype"); the section "The
words for the concepts" below is new with it. **Revised, and approved by the owner**, on 1 December 2026, after the owner tried the first
screen: a compact genotype editor, no choice of eye colour, and the seed
described as chance and genes we don't model. **Phase 6, revised,
and approved by the owner**, 1 December 2026, decided by the owner
the same day and revised after a spec-reviewer and a first-reader: the
editor's rows grouped in blocks, and a gene panel beside the editor;
the parts marked "phase 6" are approved. **Revised after phase 6, and
approved by the owner**, 1 December 2026, for the owner's
decisions of that day: the gene panel a summary, glossary popovers, the
icon of a link to a new tab, and no seed on the screen. **Amended by the owner on 1
December 2026**, after seeing phase 5 (`genotype-editor.md`, its
amendments A and B): the uncertainty marks leave the editor for the
gene panel, and the editor is smaller, its row labels without the word
"Locus", "O (orange)", its rows compact and its info buttons small.
**Amended by the owner on 1 December 2026**, after the builder was
published (`genotype-editor.md`, amendment D): the editor's menus become
toggles, and the button's line is one sentence with a "Why?" that opens
the rest. **Amended, approved by the owner on 2 December 2026** (section 9): the re-roll
button gives way to a row of four other cats of the same genotype under
the cat, shown only when the genotype leaves something to chance.
**Amended by the owner on 2 December 2026** (section 9, "The warmth of
the coat"): the seed also draws the warmth of the coat, so the row
shows for the wild type too. It serves the
cases B1, B2, B3 (the cat alone; the reasons come in piece 2) and B7 of
[`docs/use-cases.md`](../../../use-cases.md). The page is
`builder/index.html` with `src/apps/builder/` (`docs/architecture.md`,
section 7), at `jblanca.net/cat/builder/`.

## The parts it is made of

The screen calls four parts, each with its spec. It holds no rule of
genetics itself: what it shows is read from what they give
(`docs/architecture.md`, invariant 10: names and steps are made from
the reaction norm or the phenotype, never from the genotype, and so is
the drawing).

- **`reactionNorm`**, the core's function that turns a genotype into its
  **reaction norm**: what the genes give when they interact, everything
  the genotype decides and the ranges within which chance decides the
  rest
  ([`genotype-and-reaction-norm.md`](../../core/genotype-and-reaction-norm.md),
  approved). Its eyes are `forced` (TYR sets the colour), `kitWhite`
  (white by W, eyes to be drawn) or `free` (no locus decides).
- **`phenotype`**, which turns the reaction norm and the
  **environment**, the seed, what the model leaves to it, chance and the
  genes it does not model, into the **phenotype**, one cat with the
  grade of white and the eyes drawn; its eyes are `forced`, `fixed`
  (gold, where no locus decides) or `drawnUnderW`
  ([`phenotype.md`](../../core/phenotype.md)).
- **`planCat`**, which turns the phenotype into a **plan** of the
  drawing, taking the seed from the phenotype's environment, with
  `seeded`, the list of what the seed changed in this cat, empty when nothing ([`plan-cat.md`](../../render/plan-cat.md));
  the component **`Cat`** draws the plan.
- **The genotype editor**, the controls of the alleles: a row for the sex
  chromosomes, then one row per locus, its name and two toggles, buttons
  that each show an allele and move to the next at each press, which
  reads as the genotype, "A/a", the rows grouped in blocks, pigment
  colour, pattern, white and hair (phase 6)
  ([`genotype-editor.md`](../../ui/genotype-editor.md)).
- **The gene panel** (phase 6), a few lines on the gene of the locus the
  user is on and on each of its alleles, from `src/data/i18n/genes.json`
  ([`genotype-editor.md`](../../ui/genotype-editor.md), section 7;
  [`genes.md`](../../data/genes.md)).

- **The breed menu** under the editor, Breed and Colour, and the line
  that says how sure an entry's genotype is ([`breed-menu.md`](../../ui/breed-menu.md)).

**`AlleleSymbol`** is the one component that draws an allele in its
notation, c<sup>s</sup> (`.claude/skills/coding/i18n.md`); no text of
this screen writes an allele by hand.

## 1. What it shows

- **The cat**, drawn by `Cat` from the plan, with a short name and a
  description in words (section 4).
- **The re-roll button**, "Another cat with this genotype", is the
  environment on the screen (decided by the owner on 1 December 2026).
  Each press takes a new seed from the browser's random source
  (`crypto.getRandomValues`, in one function of `src/ui`, so that a test
  can fix it) and gives another cat of the same genotype; nothing else
  on the screen changes, and no seed is printed. A line beside it says
  what it stands for, in one sentence (`builder.reroll.about`), and a
  disclosure after it, "Why?" / "¿Por qué?" (`builder.reroll.why`),
  opens the rest (`builder.reroll.whyText`): the patches of a
  tortoiseshell come from chance, the random inactivation of an X; the
  grade of white and the eyes of a cat white by W come from chance and
  also from genes we don't model (research, sections 4.5 and 4.1). The
  disclosure is closed at first, and is the browser's own, `<details>`,
  which a screen reader reads as a button that says whether it is open
  (decided by the owner on 1 December 2026, after the builder was
  published: the line had been the three sentences in full). The
  gold eyes where no locus decides depend on genes the builder does not
  model, so it draws one colour for them and the button does not change
  them (`builder.eyes.fixed`).
- **When the genotype leaves nothing to chance**, the plan's `seeded` is
  empty: no graded white spotting, no tortoiseshell, no eyes drawn under
  W. Then the button is shown inactive by its colour, has
  `aria-disabled="true"` and stays focusable, and a screen reader hears
  why, "This genotype leaves nothing to chance." /
  "Este genotipo no deja nada al azar." (`builder.reroll.nothing`,
  joined to the button by `aria-describedby`). Pressing it does nothing
  The owner decided on 1 December 2026 that the inactive state is shown
  by colour only, with no visible reason line.
- **The seed stays in the code**, in the state of the page, and is what
  the link of piece 3 will carry, so that a shared link draws the same
  cat.
- **The notes** under the cat, each shown only when it applies: why a
  white cat is white, what sets the eyes, and what is illustrative
  (section 3).
- **The eyes have no control.** The builder offers no choice of what its
  loci do not decide (decided by the owner on 1 December 2026, after
  trying the first screen, in place of a choice of copper, gold, green or
  hazel). Where no locus decides them, the eyes are gold, and a note
  says that iris colour depends on many genes this builder does not
  model (`builder.eyes.fixed`). Where TYR forces them, a note names the
  colour and the locus: blue for c<sup>s</sup>/c<sup>s</sup> and
  c<sup>s</sup>/c, aqua for c<sup>b</sup>/c<sup>s</sup>, gold for
  c<sup>b</sup>/c<sup>b</sup> and c<sup>b</sup>/c in a coloured cat,
  pale blue for c/c (research, table 2.2). Under W they come from the
  seed, tied to the KIT pair (the eyes note).
- **The genotype editor**, offering XX, XY and XXY.
- **The gene panel** (phase 6), after the editor, on a wide screen
  (52em and more): at first the two meanings of "gene" and how to fill
  the panel; then the locus of the last of these: a change of an allele
  or of the complement (O), a mouse pointer resting in a row for 250 ms
  (genotype-editor.md, section 7), or a row's
  info button, "About locus A (agouti)", which also brings the focus to
  the panel. Keyboard focus moving past the rows does not change it. It
  shows the cat's genotype at that locus and marks the alleles the cat
  carries, and stays in view while the editor scrolls. On a narrow
  screen there is no panel: the info button opens the same summary
  under the row. No visible line above the editor names the buttons
  since 2 December 2026, at the owner's word; the editor's group is
  described to screen readers by how to change an allele and what the
  buttons do (`genotype-editor.md`, section 7).
  Technical words are buttons that open a popover with a definition and
  a link to Wikipedia in the page's
  language, in a new tab (`docs/specs/data/glossary.md`). Its link to
  the gene's page waits for the gene pages.
- **The header**, with a link to the home page; the home page gets a
  link to the builder.

**First open**: the wild type, XY: every locus wild type, a brown
mackerel tabby male with short hair, gold eyes, a new seed, and the
re-roll button inactive, since the wild type leaves nothing to chance.

## 2. What it reads and keeps

The page holds, once, at its root: the genotype with its sex-chromosome
complement, the spare X (the second X a male keeps while XY,
`genotype-editor.md`) and the seed, which is the environment; and the entry of the breed
menu, or none, and the cat a choice in it replaced
([`breed-menu.md`](../../ui/breed-menu.md), section 4)
(`docs/architecture.md`, invariant 3: what the user chose is held
once). The reaction norm, the
phenotype, the plan, the description and the notes are computed again
on each change and never stored, so that they cannot disagree with the
choice. Each action of the user changes the state once, so it gives one new cat and one
announcement (`react.md`). Nothing is kept when the tab closes: the link
that keeps the cat is piece 3, and it will not carry the spare X: a
reload loses it, which changes only what the next change from XY keeps.

## 3. The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | the wild-type brown mackerel tabby male, gold eyes with the fixed-eyes note, the button, inactive, with its line and its "Why?" closed, the editor at the wild type in its blocks, every row reading as its genotype; the gene panel with its introduction (phase 6) | change any allele and the sex chromosomes; move to a locus to read about its gene |
| on a locus (phase 6) | the gene panel shows that locus's summary: its heading, this cat's genotype there, one line on what the gene does, one short line per allele with "in this cat" on the alleles it carries; technical words as buttons; it keeps it when the focus leaves the editor or the pointer leaves the rows | read the panel; open a word's popover and its Wikipedia link; move to another locus |
| masked, W | a white cat, eyes drawn (both blue, odd, or neither blue); the white-coat note and the eyes note; the other loci still editable | change alleles that do not show; re-roll to see other eyes |
| masked, W with c<sup>s</sup>/c<sup>s</sup> | white, eyes blue, forced, with the forced-eyes note; the button inactive | |
| masked, W with c<sup>b</sup>/c<sup>s</sup> | white, eyes aqua, forced | as above |
| masked, W with c<sup>b</sup>/c<sup>b</sup> | white, eyes not forced gold, drawn as under W (approved spec, decided point 4) | re-roll |
| masked, c/c | a white cat with pale blue eyes, forced; the white-coat note | change alleles that do not show |
| masked, other | a/a on a non-orange coat: no stripes; Ti<sup>A</sup>/Ti<sup>A</sup>: no body stripes, whatever T holds. The cat does not change, and the announcement says it looks the same; why is piece 2 | change A back to A to see the stripes appear, or T while ticked to see that nothing changes |
| tortoiseshell | O/o in XX or XXY: orange and non-orange patches; an XXY male can be one | re-roll: the patches move |
| calico | O/o with S/w<sup>+</sup>, S/w<sup>g</sup> or S/S: larger patches and white; the patch-size note and the grade note | re-roll |
| spotted with white | S/w<sup>+</sup> or S/S: the white grows from the paws and belly; the grade note with its grade | re-roll: another grade |
| gloves | w<sup>g</sup>/w<sup>g</sup>: white paws, always the same; the button inactive | |
| pointed | c<sup>s</sup>/c<sup>s</sup>, c<sup>b</sup>/c<sup>s</sup>, c<sup>b</sup>/c<sup>b</sup>: a paler body, darker points; eyes forced | |
| silver or smoke | I with A: pale ground, dark pattern; I with a/a: a pale undercoat under solid colour | |
| long hair | l/l: the long silhouette | |
| uncertain | the grade note under S; the eyes note under W when the eyes are drawn; the patch-size note on a tortoiseshell with white spotting; what is not known of a locus ("gene unknown", an assumed dominance) is in neither the editor nor the gene panel, and waits for the gene pages (amendments A and C of `genotype-editor.md`) | |
| narrow, 320 px | one column: a small picture of the cat kept in view at the top, the button and its line with "Why?", then the editor, the whole width, then the notes; no gene panel; each row has an info button that opens its gene summary under the row; a locus's name may wrap above its two toggles, which are 44 px high; an opened summary fits the width; nothing scrolls sideways | open a row's summary while choosing |
| a breed chosen | the states of the breed menu, [`breed-menu.md`](../../ui/breed-menu.md), section 4 | |
| the other language | `?lang=es` or `?lang=en` in the address, or the browser's language (`docs/architecture.md`, section 8); a switch on the page is piece 3 | |
| error | no link is read yet, so no genotype from outside can be wrong. A fault in the application's own code shows the error bar at the top of the page, which every page already has, and the rest of the page stays | reload |

## 4. Its words

### The words for the concepts

The core's names are those of `docs/architecture.md`, section 1, which
the site teaches as phenotype = reaction norm + environment. The screens need
not use the term "reaction norm", which a student meets later; they
teach the same split in these words:
- **the genotype**: "El genotipo" / "The genotype", the heading of the
  editor;
- **how the genes interact**, the reaction norm: the steps of the
  explanation, piece 2, which say how the alleles of a locus and the
  loci between them give the cat;
- **the environment**, what the model leaves to the seed: "el azar y
  genes que no modelamos" / "chance and genes we don't model", in the
  button's line, the grade note and the eyes note. "Ambiente" /
  "environment" is not used on the screen, where a student would read it
  as the weather or the home of the cat;
- **the phenotype**: the cat drawn and its description, "El gato" / "The
  cat". The word "fenotipo" / "phenotype", where a text uses it, names
  the cat, never what the genotype alone decides;
- **the sex chromosomes**, "Cromosomas sexuales" / "Sex chromosomes",
  for the sex-chromosome complement; never "cariotipo" / "karyotype".

### The texts

`<gene>…</gene>` is a gene in italics; `<en>…</en>` a term kept in
English on a Spanish page (`genotype-editor.md`, section 4); `{…}` is
filled by the screen, and an allele or a genotype in it is drawn by
`AlleleSymbol`.

**The page:**

| key | es | en |
|---|---|---|
| `builder.title` (the tab's title) | Constructor de pelajes · Genética gatuna | Coat builder · Cat genetics |
| `builder.heading` | Constructor de pelajes | Coat builder |
| `builder.cat.heading` | El gato | The cat |
| `builder.genotype.heading` | El genotipo | The genotype |
| `builder.home` | Genética gatuna: inicio | Cat genetics: home |
| `builder.reroll.about` | Este botón representa el azar y genes que no modelamos. | This button stands for chance and genes we don't model. |
| `builder.reroll.why` | ¿Por qué? | Why? |
| `builder.reroll.whyText` | Las manchas de un pelaje carey salen del azar: en cada célula de pigmento temprana se apaga uno de los dos X, y las células que descienden de ella mantienen esa elección. El grado de blanco y los ojos de un gato blanco por {W} salen del azar y también de genes que no modelamos. | The patches of a tortoiseshell come from chance: in each early pigment cell one of the two X is switched off, and the cells that descend from it keep that choice. The grade of white and the eyes of a cat white by {W} come from chance and also from genes we don't model. |
| `builder.reroll` | Otro gato con este genotipo | Another cat with this genotype |
| `builder.reroll.nothing` | Este genotipo no deja nada al azar. | This genotype leaves nothing to chance. |
| `builder.eyes.fixed` | Los ojos se dibujan dorados: aquí el color del iris depende de genes que este constructor no modela, así que dibuja un solo color, y el botón no lo cambia. | The eyes are drawn gold: here iris colour depends on genes this builder does not model, so it draws one colour for them, and the button does not change it. |
| `builder.eyes.forced` | Los ojos son de color {colour}: los fija el locus C (<gene>TYR</gene>), {genotype}. | The eyes are {colour}: the C locus (<gene>TYR</gene>), {genotype}, sets them. |
| `eyes.blue`, `.aqua`, `.gold`, `.paleBlue` | azul, aguamarina, dorado, azul pálido | blue, aqua, gold, pale blue |

**The announcements**, said after each action without moving the focus:

| key | es | en |
|---|---|---|
| `builder.announce.changed` | El gato ha cambiado. | The cat changed. |
| `builder.announce.same` | El gato se ve igual. | The cat looks the same. |
| `builder.announce.pressed` | {toggle}. {cat} | {toggle}. {cat} |

"Looks the same" is said when the new plan equals the old one by
`samePlan` (`plan-cat.md`, section 5): a masked allele changed, or a
press of the button drew the same cat again. A press of the button when the genotype leaves nothing
to chance does nothing and announces nothing.

**The notes** (sources: research, sections 1.2 KIT, 2.1 rows 1 and 2,
4.2, 4.5; executive summary, items 15 and 18). `{W}`, `{cc}`, `{Sw}`,
`{SS}`, `{WW}` and `{Ww}` are W, c/c, S/w<sup>+</sup>, S/S, W/W and
W/w<sup>+</sup>, drawn by `AlleleSymbol`.

| key | es | en |
|---|---|---|
| `builder.note.whiteKit` | Este gato es blanco por {W} en el locus <gene>KIT</gene>: ninguna célula de pigmento llega a la piel. Los alelos de los demás loci siguen ahí aunque no se vean, y puede transmitirlos a sus crías. | This cat is white because of {W} at the <gene>KIT</gene> locus: no pigment cells reach the skin. The alleles of the other loci are still there, though they do not show, and it can pass them to its kittens. |
| `builder.note.whiteAlbino` | Este gato es blanco por {cc} en el locus C (<gene>TYR</gene>): las células de pigmento están, pero sin una enzima que funcione. Los alelos de los demás loci siguen ahí aunque no se vean, y puede transmitirlos a sus crías. | This cat is white because of {cc} at the C locus (<gene>TYR</gene>): the pigment cells are there, but without a working enzyme. The alleles of the other loci are still there, though they do not show, and it can pass them to its kittens. |
| `builder.note.whiteBoth` | Este gato es blanco por dos causas: {W} en <gene>KIT</gene> y {cc} en <gene>TYR</gene>. Los alelos de los demás loci siguen ahí aunque no se vean, y puede transmitirlos a sus crías. | This cat is white for two reasons: {W} at <gene>KIT</gene> and {cc} at <gene>TYR</gene>. The alleles of the other loci are still there, though they do not show, and it can pass them to its kittens. |
| `builder.note.white*.xxy` (one per cause) | the same first sentence, then: Los alelos de los demás loci siguen ahí aunque no se vean; pero un macho XXY suele ser estéril, así que es raro que los transmita. | the same first sentence, then: The alleles of the other loci are still there, though they do not show; but an XXY male is usually sterile, so he is unlikely to pass them on. |
| `builder.note.grade` | Blanco de grado {grade} de 10, por el azar y genes que no modelamos. Ilustrativo: la cantidad de blanco de un genotipo varía de un gato a otro, y los intervalos de {Sw} y {SS} se solapan. | White of grade {grade} of 10, set by chance and genes we don't model. Illustrative: the amount of white of a genotype varies from cat to cat, and the ranges of {Sw} and {SS} overlap. |
| `builder.note.eyesUnderW` | Los ojos salen del azar y de genes que no modelamos: con {W} puede faltar pigmento en el iris, y los ojos azules son más frecuentes en {WW} que en {Ww}; un ojo que no es azul se dibuja dorado. Las proporciones son ilustrativas. | The eyes come from chance and genes we don't model: with {W} the iris may lack pigment, and blue eyes are more frequent in {WW} than in {Ww} cats; an eye that is not blue is drawn gold. The proportions are illustrative. |
| `builder.note.patchSize` | Con manchas blancas, las manchas de color de un pelaje carey se dibujan más grandes, como describen los criadores; ningún estudio lo ha medido. | With white spotting, the colour patches of a tortoiseshell are drawn larger, as breeders describe; no study has measured it. |

**The cat as an image.** Its short name is `builder.cat.name`, "El gato
de este genotipo" / "The cat of this genotype"; the registry name
replaces it in piece 2. Its description says what is drawn, in plain
words, field by field in this order, each field only when the condition
holds:

| field | when | es | en |
|---|---|---|---|
| coat | always | Pelaje: {v}. | Coat: {v}. |
| points | a coloured coat with TYR `point`, `mink` or `sepia` | Puntas (orejas, cara, patas y cola): de color {v}. / Puntas (orejas, cara, patas y cola): {v}., when {v} starts with a noun, "fondo" or "manchas" | Points (ears, face, legs and tail): {v}. |
| white | a coloured coat with white `gloves` or `graded` | Blanco: las patas. / Blanco: desde el vientre y las patas hacia arriba, grado {grade} de 10. | White: the paws. / White: from the belly and paws up, grade {grade} of 10. |
| hair | always | Pelo: corto. / Pelo: largo. | Hair: short. / Hair: long. |
| eyes | always | Ojos: de color {colour}. / Ojos: uno azul y otro {colour}. | Eyes: {colour}. / Eyes: one blue, one {colour}. |

The coat, {v}: for a white coat, "todo blanco" / "all white", and no
points or white field. **Under a restriction** (TYR `point`, `mink` or
`sepia`) the coat names the pale body and the points take the area's
colour: the coat is "cuerpo {mucho / bastante / algo} más pálido que las
puntas" / "body {much / clearly / slightly} paler than the points", and
the points' {v} is the phrase of the area, or of each area for a
tortoiseshell, as below. So an a/a c<sup>s</sup>/c<sup>s</sup> cat reads
"Coat: body much paler than the points. Points (ears, face, legs and
tail): solid dark brown, with no stripes." For one area, the area's phrase; for a
tortoiseshell, "manchas de dos clases: {area}; y {area}" / "patches of
two kinds: {area}; and {area}", the orange area first. An area's phrase:

| area | es | en |
|---|---|---|
| non-orange, pattern showing | fondo {ground} de pelos con bandas, con {pattern} de color {e} | a {ground} ground of banded hairs, with {e} {pattern} |
| non-orange, ticked (Ti<sup>A</sup>/Ti<sup>A</sup>) | fondo {ground} de pelos con bandas, sin rayas | a {ground} ground of banded hairs, with no stripes |
| non-orange, pattern hidden (a/a) | {e} liso, sin rayas | solid {e}, with no stripes |
| orange | {p}, con {pattern} de un {p} más oscuro | {p}, with darker {p} {pattern} |
| orange, cameo (silver with A) | casi blanco, con {pattern} de color {p} | near-white, with {p} {pattern} |
| orange, ticked | {p}, sin rayas | {p}, with no stripes |

A smoke area (silver with a/a) adds ", sobre una capa interna blanca" /
", over a white undercoat". The values:
- {pattern}: rayas / stripes; manchas clásicas / classic blotches; motas
  / spots; barras solo en patas y cola / bars on the legs and tail only
  (Ti<sup>A</sup>/Ti<sup>+</sup>).
- {e}, the eumelanin as drawn: negro, marrón chocolate, canela, gris
  azulado, gris rosado pálido, beis rosado / black, chocolate brown,
  cinnamon, bluish grey, pale pinkish grey, pinkish beige (black, chocolate,
  cinnamon, blue, lilac, fawn); black under a restriction is drawn seal
  and named marrón oscuro / dark brown.
- {ground}: marrón, marrón claro, arena, beis grisáceo, beis grisáceo
  pálido, arena pálido / brown, light brown, sandy, greyish beige, pale
  greyish beige, pale sandy, by the same six; with silver, blanco
  plateado / silvery white.
- {p}: naranja, naranja claro / orange, light orange. Changed by the
  owner on 4 December 2026: everyday colour words for students, where
  the breeders say red and cream. The gene summary of O and of D gives
  the breeders' word once (`genes.md`, section 2).

The Spanish phrases put the colour after "de color", so that no colour
word has to agree with the noun of the pattern, and so do the eyes and
the points, so that "dorado" need not agree with "ojos", nor "liso" with
"puntas"; points whose phrase starts with its own noun, a banded ground
or two kinds of patches, take it without "de color"
(`builder.describe.points.noun`). Changed on 1 December 2026, after the
code review of the builder found "Ojos: dorado." and "Puntas (…): marrón
oscuro liso". The grade and eyes notes took "al azar" the same day, and
then, in the third revision, the seed's words, "el azar y genes que no
modelamos".

So the wild type reads "Coat: a brown ground of banded hairs, with black
stripes. Hair: short. Eyes: gold.", and an a/a tortoiseshell "Coat:
patches of two kinds: orange, with darker orange stripes; and solid
black, with no stripes." The words "brown tabby" or "seal" as names are
a registry's, in piece 2.

## 5. Accessibility

What this screen asks beyond the widgets of React Aria, the library of
controls that already work with the keyboard and screen readers. The
standard is WCAG 2.2 at level AA.

- **Headings**: one first-level heading, and one each for the cat, the
  genotype and the gene panel (phase 6), so that a screen reader moves
  between them; the blocks of the editor and the panel's locus are a
  level below.
- **Keyboard order**: the link to the home page, the re-roll button,
  then the "Why?" of the button's line, then the genotype editor's
  toggles in its own order, with each row's
  info button after its toggles; on a narrow screen, the term buttons of
  a summary opened under a row come after that row's info button. In
  the gene panel its scrolling area, when it overflows, and its term
  buttons take the focus; a row's info button brings the focus to it,
  and its changes are not announced. The cat is a
  picture and takes no focus.
- **The cat** is read as one picture with its short name, and its
  description is read on demand (WCAG 1.1.1, text alternatives); the
  description holds what a seeing user gets from the drawing.
- **Announcements** go to one **status region**, a part of the page
  whose changes a screen reader reads aloud without moving the focus,
  present and empty from the first moment and added by this piece to
  the shell of every page in `src/ui/shell/` (WCAG 4.1.3). After a change
  of the genotype, the toggle's new name, then "The cat changed." or
  "The cat looks the same.": "B (brown), first allele: b, chocolate. The
  cat looks the same." (`builder.announce.pressed`, `{toggle}. {cat}`;
  decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles). After a press of the button, the same two, by `samePlan`: a
  press can draw the same cat again, a grade of white or eyes that come
  out as before; nothing when the button is inactive.
- **Focus not hidden** (WCAG 2.4.11): on wide screens, where the cat and
  the editor are in two columns (three with the gene panel, phase 6) and
  the window is at least 34em tall,
  the cat's picture stays in view (`position: sticky`) while the editor
  scrolls; the button and the notes below it scroll with
  the page, since the whole column can be taller than the window. The
  picture cannot cover a control of the editor, which is in the other
  column, and each control of its own column keeps a scroll margin the
  height of the picture, so that the focus reaching one brings it out
  from under the picture. Decided
  on 1 December 2026, after the accessibility review measured the cat's
  column at 765 px in a window of 600. On one column a small picture is
  kept in view too, as section 6 says, and every control under it keeps
  a scroll margin the height of the picture; a control of a block's
  first row keeps the height of the block's heading besides, so that the
  heading comes out from under the picture with it (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles).
- **The button's line**, `builder.reroll.about`, its one sentence,
  describes the re-roll button (`aria-describedby`), so a screen reader
  reads what it stands for with the button; the rest, behind "Why?", is
  read when the user opens it; when the button is inactive, its reason,
  `builder.reroll.nothing`, is read too. An inactive button stays in
  the order of the Tab key, so a keyboard user can reach it and hear
  why.
- **A glossary term** in the gene panel is a button that opens a
  popover; a link that opens a new tab says so by an icon and a text
  for screen readers only (`glossary.md`).
- **Target size** (WCAG 2.5.8): the re-roll button at least 24 × 24 CSS
  pixels; the editor's toggles as its spec says; the "Why?" at least 24
  CSS pixels high, and 44 on a narrow screen and on a touch screen
  (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles).
- **Colour** never carries information alone: the coat, the white and
  the eyes are all in the description (WCAG 1.4.1).

## 6. Left for the running application

The layout, the cat beside the editor or above it, whether the cat stays
in view on a phone (with section 5's rule), the sizes and the grouping,
decided by trying the page in both languages and both themes.

With the gene panel (phase 6), the layout keeps these constraints:
- on a wide screen, three areas, the cat, the editor and the panel, the
  panel beside the editor so that it can be read while choosing; the
  cat's picture stays in view as now, and the panel stays in view in
  its column, no taller than the window, with a scroll of its own;
  neither covers a control;
- on a narrow screen, one column: the cat's heading, a small picture of
  the cat, the re-roll button and its line with "Why?", the editor, then
  the notes; the panel's summaries open under their rows. The picture,
  about 30% of the window's height (`30vh`), stays in view at the top of
  the window while the editor scrolls under it (`position: sticky`), so
  that a student who changes an allele far down the editor, W at KIT on
  a phone, sees the cat change; it never covers a control that takes the
  focus, since each control under it keeps a scroll margin the height of
  the picture. The notes, which hold no control, are drawn after the
  editor so that the editor starts close under the button; in the order
  of the page they stay after the button, where a screen reader reads
  them with the cat. Decided by the session after the reviews of the
  live builder, 1 December 2026, in place of "on one column nothing is
  kept in view"; checked at 375 × 667 and 768 × 1024. The button's line
  was drawn after the editor too until its "Why?", a control, came on 1
  December 2026: drawn there, the Tab key would go from the button down
  past the editor to "Why?" and back up to the editor, so the line, now
  one sentence, stays under the button (decided by the session);
- the order of the page, and of the Tab key, is the same on every width:
  the cat, the button, the editor and, after it, the breed menu's
  Breed and Colour, then the panel; the selects keep the scroll margin
  of every control under the picture on one column;
- each block of the editor keeps its background and its heading at
  every width.

## 7. Open points

The first two come from `phenotype.md`, section 6, and are listed there too. The
colour of a non-blue eye under W, open before, is settled: gold.

1. **The eyes of W/S and W/w<sup>g</sup> cats**, drawn with the weights
   of W/w<sup>+</sup> meanwhile. The eyes note names only W/W and
   W/w<sup>+</sup>, which is where the data are; the other answer
   changes the proportions, not the screen.
2. **Whether to rename the type `Environment` `Residual`.** It changes
   the code's names, not the screen, which says "chance and genes we
   don't model" either way. Meanwhile: `Environment`.
Decided on 2 December 2026, **whether the first cat shows the row**
(section 9): the owner chose the wild type, "male or female", so the
first cat stays the wild type, XY, as approved. Not taken: opening on a
calico female, S/w<sup>+</sup> O/o, XX. The owner first decided that
the wild type shows no row; **reversed by the owner on 2 December
2026**, when the seed came to draw the warmth of the coat: the wild
type leaves its warmth to chance, so the first cat shows the row (section
9, "The warmth of the coat"). The owner accepted the reversal that day.

Decided: whether the inactive button also says why in visible text,
open in the revision after phase 6. The owner decided on 1 December
2026: colour only, with `aria-disabled`, the button focusable and the
reason for screen readers; no visible line.

## 8. Not in this spec

- **Piece 2**: the registry name and EMS code of the cat; the steps of
  the explanation, which say why a masked allele does not show; the
  deafness card.
- **Piece 3**: the link that keeps the genotype and the seed and the
  language, its errors, and the language switch on the page. The seed,
  not shown on the screen, is carried there.
- **The gene pages**, which the locus's name in the editor will link to:
  the gene symbol, what is known of the locus, the molecular gene
  against the Mendelian gene, and a drawing of each class of its
  genotypes. A later piece.
- **The link of the gene panel** to each gene's page, with those pages.
- **A page on eye colour and the coat genes**, which explains the fixed
  gold. A later piece.
- The export as SVG and PNG; the cross and the problems. Presets are
  the breed menu, [`breed-menu.md`](../../ui/breed-menu.md).

## 9. Amendment of 2 December 2026: four other cats under the cat

**State: draft, 2 December 2026; revised, 2 December 2026, after a
spec-reviewer and a first-reader, and again after a second review;
approved by the owner on 2 December 2026.** It replaces what sections 1
to 6 say of the re-roll button, its inactive state and its line; those
sections describe the builder as it was published before this piece.

### What changes, and why

Today a student sees, under the cat, a button, "Another cat with this
genotype". Each press draws one other cat of the same genotype in its
place; when the genotype leaves nothing to chance, the button is shown
greyed and a press does nothing. So the range of one genotype is seen
only by pressing many times and remembering the cats.

The owner decided on 2 December 2026:
1. The button is replaced by a **row of four small cats** under the
   cat, the row as wide as the cat, so that what the environment varies
   is seen at once: one genotype, a range of cats, phenotype = reaction
   norm + environment. Each small cat has the genotype of the cat above
   it and an environment, a seed, of its own. The large cat, the one
   under the heading "The cat" whose description and notes the page
   shows, is called here the **main cat**.
2. The row appears only when the reaction norm leaves something to
   chance: graded white of S, the patches of a tortoiseshell, the
   eyes of a cat white by W, or, since the later decision of the same
   day, the warmth of the coat. When nothing is left to chance the row
   is absent, and **no line says so**.
3. Pressing a small cat, or activating it with the keyboard, makes it
   the main cat.

The session recommended three more points, which the owner was told on
2 December 2026 and did not object to; they are this spec's choices:
4. **A press swaps.** The main cat takes the place of the small cat
   pressed, so no cat the user has seen is lost, and a second press
   brings the first back, which lets a student compare two cats large.
5. **"Four other cats" / "Otros cuatro gatos"**, a small button under the
   row, replaces the four small cats with four new ones, and the main cat
   stays. Without it a rare outcome would often be missed: in a W/W cat
   odd eyes have a weight of 18% and neither eye blue 12%
   (`phenotype.md`, section 1), and four cats include none of the 12%
   with probability 0.88⁴ ≈ 0.60.
6. **The size.** A small cat is 64 to 96 CSS pixels wide: about 80 on
   the widest page, 65 at 320 pixels ("The size of the small cats",
   below). The eyes of a white cat cannot be told apart at that size; a
   press brings the cat large, and what a screen reader says of the
   small cat names its eyes.

### Which genotypes show the row

The row shows when the drawing of the main cat has something the seed
decided, which the plan of the drawing lists (its `seeded`,
`plan-cat.md`, section 5). That depends on the genotype alone, never
on the seed:
- **the grade of white**, for a coloured cat with S/w<sup>+</sup>,
  S/w<sup>g</sup> or S/S;
- **the patches**, for a coloured tortoiseshell, O/o in XX or XXY. Under
  a white coat, W or c/c, there are no patches to draw;
- **the eyes**, for a cat white by W whose eyes TYR does not force: with
  C/–, c<sup>b</sup>/c<sup>b</sup> or c<sup>b</sup>/c at the C locus
  (`phenotype.md`, "Forced eyes"; a white sepia cat is not forced). W
  with c<sup>s</sup>/c<sup>s</sup>, c<sup>s</sup>/c,
  c<sup>b</sup>/c<sup>s</sup> or c/c has forced eyes and no row;
- **the warmth of the coat** (added on 2 December 2026), for a coloured
  coat without I that is agouti, A/–, or has an orange area: the wild
  type among them (`phenotype.md`, "The warmth of the coat").

So the row is absent only for a white coat whose eyes TYR forces, a
coat white by c/c, and a coloured coat with none of the four: a
non-orange coat that is a/a or has I, with no S and no W.

### The seeds

The page holds five seeds, the main cat's and the four of the row, with
the genotype and the spare X, each once (`docs/architecture.md`,
invariant 3). New seeds come from one function, `randomSeeds(n)` in
`src/ui/randomSeed.ts`, which takes *n* seeds from the browser's random
source in one call: five at first open, the main cat's first and then
the row's in the order of the page, and four for "Four other cats". One
call per action keeps the order of the seeds fixed, so a Playwright flow
that fixes the random source knows every cat; the helper of the flows,
`fixSeeds`, learns to fill a request of *n* seeds from its queue. The
flows run on the built site, where React does not run the page's first
state twice as it does in development.

- **A change of the genotype keeps all five seeds.** Each cat keeps its
  environment, so a change of one allele shows what that allele does in
  five environments: O/o added to an S/w<sup>+</sup> female keeps each
  cat's grade of white and adds patches, since each trait has its own
  stream of the seed (`phenotype.md`, section 2). A change of a masked
  allele leaves all five cats as they were. The re-roll's seed was kept
  the same way.
- **When the row is absent, its seeds stay**, so a genotype that leaves
  nothing to chance and then one that does show the same four cats as
  before.
- **A press of a small cat** exchanges its seed with the main cat's.
- **"Four other cats"** draws four new seeds; the main cat's stays.
- **Two small cats can look the same**, and are not redrawn to differ:
  the row is a sample of the range, and how often each look comes up is
  part of the lesson. A W/w<sup>+</sup> cat has neither eye blue in 70%
  of environments, so all four small cats are gold-eyed in 0.70⁴ ≈ 24%
  of rows; redrawing until they differ would show odd eyes as often as
  gold.
- **The link of piece 3 carries the main cat's seed only** (`s`,
  `docs/architecture.md`, section 8): a link or a reload gives the same
  main cat and four new small ones. A link is for sending a cat. If a
  teacher needs the same row on every screen of a class, piece 3 can add
  an optional parameter for the four seeds without breaking links
  already sent.

### What the screen shows

Under the main cat, when the row shows, in this order:
- **The row**: four small cats, each a button, drawn on the same light
  background as the main cat, against which the cat's outline keeps a
  contrast of 3:1 (`.claude/skills/coding/css.md`). None of the four is
  marked as chosen: the chosen one is the main cat.
- **"Four other cats"**, a text button.
- **The line**, one sentence, which takes the place of the button's line:
  "These cats have the same genotype; their differences come from chance
  and genes we don't model." It keeps the owner's words for the
  environment.
- **"Why?"**, the same disclosure with the same text
  (`builder.reroll.whyText`, kept under a new key): the patches, the
  grade of white and the eyes under W.

When the row does not show, none of the four is drawn: no row, no
button, no line and no "Why?". The "Why?" explains what the row shows,
so without the row it would explain nothing on the screen.

The note on fixed eyes loses its last clause, "and the button does not
change it", since there is no button; the row shows the same gold on
every cat of a genotype whose eyes no locus decides.

Each small cat is drawn by the component that draws the main cat, with
its own copy of the drawing, so that the shapes that cut out one cat's
patches and white do not cut another's (`docs/architecture.md`, section
9). The component gains one option, for a cat drawn inside a button:
the cat then has no name or description of its own and is hidden from
screen readers, since the button names it (`plan-cat.md`, section 6,
which this amendment adds to).

### The size of the small cats

A small cat is at least 64 px wide, so that it is at least 51 px high,
above the 44 px of a finger's target, and at most 96 px. The row is
centred under the main cat and as wide as it where four fit; where the
cat's column is too narrow for four cats of 64 px, the row wraps to two
rows of two. Worked from the page's layout:
- **the widest page**, 1200 px (`--page-max`): the cat's
  column is about 352 px, and the four cats are about 81 px each, on one
  row;
- **832 px, the narrowest page with three columns** (52em): the cat's
  column is about 216 px, since the editor keeps at least 312 px, and
  four cats in one row would be 47 px; so two rows of two, about 96 px
  each;
- **one column, at 320 px**: the main cat is as small as 30% of the
  window's height allows (section 6), narrower than the column, so the
  row takes the column's width, 272 px inside the background, four cats
  of 65 px on one row; on a tablet at 768 px the cats stop at 96 px.

It is checked at 1200, 832 and 320 px, and at 768 px.

### The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | the wild type, XY, and four small cats of other warmths, with the line and "Why?" (reversed by the owner on 2 December 2026, section 7) | press one; draw four others |
| warmth | a coloured coat without I that is A/– or has an orange area: four small cats whose ground or orange is cooler or warmer | press one to read its warmth in the note |
| nothing to chance | a non-orange a/a or silver coat (I) without S; a white cat by W with forced eyes, c<sup>s</sup>/c<sup>s</sup>, c<sup>s</sup>/c or c<sup>b</sup>/c<sup>s</sup>; c/c, with or without W, S or O/o: the main cat alone | change alleles |
| tortoiseshell | O/o in XX or XXY, coloured: four small cats whose patches fall elsewhere | press one; draw four others |
| S white | S/w<sup>+</sup>, S/w<sup>g</sup>, S/S on a coloured cat: four small cats with their grades; the grade note speaks of the main cat | press one to read its grade in the note |
| calico | both of the above | as above |
| W eyes | W/W, W/S, W/w<sup>+</sup>, W/w<sup>g</sup> with C/–, c<sup>b</sup>/c<sup>b</sup> or c<sup>b</sup>/c: four white cats, their eyes too small to read, which a screen reader hears; O/o and S under W add nothing | press one to see its eyes large; draw four others to meet a rare outcome |
| pointed | a row with S, O/o, or A/– without I, whose warmth tints the pale body a little | as the state it is in |
| after a press | the pressed cat is the main cat, with its description and notes; the old main cat is in its place in the row; the focus stays on the button pressed | press it again to swap back |
| uncertain | unchanged from section 3: the grade note and the eyes note speak of the main cat | |
| narrow, 320 px | one column: the small picture of the main cat kept in view at the top, then the row, the line and its buttons, then the editor; nothing scrolls sideways | as on a wide screen |
| narrow, while editing | the picture of the main cat stays in view at the top as before; the row does not, and is seen by scrolling back up | press a small cat: the picture in view changes |
| the other language | the same, in Spanish; "Otros cuatro gatos" and the line fit at 320 px | |
| error | unchanged from section 3 | |

On a narrow screen the row is not kept in view with the picture: at 320
× 568 the picture is 170 px high, 30% of the window, and the row would
add about 60 px more, so 40% of the window would cover the editor while
choosing.

### Its words

New, and removed (`builder.reroll`, `builder.reroll.about`,
`builder.reroll.nothing`). `builder.reroll.why` and `.whyText` keep their
texts under the keys `builder.others.why` and `builder.others.whyText`.
The texts marked "read aloud" are not shown: a screen reader reads them
to a user who cannot see the cats.

| key | es | en |
|---|---|---|
| `builder.others.label` (the row's name, read aloud) | Otros gatos con este genotipo | Other cats with this genotype |
| `builder.others.about` (the line) | Estos gatos tienen el mismo genotipo; sus diferencias vienen del azar y de genes que no modelamos. | These cats have the same genotype; their differences come from chance and genes we don't model. |
| `builder.others.cat` (a small cat's name, read aloud) | Otro gato {n}: {traits} | Other cat {n}: {traits} |
| `builder.others.swap` (read aloud after each small cat's name) | Al pulsarlo pasa a ser el gato principal, y el principal ocupa su lugar. | Pressing it makes it the main cat, and the main cat takes its place. |
| `builder.others.new` | Otros cuatro gatos | Four other cats |
| `builder.others.newAbout` (read aloud after the button's name) | Dibuja cuatro gatos nuevos; el principal no cambia. | Draws four new cats; the main cat stays. |
| `builder.eyes.fixed` | Los ojos se dibujan dorados: aquí el color del iris depende de genes que este constructor no modela, así que dibuja un solo color. | The eyes are drawn gold: here iris colour depends on genes this builder does not model, so it draws one colour for them. |

{n} is 1 to 4, the cat's place in the row in the order the keyboard and
a screen reader reach them; the screen shows no numbers. {traits} names
what the seed decided in that cat, and nothing the genotype decided,
which is the same in all five and is in the main cat's description. Its
parts follow what the plan of that cat lists as decided by the seed, not
the genotype read again, so an O/o cat under W has no part for patches.
They are joined by "; ", in this order:

| part | when the plan lists | es | en |
|---|---|---|---|
| grade | the grade of white | blanco de grado {grade} de 10 | white of grade {grade} of 10 |
| eyes | the eyes | ojos de color {colour} / un ojo azul y otro {colour} | {colour} eyes / one blue eye, one {colour} |
| patches | the patches | las manchas en otro sitio | the patches elsewhere |
| warmth | the warmth | calidez {level} de 5 | warmth {level} of 5 |

So an S/S calico's small cat is "Other cat 2: white of grade 7 of 10;
the patches elsewhere; warmth 4 of 5", a wild type's "Other cat 1:
warmth 2 of 5", and a W/W cat's "Otro gato 3: un ojo azul y otro
dorado". The edge of the white, which the seed also moves, is not named:
the grade says what a student compares.

**The announcements**, one per action, said by the status region, the
part of the page a screen reader reads aloud without moving the focus
(section 5):

| key | es | en |
|---|---|---|
| `builder.announce.swapped` | El otro gato {n} es ahora el principal, y el de antes ocupa su lugar. {cat} | Other cat {n} is now the main cat, and the one before takes its place. {cat} |
| `builder.announce.newOthers` | Otros cuatro gatos con este genotipo. | Four other cats with this genotype. |
| `builder.announce.othersShown` | Ahora hay otros cuatro gatos con este genotipo. | There are now four other cats with this genotype. |

{cat} is "The cat changed." or "The cat looks the same.", by comparing
the drawing of the old and the new main cat as now (`samePlan`), since
two cats of the row can look the same. After a change of the genotype
that makes the row appear, the announcement of the toggle gains
`builder.announce.othersShown`: "KIT (white), first allele: W, dominant
white. The cat changed. There are now four other cats with this
genotype." A change that removes the row announces nothing more, as the
owner decided that nothing says so.

### Accessibility

- **The row** is marked for screen readers as a group, whose name,
  `builder.others.label`, and one-sentence description, the line, are
  read when the focus enters it. The four cats are not described in
  full, since each one's name holds only what differs from the main cat
  (WCAG 1.1.1).
- **Each small cat** is a button named by `builder.others.cat`, followed
  by `builder.others.swap`; the drawing inside it is hidden from screen
  readers. Enter and Space press it, as a pointer does.
- **Keyboard order**: the link to the home page, the four small cats in
  the order of the row, "Four other cats", "Why?", then the editor; the
  main cat takes no focus. Each small cat is its own stop of the Tab
  key. The other option was one stop for the row, inside which the arrow
  keys move from cat to cat, as in a toolbar; it saves three presses of
  Tab, but a student has to know the arrow keys work there. Four stops
  need no instruction, at the cost of four more presses of Tab before
  the editor than today.
- **After a press** the focus stays on the button pressed, which now
  holds the old main cat, so a second press swaps back. After "Four
  other cats" it stays on that button.
- **Focus visible and not hidden** (WCAG 2.4.7, 2.4.11): each small cat
  shows the focus ring of the site; when the focus reaches a control of
  the row, the browser scrolls it out from under the picture of the cat
  kept in view, as for every other control of that column (section 5).
- **Target size** (WCAG 2.5.8): a small cat is at least 51 px high;
  "Four other cats" at least 24 px high, and 44 on a narrow or a touch
  screen, as "Why?".
- **Colour**: no state of the row is shown by colour, since none of the
  four is selected. The eyes of a small white cat, which the drawing
  shows only by colour and too small to see, are in its name (WCAG
  1.4.1).

### The cost of drawing five cats

Every change of the genotype redraws five cats, and the costliest part
of a drawing is the ragged edge of the white of a spotted cat, which the
browser computes for each cat (`docs/architecture.md`, section 12). On 2
December 2026, before this amendment, 8 cats of mixed genotypes took 28
to 35 ms to redraw in WebKit, Safari's engine, on the owner's Mac, and
24 cats 106 to 124 ms in Chromium with its processor slowed four times.
That is 3.5 to 5.2 ms a cat, so five cats would take 18 to 26 ms if the
cost grows in proportion, under the 50 ms of section 12. It is an
estimate, and the built row is measured.

It is measured once the row is built, on the built site, by a
Playwright script that is not part of the tests, since a time varies too
much from run to run to pass or fail a build. The cat is an S/S O/o XX
calico, the heaviest, with its row; the actions are 20 presses of the B
toggle, which redraws all five cats, 20 presses of a small cat and 20 of
"Four other cats", which redraw the white of two cats and of four. For
each action, the time from the press to the second animation frame after
it, when the cats are painted; the median and the longest; in Chromium
with the processor slowed four times, the stand-in for a school laptop,
and in WebKit and Firefox. The figures go into this section with the
machine and the versions.

Over 50 ms, the main cat is drawn first, with the announcement, and the
small cats in the next frame. Until they are drawn for the new
genotype, their places stay empty rather than show cats of the genotype
before, which the editor no longer shows. The four buttons stay in the
page and keep the focus; a press on one before its cat is drawn does
nothing, and the buttons say so to a screen reader by being marked
inactive, as the re-roll button was, for that frame. If it is still over, the
remedy changes how the small cats are drawn, and comes back to the
owner.

**Measured on 2 December 2026**, on the built site, the S/S O/o XX
calico with its row, 20 presses of each action, the time from the press
to the second animation frame after it, median and longest:

| action | Chromium 153, CPU slowed ×4 | WebKit 26.6 |
|---|---|---|
| B toggle, five cats | 31.1 / 35.6 ms | 24.5 / 41.0 ms |
| a swap | 32.4 / 34.3 ms | 32.0 / 48.0 ms |
| "Four other cats" | 17.8 / 33.0 ms | 25.0 / 32.0 ms |

by the session, on an Apple M5 Pro with macOS 27.2.1 and Playwright
1.63.0; and by the reviewer of the spec, on the same machine and build,
B toggle 32.5 / 44.9 ms, swap 29.9 and "Four other cats" 30.8 ms
(medians) in Chromium ×4, and 27.0 / 34.0, 26.0 and 28.0 ms in WebKit.
Every time is under 50 ms, so the fallback is not built. Firefox was not
measured: it would not start on that Mac.

The download grows by the code of the row and its texts, well under 1 KB
gzipped against the 21.4 KB left in the budget of 200 KB
(`docs/architecture.md`, section 14).

### How it is verified

**In Vitest, in node**, two pure functions of `src/apps/builder/`:
- the {traits} text, one test per part and per language: S/S with seed 1
  gives "white of grade 7 of 10" / "blanco de grado 7 de 10"; a W/W cat
  with seed 4, odd eyes, gives "one blue eye, one gold" / "un ojo azul y
  otro dorado", and with seed 13 "gold eyes" / "ojos de color dorado"; a
  calico gives the grade and "the patches elsewhere", in that order; O/o
  with W/w<sup>+</sup> gives the eyes and no patches;
- the change of the page's choice: a press of small cat *n* exchanges
  the seed of the main cat and of cat *n* and nothing else, and two
  presses give the choice back; "Four other cats" keeps the main seed
  and the genotype; a change of the genotype keeps all five seeds.

The seeds and what they give were computed on 2 December 2026 with
`src/core/rng.ts` and the weights of `src/data/phenotype.json`, and
again on 3 December 2026 with the weights widened that day
(`docs/specs/core/phenotype.md`, section 8), which moved seed 2 from
grade 4 to 3 and seed 10 from 4 to 2: under S/S, seeds 1, 2, 3, 4, 5
give grades 7, 3, 6, 8, 9, and seeds 10, 11, 12, 2 give 2, 7, 9, 3;
under W/W, seeds 1 and 2 give both eyes blue,
4 odd eyes, and 13 and 16 neither eye blue.

**By the flows of Playwright** in `e2e/builder.spec.ts`, on the built
site, in both languages and the three engines, axe on every state with a
row. The flows of the re-roll button are removed.
- **Absent**: at first open and for c/c, w<sup>g</sup>/w<sup>g</sup> and
  W with c<sup>s</sup>/c<sup>s</sup>, no group named
  `builder.others.label`, no button `builder.others.new`, no line, no
  "Why?".
- **Appears**: from the wild type, the first press of the KIT locus's
  first allele gives w<sup>g</sup>/w<sup>+</sup> and no row; the second,
  W/w<sup>+</sup>, gives the group with four buttons, each name with its
  eyes, and the announcement ends with `builder.announce.othersShown`.
- **Swap**: an S/S cat with seeds 1, 2, 3, 4, 5: the main cat's grade is
  7 and the buttons' 3, 6, 8, 9; a press of the second small cat gives
  the main cat grade 6 and that button grade 7; a second press gives 7
  and 6 back; the announcement is `builder.announce.swapped` with n = 2.
- **Four others**: then, with seeds 10, 11, 12, 2, the buttons' grades
  are 2, 7, 9, 3, and the main cat's grade is unchanged.
- **A genotype change keeps the seeds**: in the S/S cat, a press of B to
  b leaves the five grades as they were.
- **W eyes**: a W/W cat with seeds 1, 4, 13, 2, 16: the main cat's
  description says both eyes blue, and the buttons' names odd eyes,
  gold eyes, blue eyes and gold eyes.
- **Keyboard**: from the link to the home page, Tab reaches the four
  small cats, "Four other cats" and "Why?" in that order, then the
  editor; Enter and Space each swap.
- **A swap redraws the white**, in WebKit above all: after a swap and
  after "Four other cats", the main cat's drawn share of white equals,
  within 1 point, that of a page opened at its new seed, the test of
  "A re-roll redraws the white" (`plan-cat.md`, section 7) for the row;
  WebKit kept the old white otherwise.
- **Many cats on one page**: with a calico's row shown, the main cat's
  patches and the edge of its white give the shapes the plan gives in
  node, as "The same cat in every engine" does for one cat
  (`.claude/skills/coding/testing.md`), so no small cat's shapes cut it.
- **The size**: at 1200 and 320 px the row is one line of four, at 832
  px two lines of two; every small cat at least 51 px high; nothing
  scrolls sideways; in both languages.

And it is seen in a running browser, as CLAUDE.md asks: a tortoiseshell,
an S/S cat and a W/W cat, a press and "Four other cats", at 320, 832 and
1200 px, in both languages and both themes.

### Other documents

Use case B2 is amended in the same commit as the draft. When this
amendment is approved, these change with it; none changes a layer, an
interface between layers or an invariant:
- `docs/architecture.md`, section 1, the sentence on the re-roll button;
  section 11, invariant 3, whose list of what the page holds says "the
  seed" and becomes "the five seeds", the invariant itself holding; and
  section 8, "a student re-rolling quickly", which becomes a student
  pressing the small cats quickly;
- `docs/specs/core/phenotype.md`, section 2, where the re-roll button
  stands for the seed;
- `docs/specs/render/plan-cat.md`, section 5, "`seeded` lets the screen
  say when a re-roll can change nothing", which becomes when the row
  shows; section 6, the option of a cat inside a button; and section 7,
  the test of a re-roll's white, which gains the swap and "Four other
  cats".

### The warmth of the coat

Decided by the owner on 2 December 2026. The seed draws the warmth of
the coat, a level from 1, cool and greyish, to 5, warm and reddish, of
the banded ground of a tabby and of orange and light orange
(`phenotype.md`, "The warmth of the coat"; `plan-cat.md`, section 2).
Rufism is polygenic (research, section 7, problem 12), and the builder
models none of its genes. So a cat whose coat shows phaeomelanin, the
wild type among them, leaves its warmth to chance, and the row of four
small cats shows for it ("Which genotypes show the row"). This reverses
the decision that the first cat shows no row (section 7); the owner
accepted the reversal the same day.

What changes on the screen:
- **The first open** shows the wild type with its row, the line and
  "Why?". The four small cats differ in the warmth of their ground.
- **A note**, `builder.note.warmth`, shown when the warmth is drawn,
  after the other notes; with the row, it is inside "Why?" like them:

  | key | es | en |
  |---|---|---|
  | `builder.note.warmth` | Calidez del color {level} de 5, en una escala que va de 1, un tono frío y grisáceo, a 5, uno cálido y rojizo, en el fondo de pelos con bandas, en el naranja y en el naranja claro. Depende de muchos genes que este constructor no modela: la calidez del pelaje, el rufismo, es poligénica. Los cinco niveles son ilustrativos. | Warmth of the colour {level} of 5, on a scale from 1, a cool, greyish tone, to 5, a warm, reddish one, in the ground of banded hairs, in orange and in light orange. It depends on many genes this builder does not model: the warmth of the coat, rufism, is polygenic. The five levels are illustrative. |

- **The cat's description** gains a field after the coat and, for a
  pointed cat, its points, when the warmth is drawn: "Calidez del color: {level} de 5, de fría a
  cálida." / "Warmth of the colour: {level} of 5, from cool to warm."
  So the wild type of warmth 2 reads "Coat: a brown ground of banded
  hairs, with black stripes. Warmth of the colour: 2 of 5, from cool to
  warm. Hair: short. Eyes: gold."
- **A small cat's name** gains the part "warmth {level} of 5" ("Its
  words", above).
- **The first paragraph of "Why?"** names what the seed sets in this
  cat, one sentence for each part the plan lists, in its order: the
  grade of white, the eyes, the patches, the warmth. So the wild type
  reads of its warmth alone, and not of patches it does not have. The
  sentences replace `builder.others.whyText`:

  | key | es | en |
  |---|---|---|
  | `builder.others.whyText.grade` | El grado de blanco sale del azar y también de genes que no modelamos. | The grade of white comes from chance and also from genes we don't model. |
  | `builder.others.whyText.eyes` | Los ojos de un gato blanco por {W} salen del azar y también de genes que no modelamos. | The eyes of a cat white by {W} come from chance and also from genes we don't model. |
  | `builder.others.whyText.patches` | Las manchas de un pelaje carey salen del azar: en cada célula de pigmento temprana se apaga uno de los dos X, y las células que descienden de ella mantienen esa elección. | The patches of a tortoiseshell come from chance: in each early pigment cell one of the two X is switched off, and the cells that descend from it keep that choice. |
  | `builder.others.whyText.warmth` | La calidez del color sale de genes que no modelamos: el rufismo es poligénico. | The warmth of the colour comes from genes we don't model: rufism is polygenic. |

- **The white of grade 1** is the paws and a spot on the chest
  (`plan-cat.md`, section 3), so its field of the description reads
  "Blanco: las patas y una mancha en el pecho, grado 1 de 10." /
  "White: the paws and a spot on the chest, grade 1 of 10."; from grade
  2 it stays "from the belly and paws up".
- The announcement after a change of the genotype that makes the row
  appear, `builder.announce.othersShown`, now comes with the first
  allele that brings S, W with unforced eyes, a tortoiseshell, A or O to
  a coat that had none; at first open there is no announcement, as
  before.

How it is verified, in addition to "How it is verified" above, whose
flows change where they start:
- **Absent**: for a/a XY, c/c, and W with c<sup>s</sup>/c<sup>s</sup>,
  no group named `builder.others.label`; at first open the group is
  there, with four buttons named "Other cat {n}: warmth {level} of 5".
- **Appears**: from a/a XY, the press of the A locus that gives an
  A allele brings the group, and the announcement ends with
  `builder.announce.othersShown`.
- The traits test of node: a wild type of seed 1 gives "warmth 2 of 5"
  / "calidez 2 de 5"; a calico gives the grade, "the patches elsewhere"
  and the warmth, in that order.
- **Seen in a running browser**: the first open, in both languages and
  both themes, with "Why?" open.

### The notes inside "Why?"

Decided by the owner on 2 December 2026, after trying the row. The line
and "Why?", closed at first, stay as above. When the row shows, nothing
is drawn under "Why?": every note of the cat that applies (section 1,
"The notes": the white of a white cat, the gold or forced eyes, the
grade of white, the eyes drawn under W, the larger patches of a
tortoiseshell with white, and since 2 December 2026 the warmth) moves inside the disclosure, after its
present text, each its own paragraph, in the same words and the same
order. When the row does not show, there is no "Why?", and the notes
that apply are drawn under the cat as before.

A screen reader keeps every note: inside the closed disclosure they are
reached by opening it, as a seeing user does; the cat's description is
unchanged. On one column the disclosure stays under the row, above the
editor; the notes, then inside it, no longer go after the editor.

It is verified by the flows: with a row, no note is visible until
"Why?" is opened, and then each note that applies is in it, after the
text of `builder.others.whyText`; with no row, the notes show under the
cat; in both languages. The screens show a row with "Why?" closed and
open, and a cat with no row.
