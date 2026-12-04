# Screen spec: From cat to genes

"From cat to genes" / "Del gato a los genes", at
`jblanca.net/cat/infer/`, asks a student about a cat they can see,
one question at a time, most answered with a picture, and shows after
each answer what the coat so far tells of the cat's genotype at each
locus, what it cannot tell, and why. It ends on a screen of what the
coat could not tell, grouped by the reason, since the lesson, the
owner's, is that the whole genotype cannot be read from the phenotype.

Written on 3 December 2026. State: **approved by the owner on 3
December 2026**, with the owner's answers of that day recorded in
section 8 (one question per screen, "shaded or chinchilla" in words,
S/S allowed for white paws); revised before that, the same day, after a
spec-reviewer and a first-reader reading as a student, in both
languages; a draft before that. On 3 December 2026, after the code
review of work package 2, the sex before a description was named
`pheno.ofSex.*`, so that no key ends in `.female` but a twin's
(section 4). On 3 December 2026, after the code review of work package
3: the last screen's cat has the first seed that agrees with the
answers about chance; the merged answers are `next.merged`; a state
`couldNotTell` says with `because` whether it was "I can't tell" or
`shaded`; and the genotypes come typed by their unit (`inference.md`,
section 2). Its words revised after the first reader, 3 December 2026:
the state of genotypes that look alike is "se ven igual" / "they look
the same", a hiding by epistasis says "another gene", and nine more
entries of section 4 say the same in plainer words. On 3 December
2026, after the owner saw the page, the mark `whiteOverlaps` took the
finder's own words, without the sentence on the drawing. After the
code review of 3 December 2026, the announcements leave out what did not
change and say a start again in one sentence (section 4, "The
announcements"), and a row's badge and state are told apart for a
screen reader (section 5); and the last screen gives each locus its own
marks (section 4, "The last screen"); and I after "shaded or
chinchilla" has the mark `classicalHypothesis` (section 4, "The marks");
the reason `whiteEyes` is followed, after "both blue" alone, by
`.bothBlue`, which says why the Tonkinese genotype is kept, the silver test is one laboratory's, the eyes left to many
genes are those of a cat without points, and every allele with a
superscript is written with `<sup>`; and two copies of S after white
paws have a note of their own, `infer.note.twoSRare.paws`; and section
1 names the header the page has, a link home; a download of the
drawings that fails is said above the question, `infer.drawing.failed`,
as the cross says it (section 2, "error"). It
serves the use cases F1 to F3 of [`docs/use-cases.md`](../../../use-cases.md)
and develops the design
[`docs/designs/genotype-finder.md`](../../../designs/genotype-finder.md),
approved by the owner on 3 December 2026, whose sections 2 (the
questions), 3 (what each unit shows) and 11 (the owner's decisions) it
puts into words. It reads the module spec
[`docs/specs/core/inference.md`](../../core/inference.md) for every fact
of genetics on the screen, and the phenotype class of
[`docs/specs/core/cross.md`](../../core/cross.md), section 1, for the
description of the last screen's cat.

Terms: a **unit** is one of the twelve parts of the genotype the page
reports on, the sex chromosomes and the eleven loci; an **explanation**
is a group of the cats still possible that share a coat, coloured, white
by W, or albino; a **picture** is a cat drawn by the site's own drawing,
inside the button of an answer. The others are those of the module
spec.

## 1. What it shows

From the top:
- **The header**, as the cross simulator's: a link to the home page,
  `infer.home`, which carries the page's language. Like the cross's
  page, it has no switch of language or of theme: the language is
  chosen as `docs/architecture.md`, section 8, says, and the theme
  follows the browser's (corrected after the code review of 3 December
  2026, which found that the spec promised a shell the page does not
  have).
- **The title and the opening**, `infer.title` and `infer.intro`.
- **The question**: its heading, a hint when it has one, and its answers
  as a list of buttons, the pictures first, then the merged answers,
  `next.merged`, and "I can't tell" as buttons of words. Each picture is the genotype and
  seed of `next.pictures` (`inference.md`, "The pictures"), drawn by the
  site's drawing with the answer's words under it. Only the answers in
  `next.offered` are shown.
- **Your answers**: the answers kept, in order, each a button that goes
  back to its question.
- **What the coat says so far**: one row per unit, in the order of
  `REPORT_UNITS`: its name, the status badge of its locus, the short word
  of its state, the genotypes still possible as the module writes them,
  and the sentence of the state, with its reason, marks and notes.
  When the answers leave more than one explanation, the rows are given
  once per explanation, under a heading each, after a sentence that says
  nothing a person can see tells them apart; but before question 1 is
  answered, when every unit of every explanation is "not asked yet", the
  rows are given once.
- **The last screen**, when `next` is null, in place of the question: a
  cat that fits the answers with its description, what the coat told,
  what it could not tell grouped by the reason, what would tell it, what
  the site does not model, and a button to start again. "Your answers"
  and the rows stay under it.

**The cat of the last screen** is `cat` of `infer` (`inference.md`,
section 2): the cat still possible nearest the wild type, by the rules
of "The pictures", with the first seed from 1 whose cat agrees with
every answer kept about chance, an amount of white and the eyes of a
white cat. It is
described by the words of its phenotype class (section 4, "The
description of a cat"), in the Spanish feminine for a female, with the
line that it is one cat of those that fit.

**The status badge** of each locus is the one the builder and the gene
pages show, from `loci.json` and `genetics.json` (`badge.*`): gene and
variant known, gene known, mapped to a chromosome, or gene and location
unknown. The
sex chromosomes have none.

Nothing is exported, and nothing is kept in the address or the
browser's storage (design, section 11, point 10).

## 2. The states

| state | what the user sees | what they can do |
|---|---|---|
| preparing | the opening, question 1 with its two pictures, its buttons not yet pressable, and `infer.preparing`; the rows all "not asked yet", from `preparing()`. The tables are made one piece per frame, about a third of a second on the owner's Mac (design, section 6) | read |
| first open | question 1, "Is your cat white all over?", with a white cat and a brown mackerel tabby; every row "not asked yet" | answer |
| a white cat | after "white all over": two explanations, white by W and albino, until the eyes answer "one blue" or "neither blue" leaves the first alone; then the sex and the hair. O, A, B, D, I, T, Ti and Sp "hidden" by W, or by c/c in the albino, each row saying so | answer, change an answer |
| white or albino | after "white all over" and "both blue": two explanations, `infer.explanations.whiteOrAlbino`, and the rows under "If it is white because of W" and "If it is albino" | answer, change |
| "I can't tell" to question 1 | three explanations; no question of the colour is asked, only the sex and the hair; in the coloured explanation B, D and the others are "you could not tell", naming question 1 | answer, change |
| masked | a black cat: T, Ti and Sp "hidden" by a/a; an orange cat: B "hidden" by orange, with its mark "inferred" | answer, change |
| uncertain | a cat with about half white: KIT "they look the same", S/S, S/w⁺ or S/w<sup>g</sup>, with the reason and the mark that the ranges are illustrative; an orange cat with white roots: A "they look the same" | answer, change |
| a tortoiseshell male | after "male" and "in patches": the sex chromosomes XXY, O O/o/Y, and the note on chimeras | answer, change |
| the last screen | the cat that fits, what the coat told, what it could not, what would tell it, what the site does not model, "Start with another cat" | change an answer, start again |
| changing an answer | the student presses an answer of "Your answers": that question comes back in place of the next one, with the answers it offers and their pictures from `questionAt` (`inference.md`, section 2), its present answer marked as chosen; the answers after it stay in the list and the rows are unchanged until a new answer is pressed; then `withAnswer` keeps the later answers whose questions are still reached and still offer them | answer, or go back to the next question without changing |
| a cat with points | the pictures of the colour, of tabby or one colour and of the pattern are drawn as points; C c<sup>s</sup>/– after "colourpoint" | answer, change |
| silver or smoke | after the roots "yes": I/– with the mark that I/I and I/i are drawn alike; on an orange cat, A "they look the same" | answer, change |
| shaded | after "shaded or chinchilla": the roots question skipped, T, Ti and Sp "you could not tell" with `.couldNotTell.shaded` | answer, change |
| "I can't tell" to a later question | the units it reads "you could not tell", naming it; the questions that depend on it are not asked | answer, change |
| narrow | at 320 CSS pixels, two pictures to a row; the colour, six pictures, in three rows; the rows of the units one under another | as above |
| the other language | every text in Spanish or English; a female's cat on the last screen in the Spanish feminine | as above |
| error | none of the page's own a user can reach: the page takes nothing from the address, and every answer offered allows a cat (`inference.md`, section 4). A defect, a seed search that fails, shows the site's message for a defect. When the code that draws the cats cannot be downloaded, `infer.drawing.failed` is said above the question, as an alert, and the answers keep their words | reload |

## 3. What it reads and keeps

The page keeps, once: the list of answers; the question being changed,
if any, a choice of what to look at and not of genetics; and the tables
once made
(`docs/architecture.md`, invariant 3). The tables are the same for every
student and never change, so keeping them stores nothing the user
chose. Everything else is made from the list on each change: `infer`
gives the explanations, their rows and the next question with its
pictures; `withAnswer` gives the new list when an answer is pressed. The
page makes the pieces of `TABLE_PIECES` one per frame with `makePiece`
after it first shows, and `tablesFrom` when all are made.

It calls `reactionNorm`, `phenotype` and `phenotypeClass` for each
picture and for the cat of the last screen, and the site's drawing for
each, one per frame as they come into view (design, section 10). It
reads `phenotype.json` through the core alone.

## 4. Its words

Every text in `src/data/i18n/infer.json`, both languages in each entry,
but those said to move to shared files below. `{…}` is a value filled
in. A genotype is written by the site's one component for alleles, with
superscripts, c<sup>s</sup>, and the dash of the module spec as an en
dash, B/– (`.claude/skills/coding/i18n.md`, "The notation"). A term in
`{term:…}` opens its definition from the glossary. The names of the
loci are `locus.*.label` of `genetics.json`: "C (colour)" in English,
"C (color)" in Spanish.
Spanish uses « » for a quotation, English “ ”.

The colour words orange and light orange, naranja and naranja claro,
were changed by the owner on 4 December 2026: everyday colour words
for students, where the breeders, and the research, say red and cream.
The hint of the orange, `infer.q.orange.hint`, gives the breeders'
words once, for a student who meets them elsewhere. In Spanish both are
invariable: "una gata naranja claro", "las manchas naranja".

### The page

| key | es | en |
|---|---|---|
| `infer.pageTitle` | Del gato a los genes · Genética gatuna | From cat to genes · Cat genetics |
| `infer.home` | Genética gatuna: inicio | Cat genetics: home |
| `infer.title` | Del gato a los genes | From cat to genes |
| `infer.intro` | Mira a tu gato, o una foto suya, y responde lo que ves. Tras cada respuesta verás qué dice el pelaje de su {term:genotype} en cada locus, y qué no puede decir, y por qué. Que el pelaje no baste para saber todo el genotipo es parte de lo que se aprende aquí. | Look at your cat, or a photo of it, and answer what you see. After each answer you will see what the coat says of its {term:genotype} at each locus, and what it cannot say, and why. That the coat is not enough to know the whole genotype is part of what you learn here. |
| `infer.preparing` | Preparando las preguntas… | Preparing the questions… |
| `infer.drawing.failed` | No se han podido descargar los dibujos de los gatos. Vuelve a cargar la página para verlos. | The drawings of the cats could not be downloaded. Reload the page to see them. |
| `infer.cannotTell` | No sabría decirlo | I can't tell |
| `infer.answers.heading` | Tus respuestas | Your answers |
| `infer.answers.item` | {question}: {answer} | {question}: {answer} |
| `infer.answers.change` | {question}: {answer}. Cambiar esta respuesta | {question}: {answer}. Change this answer |
| `infer.units.heading` | Lo que el pelaje dice hasta ahora | What the coat says so far |
| `infer.unit.complement` | Cromosomas sexuales | Sex chromosomes |
| `infer.row.knownLabel` | Lo que se sabe del locus: | What is known of the locus: |
| `infer.row.stateLabel` | Este gato: | This cat: |

`infer.answers.item` is what the button shows, `infer.answers.change`
its name for a screen reader, which starts with the visible text (WCAG
2.2, 2.5.3). `{question}` is the short name of the
question, below.

### The questions and their answers

Each question has a heading, a short name for "Your answers" and the
rows, and a hint where one helps. Sources are those of the design,
section 2, and of `inference.md`, section 1, for each answer.

**1. White all over** (`white`). Sources: research 2.1 rows 1 and 2;
11.3 KIT and C.

| key | es | en |
|---|---|---|
| `infer.q.white.heading` | ¿Tu gato es blanco del todo? | Is your cat white all over? |
| `infer.q.white.short` | blanco del todo | white all over |
| `infer.q.white.hint` | Mira todo el pelaje: la cabeza, la cola y las patas. | Look at the whole coat: the head, the tail and the paws. |
| `infer.a.white.white` | Sí, todo blanco | Yes, white all over |
| `infer.a.white.notWhite` | No, tiene algo de color | No, it has some colour |

**2. The eyes of a white cat** (`eyes`). Sources: research 2.1 row 1;
table 2.2; 11.3 C, "cat, from a review" [R12].

| key | es | en |
|---|---|---|
| `infer.q.eyes.heading` | ¿De qué color tiene los ojos? | What colour are its eyes? |
| `infer.q.eyes.short` | los ojos | the eyes |
| `infer.q.eyes.hint` | En un gato blanco, los ojos pueden decir algo de un locus que el blanco oculta en el pelo. | In a white cat, the eyes can tell something of a locus that the white hides in the coat. |
| `infer.a.eyes.bothBlue` | Los dos azules | Both blue |
| `infer.a.eyes.odd` | Uno azul y el otro no | One blue, the other not |
| `infer.a.eyes.neitherBlue` | Ninguno azul: dorados, verdes, cobrizos o aguamarina | Neither blue: gold, green, copper or aqua |

**3. The sex** (`sex`). No pictures: the drawing does not show the sex.
Source: `docs/architecture.md`, section 2; research 4.2.

| key | es | en |
|---|---|---|
| `infer.q.sex.heading` | ¿Es hembra o macho? | Is it female or male? |
| `infer.q.sex.short` | el sexo | the sex |
| `infer.q.sex.hint` | El dibujo no muestra el sexo, así que esta pregunta no tiene imágenes. | The drawing does not show the sex, so this question has no pictures. |
| `infer.a.sex.female` | Hembra ♀ | Female ♀ |
| `infer.a.sex.male` | Macho ♂ | Male ♂ |

The symbols ♀ and ♂ are hidden from screen readers, which read the
word.

**4. The orange** (`orange`). Sources: research 1.2 O [R1, R2]; 4.2;
3.2, for the breeders' names red and cream, the colour letters of EMS.

| key | es | en |
|---|---|---|
| `infer.q.orange.heading` | ¿Dónde tiene el pelo naranja o naranja claro? | Where is its coat orange or light orange? |
| `infer.q.orange.short` | el naranja | the orange |
| `infer.q.orange.hint` | El naranja de un gato atigrado naranja (los criadores lo llaman «rojo»), o el naranja claro, su versión diluida («crema» para los criadores). En un gato con la cara, las orejas, las patas y la cola más oscuras, el naranja puede verse solo en ellas. | The orange of an orange tabby (breeders call it red), or light orange, its dilute version (cream to breeders). On a cat whose face, ears, paws and tail are darker, the orange may show on them alone. |
| `infer.a.orange.none` | En ninguna parte | Nowhere |
| `infer.a.orange.full` | Por todo el cuerpo: es naranja o naranja claro | All over: it is orange or light orange |
| `infer.a.orange.patches` | En manchas, junto a manchas de otro color: es carey, o calicó si además tiene blanco | In patches, beside patches of another colour: a tortoiseshell, or a calico if it also has white |

**5. The points** (`points`). Source: research table 2.2, the contrast
of the points and the colour of the eyes of each class.

| key | es | en |
|---|---|---|
| `infer.q.points.heading` | ¿Tiene la cara, las orejas, las patas y la cola más oscuras que el cuerpo? | Are its face, ears, paws and tail darker than its body? |
| `infer.q.points.short` | las puntas | the points |
| `infer.q.points.hint` | Compara con las imágenes: las razas solo son ejemplos, y tu gato no tiene por qué ser de raza. | Compare with the pictures: the breeds are only examples, and your cat need not be of any breed. |
| `infer.a.points.full` | No: el mismo color en todo el cuerpo | No: the same colour all over the body |
| `infer.a.points.sepia` | Apenas un poco más oscuras, ojos dorados, como un burmés | Only a little darker, gold eyes, as in a Burmese |
| `infer.a.points.mink` | Algo más oscuras, ojos aguamarina, como un tonquinés | Somewhat darker, aqua eyes, as in a Tonkinese |
| `infer.a.points.point` | Mucho más oscuras, ojos azules, como un siamés | Much darker, blue eyes, as in a Siamese |
| `infer.a.points.minkOrSepia` | Algo más oscuras, y no sé si como un tonquinés o como un burmés | Somewhat darker, and I can't tell whether as in a Tonkinese or a Burmese |
| `infer.a.points.sepiaOrNone` | Quizá un poco más oscuras: no sé si como un burmés o nada | Perhaps a little darker: I can't tell whether as in a Burmese or not at all |

**6. The colour** (`colour`), the one grid. Sources: research 1.1; 1.2
B; 3.2, the colour letters of EMS; 10.6; 11.3 B, D and O; 2.1 row 11
and executive summary, item 17, for the dark brown of black on points.

| key | es | en |
|---|---|---|
| `infer.q.colour.heading` | ¿De qué color es? | What colour is it? |
| `infer.q.colour.short` | el color | the colour |
| `infer.q.colour.hint` | Los colores intensos son negro, chocolate y canela; los diluidos, más claros y apagados, son azul, lila y <en>fawn</en>. | The dense colours are black, chocolate and cinnamon; the dilute ones, paler and greyer, are blue, lilac and fawn. |
| `infer.q.colour.hint.full` | El naranja es el color intenso; el naranja claro, su versión diluida. | Orange is the dense colour; light orange, its dilute version. |
| `infer.q.colour.hint.patches` | Mira las manchas que no son naranja ni naranja claro: su color decide también el de las otras. | Look at the patches that are not orange or light orange: their colour decides the others' too. |
| `infer.q.colour.hint.points` | En un gato con puntas, mira el color de las puntas. El negro se ve en ellas marrón muy oscuro. | On a cat with points, look at the colour of the points. Black looks very dark brown on them. |
| `infer.a.colour.black` | Negro | Black |
| `infer.a.colour.blue` | Azul (gris) | Blue (grey) |
| `infer.a.colour.chocolate` | Chocolate | Chocolate |
| `infer.a.colour.lilac` | Lila (gris rosado) | Lilac (pinkish grey) |
| `infer.a.colour.cinnamon` | Canela | Cinnamon |
| `infer.a.colour.fawn` | <en>Fawn</en> (beis rosado) | Fawn (pinkish beige) |
| `infer.a.colour.red` | Naranja | Orange |
| `infer.a.colour.cream` | Naranja claro | Light orange |
| `infer.a.colour.patches` | {colour} y {orange} | {colour} and {orange} |

On a coat with orange patches each answer is `infer.a.colour.patches`,
with `{colour}` the answer's colour and `{orange}` orange after a dense
colour, light orange after a dilute one: "Azul y naranja claro" / "Blue
and light orange". The
hint is `.full` on a coat orange all over, `.patches` on a tortoiseshell,
`.points` on a coat with points, and the plain one otherwise; a
tortoiseshell with points gets `.patches` and `.points` one after the
other.

**7. Tabby or one colour** (`tabby`). Sources: research 11.3 A [R13];
11.3 A and I [R12]; 9.6.

| key | es | en |
|---|---|---|
| `infer.q.tabby.heading` | ¿Es atigrado o de un solo color? | Is it a tabby, or one colour? |
| `infer.q.tabby.short` | atigrado o liso | tabby or one colour |
| `infer.q.tabby.hint` | Un atigrado tiene rayas, motas o pelos con bandas de color, como los de un conejo. | A tabby has stripes, spots, or hairs banded in colour like a rabbit's. |
| `infer.q.tabby.hint.patches` | Mira las manchas que no son naranja ni naranja claro: en las naranja se ve siempre el dibujo. | Look at the patches that are not orange or light orange: the orange ones always show a pattern. |
| `infer.q.tabby.hint.points` | Mira las puntas: un gato con puntas atigradas es un <en>lynx point</en>. | Look at the points: a cat with striped points is a lynx point. |
| `infer.a.tabby.tabby` | Atigrado: rayas, motas o pelos con bandas | Tabby: stripes, spots or banded hairs |
| `infer.a.tabby.oneColour` | De un solo color, sin dibujo | One colour, with no pattern |
| `infer.a.tabby.shaded` | Blanco o plateado, con solo la punta del pelo oscura: sombreado o chinchilla | White or silver, with only the tips of the hairs dark: shaded or chinchilla |

`.patches` is the hint on a tortoiseshell, `.points` on a coat with
points. "Lynx point" is CFA's word, "tabby point" FIFe's and GCCF's
(research, executive summary, item 19); the hint uses CFA's, kept in
English in both languages.

**8. The pattern** (`pattern`). Sources: research 2.1 row 5; 1.2 Ti and
Sp; 11.3 T, Ti and Sp [R13, R14, R16].

| key | es | en |
|---|---|---|
| `infer.q.pattern.heading` | ¿Qué dibujo tiene? | Which pattern does it have? |
| `infer.q.pattern.short` | el dibujo | the pattern |
| `infer.q.pattern.hint.orangePatches` | Mira las manchas naranja o naranja claro: en ellas se ve el dibujo. | Look at the orange or light orange patches: the pattern shows there. |
| `infer.a.pattern.mackerel` | Rayado: rayas finas y paralelas, como un tigre | Mackerel: thin parallel stripes, like a tiger's |
| `infer.a.pattern.blotched` | Clásico: grandes remolinos en los costados | Classic: large swirls on the sides |
| `infer.a.pattern.spotted` | Moteado: motas por el cuerpo | Spotted: spots over the body |
| `infer.a.pattern.ticked` | <en>Ticked</en>: sin rayas en el cuerpo, cada pelo con bandas | Ticked: no stripes on the body, each hair banded |
| `infer.a.pattern.tickedResidual` | <en>Ticked</en>, con barras en las patas y la cola | Ticked, with bars on the legs and tail |
| `infer.a.pattern.mackerelOrSpotted` | Rayas rotas en trozos: rayado o moteado, no sé cuál | Stripes broken into bars: mackerel or spotted, I can't tell which |

`.orangePatches` is the hint on a tortoiseshell a/a, whose pattern shows
in its orange patches alone.

**9. The roots of the hair** (`roots`). Sources: research 1.2 I; 2.1
row 7; 3.1, cameo; executive summary, item 16.

| key | es | en |
|---|---|---|
| `infer.q.roots.heading` | ¿Tiene blanca la base del pelo? | Are the roots of its hairs white? |
| `infer.q.roots.short` | la base del pelo | the roots of the hair |
| `infer.q.roots.hint` | Separa el pelo del lomo con los dedos y mira junto a la piel. Un gato plateado tiene la base del pelo blanca, y también un humo, que es un gato de un solo color con la base blanca. | Part the fur on its back with your fingers and look next to the skin. A silver cat has white roots, and so does a smoke, a cat of one colour with white roots. |
| `infer.a.roots.white` | Sí: la base es blanca o plateada | Yes: the roots are white or silvery |
| `infer.a.roots.notWhite` | No: el pelo tiene color hasta la piel | No: the hair is coloured down to the skin |

**10. The white** (`whiteSpotting`). Sources: research 1.2 KIT; 3.2,
EMS 01 to 04; 4.5 [R18]; 11.2 KIT [R17]; 12, Birman and Ragdoll.

| key | es | en |
|---|---|---|
| `infer.q.whiteSpotting.heading` | ¿Cuánto blanco tiene? | How much white does it have? |
| `infer.q.whiteSpotting.short` | el blanco | the white |
| `infer.q.whiteSpotting.hint` | Si el blanco forma un dibujo con nombre, un medallón en el pecho, un esmoquin, una máscara, cuenta solo cuánto blanco hay: aquí no se modela dónde está. | If the white makes a shape with a name, a locket on the chest, a tuxedo, a mask, count only how much white there is: where it lies is not modelled here. |
| `infer.a.whiteSpotting.none` | Nada de blanco | No white at all |
| `infer.a.whiteSpotting.paws` | Solo las patas blancas, como guantes o calcetines | White paws only, like gloves or socks |
| `infer.a.whiteSpotting.little` | Un poco: en el pecho, la tripa o una mancha en la garganta | A little: on the chest, the belly, or a spot on the throat |
| `infer.a.whiteSpotting.half` | Más o menos la mitad del cuerpo | About half the body |
| `infer.a.whiteSpotting.mostly` | Casi todo blanco, con color solo en la cabeza y la cola | Mostly white, with colour only on the head and tail |

**11. The hair** (`hair`). Sources: research 1.2 L; 11.2 L [R21].

| key | es | en |
|---|---|---|
| `infer.q.hair.heading` | ¿Tiene el pelo corto o largo? | Is its hair short or long? |
| `infer.q.hair.short` | el pelo | the hair |
| `infer.a.hair.short` | Corto | Short |
| `infer.a.hair.long` | Largo | Long |

### The rows of the units

Each row has the unit's name, the short word of its state, the
genotypes still possible, and the sentence of its state. `{genotype}`
is the written set, its parts joined by "o" / "or": "C/–,
c<sup>b</sup>/c<sup>b</sup>, c<sup>b</sup>/c<sup>s</sup> o
c<sup>b</sup>/c".

| key | es | en |
|---|---|---|
| `infer.state.notYetAsked` | aún no preguntado | not asked yet |
| `infer.state.notYetAsked.text` | «{question}» puede decir más. | “{question}” may tell more. |
| `infer.state.known` | conocido | known |
| `infer.state.known.text` | {genotype} | {genotype} |
| `infer.state.oneAllele` | un alelo conocido | one allele known |
| `infer.state.oneAllele.text` | {genotype}. La raya, –, está en lugar del segundo alelo, que no se ve: un alelo {term:dominant} se ve sea cual sea el otro, así que el pelaje no dice cuál es. | {genotype}. The dash, –, stands for the second allele, which does not show: a {term:dominant} allele shows whatever its partner is, so the coat cannot say what the partner is. |
| `infer.state.oneAllele.pairs` | {genotype}. Todos estos genotipos llevan el mismo alelo {term:dominant}, y el pelaje no dice cuál es el otro. | {genotype}. All these genotypes carry the same {term:dominant} allele, and the coat cannot say what the other is. |
| `infer.state.hidden` | oculto | hidden |
| `infer.state.hidden.text` | Lo oculta otro gen ({term:epistasis}): {causes}. | Hidden by another gene ({term:epistasis}): {causes}. |
| `infer.state.overlap` | se ven igual | they look the same |
| `infer.state.overlap.text` | {genotype}. {reason} | {genotype}. {reason} |
| `infer.state.couldNotTell` | no pudiste decirlo | you could not tell |
| `infer.state.couldNotTell.text` | {genotype}. Respondiste «No sabría decirlo» a «{question}»; otra mirada al gato puede responderlo. | {genotype}. You answered “I can't tell” to “{question}”; another look at the cat may answer it. |
| `infer.state.couldNotTell.shaded` | {genotype}. Respondiste «sombreado o chinchilla», y este sitio no modela las puntas oscuras del pelo, así que no puede decir si debajo hay un atigrado ni qué dibujo tiene. | {genotype}. You answered “shaded or chinchilla”, and this site does not model the dark tips of the hair, so it cannot tell whether there is a tabby underneath, nor its pattern. |

`.oneAllele.pairs` is used when the set is written as pairs, not with a
dash: S/w⁺ o S/w<sup>g</sup>. A unit `couldNotTell` whose `because` is
`shaded` uses `.couldNotTell.shaded`. A complement is written XX, XY or
XXY, and O as the alleles of the X, with Y for a male: O/o, o/Y,
O/o/Y.

**The causes of a hiding**, `{causes}`, joined by "; ". Each names the
locus that hides and how:

| key | es | en | source |
|---|---|---|---|
| `infer.cause.kit` | W en <gene>KIT</gene> hace blanco el pelaje digan lo que digan los demás loci (los 33 gatos con W de un estudio eran blancos); se propone que impide que las células de pigmento lleguen a la piel | W at <gene>KIT</gene> makes the coat white whatever the other loci say (all 33 cats with W in one study were white); it is proposed that it keeps the pigment cells from reaching the skin | research 11.3 KIT [R17], shown in cats; the mechanism, 11.2 KIT, proposed, not shown |
| `infer.cause.albino` | c/c en C no fabrica tirosinasa, la enzima que inicia los dos pigmentos, y el gato es albino | c/c at C makes no tyrosinase, the enzyme that starts both pigments, so the cat is albino | research 11.3 C [R8] |
| `infer.cause.solidHidesPattern` | a/a en A oculta el dibujo donde el pelo no es naranja: las rayas están, pero oscuras sobre un fondo igual de oscuro | a/a at A hides the pattern where the coat is not orange: the stripes are there, but dark on a ground just as dark | research 11.3 A [R13], shown in cats |
| `infer.cause.orangeHidesB` | el naranja oculta B: B solo cambia el pigmento oscuro, y un gato todo naranja fabrica pigmento naranja | orange hides B: B changes only the dark pigment, and a cat orange all over makes orange pigment | research 11.3 O, cat, inferred |
| `infer.cause.orangeHidesA` | el naranja oculta A: actúa después del gen agutí, que decide entre pelo con bandas y pelo liso, así que en un gato todo naranja A no cambia nada | orange hides A: it acts after the agouti gene, which decides between banded and plain hair, so on a cat orange all over A changes nothing | research 11.3 O [R2, R28], shown in cats |
| `infer.cause.tickedHidesT` | Ti<sup>A</sup>/Ti<sup>A</sup> oculta T: el rayado o el clásico solo se ven en un gato sin <en>ticked</en> | Ti<sup>A</sup>/Ti<sup>A</sup> hides T: mackerel or classic shows only on a cat that is not ticked | research 11.3 T [R14], stated |
| `infer.cause.tickedHidesSp` | Ti<sup>A</sup>/Ti<sup>A</sup> oculta Sp | Ti<sup>A</sup>/Ti<sup>A</sup> hides Sp | research 11.3 Ti, classical, UNVERIFIED |
| `infer.cause.residualHidesTAndSp` | Ti<sup>A</sup>/Ti<sup>+</sup> deja solo barras en las patas y la cola, y este sitio las dibuja igual con cualquier genotipo de {locus} | Ti<sup>A</sup>/Ti<sup>+</sup> leaves only bars on the legs and tail, and this site draws them the same with any genotype at {locus} | research 2.1 row 5, assumed |
| `infer.cause.blotchedHidesSp` | el atigrado clásico oculta Sp: este sitio supone que Sp solo rompe en motas las rayas del rayado | classic tabby hides Sp: this site assumes that Sp only breaks the stripes of a mackerel tabby into spots | research 11.4 Sp; 1.2 Sp, assumed |

`{locus}` is the row's locus, T or Sp.

**The reasons the looks overlap**, `{reason}`:

| key | es | en | source |
|---|---|---|---|
| `infer.reason.whiteAmount` | La cantidad de blanco depende en parte del azar y de genes que no modelamos: con una copia de S el gato suele tener menos blanco que con dos, pero los dos grupos se solapan mucho. | The amount of white depends partly on chance and on genes we don't model: with one copy of S a cat usually has less white than with two, but the two groups overlap widely. | research 4.5 [R18]; 11.2 KIT [R17] |
| `infer.reason.paws` | Unas patas blancas pueden venir de dos alelos w<sup>g</sup>, como los guantes del sagrado de Birmania, o quizá de un poco de blanco por S, con una copia o, rara vez, con dos: la mayoría de los ragdoll llevan S, pero no se ha medido qué genotipo da sus patas blancas. | White paws can come from two w<sup>g</sup> alleles, as the gloves of the Birman do, or perhaps from a little white by S, with one copy or, rarely, two: most Ragdolls carry S, but which genotype gives their white paws has not been measured. | research 12, Birman and Ragdoll; 3.2, EMS 04 |
| `infer.reason.whiteEyes` | En un gato blanco por W, que los ojos sean azules depende en parte del azar. Solo algunos genotipos de C los fijan: los del siamés los hacen siempre azules, y el del tonquinés, aguamarina. | In a cat white by W, whether the eyes are blue is partly chance. Only some genotypes at C fix them: the Siamese ones always make them blue, and the Tonkinese one aqua. | research 2.1 row 1; 11.3 C [R12]; 11.2 KIT [R17] |
| `infer.reason.whiteEyes.bothBlue` | Tras «Los dos azules», este sitio mantiene el genotipo del tonquinés, por si unos ojos aguamarina se respondieron como azules. | After “Both blue” this site still keeps the Tonkinese genotype, in case aqua eyes were answered as blue. | design, section 11, point 3 |
| `infer.reason.merged` | Elegiste una respuesta que vale por dos imágenes, porque un gato real puede parecerse a las dos. | You chose an answer that stands for two pictures, because a real cat can look like either. | design, section 2, "Look-alikes" |
| `infer.reason.silverOrSmoke` | En un gato naranja o naranja claro con la base del pelo blanca, un atigrado plateado, A/–, y un humo, a/a, se ven iguales. | On an orange or light orange cat with white roots, a silver tabby, A/–, and a smoke, a/a, look alike. | research, executive summary, item 16 |
| `infer.reason.albinoAndW` | Un gato albino es blanco lleve o no W en <gene>KIT</gene>, así que su pelaje no dice si lo lleva. | An albino cat is white whether or not it carries W at <gene>KIT</gene>, so its coat cannot say which. | research 2.1 rows 1 and 2; `cross.md`, its Open 1 decided |
| `infer.reason.sameLook` | Estos genotipos dan gatos que se ven iguales. | These genotypes give cats that look the same. | — |

After the answer "both blue" alone, `infer.reason.whiteEyes` is
followed by `.bothBlue`; after "one blue" or "neither blue" it is not,
since the Tonkinese genotype is then kept by the answer itself (revised
after the owner saw the page, 3 December 2026).

**The marks**, a sentence each, after the state's sentence:

| key | es | en | source |
|---|---|---|---|
| `infer.mark.inferred` | Se deduce de lo que se sabe; no se encontró ningún estudio que lo compruebe comparando gatos. | Inferred from what is known; no study was found that checks it by comparing cats. | research 11, the labels |
| `infer.mark.classical` | Viene de estudios de cría clásicos, anteriores al ADN. | It comes from classical breeding studies, made before DNA. | research 11.3 Ti |
| `infer.mark.classicalHypothesis` | Es la explicación clásica, y sigue siendo una hipótesis: ningún estudio la ha explicado aún con el ADN. | It is the classical explanation, and still a hypothesis: no study has yet explained it with DNA. | research 9.6 [R12] |
| `infer.mark.unverified` | No se encontró ninguna fuente que lo muestre. | No source was found that shows it. | research 11.5 |
| `infer.mark.stated` | La fuente lo afirma, pero no dice en cuántos gatos se ha visto. | The source states it without the count of cats that would show it. | research 11.3 T |
| `infer.mark.assumed` | Lo supone este sitio para poder dibujar el gato. | This site assumes it, so as to draw the cat. | research 2.1 row 5; 11.4 Sp |
| `infer.mark.breedersModel` | Que un gato con las patas blancas por S sea S/w<sup>+</sup> es el modelo de los criadores, no un resultado: no está comprobado. | That a cat whose white paws come from S is S/w<sup>+</sup> is the breeders' model, not a finding: it has not been checked. | research 12, Ragdoll, UNVERIFIED |
| `infer.mark.fromReview` | Que <gene>TYR</gene>, el locus C, decida los ojos bajo W viene de una revisión, no de un recuento de gatos. | That <gene>TYR</gene>, the C locus, sets the eyes under W comes from a review, not from a count of cats. | research 11.3 C [R12] |
| `infer.mark.suggested` | Los datos sugieren que el otro alelo de W hace más o menos probable que los ojos sean azules, pero no comparan directamente W/W con W/w<sup>+</sup>. | The data suggest that W's other allele changes the odds of blue eyes, but they do not compare W/W with W/w<sup>+</sup> directly. | research 11.2 KIT [R17] |
| `infer.mark.whiteOverlaps` | Con una copia del alelo S el gato suele tener menos blanco que con dos, pero no siempre: un gato S/w<sup>+</sup> puede tener tanto blanco como uno S/S. | With one copy of the S allele a cat usually has less white than with two, but not always: an S/w<sup>+</sup> cat can have as much white as an S/S one. | research 4.5 [R18]; 7 |

The marks of an assumption `dominanceAssumed`, `pairAssumed` and
`dosageUnshown` keep the cross's words, which say nothing of kittens,
moved to the shared file (below). `whiteOverlaps` has the finder's own,
`infer.mark.whiteOverlaps`: the shared words end "The drawing shows one
possible amount", and no drawing of the cat a row speaks of is on the
screen, as the cross's downloaded file has its own,
`cross.mark.whiteOverlaps.file`, for the same reason.

**The notes**:

| key | es | en | source |
|---|---|---|---|
| `infer.note.sWithoutWhite` | Casi siempre: en un estudio, 3 de 96 gatos con S no tenían nada de blanco. | Almost always: in one study, 3 of 96 cats with S had no white at all. | research 11.2 KIT [R17] |
| `infer.note.wgWithoutGloves` | Y no siempre se ven los guantes: 18 de 84 cartujos eran w<sup>g</sup>/w<sup>g</sup> sin guantes. | Nor do gloves always show: 18 of 84 Chartreux were w<sup>g</sup>/w<sup>g</sup> without gloves. | research 12, Chartreux [R87] |
| `infer.note.mostMalesXY` | La mayoría de los machos son XY. | Most males are XY. | research 4.2; design, section 11, point 5 |
| `infer.note.tortieMale` | Un macho carey necesita dos X distintos. En este modelo es XXY; en los gatos reales la mayoría son {term:chimera:plural} XX/XY: de 11 machos carey estudiados, 6 eran quimeras o mosaicos y 2 eran XXY. | A tortoiseshell male needs two different X chromosomes. In this model he is XXY; in real cats most are XX/XY {term:chimera:plural}: of 11 tortoiseshell males studied, 6 were chimeras or mosaics and 2 were XXY. | research 4.2 [R25] |
| `infer.note.twoSRare` | Con dos copias de S tan poco blanco es raro: en un estudio, 2 de 42 gatos S/S no tenían nada de blanco. En el modelo de este sitio, 4 de cada 100 gatos S/S tienen solo un poco de blanco, en el pecho o la tripa: una cifra ilustrativa. | So little white with two copies of S is rare: in one study, 2 of 42 S/S cats had no white at all. In this site's model, 4 of every 100 S/S cats have only a little white, on the chest or the belly: an illustrative figure. | research 11.2 KIT [R17]; `docs/specs/core/phenotype.md`, section 8; design, section 11, point 13 |
| `infer.note.twoSRare.paws` | Con dos copias de S tan poco blanco es raro: no se ha encontrado ningún recuento de gatos S/S con blanco solo en las patas, y en un estudio, 2 de 42 gatos S/S no tenían nada de blanco. | So little white with two copies of S is rare: no count of S/S cats with white on the paws alone was found, and in one study, 2 of 42 S/S cats had no white at all. | research 11.2 KIT [R17] |
| `infer.note.eyeOdds` | El otro alelo de W no se ve en el pelo, pero hace más o menos probable que el gato tenga los ojos azules o sea sordo. | W's other allele does not show in the coat, but it changes the odds of blue eyes and of deafness. | research 11.2 KIT and 4.1 [R17], the eyes with the mark `suggested` |

After the answer `paws`, `twoSRare` is said by `.paws`: the figure of
`infer.note.twoSRare` is of white on the chest or the belly, which a
cat with white paws alone does not show (after the code review of 3
December 2026, finding 10).

### The explanations

| key | es | en |
|---|---|---|
| `infer.explanations.intro` | Tus respuestas encajan con más de una explicación, y mirando al gato no se pueden distinguir. | Your answers fit more than one explanation, and nothing a person can see tells them apart. |
| `infer.explanations.whiteOrAlbino` | Puede ser blanco por W en <gene>KIT</gene> o albino por c/c en C: unos ojos azules encajan con los dos. | It can be white because of W at <gene>KIT</gene>, or albino because of c/c at C: blue eyes fit both. |
| `infer.explanation.white` | Si es blanco por W en <gene>KIT</gene> | If it is white because of W at <gene>KIT</gene> |
| `infer.explanation.albino` | Si es albino, por c/c en C | If it is albino, because of c/c at C |
| `infer.explanation.coloured` | Si su pelaje tiene color | If its coat has colour |

| `infer.explanations.anyCoat` | Respondiste «No sabría decirlo» a si es blanco del todo: puede ser blanco, albino o tener color, y cada locus se muestra para los tres casos. | You answered “I can't tell” to whether it is white all over: it may be white, albino or coloured, and each locus is shown for the three. |

`.whiteOrAlbino` follows the intro when the explanations are white and
albino alone; `.anyCoat` replaces the intro when the coloured
explanation is among them, since a second look at the cat would tell
it. Sources: research 2.1 rows 1 and 2; 11.3 C.

### The last screen

| key | es | en |
|---|---|---|
| `infer.last.heading` | Lo que el pelaje dice, y lo que no puede decir | What the coat tells, and what it cannot |
| `infer.last.cat` | Un gato que encaja con tus respuestas: {description}. Tu gato puede ser distinto en lo que no se preguntó. | A cat that fits your answers: {description}. Yours may differ in what was not asked. |
| `infer.last.cat.female` | Una gata que encaja con tus respuestas: {description}. Tu gata puede ser distinta en lo que no se preguntó. | A cat that fits your answers: {description}. Yours may differ in what was not asked. |
| `infer.last.told` | Lo que el pelaje dijo | What the coat told |
| `infer.last.toldItem` | {unit}: {genotype} | {unit}: {genotype} |
| `infer.last.overlapItem` | {unit}: {genotype}. {reason} | {unit}: {genotype}. {reason} |
| `infer.last.markOf` | {unit}: {mark} | {unit}: {mark} |
| `infer.last.couldNot` | Lo que el pelaje no puede decir, y por qué | What the coat cannot tell, and why |
| `infer.last.epistasis` | Ocultos por otro gen ({term:epistasis}) | Hidden by another gene ({term:epistasis}) |
| `infer.last.dominance` | Ocultos por la dominancia | Hidden by dominance |
| `infer.last.dominance.text` | En {loci} se ve un alelo {term:dominant}; el otro, el que ocupa la raya, no se ve. | At {loci} a {term:dominant} allele shows; the other, the one the dash stands for, does not. |
| `infer.last.overlap` | Genotipos que se ven igual | Genotypes that look the same |
| `infer.last.couldNotTell` | Lo que no pudiste decir | What you could not tell |
| `infer.last.couldNotTell.text` | {loci}: otra mirada al gato puede decirlo. | {loci}: another look at the cat may tell. |
| `infer.last.learnMore` | Para saber más | To learn more |
| `infer.last.learnMore.cross` | Las crías de un cruce muestran alelos que el padre o la madre ocultan. | The kittens of a cross show alleles that a parent hides. |
| `infer.last.learnMore.crossLink` | Probar un cruce | Try a cross |
| `infer.last.learnMore.dna` | En {loci} se conoce el cambio en el ADN que hace cada alelo, así que el genotipo puede leerse en el ADN del gato. | At {loci} the change in the DNA that makes each allele is known, so the genotype can be read from the cat's DNA. |
| `infer.last.outside` | Lo que este sitio no modela | What this site does not model |
| `infer.last.outside.intro` | Todo esto vale dentro de los loci que modela este sitio. Un gato real puede llevar genes que no modelamos: | All of this holds within the loci this site models. A real cat can carry genes we don't model: |
| `infer.last.outside.spotting` | manchas blancas sin S: en un estudio, 1 de 94 gatos con manchas blancas no llevaba S; | white spotting without S: in one study, 1 of 94 white-spotted cats did not carry S; |
| `infer.last.outside.silver` | gatos plateados que no llevan las variantes que busca el test comercial de plateado de un laboratorio, un test que no se ha descrito en ningún artículo revisado por pares; | silver cats without the variants that one laboratory's commercial silver test looks for, a test not described in any peer-reviewed paper; |
| `infer.last.outside.rosettes` | las rosetas de un bengalí; | the rosettes of a Bengal; |
| `infer.last.outside.tipping` | las puntas oscuras del pelo de un sombreado o un chinchilla, que podría explicar otro gen, <gene>CORIN</gene>; | the dark tips of a shaded or chinchilla cat, which another gene, <gene>CORIN</gene>, may explain; |
| `infer.last.outside.chimera` | un macho carey que es una quimera y no XXY; | a tortoiseshell male that is a chimera, not XXY; |
| `infer.last.outside.whiteShape` | dónde está el blanco, un medallón o un esmoquin: aquí solo cuenta cuánto hay; | where the white lies, a locket or a tuxedo: here only how much there is counts; |
| `infer.last.outside.eyes` | el color de los ojos de un gato sin puntas, que depende de muchos genes; | the eye colour of a cat without points, which depends on many genes; |
| `infer.last.outside.warmth` | lo cálido que es el naranja de su pelo, que también depende de muchos genes. | how warm the orange of its coat is, which also depends on many genes. |
| `infer.last.again` | Empezar con otro gato | Start with another cat |

The sources: `.cat`, `docs/specs/core/phenotype.md`, section 1 (the
eyes where no locus decides); `.learnMore.cross`, research 11.3 (the
teaching lines of O and T, "its tortoiseshell sisters would show it",
"shows only in its non-ticked kittens"); `.learnMore.dna`, `loci.json`,
the loci whose status is gene and variant known, today O, A, B, C, D, T,
Ti, KIT and L (research 1.1); `.outside.spotting`, research 1.2 KIT
[R17]; `.outside.silver`, research 1.2 I [R12], one laboratory's test, Petgeno's, with no peer-reviewed paper; `.outside.rosettes`,
research 12, Bengal; `.outside.tipping`, research 9.6, where the wide
band is "the classical explanation", "a hypothesis"; `.outside.chimera`,
research 4.2; `.outside.eyes`, research table 2.2, "polygenic" for full colour, while the restrictions of TYR set the eyes of a cat with points;
`.outside.warmth`, research 7, problem 12.

With more than one explanation, the last screen gives "What the coat
told" and "What the coat cannot tell" once per explanation, under its
heading. **What the coat told** lists the units `known` and `oneAllele`.
**What it could not tell** lists, under four headings, the units
`hidden`, `oneAllele` (for the allele the dash stands for), `overlap`
and `couldNotTell`:
under "Hidden by epistasis", one line per cause, `infer.last.cause.*`
with `{loci}` the loci it hides; under "Hidden by dominance", the loci
in `oneAllele`; under "Looks that overlap", each unit with its reason,
`infer.last.overlapItem`; under "What you could not tell", the loci in
`couldNotTell`. A heading with nothing under it is left out.

A unit's marks follow it wherever the last screen names it, as its row
gives them, so that none is lost and none is given to a locus it is not
of: after a line of "What the coat told" or of "Looks that overlap", the
unit's own marks; after a line that names several loci, a cause's or
"Hidden by dominance", the marks of each of those loci, each
`infer.last.markOf`, which names its locus. So the albino's cause line
does not carry O's mark as if it were the cause's (after the code
review of 3 December 2026, findings 6 and 7).

| key | es | en |
|---|---|---|
| `infer.last.cause.kit` | W en <gene>KIT</gene> oculta {loci}: un gato blanco tiene un genotipo de color completo, pero su pelaje no lo muestra. | W at <gene>KIT</gene> hides {loci}: a white cat has a full colour genotype, but its coat does not show it. |
| `infer.last.cause.albino` | c/c en C oculta {loci}: un albino tiene un genotipo de color como cualquier gato, pero no puede fabricar pigmento para mostrarlo. | c/c at C hides {loci}: an albino has a colour genotype like any other cat, but cannot make pigment to show it. |
| `infer.last.cause.solidHidesPattern` | a/a oculta {loci}: un gato de un solo color sigue teniendo un genotipo de atigrado; las rayas están, oscuras sobre oscuro. | a/a hides {loci}: a cat of one colour still has a tabby genotype; the stripes are there, dark on dark. |
| `infer.last.cause.orangeHidesB` | El naranja oculta {loci}: un gato naranja puede llevar chocolate sin mostrarlo; una hermana carey con el mismo alelo lo mostraría en sus manchas oscuras. | Orange hides {loci}: an orange cat can carry chocolate without showing it; a tortoiseshell sister with the same allele would show it in her dark patches. |
| `infer.last.cause.orangeHidesA` | El naranja oculta {loci}: actúa después del gen agutí, así que un gato naranja muestra sus rayas sea A/– o a/a. | Orange hides {loci}: it acts after the agouti gene, so an orange cat shows its stripes whether it is A/– or a/a. |
| `infer.last.cause.tickedHidesT` | El <en>ticked</en> oculta {loci}: un gato <en>ticked</en> sigue teniendo un genotipo de atigrado, que solo se ve en sus crías sin <en>ticked</en>. | Ticking hides {loci}: a ticked cat still has a tabby genotype, which shows only in its kittens that are not ticked. |
| `infer.last.cause.tickedHidesSp` | El <en>ticked</en> oculta {loci}. | Ticking hides {loci}. |
| `infer.last.cause.residualHidesTAndSp` | Ti<sup>A</sup>/Ti<sup>+</sup> oculta {loci}: solo deja barras en las patas y la cola. | Ti<sup>A</sup>/Ti<sup>+</sup> hides {loci}: it leaves only bars on the legs and tail. |
| `infer.last.cause.blotchedHidesSp` | El atigrado clásico oculta {loci}. | Classic tabby hides {loci}. |

Their sources are those of `infer.cause.*` above, and research 11.3 KIT
[R12] for `.kit`, 11.3 C for `.albino`, 11.3 A for `.solidHidesPattern`,
11.3 O for `.orangeHidesB` and `.orangeHidesA`, 11.3 T for
`.tickedHidesT`, each a teaching line of the research.

### The announcements

Said to a screen reader after each answer, once it has finished what it
was reading (WCAG 2.2, success criterion 4.1.3).

| key | es | en |
|---|---|---|
| `infer.announce.changed` | Cambios: {list}. | Changed: {list}. |
| `infer.announce.unit` | {unit}, {state}: {genotype} | {unit}, {state}: {genotype} |
| `infer.announce.inExplanation` | {explanation}: {list} | {explanation}: {list} |
| `infer.announce.last` | No quedan preguntas: aquí está lo que el pelaje dice y lo que no puede decir. | No questions are left: here is what the coat tells and what it cannot. |
| `infer.announce.ready` | Las preguntas están listas. | The questions are ready. |
| `infer.announce.unitHidden` | {unit}, {state} | {unit}, {state} |
| `infer.announce.again` | Empiezas con otro gato: se han borrado todas las respuestas. | Starting with another cat: every answer is cleared. |

`{list}` is the units whose state changed, that is whose kind of state
or genotypes shown changed, a unit not asked yet before and after left
out; each `infer.announce.unit` with the short word of its state and its
genotypes read as the allele component reads them, or
`.unitHidden`, with no genotypes, for a hidden unit and one not asked
yet; joined by "; ". With more than one explanation, one
`.inExplanation` per explanation whose units changed, and an explanation
that was not there before named by its heading alone, not unit by unit.
"Start with another cat" says `infer.announce.again` alone. The next question is not announced: the keyboard's place
moves to its heading, which the screen reader then reads. Example: "Cambios: B (marrón),
un alelo conocido: B/–; D (diluido), un alelo conocido: D/–."

### The description of a cat, moved to a shared file

The cat of the last screen is described as the cross describes a class
by phenotype (`docs/specs/apps/cross/screen.md`, section 4, "The
phenotype classes"). So the words of the phenotype classes, `cross.pheno.*`
of `src/data/i18n/cross.json`, and the function that puts them together,
`phenotypeWords` of `src/apps/cross/crossWords.tsx`, move to the shared
layers: the words to `src/data/i18n/phenotypeClass.json`, as
`pheno.*`, and the function to `src/ui/phenotypeWords.tsx`. The cross
reads them from there, unchanged in English. The four marks of an
assumption, `cross.mark.dominanceAssumed`, `.pairAssumed`,
`.dosageUnshown` and `.whiteOverlaps`, move with them, as
`pheno.mark.*`.

**Spanish describes a female in the feminine.** Each entry whose
Spanish changes with the sex has a twin with the key ending in
`.female`, whose English is the same; the function takes the sex, and a
female, or a class of daughters in the cross, takes the twins:

| key | es, male or unknown | es, female |
|---|---|---|
| `pheno.white` | blanco | blanca |
| `pheno.albino` | albino | albina |
| `pheno.colour.black` | negro | negra |
| `pheno.pattern.mackerel` | atigrado rayado | atigrada rayada |
| `pheno.pattern.blotched` | atigrado clásico | atigrada clásica |
| `pheno.pattern.spotted` | atigrado moteado | atigrada moteada |
| `pheno.pattern.ticked` | atigrado <en>ticked</en> | atigrada <en>ticked</en> |
| `pheno.pattern.tickedResidual` | atigrado <en>ticked</en> con barras en las patas y la cola | atigrada <en>ticked</en> con barras en las patas y la cola |
| `pheno.silver` | plateado | plateada |
| `pheno.silverOrSmoke` | plateado o humo | plateada o humo |

The other colours, azul, chocolate, lila, canela, <en>fawn</en>, naranja,
naranja claro,
and carey, humo, sepia, <en>mink</en>, colorpoint, are the same in both.
In `pheno.tortieOrangeOnly`, "solo en las manchas de color {p}", `{p}`
qualifies "color" and stays masculine: "carey negra y naranja, atigrada
rayada solo en las manchas de color naranja". A cat of unknown sex, when
the student answered "I can't tell" to the sex, is described in the
masculine, the Spanish generic. The `.female` twins exist in
`cross.json` on `main` since the cross simulator was merged, on 3
December 2026, and the cross's screen spec has them (its section 4);
the move takes them all as they are. The sex before a description of
the cross, `cross.pheno.sex.female` and `cross.pheno.sex.male`, "hembra:
{d}" and "macho: {d}", moves as `pheno.ofSex.female` and
`pheno.ofSex.male`: they are not twins, and a key ending in `.female`
is kept for a twin. `cross.mark.whiteOverlaps.file`, the words of the mark in the file
the cross downloads, stays in `cross.json`.

### The glossary

"genotype" and "phenotype", today in `src/data/i18n/glossary/cross.json`,
move to `src/data/i18n/glossary.json`, since a second page uses
"genotype". The page also uses "dominant", "epistasis" and "chimera",
already there.

## 5. Accessibility

What this screen asks beyond what React Aria gives:
- **A question is a heading and a list of buttons.** Each answer is a
  button whose name is the answer's words; the picture inside it is
  hidden from screen readers, so no answer rests on its picture, nor on
  its colour (WCAG 2.2, 1.1.1 and 1.4.1). Buttons, not radio buttons: in
  a group of radio buttons the arrow keys also choose, so a keyboard
  user would answer with each answer the arrow passed, which a control
  must not do merely by being reached (3.2.1).
- **The keyboard.** Tab goes through the answers, then "Your answers",
  then the rows' terms. Enter or the space bar answers. After an
  answer, the keyboard's place moves to the next question's heading,
  or to the last screen's heading; after a button of "Your answers", to
  the question it goes back to (2.4.3).
- **Preparing.** While the tables are made, the answers of question 1
  are shown but cannot be pressed, and `infer.preparing` says why; when
  they are ready, `infer.announce.ready` is said.
- **What is announced**, without moving the keyboard's place: the units
  whose state changed, then the next question, as in section 4 (4.1.3).
- **A state is said in words**, its short word and its sentence, never
  by its colour or its place alone (1.4.1). A genotype is read as the
  site's allele component reads it. A row's badge and its state, which
  stand side by side or one above the other, are read with words before
  each that only a screen reader says, `infer.row.knownLabel` and
  `infer.row.stateLabel`, so that "gene and variant known" and "known"
  are not run together.
- **The cat of the last screen** is described in words by
  `infer.last.cat`; the drawing is hidden from screen readers.
- **The language**: "<en>…</en>" in a Spanish text is read in English
  (3.1.2).

## 6. How it is verified

With Playwright, on the built site, in Chromium and WebKit, both
languages and both themes, as `.claude/skills/coding/testing.md` says:
a screenshot of each state of section 2, and the narrow width; the
keyboard alone through the white male of the design's section 5, from
the first question to the last screen; and the announcements of one
answer, read from the page's status region. The time of a click and of
the frames while the tables are made, as `inference.md`, section 4,
says. A test, at the module of the page's words, checks that every
kind of `UnitState`, `OverlapReason`, `HidingCause`, `FinderMark` and
`UnitNote` of `inference.ts`, and every answer of `AnswerOf`, has its
key. A test of the texts checks that every key of this section exists
in both languages, that each `pheno.*.female` twin has the English of
its plain entry, and that every `infer.q.*` has its `.heading` and
`.short`.

## 7. Left for the running application

The layout: whether the rows sit beside the question or under it; the
size of the pictures, at least 136 CSS pixels wide on a phone (design,
section 2); the look of the badges of state.

## 8. Decided points

Decided by the owner on 3 December 2026, on this spec (design, section
11, points 11 to 13):
- **One question per screen**, as point 6 of the design gives it, with
  the colour as the only grid. Not taken: bringing back the grid of the
  pattern.
- **Shaded or chinchilla is an answer of words, without a picture.** The
  site's cat has no tipping to draw, and a picture of a silver tabby or a
  smoke would show a coat the answer does not mean. Not taken: the
  picture the owner had accepted under point 7 of the design.
- **White paws allow S/S, marked as rare**, with `infer.note.twoSRare`,
  and `infer.reason.paws` says "rarely, two". Not taken: gloves or one
  copy of S only.

Decided by the session within the design, 3 December 2026:
1. **The roots question has pictures, the student's coat with and
   without silver, and its hint says how to part the fur.** The design
   asked for "a picture of how to part the fur", which would need
   artwork the site does not have; the words carry it.
2. **The last screen draws one cat that fits**, described by the words
   of its phenotype class, so that a student sees the coat the answers
   say; it is the cat nearest the wild type, and the sentence says the
   student's cat may differ.
3. **A male is shown as XY**, with the note "Most males are XY.", as the
   owner decided on 3 December 2026 (design, section 11, point 5).

## 9. Open points

None.

## 10. Not in this spec

- How the narrowing is computed, and every fact of genetics behind the
  states: `docs/specs/core/inference.md`.
- The weights of the amount of white: `docs/specs/core/phenotype.md`,
  section 8.
- A link with the answers: not now (design, section 11, point 10).
- Questions on parents, kittens and breed: left out by the owner
  (design, section 2).
- Deafness: not a trait of the coat, and a student cannot test it
  (design, section 2).
