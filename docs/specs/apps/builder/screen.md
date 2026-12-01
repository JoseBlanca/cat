# Screen spec: the coat builder, piece 1

The first piece of the coat builder: a page where the user chooses a
genotype at every v1 locus and the sex chromosomes, and sees the cat
drawn at once, with the seed that names it, a button that draws another
cat of the same genotype, and the colour of the eyes as a choice where no
locus forces it.

Written on 1 December 2026. State: **draft**. No code yet. It serves the
cases B1, B2, B3 (the cat alone; the reasons come in piece 2) and B4 of
[`docs/use-cases.md`](../../../use-cases.md). It reads
[`docs/specs/core/genotype-and-resolve.md`](../../core/genotype-and-resolve.md)
(approved), [`docs/specs/core/realize.md`](../../core/realize.md),
[`docs/specs/render/plan-cat.md`](../../render/plan-cat.md) and
[`docs/specs/ui/genotype-editor.md`](../../ui/genotype-editor.md). The
page is `builder/index.html` with `src/apps/builder/` (`docs/architecture.md`,
section 7), at `jblanca.net/cat_coat/builder/`.

## 1. What it shows

- **The cat**, drawn by `Cat` from `planCat(realize(resolve(genotype),
  seed, choices), seed, palette)`, with its title and its description in
  words (section 4).
- **The seed**, as "Seed: 2840193", a whole number without separators of
  thousands, since it is a name and not a quantity.
- **The re-roll button**, "Another cat with this genotype", which draws a
  new seed from the browser's random source (`crypto.getRandomValues`,
  in one function of `src/ui`, so a test can fix it). The genotype and
  the eye choice stay. When the plan's `seeded` is empty, a line under
  the button says that nothing in this cat is left to chance.
- **The notes on what is uncertain**, under the cat, each shown only when
  it applies (section 3, uncertain).
- **The note on a white coat** (section 3, masked).
- **The eye colour**, a radio group of copper, gold, green and hazel,
  default gold (`realize.md`), when the phenotype's eyes are `free` or
  `kitWhite` (**Open 1**). When TYR forces the colour, the radio group is
  replaced by a sentence that names the colour and the locus, and the
  choice is kept for when the user leaves that genotype.
- **The genotype editor** with the karyotypes XX, XY and XXY
  (`genotype-editor.md`).
- **The header** with a link to the home page; the home page gets a link
  to the builder.

**First open**: `wildType("XY")`, every locus wild type, a brown
mackerel tabby male with short hair, gold eyes, and a new seed.

## 2. What it reads and keeps

The page holds, once, at its root: the genotype (with its karyotype), the
seed and the eye choice (`docs/architecture.md`, invariant 3). The
phenotype, the individual, the plan, the description and the notes are
computed on each render and never stored. Each control's handler makes
its whole change as one update, so one action gives one new cat and one
announcement (`react.md`). Nothing is kept when the tab closes: the link
that keeps the cat is piece 3.

The screen holds no rule of genetics: whether to show the eye choice,
the notes and the description are read from the phenotype, the
individual and the plan (`docs/architecture.md`, invariant 10).

## 3. The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | the brown mackerel tabby male of the wild type, gold eyes, the seed, the button, the line "nothing left to chance", the editor at the wild type | change any allele, the sex chromosomes, the eyes |
| masked, W | a white cat, eyes drawn (blue, odd or not blue); the white-coat note; the other loci still editable | change alleles that do not show; re-roll to see other eyes |
| masked, c/c | a white cat with pale blue eyes, forced; the white-coat note; the eye choice replaced by its sentence | as above |
| masked, other | a/a on a non-orange coat: no stripes; Ti<sup>A</sup>/Ti<sup>A</sup>: no body stripes, whatever T says; nothing on the screen says why yet (piece 2) | |
| tortoiseshell | O/o in XX or XXY: orange and non-orange patches; re-roll moves them; an XXY male can be one | re-roll |
| calico | tortoiseshell with S: larger patches, white; the patch-size note and the grade note | re-roll |
| spotted with white | S/w<sup>+</sup> or S/S: the white grows from the paws and belly; the grade note with its grade | re-roll: another grade |
| gloves | w<sup>g</sup>/w<sup>g</sup>: white paws only, the same for every seed | |
| pointed | c<sup>s</sup>/c<sup>s</sup>, c<sup>b</sup>/c<sup>s</sup>, c<sup>b</sup>/c<sup>b</sup>: a paler body, the points darker; eyes blue, aqua or gold, forced, with the sentence in place of the choice | |
| silver or smoke | I with A: pale ground, dark pattern; I with a/a: a pale undercoat under solid colour | |
| long hair | l/l: the long silhouette | |
| uncertain | the grade note, under S; the eyes note, under W with eyes drawn; the patch-size note, on a calico | |
| narrow, 320 px | the cat above the controls, the whole width; nothing scrolls sideways; the Spanish allele names wrap | |
| the other language | `?lang=es` or `?lang=en`, or the browser's language (`docs/architecture.md`, section 8); the switch on the page is piece 3 | |
| error | no link is read yet, so no genotype from outside can be wrong. A defect of the application shows the shell's error bar, and the error boundary keeps the header | reload |

## 4. Its words

`<gene>…</gene>` is a gene in italics; `{…}` is filled by the screen; an
allele or genotype is drawn with its notation by `AlleleSymbol`.

**The page:**

| key | es | en |
|---|---|---|
| `builder.title` (the `<title>`) | Constructor de pelajes · Genética del pelaje del gato | Coat builder · Cat coat genetics |
| `builder.heading` (h1) | Constructor de pelajes | Coat builder |
| `builder.cat.heading` (h2) | El gato | The cat |
| `builder.genotype.heading` (h2) | El genotipo | The genotype |
| `builder.home` | Genética del pelaje del gato: inicio | Cat coat genetics: home |
| `home.builder.link` | Constructor de pelajes | Coat builder |
| `home.builder.about` | Elige los alelos de cada locus y mira el gato que dan. | Choose the alleles at each locus and see the cat they give. |
| `builder.seed` | Semilla: {seed} | Seed: {seed} |
| `builder.reroll` | Otro gato con este genotipo | Another cat with this genotype |
| `builder.nothingDrawn` | En este gato nada queda al azar: otra semilla da el mismo gato. | Nothing in this cat is left to chance: another seed gives the same cat. |
| `builder.eyes.label` | Color de los ojos | Eye colour |
| `eyes.copper`, `.gold`, `.green`, `.hazel` | cobre, dorado, verde, avellana | copper, gold, green, hazel |
| `builder.eyes.forced` | Los ojos son de color {colour}: los fija el locus C (<gene>TYR</gene>), {genotype}. | The eyes are {colour}: the C locus (<gene>TYR</gene>), {genotype}, sets them. |
| `eyes.blue`, `.aqua`, `.paleBlue` | azul, aguamarina, azul pálido | blue, aqua, pale blue |

**The notes** (sources: research, sections 1.2 KIT, 2.1 rows 1 and 2,
4.5, executive summary items 15 and 18):

| key | es | en |
|---|---|---|
| `builder.note.whiteKit` | Este gato es blanco por W en el locus <gene>KIT</gene>: ninguna célula de pigmento llega a la piel. Los alelos de los demás loci siguen ahí y pasan a sus crías, pero no se ven. | This cat is white because of W at the <gene>KIT</gene> locus: no pigment cells reach the skin. The alleles of the other loci are still there and pass to its kittens, but they do not show. |
| `builder.note.whiteAlbino` | Este gato es blanco por c/c en el locus C (<gene>TYR</gene>): las células de pigmento están, pero sin una enzima que funcione. Los alelos de los demás loci siguen ahí y pasan a sus crías. | This cat is white because of c/c at the C locus (<gene>TYR</gene>): the pigment cells are there, but without a working enzyme. The alleles of the other loci are still there and pass to its kittens. |
| `builder.note.whiteBoth` | Este gato es blanco por dos causas: W en <gene>KIT</gene> y c/c en <gene>TYR</gene>. | This cat is white for two reasons: W at <gene>KIT</gene> and c/c at <gene>TYR</gene>. |
| `builder.note.grade` | Blanco de grado {grade} de 10, sorteado. Ilustrativo: la cantidad de blanco de un genotipo varía de un gato a otro, y los intervalos de S/w<sup>+</sup> y S/S se solapan. | White of grade {grade} of 10, drawn at random. Illustrative: the amount of white of a genotype varies from cat to cat, and the ranges of S/w<sup>+</sup> and S/S overlap. |
| `builder.note.eyesUnderW` | Los ojos se sortean: con W puede faltar pigmento en el iris, y los ojos azules son más frecuentes en W/W que en W/w<sup>+</sup>. Las proporciones son ilustrativas. | The eyes are drawn at random: with W the iris may lack pigment, and blue eyes are more frequent in W/W than in W/w<sup>+</sup> cats. The proportions are illustrative. |
| `builder.note.patchSize` | Las manchas de una gata tricolor se dibujan más grandes que las de una carey, como describen los criadores; ningún estudio lo ha medido. | The patches of a calico are drawn larger than those of a tortoiseshell, as breeders describe; no study has measured it. |

**The cat as an image.** The title is `builder.cat.title`, "El gato de
este genotipo" / "The cat of this genotype"; the registry name replaces
it in piece 2. The description is a plain gloss made from the individual
and the plan, a field for each part that applies, in this order:

| field | es | en | values |
|---|---|---|---|
| coat | Pelaje: {v}. | Coat: {v}. | the colour; "carey de {eu} y {phaeo}" / "tortoiseshell of {eu} and {phaeo}"; "blanco" / "white" |
| pattern | Dibujo: {v}. | Pattern: {v}. | rayas / stripes; manchas clásicas / classic blotches; motas / spots; ticked, sin rayas / ticked, no stripes; ticked, con barras en patas y cola / ticked, with bars on legs and tail; no se ve / not showing |
| silver | {v}. | {v}. | Plateado / Silver; Humo / Smoke |
| points | Puntas: {v}. | Points: {v}. | oscuras sobre un cuerpo pálido / dark on a pale body (point); más oscuras que el cuerpo / darker than the body (mink); algo más oscuras que el cuerpo / a little darker than the body (sepia) |
| white | Blanco: {v}. | White: {v}. | las patas / the paws; grado {grade} de 10 / grade {grade} of 10 |
| hair | Pelo {v}. | {v} hair. | corto, largo / short, long |
| eyes | Ojos: {v}. | Eyes: {v}. | the colour; "uno azul y otro {colour}" / "one blue and one {colour}" |

Colours: negro, chocolate, canela, azul, lila, beis; rojo, crema /
black, chocolate, cinnamon, blue, lilac, fawn; red, cream. The first open
cat reads "Coat: black. Pattern: stripes. Short hair. Eyes: gold." The
agouti ground is not named "brown" here: that is a registry's word, in
piece 2's name.

## 5. Accessibility

- **Headings**: one h1; h2 for the cat and the genotype, so a screen
  reader moves between them.
- **Keyboard order**: the header link, the re-roll button, the eye
  colour, then the genotype editor in its own order. The cat is an image
  and takes no focus.
- **The cat** is `role="img"` with its title and description (WCAG
  1.1.1); a student who cannot see it reads the same in the description.
- **Announcements** go to one status region of the shell, present and
  empty from the first render, added by this piece to `src/ui/shell/`
  (`react.md`, Announcements), without moving the focus (WCAG 4.1.3).
  After a change of the genotype or the eyes: the new description. After
  a re-roll: "Semilla {seed}." / "Seed {seed}." and the description, or
  the `nothingDrawn` line. Notes are read where they stand, not
  announced.
- **Colour** never carries information alone: the eye colour, the coat
  and the white are all in the description (WCAG 1.4.1).

## 6. Left for the running application

The layout, the cat beside the editor or above it, whether the cat stays
in view while the editor scrolls on a phone, the sizes and the grouping,
decided by trying the page in both languages and both themes.

## 7. Open points

1. **The eye choice under W.** It follows Open 1 of `realize.md`:
   recommended, and done meanwhile, the choice stays on the screen under
   W and colours an eye with pigment; when both eyes come out blue it
   changes nothing, and the eyes note says the eyes were drawn. With the
   other answer, the choice is replaced under W by the eyes note.

## 8. Not in this spec

- **Piece 2**: the registry name and EMS code of the cat, in its title
  and its announcement; the steps of the explanation, which say why a
  masked allele does not show; the help of each locus; the deafness card.
- **Piece 3**: the link that keeps the genotype, the seed, the eye choice
  and the language, its errors, and the language switch on the page.
- The export as SVG and PNG; presets; the cross and the problems.
