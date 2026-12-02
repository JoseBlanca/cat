# Data spec: the texts of the genes, `src/data/i18n/genes.json` and `genePages.json`

`genes.json` holds, for every locus of v1, a few lines on its gene and
on each allele the app offers, in Spanish and in English, each with its
sources. The builder's gene panel reads it now
([`docs/specs/ui/genotype-editor.md`](../ui/genotype-editor.md), section
7), and the gene pages of a later piece will read the same entries, so
that a sentence about a gene is written once.

**Split on 1 December 2026, during phase 7 of the builder, for its
download budget**: the entries that only the gene pages read moved to
`src/data/i18n/genePages.json`, which the builder does not load
(section 4). They were 2.05 KB gzipped of the builder's first load,
which was then 1.13 KB over its budget of 200 KB (`docs/architecture.md`,
section 14). Their keys and texts did not change.

Written on 1 December 2026. State: **revised and approved by the owner**, 1 December 2026, after the owner saw phase 6, with "(assumed)" on
the summary lines that rest on an assumption (I, Sp, and S with
w<sup>g</sup>), as the owner asked: the panel is
a summary, and what it no longer shows is kept here for the gene pages
(section 4). Before, approved by the owner the same day, after a
spec-reviewer and a first-reader who read the texts as a
secondary-school student. It
follows `.claude/skills/coding/i18n.md` (both languages in each entry,
the sources beside them, the tags `<gene>`, `<sup>`, `<em>` and `<en>`)
and `.claude/skills/coding/core.md` ("Sources"). Technical words are
named by `{term:id}` and glossed from the glossary,
[`glossary.md`](glossary.md). The facts come from the research, section
10 (molecular data per locus, read from NCBI, Ensembl, UniProt and OMIA
on 1 December 2026), and sections 1, 2 and 9. The gene symbol and the
chromosome come from `src/data/loci.json`, not from here.

## 1. The format

One JSON object. Each key names one text; each value is an entry of
`i18n.md`: `es`, `en`, and `sources`, the ids of `sources.json` and the
sections of the research. Keys:

| key | text |
|---|---|
| `genes.panel.heading` | the heading of the panel |
| `genes.panel.intro` | the two meanings of "gene", shown before the user is on a locus |
| `genes.panel.howTo` | how to fill the panel |
| `genes.panel.thisCat` | "This cat: {genotype}" |
| `genes.panel.carried`, `.carriedHidden` | the mark of an allele the cat carries, when it shows and when it is hidden |
| `genes.editorHint` | the visible line above the editor, `{change} {where}`; it describes the editor's group |
| `genes.editorHint.click`, `.tap` | how to change an allele: `.tap` on a narrow screen and on a touch screen, `.click` with the arrow keys elsewhere (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles) |
| `genes.editorHint.wide`, `.narrow` | where the explanation is, by the width; `{info}` is the info buttons' ⓘ icon, drawn in the line (since 1 December 2026, after the reviews of the live builder; how to change an allele added on 1 December 2026, decided by the session within the owner's delegation, when the menus became toggles, in place of an icon on each toggle) |
| `genes.editorHint.button` | the words a screen reader reads for that icon, the beginning of the buttons' names |
| `genes.panel.locus` | the summary's heading, "Locus {locus}" |
| `genes.info` | the name of a row's info button, with `{locus}` |
| `genes.<locus>.molecular` | the summary's one line on what the gene does |
| `genes.<locus>.allele.<id>.looks` | the summary's one short line per allele: what the cat looks like |
| `genes.status.<status>` | gene pages: what is known of a locus, for each `status` of `loci.json` |
| `genes.line.known`, `.mappedOnly`, `.unknown` | gene pages: the gene line, with `{gene}` and `{chromosome}` from `loci.json` |
| `genes.<locus>.allele.<id>.dominance` | gene pages: the allele's dominance, and its uncertainty |
| `genes.<locus>.allele.<id>.dna` | gene pages: the change in the DNA; absent for the wild type |

`<id>` is the allele's id in `loci.ts`, `bl`, `wwt`. A key built from an
id is typed from the union of the ids, so a locus or an allele added
without its text fails the type check and the data test: the records
of `genes.json` and `genetics.json` that the summary and the editor
read are typed with every key built from the ids, in `GeneSummary.tsx`
and `src/ui/text/texts.ts`, and deleting one text, `genes.Sp.allele.sp.looks`
or `allele.C.cs.name`, was seen to fail `tsc` (checked by the session
after the reviews of the live builder, 1 December 2026, when the claim
had held for the data test alone). An allele line
does not begin with its own symbol: the summary draws it by
`AlleleSymbol` first. Another allele named in a line is a placeholder,
`{cs}`, drawn the same way, never written by hand.

**The sources** to cite, which `src/data/sources.json` gains with them
when this is built (research, References): R75, NCBI Gene and RefSeq;
R76, Ensembl; R77, UniProt, whose function comments the molecular lines
follow; R78, OMIA's variant tables; R79, OMIA's silver pages; R80,
Turner and Robinson 1980, the dominance of silver.

## 2. The words

The Spanish is written for a Spanish-speaking student, with "tú" where
the text speaks to the reader; it is not a translation of the English.
The summary reads two kinds of entry: `.molecular`, one line on what
the gene does, and `.looks`, one short line per allele in plain words
on what the cat looks like. The `.looks` line of a recessive allele begins
"With two copies" / "Con dos copias" (adding the allele it is also
seen with, "or with {bl}"), so that a student does not expect it to
show in one copy. The `.dominance` and `.dna` entries, and the
status and gene lines, are for the gene pages (section 4). A
`.dominance` line says it in one of two forms, the same at every locus:
"It is {term:dominant} over …" / "Es {term:dominant} sobre …", or "It
shows only with two copies: it is {term:recessive}." / "Solo se nota
con dos copias: es {term:recessive}."; O, Ti<sup>A</sup> and S say
theirs in their own words, below. The sources are given per
locus; every entry of that locus carries them.

**The panel:**

| key | es | en |
|---|---|---|
| `genes.panel.heading` | Sobre el gen | About the gene |
| `genes.panel.intro` | «Gen» quiere decir dos cosas. El gen molecular es un trozo de ADN en un sitio de un cromosoma, que se puede leer en un solo gato. El gen mendeliano es la {term:mendelianVariation}: lo vemos porque unos gatos difieren de otros y la diferencia se hereda en proporciones previsibles. | "Gene" means two things. The molecular gene is a stretch of DNA at one place on one chromosome, which can be read in a single cat. The Mendelian gene is {term:mendelianVariation}: we see it because some cats differ from others, and the difference is inherited in predictable proportions. |
| `genes.panel.howTo` | Elige un alelo, o ve a un {term:locus} del editor, para leer aquí sobre su gen. | Choose an allele, or move to a {term:locus} in the editor, to read about its gene here. |
| `genes.panel.thisCat` | Este gato: {genotype} | This cat: {genotype} |
| `genes.panel.carried` | en este gato | in this cat |
| `genes.panel.carriedHidden` | en este gato, oculto | in this cat, hidden |
| `genes.panel.twoReasons` | Blanco por dos razones: sin células de pigmento (KIT) y sin enzima (TYR). | White for two reasons: no pigment cells (KIT) and no enzyme (TYR). |
| `genes.editorHint` | {change} {where} | {change} {where} |
| `genes.editorHint.click` | Pulsa un alelo, o usa las flechas del teclado, para cambiarlo; | Click an allele, or use the arrow keys, to change it; |
| `genes.editorHint.tap` | Toca o pulsa un alelo para cambiarlo; | Tap or click an allele to change it; |
| `genes.editorHint.wide` | el botón {info} explica su gen en el panel. | the {info} button explains its gene in the panel. |
| `genes.editorHint.narrow` | el botón {info} explica su gen debajo de la fila. | the {info} button explains its gene under the row. |
| `genes.editorHint.button` | «Sobre el locus…» | “About locus…” |
| `genes.panel.locus` | Locus {locus} | Locus {locus} |
| `genes.info` | Sobre el locus {locus} | About locus {locus} |
| `genes.status.geneAndVariant` | gen y variante conocidos | gene and variant known |
| `genes.status.gene` | gen conocido | gene known |
| `genes.status.mappedOnly` | situado en un cromosoma, gen desconocido | mapped to a chromosome, gene unknown |
| `genes.status.unknown` | gen y posición desconocidos | gene and location unknown |
| `genes.line.known` | Gen <gene>{gene}</gene>, cromosoma {chromosome} | Gene <gene>{gene}</gene>, chromosome {chromosome} |
| `genes.line.mappedOnly` | Gen desconocido; situado en el cromosoma {chromosome} | Gene unknown; mapped to chromosome {chromosome} |
| `genes.line.unknown` | Gen desconocido, y sin situar en ningún cromosoma | Gene unknown, and not mapped to any chromosome |

`genes.info` and `genes.panel.locus` take the locus's label, which
since the owner's amendment of 1 December 2026 has no word "Locus",
"A (agouti)" (`genotype-editor.md`, amendment B); they put the word
back, "Sobre el locus A (agutí)", "About locus A (agouti)", "Locus A
(agouti)". The panel's entries that state no fact, its heading and the
words around the summary, cite research 10.1, the frame of the panel,
so that every entry of the file names its sources; `genes.panel.twoReasons` states a fact and cites research 2.1 and 11.3, with R8 and R17. Source of the intro: research, section 10.1, in the frame the
owner gave on 1 December 2026.

**O**, *ARHGAP36* (sources: R1, R2, R77, research 10.2, 4.2):

| key | es | en |
|---|---|---|
| `genes.O.molecular` | Su proteína frena la señal que hace que una {term:pigmentCell} fabrique {term:eumelanin}. En esas células está normalmente apagado. | Its protein dampens the signal that makes a {term:pigmentCell} produce {term:eumelanin}. In those cells the gene is normally silent. |
| `genes.O.allele.O.looks` | Naranja; con o en el otro X, carey. | Orange; with o on the other X, tortoiseshell. |
| `genes.O.allele.O.dominance` | Un gato que lleva O en todos sus cromosomas X es naranja; uno con O en un X y o en el otro es carey, también un macho XXY. | A cat with O on every X chromosome it has is orange; one with O on one X and o on the other is tortoiseshell, an XXY male included. |
| `genes.O.allele.O.dna` | Una {term:deletion} de unas 5000 {term:base:plural} enciende el gen en las {term:pigmentCell:plural}, que entonces solo fabrican {term:phaeomelanin}. | A {term:deletion} of about 5,000 {term:base:plural} switches the gene on in {term:pigmentCell:plural}, which then make only {term:phaeomelanin}. |
| `genes.O.allele.o.looks` | Sin naranja. | Not orange. |

O is on the X chromosome, so its dominance is said by the number of X
in its `.dominance` line, and not by the two forms above.

**A**, *ASIP* (sources: R3, R77, research 10.3, 9.1):

| key | es | en |
|---|---|---|
| `genes.A.molecular` | Una pequeña proteína del {term:follicle} que, mientras crece el pelo, bloquea un momento la señal de la {term:eumelanin}, y así cada pelo tiene una banda amarilla. | A small protein of the {term:follicle} that, while the hair grows, briefly blocks the signal for {term:eumelanin}, so each hair gets a yellow band. |
| `genes.A.allele.A.looks` | Pelos con bandas: el dibujo atigrado se ve. | Banded hairs: the tabby pattern shows. |
| `genes.A.allele.A.dominance` | Es {term:dominant} sobre {a}. | It is {term:dominant} over {a}. |
| `genes.A.allele.a.looks` | Con dos copias: color liso, sin dibujo, salvo en lo naranja. | With two copies: solid colour, no pattern, except on orange. |
| `genes.A.allele.a.dominance` | Solo se nota con dos copias: es {term:recessive}. | It shows only with two copies: it is {term:recessive}. |
| `genes.A.allele.a.dna` | Faltan dos {term:base:plural} y la proteína queda rota. | Two {term:base:plural} are missing, and the protein is broken. |

**B**, *TYRP1* (sources: R7, R9, R77, research 10.4):

| key | es | en |
|---|---|---|
| `genes.B.molecular` | Una {term:enzyme} del gránulo de pigmento que solo actúa sobre la {term:eumelanin}; la {term:phaeomelanin} no cambia. | An {term:enzyme} of the pigment granule that works on {term:eumelanin} only; {term:phaeomelanin} is unchanged. |
| `genes.B.allele.B.looks` | Negro. | Black. |
| `genes.B.allele.B.dominance` | Es {term:dominant} sobre {b} y {bl}. | It is {term:dominant} over {b} and {bl}. |
| `genes.B.allele.b.looks` | Con dos copias, o con {bl}: marrón chocolate. | With two copies, or with {bl}: chocolate brown. |
| `genes.B.allele.b.dominance` | Es {term:dominant} sobre {bl}. | It is {term:dominant} over {bl}. |
| `genes.B.allele.b.dna` | Un cambio en el {term:splicing} deja menos {term:enzyme} útil. | A change in {term:splicing} leaves less working {term:enzyme}. |
| `genes.B.allele.bl.looks` | Con dos copias: canela, un marrón claro. | With two copies: cinnamon, a light brown. |
| `genes.B.allele.bl.dominance` | Solo se nota con dos copias: es {term:recessive}. | It shows only with two copies: it is {term:recessive}. |
| `genes.B.allele.bl.dna` | Un {term:stopCodon} corta la proteína antes de tiempo: no queda {term:enzyme}. | A {term:stopCodon} ends the protein early: no {term:enzyme} is left. |

**C**, *TYR* (sources: R6, R7, R8, R77, research 10.5, table 2.2):

| key | es | en |
|---|---|---|
| `genes.C.molecular` | La {term:enzyme} {term:tyrosinase}, que empieza la fabricación de todo pigmento, el negro y el rojo. | The {term:enzyme} {term:tyrosinase}, which starts the making of every pigment, black and red. |
| `genes.C.allele.C.looks` | Color completo. | Full colour. |
| `genes.C.allele.C.dominance` | Es {term:dominant} sobre los otros tres. | It is {term:dominant} over the other three. |
| `genes.C.allele.cb.looks` | Con dos copias, o con {c}, sepia (burmés): cuerpo algo más pálido que las {term:points}, ojos dorados; con {cs}, {term:mink}. | With two copies, or with {c}, sepia (Burmese): body a little paler than the {term:points}, gold eyes; with {cs}, {term:mink}. |
| `genes.C.allele.cb.dominance` | Es {term:dominant} sobre {c}, aunque no se ha comprobado que con {c} se vea igual que con dos copias. | It is {term:dominant} over {c}, though that it looks the same with {c} as with two copies has not been checked. |
| `genes.C.allele.cb.dna` | Cambia un {term:aminoAcid} y la {term:enzyme} rinde menos. | One {term:aminoAcid} changes, and the {term:enzyme} works less. |
| `genes.C.allele.cs.looks` | Con dos copias, o con {c}, siamés: cuerpo pálido, {term:points} oscuras, ojos azules. | With two copies, or with {c}, Siamese: pale body, dark {term:points}, blue eyes. |
| `genes.C.allele.cs.dominance` | Es {term:dominant} sobre {c}, aunque no se ha comprobado que con {c} se vea igual que con dos copias. | It is {term:dominant} over {c}, though that it looks the same with {c} as with two copies has not been checked. |
| `genes.C.allele.cs.dna` | Cambia un {term:aminoAcid} y la {term:enzyme} falla a la temperatura del cuerpo; solo se oscurecen las partes más frías. | One {term:aminoAcid} changes, and the {term:enzyme} fails at body temperature; only the cooler parts darken. |
| `genes.C.allele.c.looks` | Con dos copias: albino, blanco, con ojos azul pálido. | With two copies: albino, white, with pale blue eyes. |
| `genes.C.allele.c.dominance` | Solo se nota con dos copias: es {term:recessive}. | It shows only with two copies: it is {term:recessive}. |
| `genes.C.allele.c.dna` | Falta una {term:base} y la {term:enzyme} se pierde. | One {term:base} is missing, and the {term:enzyme} is lost. |

In Spanish the Burmese is "burmés"; until 1 December 2026 these lines
said "sepia (birmano)", which reads as the Birman. Corrected by the
session within the owner's delegation, with the gene pages
(`gene-pages.md`, Open 6); `genes.json` and `genetics.json` change with
the code.

**D**, *MLPH* (sources: R10, R77, research 10.6, 9.7):

| key | es | en |
|---|---|---|
| `genes.D.molecular` | La melanofilina une los gránulos de pigmento al motor que los lleva a los extremos de la {term:pigmentCell}, desde donde pasan al pelo. | Melanophilin links the pigment granules to the motor that carries them to the tips of the {term:pigmentCell}, from where they pass into the hair. |
| `genes.D.allele.D.looks` | Color denso. | Dense colour. |
| `genes.D.allele.D.dominance` | Es {term:dominant} sobre {d}. | It is {term:dominant} over {d}. |
| `genes.D.allele.d.looks` | Con dos copias: diluido; el negro pasa a azul (un gris), el rojo a crema. | With two copies: dilute; black becomes blue (a grey), red becomes cream. |
| `genes.D.allele.d.dominance` | Solo se nota con dos copias: es {term:recessive}. | It shows only with two copies: it is {term:recessive}. |
| `genes.D.allele.d.dna` | Falta una {term:base}, la proteína queda rota y el pigmento llega al pelo en grumos. | One {term:base} is missing, the protein is broken, and the pigment reaches the hair in clumps. |

**I**, gene unknown (sources: R11, R12, R79, R80, research 10.7, 9.5):

| key | es | en |
|---|---|---|
| `genes.I.molecular` | No se conoce su gen molecular: solo como variación mendeliana, por cómo se hereda. | Its molecular gene is not known: it is known only as Mendelian variation, by how it is inherited. |
| `genes.I.allele.I.looks` | Plateado (dominante, supuesto): fondo casi blanco; en un gato liso, humo. | Silver (dominant, assumed): a near-white ground; on a solid cat, smoke. |
| `genes.I.allele.I.dominance` | La literatura clásica y un laboratorio comercial lo describen como {term:dominant} sobre {i}; ningún artículo actual lo ha confirmado. | The classical literature and a commercial laboratory describe it as {term:dominant} over {i}; no current paper has confirmed it. |
| `genes.I.allele.I.dna` | El cambio que usa un test comercial no se ha publicado. Frena el pigmento del pelo, más la {term:phaeomelanin} que la {term:eumelanin}. | The change used by a commercial test has not been published. It suppresses pigment in the hair, the {term:phaeomelanin} more than the {term:eumelanin}. |
| `genes.I.allele.i.looks` | Con dos copias: fondo de color normal. | With two copies: normal ground colour. |

That I is dominant rests on Turner and Robinson 1980 [R80], a paper in
the *Journal of Heredity* cited through OMIA and not read here, and on
the page of a commercial laboratory; the research marks a current
published source UNVERIFIED (section 10.14), so the line says "no
current paper has confirmed it".

**T**, *LVRN* (sources: R13, R77, research 10.8):

| key | es | en |
|---|---|---|
| `genes.T.molecular` | La laeverina, una {term:membraneProtein} que, en la piel del feto, ayuda a fijar dónde irán las rayas oscuras. | Laeverin, a {term:membraneProtein} that, in the skin of the fetus, helps set where the dark stripes will be. |
| `genes.T.allele.TM.looks` | Rayado (<en>mackerel</en>): rayas estrechas y paralelas. | Mackerel: narrow, parallel stripes. |
| `genes.T.allele.TM.dominance` | Es {term:dominant} sobre {tb}. | It is {term:dominant} over {tb}. |
| `genes.T.allele.tb.looks` | Con dos copias: clásico (<en>blotched</en>), remolinos anchos y una diana en el costado. | With two copies: classic (blotched), broad swirls and a bullseye on the flank. |
| `genes.T.allele.tb.dominance` | Solo se nota con dos copias: es {term:recessive}. | It shows only with two copies: it is {term:recessive}. |
| `genes.T.allele.tb.dna` | Tres cambios distintos del ADN rompen la proteína; aquí son un solo {term:allele}. | Three different changes in the DNA break the protein; here they are one {term:allele}. |

**Ti**, *DKK4* (sources: R14, R15, R77, research 10.9):

| key | es | en |
|---|---|---|
| `genes.Ti.molecular` | Una proteína que, en la piel del feto, da forma a las zonas que harán pelo oscuro. | A protein that, in the skin of the fetus, shapes the areas that will make dark hair. |
| `genes.Ti.allele.TiA.looks` | Abisinio ({term:ticked}): pelos con bandas, sin rayas en el cuerpo. | Abyssinian ({term:ticked}): banded hairs, no stripes on the body. |
| `genes.Ti.allele.TiA.dominance` | Con una sola copia quedan barras finas en patas y cola; con dos, el cuerpo queda del todo sin rayas. | With one copy, thin bars stay on the legs and tail; with two, the body has no stripes at all. |
| `genes.Ti.allele.TiA.dna` | Cambia un {term:aminoAcid}; se conocen dos cambios distintos, que aquí son un solo {term:allele}. | One {term:aminoAcid} changes; two different changes are known, which here are one {term:allele}. |
| `genes.Ti.allele.Tiwt.looks` | Sin <en>ticked</en>: el dibujo lo fija el {term:locus} T. | Not ticked: the T {term:locus} sets the pattern. |

Ti<sup>A</sup> is semidominant (research 1.2, Ti), so its line says what
one copy and two copies give, not one of the two forms. S is exempt in
the same way: it is incompletely dominant over w<sup>+</sup> (research
1.2 and 10.11).

The c<sup>b</sup> and c<sup>s</sup> `.dominance` lines carry the research's mark:
that c<sup>b</sup>/c and c<sup>s</sup>/c look like the homozygotes is
UNVERIFIED (research, table 2.2 and section 10.14).

**Sp**, gene unknown (sources: R16, research 10.10, 1.2):

| key | es | en |
|---|---|---|
| `genes.Sp.molecular` | No se conoce su gen molecular: solo como variación mendeliana, por cómo se hereda; quizá sean varios genes, y aquí se trata como uno solo, una suposición. | Its molecular gene is not known: it is known only as Mendelian variation, by how it is inherited; it may be several genes, and here it is treated as one, an assumption. |
| `genes.Sp.allele.Sp.looks` | Moteado (dominante, supuesto): las rayas del atigrado rayado se rompen en manchas. | Spotted (dominant, assumed): the mackerel stripes break into spots. |
| `genes.Sp.allele.Sp.dominance` | Se supone {term:dominant} sobre {sp}. | It is assumed to be {term:dominant} over {sp}. |
| `genes.Sp.allele.sp.looks` | Con dos copias: sin moteado; las rayas siguen siendo rayas. | With two copies: not spotted; the stripes stay stripes. |

**KIT**, *KIT* (sources: R17, R20, R77, research 10.11, 4.1, 4.5):

| key | es | en |
|---|---|---|
| `genes.KIT.molecular` | Un receptor que las {term:pigmentCell:plural} jóvenes necesitan para sobrevivir mientras viajan hasta la piel; donde no llegan, el pelo es blanco. | A receptor that young {term:pigmentCell:plural} need to survive while they travel to the skin; where they do not arrive, the hair is white. |
| `genes.KIT.allele.W.looks` | Todo blanco; ojos azules y sordera más frecuentes. | All white; blue eyes and deafness more frequent. |
| `genes.KIT.allele.W.dominance` | Es {term:dominant} sobre los otros tres. | It is {term:dominant} over the other three. |
| `genes.KIT.allele.W.dna` | Un trozo corto de un {term:retrovirus} antiguo está insertado en un {term:intron} del gen. | A short piece of an old {term:retrovirus} sits in an {term:intron} of the gene. |
| `genes.KIT.allele.S.looks` | Manchas blancas: algo de blanco con una copia, mucho con dos; con {wg}, como con {wwt} (supuesto). | White spotting: some white with one copy, much with two; with {wg}, as with {wwt} (assumed). |
| `genes.KIT.allele.S.dominance` | Con {term:incompleteDominance} sobre {wwt}, y mucho solapamiento entre una copia y dos. Se supone que domina sobre {wg}. | Incompletely dominant over {wwt} ({term:incompleteDominance}), with wide overlap between one copy and two. It is assumed to be dominant over {wg}. |
| `genes.KIT.allele.S.dna` | El {term:retrovirus} entero, en el mismo sitio. | The whole {term:retrovirus}, at the same place. |
| `genes.KIT.allele.wwt.looks` | Sin blanco. | No white. |
| `genes.KIT.allele.wwt.dominance` | Es {term:dominant} sobre {wg}. | It is {term:dominant} over {wg}. |
| `genes.KIT.allele.wg.looks` | Con dos copias: solo las patas blancas (guantes). | With two copies: white paws only (gloves). |
| `genes.KIT.allele.wg.dominance` | Solo se nota con dos copias: es {term:recessive}. | It shows only with two copies: it is {term:recessive}. |
| `genes.KIT.allele.wg.dna` | Cambian dos {term:aminoAcid:plural}. | Two {term:aminoAcid:plural} change. |

**L**, *FGF5* (sources: R21, R22, R23, R77, research 10.12):

| key | es | en |
|---|---|---|
| `genes.L.molecular` | Un {term:growthFactor} que pone fin a la {term:anagen}, la fase en que crece el pelo; sin él, el pelo crece más. | A {term:growthFactor} that ends {term:anagen}, the phase in which the hair grows; without it, the hair grows longer. |
| `genes.L.allele.L.looks` | Pelo corto. | Short hair. |
| `genes.L.allele.L.dominance` | Es {term:dominant} sobre {l}. | It is {term:dominant} over {l}. |
| `genes.L.allele.l.looks` | Con dos copias: pelo largo. | With two copies: long hair. |
| `genes.L.allele.l.dominance` | Solo se nota con dos copias: es {term:recessive}. | It shows only with two copies: it is {term:recessive}. |
| `genes.L.allele.l.dna` | Se han encontrado cinco cambios distintos del ADN en gatos de pelo largo; aquí son un solo {term:allele}: el gen mendeliano es la variación, no la secuencia. | Five different changes in the DNA have been found in long-haired cats; here they are one {term:allele}: the Mendelian gene is the variation, not the sequence. |

What the research marks UNVERIFIED is left out of these lines or said as
an assumption: the mechanism of W and S, the effect of w<sup>g</sup>,
that every combination of the t<sup>b</sup> or l variants behaves as one
allele, the dominance of I and of S over w<sup>g</sup>, and the
inheritance of Sp (research, section 10.14). A line that says "here they
are one allele" states what the app does, not a finding.

## 3. How it is verified

The data test, in Vitest under node:
- every entry has both languages, the same placeholders and tags (but
  `<en>`), and sources that exist in `sources.json`, R75 to R80 among
  them;
- for every locus of `LOCI` there is `genes.<locus>.molecular`; for each
  allele of `ALLELES`, `.looks`; `.dominance` where the tables give one;
  and `.dna` for every allele but the
  wild type of `loci.json`, except at a locus whose `status` is
  `unknown`, Sp, where no change of the DNA is known and the table
  above gives none (found when the test was written, 1 December 2026);
  and no other key under `genes.<locus>`;
- every `status` of `loci.json` has its `genes.status.<status>`;
- an allele placeholder in a line names an allele of the same locus;
  every `{term:…}` exists in the glossary (`glossary.md`).

## 4. For the gene pages

The summary of the builder shows `.molecular` and `.looks` only
(decided by the owner on 1 December 2026, after seeing phase 6). These
entries are kept, written and checked, in `genePages.json`, a file the
builder does not import, so that they are not in its download, for the
gene pages of a later piece, which state them with their explanation:
- `genes.status.<status>` and `genes.line.*`: what is known of a locus,
  and its chromosome and location;
- `genes.<locus>.allele.<id>.dominance`: the dominance of each allele,
  with its uncertainty (the assumed dominance of Sp and of S over
  w<sup>g</sup>, the unconfirmed dominance of I, the unchecked
  c<sup>b</sup>/c and c<sup>s</sup>/c);
- `genes.<locus>.allele.<id>.dna`: the change in the DNA;
- the editor's former notes, `genotypeEditor.dominanceAssumed` and
  `.pairAssumed` (`genotype-editor.md`, section 4).

## 5. Not in this spec

- The gene pages themselves: the accessions, the coordinates, the DNA
  change of each variant and the drawings of the genotype classes
  (research, section 10.13), a later piece.
- The words of the editor: `genotype-editor.md`, section 4.
