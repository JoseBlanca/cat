# Data spec: the texts of the genes, `src/data/i18n/genes.json`

`genes.json` holds, for every locus of v1, a few lines on its gene and
on each allele the app offers, in Spanish and in English, each with its
sources. The builder's gene panel reads it now
([`docs/specs/ui/genotype-editor.md`](../ui/genotype-editor.md), section
7), and the gene pages of a later piece will read the same entries, so
that a sentence about a gene is written once.

Written on 1 December 2026. State: **draft, awaiting review**. No code
yet. It follows `.claude/skills/coding/i18n.md` (both languages in each
entry, the sources beside them, the tags `<gene>`, `<sup>`, `<em>` and
`<en>`) and `.claude/skills/coding/core.md` ("Sources"). The facts come
from the research, section 10 (molecular data per locus, read from NCBI,
Ensembl, UniProt and OMIA on 1 December 2026), and sections 1 and 2. The
gene symbol and the chromosome are not written here: they come from
`src/data/loci.json`, so that they are not written twice.

## 1. The format

One JSON object. Each key names one text; each value is an entry of
`i18n.md`: `es`, `en`, and `sources`, the ids of `sources.json` and the
sections of the research. Keys:

| key | text |
|---|---|
| `genes.panel.heading` | the heading of the panel |
| `genes.panel.intro` | the two meanings of "gene", shown before the user is on a locus |
| `genes.panel.howTo` | how to fill the panel |
| `genes.editorHint` | the line that describes the editor's group for a screen reader |
| `genes.link` | the link to the gene's page (used once the pages exist) |
| `genes.status.<status>` | what is known of a locus, for each `status` of `loci.json` |
| `genes.line.known` | the gene line, with `{gene}` and `{chromosome}` from `loci.json` |
| `genes.line.mappedOnly` | the gene line of a locus mapped but with no gene, with `{chromosome}` |
| `genes.line.unknown` | the gene line of a locus neither mapped nor with a gene |
| `genes.<locus>.molecular` | one line on what the molecular gene does, or on its absence |
| `genes.<locus>.allele.<id>` | one line per allele the app offers; `<id>` is the allele's id in `loci.ts`, `bl`, `wwt` |

A key built from an id is typed from the union of the ids, so a locus or
an allele added to the model without its text fails the type check and
the data test (`i18n.md`). An allele line does not begin with its own
symbol: the panel draws the symbol by `AlleleSymbol` before the line.
Another allele named inside a line is a placeholder, `{cs}`, drawn the
same way, never written by hand.

## 2. The words

The Spanish is written for a Spanish-speaking student, with "tú" where
the text speaks to the reader; it is not a translation of the English.
Sources are given per locus; every entry of that locus carries them.

**The panel:**

| key | es | en |
|---|---|---|
| `genes.panel.heading` | Sobre el gen | About the gene |
| `genes.panel.intro` | "Gen" quiere decir dos cosas. El gen molecular es un trozo de ADN en un sitio de un cromosoma, que se puede leer en un solo gato. El gen mendeliano, lo que Mendel llamaba un factor, es la variación entre gatos: lo vemos porque unos gatos difieren de otros y la diferencia se hereda en proporciones previsibles. | "Gene" means two things. The molecular gene is a stretch of DNA at one place on one chromosome, which can be read in a single cat. The Mendelian gene, what Mendel called a factor, is the variation between cats: we see it because some cats differ from others, and the difference is inherited in predictable proportions. |
| `genes.panel.howTo` | Elige un alelo, o pon el foco en un locus del editor, para leer aquí sobre su gen. | Choose an allele, or move to a locus in the editor, to read about its gene here. |
| `genes.editorHint` | El gen del locus en el que estás se explica después del editor. | The gene of the locus you are on is explained after the editor. |
| `genes.link` | Más sobre este gen | More about this gene |
| `genes.status.geneAndVariant` | gen y variante conocidos | gene and variant known |
| `genes.status.gene` | gen conocido | gene known |
| `genes.status.mappedOnly` | situado en un cromosoma, gen desconocido | mapped to a chromosome, gene unknown |
| `genes.status.unknown` | gen y posición desconocidos | gene and location unknown |
| `genes.line.known` | Gen <gene>{gene}</gene>, cromosoma {chromosome} | Gene <gene>{gene}</gene>, chromosome {chromosome} |
| `genes.line.mappedOnly` | Gen desconocido; situado en el cromosoma {chromosome} | Gene unknown; mapped to chromosome {chromosome} |
| `genes.line.unknown` | Gen desconocido, y sin situar en ningún cromosoma | Gene unknown, and not mapped to any chromosome |

Source of the intro: research, section 10.1, in the frame the owner gave
on 1 December 2026.

**O**, *ARHGAP36* (sources: R1, R2, research 10.2):

| key | es | en |
|---|---|---|
| `genes.O.molecular` | Su proteína frena la señal que hace que una célula de pigmento fabrique pigmento negro. En esas células está normalmente apagado. | Its protein dampens the signal that makes a pigment cell produce black pigment. The gene is normally silent in those cells. |
| `genes.O.allele.O` | una deleción de unas 5000 bases enciende el gen en las células de pigmento, que solo fabrican pigmento rojo-amarillo: un macho con O es naranja, y una hembra con un solo O, carey. | a deletion of about 5,000 bases switches the gene on in pigment cells, which then make only red-yellow pigment: a male with O is orange, a female with one O tortoiseshell. |
| `genes.O.allele.o` | el gen sigue apagado: sin naranja. | the gene stays silent: no orange. |

**A**, *ASIP* (sources: R3, research 10.3, 9.1):

| key | es | en |
|---|---|---|
| `genes.A.molecular` | Una pequeña proteína del folículo que, mientras crece el pelo, bloquea un momento la señal del pigmento negro, y así cada pelo tiene una banda amarilla. | A small protein of the hair follicle that, while the hair grows, briefly blocks the signal for black pigment, so each hair gets a yellow band. |
| `genes.A.allele.A` | pelos con bandas (agutí), y el dibujo atigrado se ve. Domina sobre {a}. | banded (agouti) hairs, and the tabby pattern shows. Dominant over {a}. |
| `genes.A.allele.a` | faltan dos bases y la proteína no funciona: con dos copias, el pelaje es liso y el dibujo se oculta, salvo en lo naranja. | two bases are missing and the protein does not work: with two copies the coat is solid and the pattern hidden, except on orange. |

**B**, *TYRP1* (sources: R7, R9, research 10.4):

| key | es | en |
|---|---|---|
| `genes.B.molecular` | Una enzima del gránulo de pigmento que solo actúa en el pigmento negro, la eumelanina; el rojo no cambia. | An enzyme of the pigment granule that acts on black pigment, eumelanin, only; red is unchanged. |
| `genes.B.allele.B` | negro. Domina sobre {b} y {bl}. | black. Dominant over {b} and {bl}. |
| `genes.B.allele.b` | un cambio en el corte del ARN rebaja la enzima: marrón chocolate. Domina sobre {bl}. | a splicing change lowers the enzyme: chocolate brown. Dominant over {bl}. |
| `genes.B.allele.bl` | un codón de parada elimina la enzima: canela, un marrón claro. | a stop codon removes the enzyme: cinnamon, a light brown. |

**C**, *TYR* (sources: R6, R7, R8, research 10.5, table 2.2):

| key | es | en |
|---|---|---|
| `genes.C.molecular` | La tirosinasa, la enzima que inicia todo pigmento, el negro y el rojo. | Tyrosinase, the enzyme that starts every pigment, black and red. |
| `genes.C.allele.C` | color completo. | full colour. |
| `genes.C.allele.cb` | cambia un aminoácido y la enzima rinde menos: sepia (birmano), el cuerpo algo más pálido que las puntas y los ojos dorados. Con {cs} da el mink, de ojos aguamarina. | one amino acid changes and the enzyme works less: sepia (Burmese), the body a little paler than the points, gold eyes. With {cs} it gives mink, with aqua eyes. |
| `genes.C.allele.cs` | cambia un aminoácido y la enzima falla a la temperatura del cuerpo, así que solo se oscurecen las puntas, más frías: siamés, de ojos azules. | one amino acid changes and the enzyme fails at body temperature, so only the cooler points darken: Siamese, with blue eyes. |
| `genes.C.allele.c` | la enzima se pierde: albino, blanco con ojos azul pálido. | the enzyme is lost: albino, white with pale blue eyes. |

**D**, *MLPH* (sources: R10, research 10.6, 9.7):

| key | es | en |
|---|---|---|
| `genes.D.molecular` | La melanofilina lleva los gránulos de pigmento a las puntas de la célula de pigmento, desde donde pasan al pelo. | Melanophilin carries the pigment granules to the tips of the pigment cell, from where they pass into the hair. |
| `genes.D.allele.D` | color denso. | dense colour. |
| `genes.D.allele.d` | una base menos rompe la proteína: con dos copias el pigmento llega al pelo en grumos y el pelaje se ve más claro; el negro pasa a azul y el rojo a crema. | one base fewer breaks the protein: with two copies the pigment reaches the hair in clumps and the coat looks paler; black becomes blue, red becomes cream. |

**I**, gene unknown (sources: R11, R12, research 10.7):

| key | es | en |
|---|---|---|
| `genes.I.molecular` | No se conoce su gen molecular: está situado en una región del cromosoma D2, sin identificar. El plateado es un gen mendeliano que solo conocemos por cómo se hereda. | Its molecular gene is not known: it lies in a region of chromosome D2, not yet identified. Silver is a Mendelian gene known only by how it is inherited. |
| `genes.I.allele.I` | plateado: el pelo pierde casi todo el pigmento rojo-amarillo y el fondo queda casi blanco (atigrado plateado, humo, cameo). Dominante, según los criadores. | silver: the hair loses most of its red-yellow pigment and the ground turns near white (silver tabby, smoke, cameo). Dominant, by breeders' records. |
| `genes.I.allele.i` | fondo de color normal. | normal ground colour. |

**T**, *LVRN* (sources: R13, research 10.8):

| key | es | en |
|---|---|---|
| `genes.T.molecular` | La laeverina, una proteína de membrana que, en la piel del feto, ayuda a fijar dónde irán las rayas oscuras. | Laeverin, a membrane protein that, in the skin of the fetus, helps set where the dark stripes will be. |
| `genes.T.allele.TM` | rayado: rayas estrechas y paralelas. Domina sobre {tb}. | mackerel: narrow, parallel stripes. Dominant over {tb}. |
| `genes.T.allele.tb` | clásico: remolinos anchos y una diana en el costado. Tres cambios distintos del ADN rompen la proteína; aquí son un solo alelo. | classic (blotched): broad swirls and a bullseye on the flank. Three different DNA changes break the protein; here they are one allele. |

**Ti**, *DKK4* (sources: R14, R15, research 10.9):

| key | es | en |
|---|---|---|
| `genes.Ti.molecular` | Una proteína que, en la piel del feto, da forma a las zonas que harán pelo oscuro. | A protein that, in the skin of the fetus, shapes the areas that will make dark hair. |
| `genes.Ti.allele.TiA` | <en>ticked</en>: el cuerpo sin rayas, cada pelo con bandas; con una sola copia quedan barras en patas y cola. Dos cambios del ADN, un solo alelo aquí. | ticked: the body without stripes, every hair banded; with one copy, bars stay on the legs and tail. Two DNA changes, one allele here. |
| `genes.Ti.allele.Tiwt` | el dibujo es el que fija el locus T. | the pattern is the one the T locus sets. |

**Sp**, gene unknown (sources: R16, research 10.10, 1.2):

| key | es | en |
|---|---|---|
| `genes.Sp.molecular` | No se conoce su gen molecular, ni siquiera dónde está, y quizá sean varios genes. Este constructor lo trata como un solo factor dominante: es una suposición. | Its molecular gene is not known, nor where it lies, and it may be several genes. This builder treats it as one dominant factor: an assumption. |
| `genes.Sp.allele.Sp` | motas: las rayas del atigrado se rompen en manchas. | spots: the mackerel stripes break into spots. |
| `genes.Sp.allele.sp` | las rayas siguen siendo rayas. | the stripes stay stripes. |

**KIT**, *KIT* (sources: R17, R20, research 10.11, 4.1, 4.5):

| key | es | en |
|---|---|---|
| `genes.KIT.molecular` | Un receptor que los precursores de las células de pigmento necesitan para sobrevivir mientras viajan hasta la piel; donde no llegan, el pelo es blanco. | A receptor that the precursors of pigment cells need to survive while they travel to the skin; where they do not arrive, the hair is white. |
| `genes.KIT.allele.W` | un trozo corto de un retrovirus insertado en un intrón: todo blanco, con ojos azules y sordera más frecuentes. Domina sobre los demás. | a short piece of a retrovirus inserted in an intron: all white, with blue eyes and deafness more frequent. Dominant over the others. |
| `genes.KIT.allele.S` | el retrovirus entero, en el mismo sitio: manchas blancas, algo de blanco con una copia y mucho con dos, con mucho solapamiento. | the whole retrovirus, at the same place: white spotting, some white with one copy and much with two, with wide overlap. |
| `genes.KIT.allele.wwt` | sin blanco. | no white. |
| `genes.KIT.allele.wg` | cambian dos aminoácidos: solo las patas blancas (guantes), con dos copias. | two amino acids change: white paws only (gloves), with two copies. |

**L**, *FGF5* (sources: R21, R22, R23, research 10.12):

| key | es | en |
|---|---|---|
| `genes.L.molecular` | Un factor de crecimiento que pone fin a la fase en que crece el pelo; sin él, el pelo crece más. | A growth factor that ends the phase in which the hair grows; without it, the hair grows longer. |
| `genes.L.allele.L` | pelo corto. Domina sobre {l}. | short hair. Dominant over {l}. |
| `genes.L.allele.l` | pelo largo con dos copias. En los gatos de pelo largo hay cinco cambios distintos del ADN; aquí son un solo alelo: el gen mendeliano es la variación, no la secuencia. | long hair with two copies. Long-haired cats carry five different DNA changes; here they are one allele: the Mendelian gene is the variation, not the sequence. |

What the research marks UNVERIFIED is left out of these lines or said as
an assumption: the mechanism of W and S, the effect of w<sup>g</sup>,
that every combination of the t<sup>b</sup> or l variants behaves as one
allele, and the inheritance of Sp (research, section 10.14). The lines
that say "one allele here" state what the app does, not a finding.

## 3. How it is verified

The data test, in Vitest under node, beside the other texts:
- every entry has both languages, the same placeholders and tags (but
  `<en>`), and sources that exist in `sources.json`;
- for every locus of `LOCI` there are `genes.<locus>.molecular` and one
  `genes.<locus>.allele.<id>` for each allele of `ALLELES`, and no
  other;
- every `status` of `loci.json` has its `genes.status.<status>`;
- a placeholder in an allele line names an allele of the same locus.

## 4. Not in this spec

- The gene pages themselves: the accessions, the coordinates, the DNA
  change of each variant and the drawings of the genotype classes
  (research, section 10.13), a later piece.
- The words of the editor: `genotype-editor.md`, section 4.
