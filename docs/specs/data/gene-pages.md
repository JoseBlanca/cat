# Data spec: the content of the gene pages

What each gene page reads: for every locus, the molecular gene and its
place, the alleles with their changes in the DNA, why one allele is
dominant over another, the interactions with other loci, and the cats
to draw, with every text in Spanish and in English, its sources, and a
mark of how sure it is. The screen that shows it is
[`docs/specs/apps/genes/page.md`](../apps/genes/page.md).

Written on 1 December 2026. State: **approved by the owner on 2
December 2026**, every point of section 8 as recommended, amended
the same day after the code review (Decisions 14 and 15, the mark
`suggested`, C on a/a, the Ta<sup>as</sup> row, the marks of the
location and of the line on white, the Spanish texts); revised on 1
December 2026, after a spec-reviewer, a first-reader and
an architecture-reviewer. No code yet. The facts come from
the research, [`docs/research/cat-coat-genetics-research.md`](../../research/cat-coat-genetics-research.md):
section 10, the molecular data, read from NCBI, Ensembl, UniProt and OMIA
on 1 December 2026; section 11, the mechanisms of dominance and the
interactions; and sections 1, 2, 4, 6, 9 and 12 where a statement names
them. Where the research gives no mark of certainty for a statement this
spec shows, it says so (Decision 5; the decisions are numbered on from
those of `page.md`). The page also reads, as they are, the
texts of [`genes.md`](genes.md), `genes.json` (`.molecular`, `.looks`)
and `genePages.json` (`.dominance`, `.dna`, the status and gene lines),
and the glossary, [`glossary.md`](glossary.md), which gains the terms of
section 2.

A reader of the domain spec would not expect these, which the research
corrected or added and which the pages state: the O allele is a gain of
expression in a gene found in 2025; the C locus has two albino changes
that are one allele, and a mocha allele; T, Ti and L each have several
DNA changes that are one Mendelian allele, five at L; W and S are two
insertions of one retrovirus at one site; W is dominant for the coat
and semidominant for deafness; the reference genome of the cat carries
the b allele, the M4 change of l, and, according to OMIA, the O
deletion; and I and Sp have no molecular gene.

## 1. The files

The files are read by the gene pages alone, so that the builder
downloads none of them. Each locus's page has an entry of its own
(`page.md`, the design) that imports its locus's two files and the
common ones, so that a page downloads the data of one locus:

- **`src/data/genePages/<LOCUS>.json`**, new, one per locus: its
  molecular gene and place, the alleles with their DNA changes, the
  notes under the table, the statements of what the gene does and of its
  dominance, each statement a text key with its marks, and the cats of
  its typical variation (`LocusPage`, below).
- **`src/data/i18n/genePages/<LOCUS>.json`**, new, one per locus: the
  texts of that locus, the keys `genePages.<LOCUS>.*` of section 5.
- **`src/data/genePages/interactions.json`**, new, common: the
  interactions with their cats, which a page filters by its locus.
- **`src/data/i18n/genePages.json`**, which exists, common: the texts
  of the screen spec, of sections 3 and 4, and of the interactions. Its
  keys of today stay as they are (`genes.md`, section 4); a locus's
  `.dominance` and `.dna` entries there are few and stay in it.

The format of a text entry is `i18n.md`'s: `es`, `en` and `sources`,
the ids of `sources.json` and the sections of the research. The marks
are in the structure files, beside the key of the text they qualify,
since a mark belongs to a statement as the page shows it, not to the
words. An allele id in braces, `{cs}`, is drawn in its notation, c<sup>s</sup>, as in
`genes.json`; the ids of the eleven loci are distinct, so a text may
name an allele of any locus. A genotype is two such placeholders with a
slash, `{cs}/{c}`, or one and a Y, `{O}/Y`.

### `genePages/<LOCUS>.json`

```ts
/** How sure a statement is: the research's own labels, section 3. */
type Mark = "shown" | "stated" | "review" | "inferred" | "suggested" | "analogy"
  | "proposal" | "registry" | "classical" | "assumed" | "unverified" | "computed";

/** One statement the page shows, with its marks; none for a fact read in a database. */
interface Statement {
  readonly text: GenePagesKey;
  readonly marks: readonly Mark[];
  /** The paper behind it was read in its abstract only. */
  readonly abstractOnly?: true;
}

/** One change of the DNA, as OMIA and RefSeq name it. */
interface Variant {
  readonly name: string;                   // "S59*", "M1", "C63Y"; shown when an allele has several
  readonly c: string | null;               // "XM_045038634.1:c.679G>T"; null for a change outside the transcript
  readonly g: string | null;               // "NC_058377.1:g.44022819C>A"
  readonly p: string | null;               // "p.(G227W)"; null when the protein is unchanged
  readonly kind: VariantKind;
  readonly published: string | null;       // the name it was published under, when it differs
  readonly omiaVariant: number | null;
  /** True when the reference genome carries it; null when not known. */
  readonly inReference: boolean | null;
  readonly marks: readonly Mark[];
  readonly sources: readonly SourceId[];
  /** The assembly of a g. name not on Fca126: "felCat9", O's deletion alone. */
  readonly assembly?: "felCat9";
}

type VariantKind = "regulatoryDeletion" | "regulatoryInsertion" | "distantDeletion"
  | "frameshift" | "nonsense" | "missense" | "splice" | "inFrame" | "haplotype" | "unknown";

/** A row of the allele table: an allele of the builder, or one it does not offer. */
type AlleleRow =
  | { readonly allele: AlleleId; readonly variants: readonly Variant[] }
  | { readonly allele: null; readonly key: string;  // "cm": genePages.<locus>.extra.<key>.name, .dna, .looks
      readonly symbol: AlleleSymbol; readonly variants: readonly Variant[]; readonly marks: readonly Mark[] };

type Location =
  | { readonly kind: "known"; readonly chromosome: string; readonly refseq: string;
      readonly start: number; readonly end: number; readonly strand: "+" | "-" }   // Fca126, 1-based
  | { readonly kind: "mappedOnly"; readonly marks: readonly Mark[] }   // I: genePages.I.location
  | { readonly kind: "unknown"; readonly marks: readonly Mark[] };     // Sp: genePages.Sp.location

interface MolecularGene {
  readonly symbol: string;              // "TYR"
  readonly officialName: string;        // NCBI's, in English: "tyrosinase"
  // The Spanish page shows genePages.<LOCUS>.geneName, then officialName in brackets (Decision 12).
  readonly ncbiGeneId: number;
  readonly mrna: string;                // RefSeq accession, "XM_045038634.1"
  readonly protein: string;             // "XP_044894569.1"
  readonly length: number;              // amino acids
  readonly record: "NM" | "XM";
}

interface LocusPage {
  readonly gene: MolecularGene | null;  // null for I and Sp
  readonly location: Location;
  readonly omia: readonly string[];     // phene pages, "000202-9685"
  readonly about: readonly Statement[]; // what the gene does, or what is known instead
  readonly alleles: readonly AlleleRow[];
  readonly notes: readonly Statement[];
  readonly dominance: readonly Statement[];
  /** The sentence above the cats of the typical variation: genePages.drawings.background, .backgroundO or .backgroundC. */
  readonly background: GenePagesKey;
  /** The cats of the typical variation, one per class, in order of dominance. */
  readonly variation: readonly DrawnCat[];
}

/** The file genePages/<LOCUS>.json is one LocusPage; there is one file per locus of LOCI. */
```

Whether a white cat hides a locus, which the line
`genePages.interactions.hiddenBy` says, is not written in the data: the
page asks the core, `allelesInView`, whether every allele of the locus
is hidden both in a W/w<sup>+</sup> cat and in a c/c cat, every other
locus wild type. So the line is on the pages of O, A, B, D, I, T, Ti and
Sp, and not on C, KIT and L. Its marks are in `common.json`, below. (A
field `hiddenByWhite`, a copy by hand of the core's rule, was dropped
after the architecture review of 2 December 2026.)

The symbol of a locus's gene, its chromosome and the kind of its
location agree with `loci.json`, which the builder reads; the data test
checks it.

The links are made from the ids, by the patterns of research 10.13:
NCBI Gene `https://www.ncbi.nlm.nih.gov/gene/<id>`; RefSeq
`https://www.ncbi.nlm.nih.gov/nuccore/<accession>` for an mRNA and a
chromosome, `https://www.ncbi.nlm.nih.gov/protein/<accession>` for a
protein; OMIA `https://omia.org/OMIA<phene number>/9685/`, the number
without its `-9685`.

### `genePages/interactions.json`

```ts
/** A genotype: the loci named, the rest wild type; XY when no complement is given. */
interface CatGenotype {
  readonly complement?: "XX" | "XY" | "XXY";
  readonly [locus: string]: readonly AlleleId[] | string | undefined;   // "C": ["cb", "c"]; "O": ["O"] in a male
}

interface DrawnCat {
  readonly genotype: CatGenotype;
  /** Other genotypes the drawing stands for, which give the same cat. */
  readonly also?: readonly CatGenotype[];
  readonly look: GenePagesKey;          // genePages.look.<id>
  /** The marks of the look, written after it: the W/W cat's eyes (Decision 14). */
  readonly lookMarks?: readonly Mark[];
  /** Required when the plan has seeded parts; chosen when built, below. A Seed of the core. */
  readonly seed?: Seed;
  /** The class of white the seed must draw, for a cat with S. */
  readonly white?: WhiteNameClass;          // "low" | "bicolour" | "high", phenotype.ts
  /** The eyes the seed must draw, for a cat white by W whose caption needs them. */
  readonly eyes?: EyeOutcome;               // "bothBlue" | "odd" | "neitherBlue"
  /** Under the caption: a genotype drawn alike that nobody compared in cats, and the like. */
  readonly notes?: readonly Statement[];
}

interface Interaction {
  readonly id: string;
  /** The pages that show it. */
  readonly loci: readonly LocusId[];
  readonly heading: GenePagesKey;
  readonly text: readonly Statement[];
  /** Each row: cats side by side; alike when the point is that they look the same. */
  readonly rows: readonly {
    readonly cats: readonly DrawnCat[]; readonly alike: boolean;
    /** An alike row whose statement already says what a real cat shows: no line genePages.interactions.alike (tickedOnSolid). */
    readonly withoutAlikeLine?: true;
  }[];
}

/** The file: every interaction, each shown on the pages of its loci. */
type GenePagesInteractions = readonly Interaction[];
```

`src/data/genePages/common.json` holds what every page shows the same
way: the statements `dominanceIntro` and `interactionsIntro`, and
`hiddenBy`, the marks of the line `genePages.interactions.hiddenBy`:
`shown` (research 11.3, KIT and C, 11.4) on every page that shows it,
and on O `shown, inferred`, since that c/c hides orange is inferred
from the biochemistry (research 11.3, C; 11.4, O), written
`{ "marks": ["shown"], "marksAt": { "O": ["shown", "inferred"] } }`.

A cat with no seed in the data has a plan with no seeded part, and is
drawn with the seed 1; one function of the code, `seedOf(cat)`, gives
the seed of a cat to the page and to the data test alike.

The sources a page lists are the references its statements cite, in
the order of their first citation on the page, as their citations in
`sources.json`, cut after their identifiers (the doi, the PMID and the
PMC) so that the research's working notes, "(general principle;
abstract read)", "Cited through OMIA", are not shown. A database entry
whose citation has no identifier and carries working notes, R75 and
R76, is shown by a citation of its own in
`src/data/genePages/citations.json`: "NCBI Gene and RefSeq records for
*Felis catus*, assembly F.catus_Fca126_mat1.0 (GCF_018350175.1),
Annotation Release 105. https://www.ncbi.nlm.nih.gov/gene/" and
"Ensembl release 116, *Felis catus* (assembly F.catus_Fca126_mat1.0,
GCA_018350175.1). https://www.ensembl.org/Felis_catus/".

A cat's **seed** is the number that decides, through the builder's
chain, what chance decides in that cat (`page.md`, the terms). Its
**seeded parts** are those the seed changed: the white of S, the eyes of
a white cat, the patches of a tortoiseshell. A seed is chosen when the
file is built: for each cat with seeded parts, the first seed from 1
upward that draws what its caption says, the class of white it names,
the eyes it names (the white W/w<sup>+</sup> cat of `eyesUnderWhite`
must draw eyes that are not blue, so that the pair shows what TYR adds),
and, for the patches of a tortoiseshell, a drawing the session looks at
and keeps. A change of `phenotype.json` or
`palette.json` that changes a cat drawn here is found by the test of
section 7, which fails until the seed is chosen again.

**The warmth of the coat** (decided by the session on 2 December 2026,
when the owner's decision of that day made the seed draw it,
`phenotype.md`, "The warmth of the coat"). A gene page compares cats
that differ at one locus, so every cat of the gene pages whose coat
shows phaeomelanin draws the same warmth, the middle level, 3, whose
colours are the domain spec's (`plan-cat.md`, section 2): two cats side
by side then differ only in what their captions say. A cat with no seed
in the data is drawn with the seed 7, the first from 1 upward that
draws warmth 3, where it was drawn with the seed 1 before; a seed chosen
for the white, the eyes or the patches is the first from 1 upward that
draws what the caption says and warmth 3. For these rules the warmth is
not a seeded part: a cat names its seed in the data when its plan has a
seeded part other than the warmth, and no line under a cat says that
chance decided its warmth, since it is the same in every cat of the
page. The data test checks that every cat whose plan lists the warmth
draws level 3.

## 2. The new glossary terms

The terms the texts below use that `glossary.json` does not have. The
titles were checked to exist through the API of each Wikipedia on 1
December 2026, by the session that wrote this spec; where a title
redirects, the target is written. Spanish Wikipedia has no article on
haploinsufficiency, so its link goes to the article on dominance, as
`incompleteDominance` does in English.

| id | word es / en | gloss es | gloss en | Wikipedia es | Wikipedia en |
|---|---|---|---|---|---|
| `segregation` | segregación / segregation | la separación de los dos alelos de un locus al formarse los óvulos y los espermatozoides: cada uno lleva uno solo | the separation of the two alleles of a locus when eggs and sperm are made: each carries one | Segregación de genes | Mendelian inheritance |
| `wildType` | alelo silvestre / wild type | la forma típica de un alelo tal como se encuentra en la naturaleza, la que se toma como referencia para describir las demás | the typical form of an allele as it occurs in nature, taken as the reference from which the others are described | Wild type | Wild type |
| `referenceGenome` | genoma de referencia / reference genome | la secuencia del genoma de un gato, leída entera, sobre la que se numeran las posiciones | the genome sequence of one cat, read in full, on which positions are numbered | Genoma de referencia | Reference genome |
| `frameshift` | cambio del marco de lectura / frameshift | la pérdida o la ganancia de un número de bases que no es múltiplo de tres: desde ahí la célula lee el gen en grupos de tres desplazados y la proteína sale mal | the loss or gain of a number of bases that is not a multiple of three: from there on the cell reads the gene in shifted groups of three, and the protein comes out wrong | Mutación por desplazamiento del marco de lectura | Frameshift mutation |
| `epistasis` | epistasia / epistasis | cuando el genotipo de un locus oculta o cambia lo que se ve de otro | when the genotype at one locus hides or changes what another locus shows | Epistasia | Epistasis |
| `xInactivation` | inactivación del X / X inactivation | el silenciamiento al azar de uno de los dos cromosomas X en cada célula de una hembra, al principio del desarrollo | the random silencing of one of the two X chromosomes in each cell of a female, early in development | Lionización | X-inactivation |
| `mosaic` | mosaico / mosaic | un individuo hecho de células con distinto genotipo activo | an individual made of cells with different active genotypes | Mosaico genético | Mosaic (genetics) |
| `codominance` | codominancia / codominance | cuando el heterocigoto muestra a la vez lo que da cada uno de sus dos alelos | when the heterozygote shows what each of its two alleles gives, at once | Codominancia | Dominance (genetics) (Codominance redirects there) |
| `chimera` | quimera / chimera | un individuo hecho de dos embriones que se fundieron muy pronto | an individual made of two embryos that fused very early | Quimerismo | Chimera (genetics) |
| `enhancer` | potenciador / enhancer | un tramo de ADN que aumenta la lectura de un gen, a veces desde lejos | a stretch of DNA that increases the reading of a gene, sometimes from far away | Enhancer | Enhancer (genetics) |
| `ltr` | repetición terminal larga (LTR) / long terminal repeat (LTR) | la secuencia repetida en cada extremo de la copia de un retrovirus en el genoma | the sequence repeated at each end of a retrovirus's copy in the genome | Long terminal repeat | Long terminal repeat |
| `neuralCrest` | cresta neural / neural crest | un grupo de células del embrión del que salen, entre otras, las células de pigmento, que luego viajan por el cuerpo | a group of cells of the embryo that gives rise to pigment cells, among others, which then travel through the body | Cresta neural | Neural crest |
| `penetrance` | penetrancia / penetrance | la parte de los individuos con un genotipo que muestran su efecto | the share of individuals with a genotype that show its effect | Penetrancia genética | Penetrance |
| `haploinsufficiency` | haploinsuficiencia / haploinsufficiency | cuando una sola copia buena de un gen no basta y el heterocigoto se nota | when one good copy of a gene is not enough, and the heterozygote shows it | Dominancia (genética) (no article of its own) | Haploinsufficiency |
| `linkage` | ligamiento / linkage | la tendencia de dos loci cercanos en un cromosoma a heredarse juntos | the tendency of two loci close together on a chromosome to be inherited together | Ligamiento | Genetic linkage |

The Spanish `xInactivation` links to "Lionización", the target of
"Lyonización", Spanish Wikipedia's article on X inactivation. "Wild
type" and "Long terminal repeat" are the titles of Spanish Wikipedia's
own articles, in English.

## 3. The marks of certainty

The page writes the marks of a statement after it, in brackets, in
words: "[general principle, by analogy]". They follow the labels of the
research, section 11 (introduction) and section 9.12, and the "UNVERIFIED"
of every section. The legend of the page gives each with its sentence.
A statement with no mark is a fact read in a database, NCBI, OMIA or
UniProt, on 1 December 2026, or a definition.

| mark | the research's label | `genePages.mark.<mark>` es / en | `genePages.mark.<mark>.about` es | en |
|---|---|---|---|---|
| `shown` | shown in cats; cat data | demostrado en gatos / shown in cats | Un estudio con gatos lo midió, o contó gatos de cada genotipo. | A study of cats measured it, or counted cats of each genotype. |
| `stated` | cat, stated by the authors; OMIA's statement | lo afirma la fuente / stated by the source | La fuente lo afirma sin dar el recuento o la medida que lo prueba. | The source states it without giving the count or the measurement that shows it. |
| `review` | cat, from a review | según una revisión / from a review | Lo dice un artículo de revisión, que resume otros trabajos; no se leyó el estudio que lo midió. | A review says it, summing up other work; the study that measured it was not read. |
| `inferred` | cat, inferred | deducido / inferred | Encaja con los datos de gatos y nadie propone otra explicación, pero nadie lo ha medido en gatos. | It fits the data on cats and nothing else is proposed, but nobody has measured it in cats. |
| `suggested` | suggested by the data (research 11.2, KIT, marked so by the owner) | sugerido por los datos / suggested by the data | Los datos de gatos apuntan a ello, pero no lo comparan directamente. | Cat data point to it, but do not compare it directly. |
| `analogy` | general principle; other species | por analogía / by analogy | Es la explicación general de esta clase de alelo, o se midió en otra especie, el ratón o la persona, y aquí se aplica al gato. | It is the general explanation for this kind of allele, or it was measured in another species, the mouse or humans, and is applied here to the cat. |
| `proposal` | proposal; proposed, not shown | propuesta de los autores / proposed by the authors | Los autores lo proponen como explicación; no lo han demostrado. | The authors put it forward as an explanation; they have not shown it. |
| `registry` | breeder source; the registries (section 3) | según los estándares de raza / from the breed standards | Lo describen los estándares de las asociaciones felinas; no es un estudio. | The standards of the cat registries describe it; it is not a study. |
| `classical` | classical | datos clásicos de cría / classical breeding data | Viene de estudios de cría anteriores al ADN; ningún artículo actual lo ha confirmado. | It comes from breeding studies made before DNA; no current paper has confirmed it. |
| `assumed` | an assumption of the spec or the site | suposición de este sitio / an assumption of this site | Este sitio lo supone para poder dibujar el gato; no hay datos que lo apoyen ni que lo contradigan. | This site assumes it in order to draw the cat; no data support or contradict it. |
| `unverified` | UNVERIFIED | sin confirmar / not confirmed | No se encontró ninguna fuente que lo pruebe. | No source was found that shows it. |
| `computed` | computed here; checked on the sequence | calculado aquí / worked out here | Se calculó para este sitio sobre la secuencia de referencia; no se ha publicado así. | It was worked out for this site on the reference sequence; it has not been published in this form. |

`abstractOnly` adds to the marks "del resumen del artículo" / "from the
paper's abstract", explained as "El artículo se leyó solo en su
resumen." / "The paper was read in its abstract only." The legend's
introduction, `genePages.certainty.intro`: "Cada dato de las páginas de los genes
lleva entre corchetes lo seguro que es, con las palabras de la
investigación en que se basa. Un dato sin marca viene de una base de
datos, NCBI, OMIA o UniProt, leída el 1 de diciembre de 2026." / "Each
statement on the gene pages carries, in brackets, how sure it is, in the
words of the research it rests on. A statement with no mark comes from
a database, NCBI, OMIA or UniProt, read on 1 December 2026." Sources of
the marks and the legend: research 9.12, 10, 11.

## 4. The texts shared by every page

Sources: research 10.1, 10 ("Terms used below"), 11.1; R81, R82 for the
dominance; the frames state no other fact.

| key | es | en | marks |
|---|---|---|---|
| `genePages.mendelian.intro` | El gen mendeliano es la {term:mendelianVariation} de este locus: las diferencias de ADN entre gatos que se separan al formarse los óvulos y los espermatozoides, un alelo de cada padre en cada gatito. De esa {term:segregation} salen las proporciones entre los gatitos. Cada fila de la tabla es un alelo. | The Mendelian gene is the {term:mendelianVariation} at this locus: the differences in DNA between cats that separate when eggs and sperm are made, one allele from each parent into each kitten. The proportions among the kittens come from that {term:segregation}. Each row of the table is one allele. | |
| `genePages.alleles.notation` | Los nombres de los cambios siguen la notación HGVS. «c.» cuenta las bases del ARN mensajero desde la primera de la proteína; «c.1261+5» es la quinta base después de la 1261, ya dentro del {term:intron} que sigue; «g.» cuenta las bases del cromosoma; «p.» da el efecto en la proteína, entre paréntesis cuando es una predicción. «G>A» es una base cambiada por otra; «del», bases que faltan; «ins», bases añadidas, e «insN[617]», 617 bases añadidas cuya secuencia el nombre no escribe; «delins», bases sustituidas por otras; «dup», bases repetidas; «=», que el {term:referenceGenome} ya tiene esa base. «c.[8C>G;1261+5G>A]» son dos cambios en el mismo cromosoma, que se heredan juntos. En la proteína, «*» es un {term:stopCodon}; «fs*12», un {term:frameshift} cuyo nuevo codón de parada es el duodécimo contando el primero cambiado; «insX[17^18]», 17 o 18 aminoácidos añadidos. | The names of the changes follow the HGVS notation. "c." counts the bases of the mRNA from the first one of the protein; "c.1261+5" is the fifth base after base 1261, inside the {term:intron} that follows; "g." counts the bases of the chromosome; "p." gives the effect on the protein, in parentheses when it is predicted. "G>A" is one base replaced by another; "del", bases missing; "ins", bases added, and "insN[617]", 617 added bases whose sequence the name does not spell out; "delins", bases replaced by others; "dup", bases repeated; "=", that the {term:referenceGenome} already has that base. "c.[8C>G;1261+5G>A]" is two changes on the same chromosome, inherited together. In the protein, "*" is a {term:stopCodon}; "fs*12", a {term:frameshift} whose new stop codon is the twelfth counting the first one changed; "insX[17^18]", 17 or 18 amino acids added. | |
| `genePages.molecular.none` | No se conoce el gen molecular de este locus. Por eso esta página no tiene secuencia, ni proteína, ni enlaces a NCBI: el locus se conoce solo como variación mendeliana, por cómo se hereda. | The molecular gene of this locus is not known. So this page has no sequence, no protein and no links to NCBI: the locus is known only as Mendelian variation, by how it is inherited. | |
| `genePages.refseq.NM` | RefSeq es la colección de secuencias de referencia de NCBI. La de este gen se leyó de ARN mensajero de gato, por eso su nombre empieza por NM_; NCBI aún no la ha revisado, y la marca como provisional. | RefSeq is NCBI's collection of reference sequences. This gene's was read from cat mRNA, which is why its name begins with NM_; NCBI has not reviewed it yet, and marks it provisional. | |
| `genePages.refseq.XM` | RefSeq es la colección de secuencias de referencia de NCBI. Para este gen del gato no tiene ninguna leída de ARN mensajero: la que da es una predicción hecha por un programa a partir del genoma, y por eso su nombre empieza por XM_. | RefSeq is NCBI's collection of reference sequences. For this cat gene it has none read from mRNA: the one it gives was predicted by a program from the genome, which is why its name begins with XM_. | |
| `genePages.location.known` | En el cromosoma {chromosome}, de la posición {start} a la {end} del {term:referenceGenome} del gato, F.catus_Fca126_mat1.0. Se lee en la cadena {strand}. | On chromosome {chromosome}, from position {start} to {end} of the cat's {term:referenceGenome}, F.catus_Fca126_mat1.0. It is read from the {strand} strand. | |
| `genePages.strand.plus` | más (+) | plus (+) | |
| `genePages.strand.minus` | menos (−) | minus (−) | |
| `genePages.dominance.intro` | Un alelo que pierde la función suele ser {term:recessive}: con una sola copia buena, la célula tiene bastante proteína y el gato se ve igual. En una cadena de reacciones, la mitad de una enzima apenas cambia el resultado (Kacser y Burns, 1981), y más del 90 % de las mutaciones estudiadas en muchos organismos son recesivas. Un alelo {term:dominant} necesita otra razón: que media proteína no baste, que el gen se encienda donde estaba apagado, o que la proteína alterada estorbe a la normal (Wilkie, 1994). | An allele that loses function is usually {term:recessive}: with one good copy the cell has enough protein, and the cat looks the same. In a chain of reactions, half of one enzyme barely changes the outcome (Kacser and Burns, 1981), and over 90% of the mutations studied in many organisms are recessive. A {term:dominant} allele needs another reason: half the protein is not enough, the gene is switched on where it was silent, or the altered protein gets in the way of the normal one (Wilkie, 1994). | analogy, abstractOnly |
| `genePages.interactions.intro` | Cuando el genotipo de un locus oculta o cambia lo que se ve de otro, es {term:epistasis}. Un bloqueo en un paso temprano oculta los pasos que vienen después: sin células de pigmento en la piel, por {W}, no se ve ningún gen del pigmento; sin una enzima que funcione, por {c}/{c}, no se ven ni B ni D. Un interruptor tardío, como el agutí o el naranja, también puede ocultar lo que prepararon genes anteriores: {a}/{a} oculta el dibujo del atigrado, y el naranja oculta B. En el gato, primero actúa KIT, que decide si las células de pigmento llegan a la piel; luego los genes del dibujo; luego la señal que elige el pigmento; luego las enzimas del pigmento, y al final el transporte del pigmento al pelo; un locus puede ocultar a otro tanto si actúa antes como después. | When the genotype at one locus hides or changes what another locus shows, it is {term:epistasis}. A block at an early step hides the steps after it: with no pigment cells in the skin, because of {W}, no pigment gene shows; with no working enzyme, because of {c}/{c}, neither B nor D shows. A late switch, such as agouti or orange, can also hide what earlier genes set up: {a}/{a} hides the tabby pattern, and orange hides B. In the cat, KIT acts first, deciding whether pigment cells reach the skin; then the pattern genes; then the signal that chooses the pigment; then the enzymes of the pigment, and last the transport of pigment into the hair; a locus can hide another whether it acts before it or after. | inferred |

`genePages.interactions.intro` follows research 11.3 ("The order of
action in the cat fits these interactions") and 11 ("Terms used
below", Epistasis); its sources are R2, R8, R14 and R17. Its second
sentence is the session's proposal, approved by the owner on 2
December 2026 (`page.md`, Decision 4).

The words of the kinds of change, `genePages.kind.<kind>` (sources:
research 10, "Terms used below"; 10.13):

| kind | es | en |
|---|---|---|
| `regulatoryDeletion` | ninguno: la proteína no cambia; cambia dónde se fabrica | none: the protein is unchanged; where it is made changes |
| `regulatoryInsertion` | ninguno: la proteína no cambia; el cambio está en un {term:intron} | none: the protein is unchanged; the change lies in an {term:intron} |
| `distantDeletion` | ninguno: el cambio está fuera del gen | none: the change lies outside the gene |
| `frameshift` | {term:frameshift}: desde ahí la proteína sale mal y termina antes | {term:frameshift}: from there on the protein is wrong, and ends early |
| `nonsense` | un {term:stopCodon}: la proteína termina ahí | a {term:stopCodon}: the protein ends there |
| `missense` | cambia un {term:aminoAcid} | one {term:aminoAcid} changes |
| `splice` | un cambio en el {term:splicing}: el ARN gana de 51 a 54 bases y la proteína, 17 o 18 aminoácidos | a change in {term:splicing}: the mRNA gains 51 to 54 bases, and the protein 17 or 18 amino acids |
| `inFrame` | cambian o faltan unos aminoácidos, sin mover el marco de lectura | a few amino acids change or are missing, and the reading frame is kept |
| `haplotype` | una versión entera del gen, con varios cambios | a whole version of the gene, with several changes |
| `unknown` | no se conoce | not known |

`splice` is used by the b allele alone; its numbers are research 1.2
and 10.4 (R7).

Under a cat that chance drew (sources: research 4.5, 4.1, 1.2 O):

| key | es | en |
|---|---|---|
| `genePages.drawings.chance.white` | La cantidad de blanco es ilustrativa: la decide el azar, y genes que no modelamos, dentro de lo que permite el genotipo, y los intervalos de una copia de {S} y de dos se solapan. | The amount of white is illustrative: chance, and genes we don't model, decide it within what the genotype allows, and the ranges of one copy of {S} and of two overlap. |
| `genePages.drawings.chance.eyes` | Los ojos de un gato blanco por {W} los deciden el azar y genes que no modelamos: pueden ser azules, de dos colores o de otro color. | The eyes of a cat white by {W} are decided by chance and genes we don't model: they can be blue, odd, or another colour. |
| `genePages.drawings.chance.patches` | Dónde caen las manchas lo decide el azar: qué cromosoma X se silenció en cada línea de células. | Where the patches fall is decided by chance: which X chromosome was silenced in each line of cells. |

The words for the cats, `genePages.look.<id>`, used by the captions of
sections 5 and 6 (sources: the sections named in each locus):

The colour words orange and light orange, naranja and naranja claro,
in these words, the statements of section 6 and the O and D pages, were
changed by the owner on 4 December 2026: everyday colour words for
students, where the breeders, and the research, say red and cream. The
ids, `redTabby` and the others, keep their names. The O page gives the
breeders' word once, in the allele table, through `genes.O.allele.O.looks`
(`genes.md`, section 2).

| id | es | en |
|---|---|---|
| `tabby` | atigrado con rayas negras | tabby with black stripes |
| `mackerel` | rayado (<en>mackerel</en>): rayas estrechas y paralelas | mackerel: narrow, parallel stripes |
| `blotched` | clásico (<en>blotched</en>): remolinos anchos y una diana en el costado | classic (blotched): broad swirls and a bullseye on the flank |
| `spotted` | moteado: las rayas, rotas en manchas | spotted: the stripes broken into spots |
| `solidBlack` | negro liso, sin dibujo | solid black, no pattern |
| `redTabby` | atigrado naranja: todo naranja, con rayas de un naranja más intenso | orange tabby: all orange, with stripes of a deeper orange |
| `torbie` | carey atigrado (<en>torbie</en>): manchas naranja y manchas negras, todas con rayas | tortoiseshell tabby (torbie): orange patches and black patches, all striped |
| `tortie` | carey: manchas negras lisas y manchas naranja con rayas | tortoiseshell: solid black patches and striped orange patches |
| `chocolateTortie` | carey chocolate: manchas marrón oscuro lisas y manchas naranja con rayas | chocolate tortoiseshell: solid dark brown patches and striped orange patches |
| `creamTabby` | atigrado naranja claro | light orange tabby |
| `blueCream` | azul y naranja claro: manchas gris azulado lisas y manchas naranja claro con rayas | blue and light orange: solid bluish-grey patches and striped light orange patches |
| `calico` | calicó: carey con blanco, de manchas más grandes | calico: tortoiseshell with white, with larger patches |
| `chocolateTabby` | atigrado chocolate: rayas marrón oscuro | chocolate tabby: dark brown stripes |
| `cinnamonTabby` | atigrado canela: rayas marrón claro rojizo | cinnamon tabby: light reddish-brown stripes |
| `solidChocolate` | chocolate liso | solid chocolate |
| `solidLilac` | lila liso: un gris rosado pálido | solid lilac: a pale pinkish grey |
| `blueTabby` | atigrado azul: rayas gris azulado | blue tabby: bluish-grey stripes |
| `silverTabby` | atigrado plateado: rayas negras sobre un fondo casi blanco | silver tabby: black stripes on a near-white ground |
| `smoke` | humo: negro liso, con la base del pelo blanca | smoke: solid black, with white hair bases |
| `cameo` | <en>cameo</en>: casi blanco, con rayas naranja pálido | cameo: near-white, with pale orange stripes |
| `sepia` | sepia: el cuerpo algo más claro que las puntas, ojos dorados | sepia: body slightly paler than the points, gold eyes |
| `mink` | <en>mink</en>: las puntas claramente más oscuras que el cuerpo, ojos aguamarina | mink: points clearly darker than the body, aqua eyes |
| `tabbyPoint` | colorpoint atigrado: cuerpo pálido, puntas oscuras con rayas, ojos azules | tabby point: pale body, dark striped points, blue eyes |
| `sealPoint` | colorpoint: cuerpo pálido, puntas marrón muy oscuro, ojos azules | seal point: pale body, very dark brown points, blue eyes |
| `chocolatePoint` | colorpoint chocolate: cuerpo marfil, puntas chocolate, ojos azules | chocolate point: ivory body, chocolate points, blue eyes |
| `sealPointGloves` | colorpoint con las patas blancas | seal point with white paws |
| `redPoint` | colorpoint naranja: cuerpo naranja muy pálido, puntas naranja, ojos azules | orange point: very pale orange body, orange points, blue eyes |
| `albino` | albino: blanco, ojos azul pálido | albino: white, pale blue eyes |
| `white` | todo blanco | all white |
| `whiteTwoW` | todo blanco; con dos copias de {W}, los ojos azules son más frecuentes | all white; with two copies of {W}, blue eyes are more frequent (its cat's `lookMarks`: suggested, Decision 14) |
| `whiteBlueEyes` | todo blanco, ojos azules | all white, blue eyes |
| `highWhite` | mucho blanco: van o arlequín | much white: van or harlequin |
| `bicolour` | bicolor: blanco en el vientre, el pecho, las patas y a menudo la cara | bicolour: white belly, chest, legs and often face |
| `blackAndWhite` | negro y blanco | black and white |
| `gloves` | solo las patas blancas (guantes) | white paws only (gloves) |
| `ticked` | <en>ticked</en>: pelos con bandas, sin rayas en el cuerpo | ticked: banded hairs, no stripes on the body |
| `tickedBars` | <en>ticked</en>, con barras finas en las patas y la cola | ticked, with thin bars on the legs and tail |
| `tickedRed` | naranja <en>ticked</en>: pelos con bandas, sin rayas en el cuerpo | ticked orange: banded hairs, no stripes on the body |
| `short` | pelo corto | short hair |
| `long` | pelo largo | long hair |

## 5. Locus by locus

The Spanish names of the genes, `genePages.<LOCUS>.geneName`, shown
before the official name on the Spanish page (Decision 12); the `en` entry
is the official name. Sources: R75 for the official names; the Spanish
names are a translation by the site, the standard Spanish name where
one is in use (tirosinasa, melanofilina).

| locus | es | en (official, NCBI) |
|---|---|---|
| O | proteína activadora de GTPasa Rho 36 | Rho GTPase activating protein 36 |
| A | proteína de señalización agutí | agouti signaling protein |
| B | proteína relacionada con la tirosinasa 1 | tyrosinase related protein 1 |
| C | tirosinasa | tyrosinase |
| D | melanofilina | melanophilin |
| T | laeverina | laeverin |
| Ti | inhibidor 4 de la vía de señalización WNT | dickkopf WNT signaling pathway inhibitor 4 |
| KIT | protooncogén KIT, receptor tirosina cinasa | KIT proto-oncogene, receptor tyrosine kinase |
| L | factor de crecimiento de fibroblastos 5 | fibroblast growth factor 5 |

Each locus gives the values of `loci.json`, the variants, and the texts
with their marks and sources. Where the research says which background
a locus's drawings need, the owner's rule holds instead: every other
locus wild type (research 10, after 10.1, gives the same background,
and suggests a solid a/a one for B, C and D, which the interactions show
here).

### O, *ARHGAP36*

Gene: `ARHGAP36`, "Rho GTPase activating protein 36", NCBI Gene
101083752; isoform X1, `XM_006944007.5` / `XP_006944069.1`, 547 amino
acids, XM. Location: X, `NC_058386.1`, 107,727,779–107,765,740, +.
OMIA: 001201-9685. Hidden by white: yes.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.O.about.1` | En las {term:pigmentCell:plural} el gen está normalmente apagado. Su proteína rebaja la cantidad de PKA, la {term:enzyme} que hace que la célula fabrique {term:eumelanin} cuando la estimula la señal del receptor MC1R; sin bastante PKA, la célula fabrica {term:phaeomelanin}, diga lo que diga esa señal. Su papel en el pelo del gato se descubrió en 2025. | In {term:pigmentCell:plural} the gene is normally silent. Its protein lowers the amount of PKA, the {term:enzyme} that makes the cell produce {term:eumelanin} when the signal of the MC1R receptor stimulates it; without enough PKA the cell makes {term:phaeomelanin}, whatever that signal says. Its role in the cat's coat was found in 2025. | shown | R2, research 10.2 |

Alleles: O, then o (the wild type, no variant).

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| O | deletion | — | `NC_018741.3:g.110432079_110437152del` (felCat9) | — | regulatoryDeletion | — | 1752 | yes | stated, unverified |

The "in reference" of O is OMIA's statement, not checked on the
sequence (`stated`, `unverified`; research 10.2, 10.14); its g. name is
on the previous assembly, as `genePages.O.note.reference` says, and the
table says so beside the name, `genePages.alleles.assembly`, from the
variant's `assembly`.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.O.note.deletion` | La {term:deletion} mide 5076 {term:base:plural}, según Kaelin y colaboradores; Toh y colaboradores dan unas 5100 (5,1 kilobases). Está en el primer {term:intron} del gen, entre dos puntos donde puede empezar su lectura, y quita un tramo que casi no ha cambiado en la evolución de los mamíferos. | The {term:deletion} is 5,076 {term:base:plural} long according to Kaelin and colleagues; Toh and colleagues give about 5,100 (5.1 kilobases). It lies in the first {term:intron} of the gene, between two points where its reading can start, and removes a stretch that has barely changed in the evolution of mammals. | shown | R1, R2, research 1.1, 1.2, 10.2 |
| `genePages.O.note.reference` | OMIA da su posición solo sobre el ensamblaje anterior del genoma, felCat9: según OMIA, el gato del {term:referenceGenome} actual es naranja, y ese tramo ya le falta. | OMIA gives its position only on the previous assembly of the genome, felCat9: according to OMIA, the cat of the current {term:referenceGenome} is orange, and already lacks the stretch. | stated, unverified | R78, research 10.2, 10.14 |
| `genePages.O.note.oneVariant` | Un solo cambio del ADN, un solo alelo: los dos estudios de 2025 encontraron la misma deleción en todos los gatos naranja que analizaron, y en 188 gatos de uno de ellos coincidió siempre con el color. Apunta a un único origen, hace más de 900 años. | One change in the DNA, one allele: both 2025 studies found the same deletion in every orange cat they typed, and in 188 cats of one of them it matched the colour every time. It points to a single origin, more than 900 years ago. | shown | R1, R2, research 1.2, 10.2 |
| `genePages.O.dominance.1` | {O} enciende el gen donde {o} lo deja apagado: es una ganancia de expresión, no una pérdida. La piel de gatos naranja tenía 13 veces más ARN del gen que la de gatos no naranja (4 gatos por grupo), y en las células de pigmento jóvenes con {o} no apareció ese ARN. | {O} switches the gene on where {o} leaves it off: a gain of expression, not a loss. The skin of orange cats had 13 times as much RNA of the gene as that of non-orange cats (4 cats per group), and young pigment cells with {o} showed none of it. | shown | R2, research 11.2 |
| `genePages.O.dominance.2` | Cómo lo enciende la deleción no se sabe: los autores proponen que crea un {term:enhancer} nuevo, o que quita un tramo que frenaba el gen. | How the deletion switches it on is not known: the authors propose that it creates a new {term:enhancer}, or that it removes a stretch that held the gene back. | proposal | R2, research 11.2 |
| `genePages.O.dominance.3` | En una hembra {O}/{o} ningún alelo domina. Al principio del desarrollo, cada línea de células de pigmento silencia al azar uno de sus dos cromosomas X ({term:xInactivation}), así que expresa {O} o expresa {o}, nunca los dos: la carey es un {term:mosaic} de esas líneas. En un feto de gata calicó se vio el gen encendido en una de sus dos poblaciones de células de pigmento y apagado en la otra. Por eso {term:codominance}, la palabra que dan muchos libros para la carey, no es la adecuada. | In an {O}/{o} female neither allele is dominant. Early in development each line of pigment cells silences one of its two X chromosomes at random ({term:xInactivation}), so it expresses {O} or {o}, never both: a tortoiseshell is a {term:mosaic} of those lines. In one calico fetus the gene was seen switched on in one of its two populations of pigment cells and off in the other. So {term:codominance}, the word many textbooks give for the tortoiseshell, is not the right one. | shown | R2, research 11.2 |
| `genePages.O.dominance.4` | Si una hembra {O}/{O} es tan naranja como un macho {O}/Y no se ha publicado; aquí se dibujan iguales. | Whether an {O}/{O} female is as orange as an {O}/Y male has not been published; they are drawn alike here. | unverified | research 11.2, 11.5 |

Drawings: `genePages.drawings.backgroundO` replaces the background
sentence.

| class | drawn | also | look | seed | notes |
|---|---|---|---|---|---|
| orange | XY, O: [O] | XX, O: [O, O] | `redTabby` | — | `genePages.O.dominance.4` (unverified) |
| tortoiseshell | XX, O: [O, o] | XXY, O: [O, o] | `torbie` | chosen | `genePages.O.xxy` |
| not orange | XY, O: [o] | XX, O: [o, o] | `tabby` | — | |

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.O.xxy` | Un macho carey necesita dos cromosomas X distintos. Puede ser XXY, y entonces casi siempre es estéril, o una {term:chimera} de dos embriones fundidos, que puede ser fértil y es hoy la causa que se considera más frecuente: de 11 machos carey estudiados en el Reino Unido, 6 eran quimeras o mosaicos XX/XY y 2 eran XXY. | A tortoiseshell male needs two different X chromosomes. He can be XXY, and then is almost always sterile, or a {term:chimera} of two fused embryos, which can be fertile and is now thought the commonest cause: of 11 tortoiseshell males studied in the United Kingdom, 6 were XX/XY chimeras or mosaics and 2 were XXY. | shown | R25, R26, R27, research 4.2 |

### A, *ASIP*

The statement `genePages.A.about.3`, how a/a hides the pattern, was
added by the owner on 2 December 2026, with the diagram's step of A
(`docs/specs/apps/genes/diagram.md`, amendment).

Gene: `ASIP`, "agouti signaling protein", NCBI Gene 492297;
`NM_001009190.1` / `NP_001009190.1`, 135 amino acids, NM. Location: A3,
`NC_058370.1`, 24,826,711–24,990,144, −. OMIA: 000201-9685, and
002549-9685 for A<sup>Pbe</sup>. Hidden by
white: yes.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.A.about.1` | La proteína de agutí es una señal pequeña que fabrica la base del {term:follicle}. Se une al receptor MC1R de las {term:pigmentCell:plural} y lo bloquea: mientras está presente, la célula fabrica {term:phaeomelanin} en lugar de {term:eumelanin}. | The agouti protein is a small signal made at the base of the {term:follicle}. It binds the MC1R receptor of {term:pigmentCell:plural} and blocks it: while it is there, the cell makes {term:phaeomelanin} instead of {term:eumelanin}. | analogy | R77, research 10.3 |
| `genePages.A.about.2` | Un pulso de agutí a mitad del crecimiento del pelo le deja una banda amarilla bajo la punta oscura. Así se midió en el ratón; en el gato se ha descrito la misma banda, justo bajo la punta. | A pulse of agouti halfway through the growth of a hair leaves it a yellow band below its dark tip. This was measured in the mouse; in the cat the same band has been described, just below the tip. | analogy | R64, R66, R48, research 9.1 |
| `genePages.A.about.3` | Antes de nacer, los genes del dibujo marcan qué zonas de la piel harán pelo oscuro: en la piel de un gatito, el ARN del gen <en>Edn3</en> es unas dos veces más abundante en las zonas oscuras que en las claras. La proteína de agutí da a los pelos de las zonas claras su banda amarilla. Con {a}/{a} no hay agutí, todos los pelos son oscuros, y el dibujo queda negro sobre negro: un «dibujo fantasma», difícil o imposible de ver. | Before birth, the pattern genes mark which regions of the skin will make dark hair: in a kitten's skin, the RNA of the gene Edn3 is about twice as abundant in the dark regions as in the light ones. The agouti protein gives the hairs of the light regions their yellow band. With {a}/{a} there is no agouti, every hair is dark, and the pattern is black on black: a "ghost pattern", hard or impossible to see. | shown, analogy | R13, R14, research 9.2, 9.3, 11.3 |

Alleles: A (wild type); a; and A<sup>Pbe</sup>, not in the builder.

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| a | a | `NM_001009190.1:c.123_124del` | `NC_058370.1:g.24831083_24831084del` | `p.(M42Efs*59)` | frameshift | `c.122_123delCA` | 493 | no | |
| A<sup>Pbe</sup> (`APbe`) | leopard-cat haplotype | — | — | — | haplotype | — | — | null | inferred |

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.A.extra.APbe.name` | <en>charcoal</en> | charcoal | | R46, research 5, 10.3 |
| `genePages.A.extra.APbe.dna` | Una versión del gen que viene del gato leopardo asiático, con el que se cruzó la raza bengalí. | A version of the gene from the Asian leopard cat, which was crossed into the Bengal breed. | | R46, research 5, 10.3 |
| `genePages.A.extra.APbe.looks` | En el bengalí, con {a}: más oscuro que un agutí, aunque no del todo negro. | In the Bengal, with {a}: darker than an agouti cat, though not fully black. | | R46, research 11.2 |
| `genePages.A.dominance.1` | {A}/{a} se ve como {A}/{A}. El alelo {a} pierde dos {term:base:plural} y la proteína pierde su parte final, así que no funciona; una sola copia de {A} hace bastante señal para la banda amarilla. Es la explicación general, tomada de las enzimas y aplicada con menos rigor a una señal como esta; nadie ha medido cuánta proteína de agutí tiene un gato {A}/{a}. | {A}/{a} looks like {A}/{A}. The {a} allele loses two {term:base:plural} and the protein loses its last part, so it does not work; one copy of {A} makes enough signal for the yellow band. This is the general explanation, taken from enzymes and applied more loosely to a signal like this one; nobody has measured how much agouti protein an {A}/{a} cat has. | analogy | R3, R81, R82, research 11.2 |
| `genePages.A.dominance.2` | En los bengalíes <en>charcoal</en>, 56 de 64 llevaban el alelo del gato leopardo con un {a} doméstico, y su capa es más oscura, aunque no del todo negra. Sus autores lo explican porque el alelo del gato leopardo funciona peor en un gato doméstico: una copia débil no llega a bastar, y una copia de {A} sí. | Of 64 charcoal Bengals, 56 carried the leopard-cat allele with a domestic {a}, and their coat is darker, though not fully black. The authors explain it by the leopard-cat allele working less well in a domestic cat: one weak copy falls short, where one copy of {A} is enough. | inferred | R46, research 11.2 |

The marks of the A<sup>Pbe</sup> row are those of its `.looks`.

| class | drawn | also | look |
|---|---|---|---|
| agouti | A: [A, A] | A: [A, a] | `tabby` |
| non-agouti | A: [a, a] | | `solidBlack` |

### B, *TYRP1*

Gene: `TYRP1`, "tyrosinase related protein 1", NCBI Gene 554339;
`NM_001042560.2` / `NP_001036025.2`, 537 amino acids, NM. Location: D4,
`NC_058380.1`, 38,129,829–38,148,710, +. OMIA: 001249-9685. Hidden by
white: yes.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.B.about.1` | Una {term:enzyme} del melanosoma, el orgánulo donde la célula de pigmento fabrica la melanina. Trabaja en la fabricación de la {term:eumelanin}, no en la de la {term:phaeomelanin}. | An {term:enzyme} of the melanosome, the organelle in which the pigment cell makes melanin. It works in making {term:eumelanin}, not {term:phaeomelanin}. | analogy | R77, research 10.4 |
| `genePages.B.about.2` | Por eso, cuando falta o rinde menos, el negro pasa a marrón y la feomelanina queda como estaba. | So when it is missing or works less, black turns brown, and phaeomelanin stays as it was. | shown | R7, R9, research 9.8, 10.4 |

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| b | b | `NM_001042560.2:c.[8C>G;1261+5G>A]` | — | `p.(A3G)`, and the splice: `p.(A420_D421insX[17^18])` | splice | — | 379 | yes | computed |
| b<sup>l</sup> | b<sup>l</sup> | `NM_001042560.2:c.298C>T` | `NC_058380.1:g.38130163C>T` | `p.(R100*)` | nonsense | — | 306 | no | |

The b row has no g. name: OMIA's, `NC_058380.1:g.38142265G>A`, is
written from the wild type to b while the reference genome already
carries the A (research 10.4); the reference's carrying b was checked
on the sequence by the research (`computed`).

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.B.dominance.1` | {B}/{b} y {B}/{bl} se ven como {B}/{B}: con una copia buena de la enzima basta. {bl} es un {term:stopCodon} en el aminoácido 100 de 537, así que no da enzima. Es el caso que analizaron Kacser y Burns, una enzima en una cadena de reacciones; en gatos {B}/{bl} nadie ha medido la actividad de TYRP1. | {B}/{b} and {B}/{bl} look like {B}/{B}: one good copy of the enzyme is enough. {bl} is a {term:stopCodon} at amino acid 100 of 537, so it makes no enzyme. This is the case Kacser and Burns analysed, an enzyme in a chain of reactions; nobody has measured TYRP1 activity in {B}/{bl} cats. | analogy | R7, R9, R81, research 11.2 |
| `genePages.B.dominance.2` | {b}/{bl} se ve como {b}/{b}, chocolate, y {bl}/{bl} es más claro, canela. El alelo {b} añade 17 o 18 aminoácidos dentro de la proteína sin romperla, así que debe de conservar algo de actividad, y una copia de {b} da tanto marrón como dos. El orden {B}, {b}, {bl} se comprobó por cómo se heredó en un pedigrí de 60 gatos. | {b}/{bl} looks like {b}/{b}, chocolate, and {bl}/{bl} is lighter, cinnamon. The {b} allele adds 17 or 18 amino acids inside the protein without breaking it, so it must keep some activity, and one copy of {b} gives as much brown as two. The order {B}, {b}, {bl} was confirmed by its inheritance in a pedigree of 60 cats. | inferred | R7, R9, research 11.2 |
| `genePages.B.dominance.3` | Que {b}/{bl} sea exactamente tan oscuro como {b}/{b} es la descripción clásica, no una medida: nadie ha medido la actividad de la proteína de {b}. | That {b}/{bl} is exactly as dark as {b}/{b} is the classical description, not a measurement: nobody has measured the activity of the {b} protein. | unverified | research 11.2, 11.5 |

| class | drawn | also | look | notes |
|---|---|---|---|---|
| black | B: [B, B] | [B, b], [B, bl] | `tabby` | |
| chocolate | B: [b, b] | [b, bl] | `chocolateTabby` | `genePages.B.dominance.3` (unverified) |
| cinnamon | B: [bl, bl] | | `cinnamonTabby` | |

### C, *TYR*

Gene: `TYR`, "tyrosinase", NCBI Gene 751100; `XM_045038634.1` /
`XP_044894569.1`, 507 amino acids, XM. Location: D1, `NC_058377.1`,
43,917,548–44,023,716, −. OMIA: 000202-9685. Hidden by white: no (the
coat only; the eyes, `eyesUnderWhite`).

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.C.about.1` | La enzima {term:tyrosinase}, que lleva cobre, da el primer paso de la fabricación de melanina a partir del aminoácido tirosina. Es el paso más lento de la cadena, así que de él depende cuánta melanina se fabrica. | The enzyme {term:tyrosinase}, which contains copper, takes the first step in making melanin from the amino acid tyrosine. It is the slowest step of the chain, so it sets how much melanin is made. | analogy | R77, research 10.5 |
| `genePages.C.about.2` | La necesitan los dos pigmentos, la {term:eumelanin} y la {term:phaeomelanin}: con menos actividad palidecen los dos, y sin ninguna el gato es albino. | Both pigments need it, {term:eumelanin} and {term:phaeomelanin}: with less activity both pale, and with none the cat is albino. | inferred | R8, research 10.5, 11.3 |
| `genePages.C.about.3` | Algunos alelos dejan una enzima que rinde menos y que solo funciona bien en frío. Entonces el pigmento se fabrica sobre todo en las {term:points}, las partes más frías del cuerpo: orejas, cara, patas y cola. Según cuánto rinda la enzima, el cuerpo queda algo más claro que las puntas (sepia, el color del burmés), claramente más claro ({term:mink}, el del tonkinés) o muy pálido (colorpoint, el del siamés). | Some alleles leave an enzyme that works less, and works well only in the cold. Then pigment is made mostly on the {term:points}, the coolest parts of the body: ears, face, legs and tail. Depending on how much the enzyme works, the body is slightly paler than the points (sepia, the Burmese colour), clearly paler ({term:mink}, the Tonkinese one) or very pale (colourpoint, the Siamese one). | registry, analogy | research 2.2, 3, 4.4, 9.9 |

Alleles: C (wild type), c<sup>b</sup>, c<sup>s</sup>, c; then
c<sup>2</sup> and c<sup>m</sup>, not in the builder.

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| c<sup>b</sup> | c<sup>b</sup> | `XM_045038634.1:c.679G>T` | `NC_058377.1:g.44022819C>A` | `p.(G227W)` | missense | — | 121 | no | |
| c<sup>s</sup> | c<sup>s</sup> | `XM_045038634.1:c.904G>A` | `NC_058377.1:g.44013031C>T` | `p.(G302R)` | missense | `c.940G>A`; `p.G301R` | 122 | no | |
| c | c | `XM_045038634.1:c.939del` | `NC_058377.1:g.44012999del` | `p.(S314Pfs*9)` | frameshift | `c.975delC` | 494 | no | |
| c<sup>2</sup> (`c2`) | c<sup>2</sup> | `XM_045038634.1:c.1204C>T` | `NC_058377.1:g.43927287G>A` | `p.(R402*)` | nonsense | — | 349 | no | shown |
| c<sup>m</sup> (`cm`) | c<sup>m</sup> | `XM_045038634.1:c.820_936delinsAATCTC` | `NC_058377.1:g.44012836_44012998dup` | `p.(I274_L312delinsNL)` | inFrame | — | 1024 | null | shown, unverified |

The c<sup>m</sup> row is `shown` for the mocha phenotype of
c<sup>m</sup>/c<sup>m</sup> cats [R4] and `unverified` for the rest of
its genotypes (research 2.2, 10.14). The published c. names of
c<sup>s</sup> and c are 36 bases higher than OMIA's; research 10.5
found that c.940 cannot be the c<sup>s</sup> change on either RefSeq
transcript. What the student is told is `genePages.C.note.published`.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.C.extra.c2.name` | segundo alelo albino | second albino allele | | R5, research 1.2, 10.5 |
| `genePages.C.extra.c2.dna` | Un {term:stopCodon} corta la proteína antes de tiempo: no queda {term:enzyme}. | A {term:stopCodon} ends the protein early: no {term:enzyme} is left. | | R5, research 10.5 |
| `genePages.C.extra.c2.looks` | Con dos copias, o con {c}: albino. El constructor lo trata como {c}. | With two copies, or with {c}: albino. The builder treats it as {c}. | | R5, research 1.2 |
| `genePages.C.extra.cm.name` | moca (<en>mocha</en>) | mocha | | R4, research 1.2 |
| `genePages.C.extra.cm.dna` | Una duplicación de 163 {term:base:plural} hace que el ARN mensajero pierda 111: 39 aminoácidos de la proteína quedan sustituidos por 2, sin mover el marco de lectura. | A duplication of 163 {term:base:plural} makes the mRNA lose 111: 39 amino acids of the protein are replaced by 2, and the reading frame is kept. | | R4, research 1.2, 10.5 |
| `genePages.C.extra.cm.looks` | Con dos copias: moca, más claro que el sepia, con ojos aguamarina; se encontró en burmeses de línea tailandesa. Cómo es con los otros alelos no está claro. | With two copies: mocha, lighter than sepia, with aqua eyes; found in Thai-line Burmese cats. What it gives with the other alleles is not clear. | | R4, research 1.2, 2.2 |
| `genePages.C.note.oneAllele` | Dos cambios distintos, {c} y {c2}, dan el mismo gato albino. Leídos sobre la secuencia, ninguno deja una enzima entera: uno desplaza la lectura del gen y el otro la corta. Para la herencia son un solo alelo, y el constructor ofrece solo {c}. | Two different changes, {c} and {c2}, give the same albino cat. Read on the sequence, neither leaves a whole enzyme: one shifts the reading of the gene and the other cuts it short. For inheritance they are one allele, and the builder offers {c} alone. | shown, inferred | R5, R8, research 1.2, 10.5, 11.2 |
| `genePages.C.note.published` | Los artículos que describieron {cs} y {c} dieron sus posiciones contando 36 bases más que la secuencia de RefSeq que se usa aquí, y en esa secuencia la posición publicada de {cs} no tiene la base que el nombre dice. Aquí se dan las posiciones de RefSeq y de OMIA, que se comprobaron sobre la secuencia, y los nombres publicados al lado. Por qué difieren no se sabe. | The papers that described {cs} and {c} gave their positions counting 36 bases more than the RefSeq sequence used here, and in that sequence the published position of {cs} does not hold the base its name says. The positions given here are RefSeq's and OMIA's, checked on the sequence, with the published names beside them. Why they differ is not known. | computed, unverified | R6, R8, R78, research 10.5, 10.14 |
| `genePages.C.dominance.1` | {C} domina sobre los otros tres alelos: con una copia de tirosinasa que funcione, el color es completo. {c} no deja enzima. Que la mitad de la enzima baste es la explicación general para una enzima en una cadena de reacciones, la de Kacser y Burns: cambiar una enzima de la cadena apenas cambia el resultado. Se aplica aquí por analogía; en gatos {C}/{c} nadie ha medido la actividad de la tirosinasa. | {C} is dominant over the other three alleles: with one working copy of tyrosinase the colour is full. {c} leaves no enzyme. That half the enzyme is enough is the general explanation for an enzyme in a chain of reactions, Kacser and Burns': changing one enzyme of the chain barely changes the outcome. It is applied here by analogy; nobody has measured tyrosinase activity in {C}/{c} cats. | analogy, unverified | R8, R81, R82, research 11.2 |
| `genePages.C.dominance.2` | {cb} y {cs} cambian cada uno un aminoácido, y su enzima rinde menos que la de {C}. Cuánto rinde depende de la temperatura, y la de {cb}, la del burmés, depende menos de ella que la de {cs}, la del siamés; por eso el burmés tiene menos contraste entre cuerpo y puntas. | {cb} and {cs} each change one amino acid, and their enzyme works less than {C}'s. How much it works depends on temperature, and {cb}'s, the Burmese allele, depends on it less than {cs}'s, the Siamese one; so a Burmese has less contrast between body and points. | analogy, unverified | R6, research 11.2 |
| `genePages.C.dominance.3` | Cómo cambia la enzima del gato no se ha medido. En una forma de albinismo humano, la tirosinasa de un alelo sensible a la temperatura deja de funcionar por encima de 35 a 37 °C, y el pelo sale blanco en la cabeza y más oscuro en las partes frías del cuerpo; el alelo himalayo del ratón es un caso parecido. Si la enzima del gato se comporta igual, explicaría que se oscurezcan las {term:points}, las partes más frías. | How the cat's enzyme changes has not been measured. In a form of human albinism, the tyrosinase of a temperature-sensitive allele stops working above 35 to 37 °C, and the hair grows white on the scalp and darker on the cooler parts of the body; the mouse Himalayan allele is a similar case. If the cat's enzyme behaves alike, that would explain why the {term:points}, the coolest parts, darken. | analogy, unverified | R41, R42, R84, research 4.4, 9.9, 11.2 |
| `genePages.C.dominance.4` | {cb}/{cs}, el {term:mink}, queda entre los dos: cada alelo hace su propia enzima, que rinde algo, y las dos actividades se suman. Es la explicación general; en gatos nadie ha medido la actividad de ninguna de las dos enzimas. | {cb}/{cs}, the {term:mink}, falls between the two: each allele makes its own enzyme, which works somewhat, and the two activities add up. This is the general explanation; nobody has measured the activity of either enzyme in cats. | analogy, unverified | R4, R8, research 2.2, 11.2 |
| `genePages.C.dominance.5` | Por el mismo razonamiento, {cs}/{c} y {cb}/{c} deberían ser algo más claros que {cs}/{cs} y {cb}/{cb}. Es lo que se espera, no una medida, y aquí se dibujan iguales. | By the same reasoning, {cs}/{c} and {cb}/{c} should be a little lighter than {cs}/{cs} and {cb}/{cb}. This is the expectation, not a measurement, and they are drawn alike here. | unverified | research 2.2, 11.2 |
| `genePages.C.dominance.6` | {cm}, que no está en el constructor, es {term:recessive} frente a {C}, según sus autores. Los gatitos {cb}/{cm} salieron más claros que los {cb}/{cb}, y los autores lo leen como un alelo sensible a la temperatura que, junto a {cb}, da un color intermedio entre los dos. Cómo se combina con {cb} y con {cs} no está claro. | {cm}, which is not in the builder, is {term:recessive} to {C}, according to its authors. {cb}/{cm} kittens were lighter than {cb}/{cb} ones, and the authors read it as a temperature-sensitive allele that, with {cb}, gives a colour between the two. How it combines with {cb} and {cs} is not clear. | stated, shown, unverified | R4, research 2.2, 10.14, 11.2 |

Drawings, on a/a (Decision 15): `genePages.drawings.backgroundC`
replaces the background sentence, and every genotype below, `also`
included, has A: [a, a] besides.

| class | drawn | also | look | notes |
|---|---|---|---|---|
| full colour | C: [C, C] | [C, cb], [C, cs], [C, c] | `solidBlack` | |
| sepia | C: [cb, cb] | [cb, c] | `sepia` | `genePages.C.dominance.5` (unverified) |
| mink | C: [cb, cs] | | `mink` | |
| colourpoint | C: [cs, cs] | [cs, c] | `sealPoint` | `genePages.C.dominance.5` (unverified) |
| albino | C: [c, c] | | `albino` | |

### D, *MLPH*

Gene: `MLPH`, "melanophilin", NCBI Gene 780791; `NM_001079655.1` /
`NP_001073123.1`, 569 amino acids, NM. Location: C1, `NC_058375.1`,
218,193,106–218,236,641, +. OMIA: 000031-9685. Hidden by white: yes.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.D.about.1` | La melanofilina une los gránulos de pigmento a una proteína motora que los lleva hasta las puntas de las prolongaciones de la {term:pigmentCell}, desde donde pasan al pelo que crece. | Melanophilin links the pigment granules to a motor protein that carries them to the tips of the {term:pigmentCell}'s branches, from where they pass into the growing hair. | analogy | R77, R69, research 9.7, 10.6 |
| `genePages.D.about.2` | Sin ella, el pigmento llega al pelo en grumos menos numerosos y más grandes, como se ve al microscopio en el pelo de los gatos azules. | Without it, pigment reaches the hair in fewer, larger clumps, as the microscope shows in the hair of blue cats. | shown, abstractOnly | R67, research 9.7 |
| `genePages.D.about.3` | Que así se vea más claro, gris azulado en lugar de negro y naranja claro en lugar de naranja, tiene una explicación óptica habitual: los grumos, con huecos entre ellos, absorben menos luz. Nadie lo ha medido en pelo de gato. | That this looks paler, bluish grey instead of black and light orange instead of orange, has a usual optical explanation: the clumps, with gaps between them, absorb less light. Nobody has measured it in cat hair. | unverified | research 9.7 |

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| d | d | `NM_001079655.1:c.83del` | `NC_058375.1:g.218197448del` | `p.(L28Rfs*12)` | frameshift | `c.83delT` | 495 | no | |

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.D.dominance.1` | La dilución es un rasgo {term:recessive}, y la tienen todos los gatos con dos copias de {d}. | Dilute is a {term:recessive} trait, and every cat with two copies of {d} has it. | shown | R10, research 11.2 |
| `genePages.D.dominance.2` | {d} pierde una base, y la proteína se corta a los 38 aminoácidos de sus 569: no queda melanofilina. Con una sola copia de {D} hay bastante para llevar el pigmento a las puntas de la célula. Es la explicación general, la de una enzima, aplicada a una proteína que no cataliza nada sino que une otras dos; en gatos no se ha medido. | {d} loses one base, and the protein stops at 38 of its 569 amino acids: no melanophilin is left. One copy of {D} makes enough to carry the pigment to the tips of the cell. This is the general explanation, the one of an enzyme, applied to a protein that catalyses nothing but links two others; it has not been measured in cats. | analogy | R10, R81, research 11.2 |

| class | drawn | also | look |
|---|---|---|---|
| dense | D: [D, D] | [D, d] | `tabby` |
| dilute | D: [d, d] | | `blueTabby` |

### I, no molecular gene

Gene: null. Location: mappedOnly, its marks those of
`genePages.I.location`, `shown`, written after it. OMIA: 001438-9685,
001584-9685 (the trait's pages; no variant). Hidden by white: yes. The molecular section
shows `genePages.molecular.none`, then the statements below.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.I.location` | No se conoce el gen. En 2009 se situó por {term:linkage} en un tramo de unos 3,3 millones de bases del cromosoma D2, entre las posiciones 95,87 y 99,21 millones de un ensamblaje anterior del genoma del gato. Ese tramo no se ha trasladado al ensamblaje actual. | The gene is not known. In 2009 it was mapped by {term:linkage} to a stretch of about 3.3 million bases of chromosome D2, between positions 95.87 and 99.21 million on an earlier assembly of the cat genome. That stretch has not been carried over to the current assembly. | shown | R11, research 6, 10.7 |
| `genePages.I.about.1` | El estudio de 2009 descartó un gen candidato de ese tramo, PMEL, y no encontró el gen. | The 2009 study ruled out one candidate gene of that stretch, PMEL, and did not find the gene. | shown | R11, research 10.7 |
| `genePages.I.about.2` | Un laboratorio chino anunció en 2023 variantes del ADN asociadas al plateado, y un test, pero no las ha publicado; según una revisión de 2026, algunos gatos plateados no las llevan. | A Chinese laboratory announced DNA variants associated with silver in 2023, and a test, but has not published them; according to a 2026 review, some silver cats do not carry them. | review | R12, research 1.2, 10.7 |
| `genePages.I.about.3` | {I} frena el pigmento del pelo, y más la {term:phaeomelanin} que la {term:eumelanin}: el fondo amarillo de un atigrado se vuelve casi blanco, y las rayas negras quedan. Una revisión de 2026 dice lo contrario del efecto que se ve; aquí se sigue el estudio original. | {I} holds back the pigment of the hair, {term:phaeomelanin} more than {term:eumelanin}: the yellow ground of a tabby turns near-white, and the black stripes stay. A 2026 review says the opposite of the visible effect; this site follows the original study. | shown | R11, R12, research 9.5, 11.3 |

Alleles: I, then i (the wild type), no variants; the DNA column shows
`genes.I.allele.I.dna` for I.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.I.dominance.1` | {I}/{i} se ve como {I}/{I}, hasta donde se sabe. Los datos clásicos de cría lo dan por {term:dominant}, y una revisión de 2026 dice que no se ha demostrado ninguna diferencia entre una copia y dos. | {I}/{i} looks like {I}/{I}, as far as is known. The classical breeding data call it {term:dominant}, and a 2026 review says that no difference between one copy and two has been shown. | classical, review, unverified | R80, R12, research 10.7, 10.14, 11.2 |
| `genePages.I.dominance.2` | Sin gen ni variante, no se puede decir por qué domina. | With no gene and no variant, why it is dominant cannot be said. | unverified | research 11.2 |

R80 was not read; it is cited through OMIA (research 10.7), which is
what `classical` says.

| class | drawn | also | look | notes |
|---|---|---|---|---|
| silver | I: [I, I] | [I, i] | `silverTabby` | `genePages.I.drawnAlike` |
| not silver | I: [i, i] | | `tabby` | |

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.I.drawnAlike` | {I}/{I} y {I}/{i} se dibujan iguales: no se ha demostrado que difieran. | {I}/{I} and {I}/{i} are drawn alike: no difference has been shown. | review | R12, research 10.7 |

### T, *LVRN*

Gene: `LVRN`, "laeverin", NCBI Gene 101101437; `XM_045057763.1` /
`XP_044913698.1`, 992 amino acids, XM. Location: A1, `NC_058368.1`,
94,476,921–94,551,700, +. OMIA: 001429-9685. Hidden by white: yes.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.T.about.1` | La laeverina, también llamada Taqpep, es una {term:membraneProtein} que corta el primer aminoácido de proteínas pequeñas. | Laeverin, also called Taqpep, is a {term:membraneProtein} that cuts the first amino acid off small proteins. | analogy | R77, research 10.8 |
| `genePages.T.about.2` | En la piel del feto ayudaría a fijar dónde irán las marcas oscuras del atigrado, antes de que crezca ningún pelo. | In the skin of the fetus it would help set where the dark tabby markings will be, before any hair grows. | proposal | R13, R77, research 10.8 |
| `genePages.T.about.3` | Las zonas marcadas fabrican después pelo oscuro: en la piel de gatitos recién nacidos, la señal Edn3 era el doble de alta en las rayas que entre ellas (4 gatos). | The marked zones later make dark hair: in the skin of newborn kittens, the signal Edn3 was twice as high in the stripes as between them (4 cats). | shown | R13, research 9.2 |

Alleles: T<sup>M</sup> (wild type); t<sup>b</sup>, three variants; and
Ta<sup>as</sup>, not in the builder.

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| t<sup>b</sup> | S59* | `XM_045057763.1:c.176C>A` | `NC_058368.1:g.94477275C>A` | `p.(S59*)` | nonsense | — | 307 | no | |
| t<sup>b</sup> | D228N | `XM_045057763.1:c.682G>A` | `NC_058368.1:g.94477781G>A` | `p.(D228N)` | missense | — | 124 | no | |
| t<sup>b</sup> | W841* | `XM_045057763.1:c.2522G>A` | `NC_058368.1:g.94536796G>A` | `p.(W841*)` | nonsense | — | 308 | no | |
| Ta<sup>as</sup> (`Taas`) | T139N | `XM_045057763.1:c.416=` | `NC_058368.1:g.94477515=` | `p.(N139=)` | missense | `p.(T139N)` | 1429 | yes | computed, unverified |

The Ta<sup>as</sup> row is written in the direction of every other row
of the table, from the wild type to the allele of the row. The reference
already carries the asparagine of the published name T139N, so on the
reference the allele is no change, `=`, as M4's g. name of L and the
reference's b allele of B are written (research 10.8); the published
name is beside it. Both RefSeq records, the predicted mRNA and the
chromosome, are read from the reference genome. (The rows were first
written from the reference to the threonine, c.416A>C p.(N139T), the
opposite direction; the code review of 2 December 2026 found it.)
OMIA's row pairs c.416A>C with p.(T139N), which cannot both hold. The
reading of the reference, the gene being on the + strand, is
`computed`; which form is the new one is not known (`unverified`).

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.T.extra.Taas.name` | remolino atípico | atypical swirl | | R13, research 10.8 |
| `genePages.T.extra.Taas.dna` | Cambia un {term:aminoAcid}. El {term:referenceGenome} ya lleva la forma con asparagina, así que no es seguro cuál de las dos formas es la nueva. | One {term:aminoAcid} changes. The {term:referenceGenome} already carries the form with asparagine, so which of the two forms is the new one is not certain. | | R13, R78, research 10.8 |
| `genePages.T.extra.Taas.looks` | Un dibujo de remolinos atípico, que no todos los que lo llevan muestran. | An atypical swirled pattern, which not every carrier shows. | | R13, research 1.2 |
| `genePages.T.note.transcript` | OMIA da S59* y D228N sobre otro modelo de ARN, `XM_045057766.1`; los dos modelos numeran igual los primeros 228 codones, así que aquí los tres cambios se dan sobre uno solo. OMIA escribe este locus Ta. | OMIA gives S59* and D228N on another RNA model, `XM_045057766.1`; the two models number the first 228 codons alike, so the three changes are given here on one of them. OMIA writes this locus Ta. | computed | R78, research 10.8 |
| `genePages.T.note.oneAllele` | Tres cambios distintos dan el mismo alelo, {tb}: dos son codones de parada y uno cambia un aminoácido. De los gatos asilvestrados analizados, los 58 clásicos llevaban dos copias de S59* o de W841*, en cualquier combinación, sin diferencia entre ellos. | Three different changes give the same allele, {tb}: two are stop codons and one changes an amino acid. Of the feral cats typed, all 58 blotched ones carried two copies of S59* or W841*, in any combination, with no difference between them. | shown | R13, research 11.2 |
| `genePages.T.note.d228n` | D228N no entró en ese recuento: que con los otros dos dé lo mismo es lo que se espera, y no está comprobado. | D228N was not part of that count: that it gives the same with the other two is expected, and not checked. | unverified | research 10.14, 11.5 |
| `genePages.T.dominance.1` | {TM}/{tb} se ve como {TM}/{TM}, rayado: de los mismos gatos, los 51 rayados no llevaban ninguna copia de S59* o W841*, o llevaban una. | {TM}/{tb} looks like {TM}/{TM}, mackerel: of the same cats, all 51 mackerel ones carried no copy or one of S59* or W841*. | shown | R13, research 11.2 |
| `genePages.T.dominance.2` | Que una copia de laeverina baste es la explicación general; nadie ha medido su actividad en gatos. | That one copy of laeverin is enough is the general explanation; nobody has measured its activity in cats. | analogy | R81, research 11.2 |

| class | drawn | also | look |
|---|---|---|---|
| mackerel | T: [TM, TM] | [TM, tb] | `mackerel` |
| blotched | T: [tb, tb] | | `blotched` |

### Ti, *DKK4*

Gene: `DKK4`, "dickkopf WNT signaling pathway inhibitor 4", NCBI Gene
101099547; `XM_023252567.2` / `XP_023108335.2`, 221 amino acids, XM.
Location: B1, `NC_058371.1`, 40,428,737–40,431,634, +. OMIA:
001484-9685. Hidden by white: yes.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.Ti.about.1` | DKK4 es una proteína que la célula suelta al exterior y que frena la señal WNT, una de las señales con que se organizan las células del embrión. | DKK4 is a protein the cell releases, which dampens the WNT signal, one of the signals by which the cells of an embryo organise themselves. | analogy | R77, research 10.9 |
| `genePages.Ti.about.2` | En la piel del feto se fabrica en las zonas que serán marcas oscuras, y esas zonas dan pelo oscuro en todas las mudas. Como la laeverina, actúa sobre el dibujo que se fija en el feto, antes de que haya pigmento. | In the skin of the fetus it is made in the zones that will be dark markings, and those zones grow dark hair through every moult. Like laeverin, it acts on the pattern laid down in the fetus, before there is any pigment. | shown | R14, research 9.2, 10.9 |

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| Ti<sup>A</sup> | C63Y | `XM_023252567.2:c.188G>A` | `NC_058371.1:g.40429492G>A` | `p.(C63Y)` | missense | — | 1307 | no | |
| Ti<sup>A</sup> | A18V | `XM_023252567.2:c.53C>T` | `NC_058371.1:g.40428846C>T` | `p.(A18V)` | missense | — | 1308 | no | |

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.Ti.note.names` | OMIA llama Ti<sup>A</sup> a C63Y y Ti<sup>CK</sup> a A18V; este sitio los reúne en un solo alelo, {TiA}. | OMIA calls C63Y Ti<sup>A</sup> and A18V Ti<sup>CK</sup>; this site joins them in one allele, {TiA}. | | R78, research 1.2, 10.9 |
| `genePages.Ti.note.oneAllele` | Los gatos que llevan C63Y en un cromosoma y A18V en el otro son <en>ticked</en>, 7 en un pedigrí de singapuras: los dos cambios se comportan como un solo alelo. | Cats with C63Y on one chromosome and A18V on the other are ticked, 7 in a Singapura pedigree: the two changes behave as one allele. | shown | R14, R15, research 11.2 |
| `genePages.Ti.dominance.1` | {TiA}/{Tiwt} queda entre los dos homocigotos: con una copia, el cuerpo pierde las rayas salvo en las patas y la cola; con dos, las pierde del todo. Es {term:incompleteDominance}. | {TiA}/{Tiwt} falls between the two homozygotes: with one copy the body loses its stripes but on the legs and tail; with two it loses them all. It is {term:incompleteDominance}. | shown | R14, research 1.2, 11.2 |
| `genePages.Ti.dominance.2` | Los dos cambios dan menos DKK4: en células de cultivo, casi nada de la proteína A18V sale de la célula, y de la C63Y sale un 60 % menos. | Both changes give less DKK4: in cultured cells, almost none of the A18V protein leaves the cell, and about 60% less of the C63Y one. | shown | R14, research 11.2 |
| `genePages.Ti.dominance.3` | Un alelo que pierde función y aun así se nota con una copia indica que media proteína no basta: DKK4 tiene {term:haploinsufficiency}. | An allele that loses function and still shows with one copy means that half the protein is not enough: DKK4 shows {term:haploinsufficiency}. | inferred | R14, R82, research 11.2 |
| `genePages.Ti.dominance.4` | En un feto con una sola copia de A18V, el mapa de las futuras marcas en la piel ya era distinto, de manchas más pequeñas y numerosas. Es un solo embrión. | In a fetus with one copy of A18V, the map of the future markings in the skin was already different, with smaller and more numerous spots. It is one embryo. | shown | R14, research 11.2 |
| `genePages.Ti.dominance.5` | Los autores proponen que las marcas salen de un juego de dos señales: las proteínas WNT activan cerca, DKK4 frena más lejos, y la distancia entre marcas depende de cuánto freno hay. Eso explicaría que la mitad de DKK4 ya cambie el dibujo; ese último paso no lo dice el artículo. | The authors propose that the markings come from an interplay of two signals: the WNT proteins activate nearby, DKK4 dampens further away, and the spacing of the markings depends on how much dampening there is. That would explain why half the DKK4 already changes the pattern; the paper does not take that last step. | proposal, unverified | R14, research 11.2 |
| `genePages.Ti.dominance.6` | Si C63Y y A18V dan lo mismo con una sola copia no se ha publicado. | Whether C63Y and A18V give the same with one copy has not been published. | unverified | research 11.2, 11.5 |

| class | drawn | also | look |
|---|---|---|---|
| ticked | Ti: [TiA, TiA] | | `ticked` |
| ticked, one copy | Ti: [TiA, Tiwt] | | `tickedBars` |
| not ticked | Ti: [Tiwt, Tiwt] | | `tabby` |

### Sp, no molecular gene

Gene: null. Location: unknown, with no mark. OMIA: none. Hidden by white: yes. The
molecular section shows `genePages.molecular.none`, then the
statements below.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.Sp.location` | Nadie lo ha situado en el genoma: no se sabe en qué cromosoma está, y puede que sean varios loci. | Nobody has mapped it: its chromosome is not known, and it may be several loci. | | R16, research 1.2, 10.10 |
| `genePages.Sp.about.1` | Un estudio de pedigríes de 2010 encontró que al menos tres loci fijan el dibujo del atigrado, y que uno o más loci rompen las rayas del atigrado rayado en manchas. Situó en el genoma los loci Ti y T, pero no el de las manchas. | A 2010 pedigree study found that at least three loci set the tabby pattern, and that one or more loci break a mackerel tabby's stripes into spots. It mapped the Ti and T loci, but not the one of the spots. | shown | R16, research 10.10 |
| `genePages.Sp.about.2` | En 2024, con genomas de gatos bengalíes, se vio que sus manchas y rosetas vienen de variación del gato doméstico, no del gato leopardo; no se nombró ningún gen. | In 2024, genomes of Bengal cats showed that their spots and rosettes come from domestic-cat variation, not from the leopard cat; no gene was named. | shown | R47, research 10.10 |
| `genePages.Sp.about.3` | Hasta el 1 de diciembre de 2026 no se encontró en OMIA ninguna ficha del moteado, ni un gen candidato, ni un test comercial. | Up to 1 December 2026, no OMIA page for spotting, no candidate gene and no commercial test were found. | | research 10.10 |
| `genePages.Sp.note.model` | Este sitio trata el moteado como un solo locus con un alelo {term:dominant}, {Sp}. Es una suposición, para poder dibujar el gato: no se sabe cómo se hereda ni cuántos loci intervienen. | This site treats spotting as one locus with a {term:dominant} allele, {Sp}. It is an assumption, made to draw the cat: how it is inherited, and how many loci take part, is not known. | assumed | R16, research 1.2, 10.10 |
| `genePages.Sp.dominance.1` | {Sp}/{sp} se dibuja como {Sp}/{Sp} porque este sitio supone {Sp} dominante. La suposición viene de la serie clásica de un solo locus, en la que el abisinio dominaba sobre el moteado, el moteado sobre el rayado y el rayado sobre el clásico, leída como un locus aparte. | {Sp}/{sp} is drawn like {Sp}/{Sp} because this site assumes {Sp} dominant. The assumption comes from the classical single-locus series, in which Abyssinian was dominant over spotted, spotted over mackerel and mackerel over blotched, read as a separate locus. | assumed, classical | R16, research 11.2 |

| class | drawn | also | look |
|---|---|---|---|
| spotted | Sp: [Sp, Sp] | [Sp, sp] | `spotted` |
| not spotted | Sp: [sp, sp] | | `tabby` |

### KIT, *KIT*

Gene: `KIT`, "KIT proto-oncogene, receptor tyrosine kinase", NCBI Gene
493766; `NM_001009837.3` / `NP_001009837.3`, 978 amino acids, NM.
Location: B1, `NC_058371.1`, 161,303,938–161,389,917, −. OMIA:
000209-9685, 001737-9685, 001580-9685. Hidden by white: no.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.KIT.about.1` | KIT es un receptor de la superficie de la célula. Cuando se le une su señal, la proteína KITLG, da a la célula la orden de sobrevivir y de multiplicarse. Actúa en la sangre, en las células que darán óvulos y espermatozoides, y en las de pigmento. | KIT is a receptor on the surface of the cell. When its signal, the protein KITLG, binds it, it tells the cell to survive and multiply. It acts in the blood, in the cells that will give eggs and sperm, and in pigment cells. | analogy | R77, research 10.11 |
| `genePages.KIT.about.2` | Las {term:pigmentCell:plural} jóvenes nacen en la {term:neuralCrest} del embrión y viajan hasta la piel, y necesitan KIT para sobrevivir por el camino. Donde no llegan, el pelo crece blanco. | Young {term:pigmentCell:plural} arise in the {term:neuralCrest} of the embryo and travel to the skin, and need KIT to survive on the way. Where they do not arrive, the hair grows white. | stated | R2, research 9.10, 10.11 |

Alleles: W, S, w<sup>+</sup> (wild type), w<sup>g</sup>; then
w<sup>sal</sup>, not in the builder.

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| W | W | — | `NC_058371.1:g.161388687_161388688insN[617]` | — | regulatoryInsertion | — | 994 | no | |
| S | S | — | `NC_058371.1:g.161388687_161388688insN[7125]` | — | regulatoryInsertion | — | 732 | no | |
| w<sup>g</sup> | w<sup>g</sup> | `NM_001009837.3:c.1035_1036delinsCA` | `NC_058371.1:g.161337385_161337386delinsTG` | `p.(E345_H346delinsDN)` | inFrame | — | 620 | no | |
| w<sup>sal</sup> (`wsal`) | w<sup>sal</sup> | — | `NC_058371.1:g.161142880_161237957del` | — | distantDeletion | — | 1695 | no | unverified |

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.KIT.extra.wsal.name` | salmiak | salmiak | | R19, research 1.2, 10.11 |
| `genePages.KIT.extra.wsal.dna` | Falta un tramo de unas 95.000 {term:base:plural}, a unas 65.000 bases del gen, fuera de él. | A stretch of about 95,000 {term:base:plural} is missing, about 65,000 bases from the gene, outside it. | | R19, research 10.11 |
| `genePages.KIT.extra.wsal.looks` | Con dos copias: pelos de punta blanca en el cuerpo y las extremidades blancas; se encontró en gatos de Finlandia. | With two copies: white-tipped hairs on the body and white extremities; found in cats in Finland. | | R19, research 1.2 |
| `genePages.KIT.note.twoAlleles` | {W} y {S} son dos inserciones del mismo {term:retrovirus} antiguo, FERV1, en el mismo sitio del primer {term:intron} del gen. {S} es el virus entero, 7125 bases, con una {term:ltr} en cada extremo; {W} es una LTR sola, de unas 620 bases. Dos cambios en un mismo sitio dan aquí dos alelos de efectos distintos: lo contrario que en el locus L, donde cinco cambios distintos dan un solo alelo. | {W} and {S} are two insertions of the same old {term:retrovirus}, FERV1, at the same place in the first {term:intron} of the gene. {S} is the whole virus, 7,125 bases, with an {term:ltr} at each end; {W} is one LTR alone, about 620 bases. Two changes at one place give two alleles with different effects here: the reverse of the L locus, where five different changes give one allele. | shown | R17, research 10.11 |
| `genePages.KIT.dominance.1` | {W} y {S} no cambian la proteína: interrumpen, en el primer intrón, un tramo que casi no ha cambiado en la evolución de los mamíferos y que en el ratón hace falta para fabricar mucho KIT. Los autores proponen que así las células de pigmento sobreviven o viajan peor; nadie ha medido KIT en estos gatos. | {W} and {S} do not change the protein: in the first intron they interrupt a stretch that has barely changed in the evolution of mammals, which the mouse needs to make much KIT. The authors propose that pigment cells then survive or travel less well; nobody has measured KIT in these cats. | proposal | R17, research 11.2 |
| `genePages.KIT.dominance.2` | {W} domina del todo sobre el color del pelo: los 33 gatos con {W} de un estudio de 270 gatos eran blancos, 6 {W}/{W} y 27 {W}/{wwt}. | {W} is fully dominant for the colour of the coat: all 33 cats with {W} in a study of 270 cats were white, 6 {W}/{W} and 27 {W}/{wwt}. | shown | R17, research 1.2, 11.2 |
| `genePages.KIT.dominance.3` | Por qué basta una copia no se sabe. En el ratón, un alelo de Kit que no da receptor deja poco blanco con una sola copia, así que {W} debe de hacer algo más que apagar su propia copia; nadie lo ha estudiado. | Why one copy is enough is not known. In the mouse, a Kit allele that makes no receptor leaves little white with one copy, so {W} must do more than switch off its own copy; nobody has studied it. | analogy, abstractOnly, unverified | R85, research 11.2 |
| `genePages.KIT.dominance.4` | Para el oído, en cambio, {W} queda a medias: en un pedigrí, el 73 % de los gatos {W}/{W} eran sordos y ninguno oía bien, y de los {W}/{wwt} era sordo el 20,8 % y oía bien el 58 %. La dominancia depende del rasgo que se mire. | For hearing, though, {W} falls halfway: in one pedigree 73% of {W}/{W} cats were deaf and none heard normally, while of the {W}/{wwt} cats 20.8% were deaf and 58% heard normally. Dominance depends on the trait scored. | shown | R17, research 4.1, 11.2 |
| `genePages.KIT.dominance.4eyes` | Para los ojos puede que también quede a medias: los ojos azules parecen más frecuentes con dos copias de {W} que con una. | For the eyes it may fall halfway too: blue eyes seem more frequent with two copies of {W} than with one. | suggested | R17, research 4.1, 11.2 |
| `genePages.KIT.dominance.5` | {S} tiene {term:incompleteDominance}: los {S}/{S} suelen tener más blanco que los {S}/{wwt}, pero los dos grupos se solapan mucho. Además, 2 de 42 gatos {S}/{S} y 1 de 54 {S}/{wwt} no tenían nada de blanco: la {term:penetrance} de {S} es incompleta. | {S} shows {term:incompleteDominance}: {S}/{S} cats usually have more white than {S}/{wwt} cats, but the two groups overlap widely. And 2 of 42 {S}/{S} cats and 1 of 54 {S}/{wwt} had no white at all: the {term:penetrance} of {S} is incomplete. | shown | R17, R18, research 4.5, 11.2 |
| `genePages.KIT.dominance.6` | Que dos copias de {S} dejen menos células de pigmento que una encaja con un efecto de la dosis de KIT, como en el ratón, donde una sola copia alterada de Kit ya se nota; en gatos no se ha comprobado. | That two copies of {S} leave fewer pigment cells than one fits a dose effect of KIT, as in the mouse, where one altered copy of Kit already shows; it has not been checked in cats. | analogy, abstractOnly, unverified | R85, research 11.2 |
| `genePages.KIT.dominance.7` | El orden es {W}, {S}, {wwt}, {wg}: {S} es {term:recessive} frente a {W} y domina sobre {wwt}, y {wg} es recesivo frente a {wwt}. | The order is {W}, {S}, {wwt}, {wg}: {S} is {term:recessive} to {W} and dominant over {wwt}, and {wg} is recessive to {wwt}. | shown | R17, R20, research 1.2, 11.2 |
| `genePages.KIT.dominance.8` | {S} no se ha cruzado nunca con {wg} en un estudio publicado: que domine sobre {wg} es una suposición de este sitio. | {S} has never been crossed with {wg} in a published study: that it is dominant over {wg} is an assumption of this site. | assumed | research 1.2, 10.14 |
| `genePages.KIT.dominance.9` | {wg} cambia dos aminoácidos contiguos de la parte exterior del receptor; se supone que rinde algo menos y que una copia de {wwt} basta. No se ha estudiado. | {wg} changes two adjacent amino acids of the outer part of the receptor; it is presumed to work somewhat less, with one copy of {wwt} enough. It has not been studied. | analogy, unverified | research 10.11, 11.2 |

The w<sup>sal</sup> row is `unverified` for its look, which research 1.2
takes from secondary summaries; its deletion and its recessiveness are
R19's.

W/W is a class of its own: its eyes are drawn with other weights
(`phenotype.json`, eyes under W: 70 both blue, 18 odd, 12 neither for
W/W; 18, 12 and 70 for W with any other allele), so the same seed can
give W/W and W/w<sup>+</sup> different eyes.

| class | drawn | also | look | seed, white | notes |
|---|---|---|---|---|---|
| white, two copies of W | KIT: [W, W] | | `whiteTwoW` | chosen (eyes, blue) | |
| white | KIT: [W, wwt] | [W, S], [W, wg] | `white` | chosen (eyes, not blue) | |
| much white | KIT: [S, S] | | `highWhite` | chosen, high | |
| bicolour | KIT: [S, wwt] | [S, wg] | `bicolour` | chosen, bicolour | `genePages.KIT.dominance.8` (assumed) |
| no white | KIT: [wwt, wwt] | [wwt, wg] | `tabby` | | |
| gloves | KIT: [wg, wg] | | `gloves` | | |

### L, *FGF5*

Gene: `FGF5`, "fibroblast growth factor 5", NCBI Gene 100136904;
`NM_001114546.1` / `NP_001108018.1`, 270 amino acids, NM. Location: B1,
`NC_058371.1`, 139,633,522–139,655,222, −. OMIA: 000439-9685. Hidden by
white: no.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.L.about.1` | FGF5 es una señal que suelta el {term:follicle} y que pone fin a la {term:anagen}, la fase en que el pelo crece: mientras dura, el pelo sigue creciendo. Sin FGF5 dura más, y el pelo sale más largo. Actúa en el folículo, no en las células de pigmento. | FGF5 is a signal released in the {term:follicle} that ends {term:anagen}, the phase in which the hair grows: while it lasts, the hair keeps growing. Without FGF5 it lasts longer, and the hair grows longer. It acts in the follicle, not in the pigment cells. | analogy, abstractOnly | R77, R86, research 10.12 |

| allele | name | c. | g. | p. | kind | published | OMIA | in reference | marks |
|---|---|---|---|---|---|---|---|---|---|
| l | M1 | `NM_001114546.1:c.356_357insT` | `NC_058371.1:g.139653676_139653677insA` | `p.(M119Ifs*43)` | frameshift | `c.ins356T` | 595 | no | computed |
| l | M2 | `NM_001114546.1:c.406C>T` | `NC_058371.1:g.139645946G>A` | `p.(R136*)` | nonsense | — | 311 | no | |
| l | M3 | `NM_001114546.1:c.474del` | `NC_058371.1:g.139634261del` | `p.(F158Lfs*104)` | frameshift | `c.474delT` | 498 | no | computed |
| l | M4 | `NM_001114546.1:c.475A>C` | `NC_058371.1:g.139634260=` | `p.(T159P)` | missense | — | 130 | yes | computed |
| l | M5 | `NM_001114546.1:c.577G>A` | `NC_058371.1:g.139634158C>T` | `p.(A193T)` | missense | — | 1368 | no | |

`computed` on M1 and M3 is for their protein names, worked out by the
research by translating the RefSeq coding sequence (10.12); on M4, for
the reference's carrying it, read on the sequence. The `=` of M4's g.
name is OMIA's way of saying the reference already has the base.

| key | es | en | marks | sources |
|---|---|---|---|---|
| `genePages.L.note.oneAllele` | Cinco cambios distintos de FGF5 se han encontrado en gatos de pelo largo: dos cambios del marco de lectura y un codón de parada, que rompen la proteína, y dos que cambian un aminoácido. M1 se describió en el ragdoll, M2 en el bosque de Noruega y M5 en el maine coon. Este sitio trata dos cualesquiera de ellos como {l}/{l}, un gato de pelo largo: el gen mendeliano es la variación, no la secuencia. | Five different changes in FGF5 have been found in long-haired cats: two frameshifts and a stop codon, which break the protein, and two that change one amino acid. M1 was described in the Ragdoll, M2 in the Norwegian Forest Cat and M5 in the Maine Coon. This site treats any two of them as {l}/{l}, a long-haired cat: the Mendelian gene is the variation, not the sequence. | shown | R21, R22, R23, research 1.1, 1.2, 10.12 |
| `genePages.L.note.m3m4` | M3 y M4 suelen ir juntos en el mismo cromosoma. | M3 and M4 often lie together on one chromosome. | shown | R22, R78, research 1.2, 10.12 |
| `genePages.L.note.combinations` | Que M4 y M5 anulen la proteína se deduce de que van con el pelo largo; no se ha medido. Y qué combinaciones de dos cambios se vieron en gatos está en un artículo del que solo se leyó el resumen. | That M4 and M5 abolish the protein is inferred from their going with long hair; it has not been measured. And which combinations of two changes were seen in cats is in a paper read only in its abstract. | inferred, unverified | R21, research 10.12, 10.14 |
| `genePages.L.dominance.1` | {L}/{l} se ve como {L}/{L}, pelo corto: {l} es {term:recessive}, también cuando sus dos copias son cambios distintos. | {L}/{l} looks like {L}/{L}, short hair: {l} is {term:recessive}, also when its two copies are different changes. | shown, abstractOnly | R21, research 11.2 |
| `genePages.L.dominance.2` | Con una copia de FGF5 basta para terminar la fase anágena a tiempo. En el ratón, los que no tienen FGF5 tienen el pelo largo, y un alelo sin función combinado con el alelo <en>angora</en> también lo da. | One copy of FGF5 is enough to end anagen on time. In the mouse, animals without FGF5 have long hair, and an allele with no function combined with the angora allele gives it too. | analogy, abstractOnly | R86, research 11.2 |

| class | drawn | also | look |
|---|---|---|---|
| short | L: [L, L] | [L, l] | `short` |
| long | L: [l, l] | | `long` |

## 6. The interactions

Each interaction is shown on the page of every locus in its `loci`,
under its heading, level 3, with its statements, then its rows of cats.
A genotype names only the loci that differ from the wild type; XY when
no complement is named, XX for the O/o cats. Sources and marks are
given per statement.

**`orangeAgouti`**, loci O, A. Heading `genePages.interaction.orangeAgouti.heading`:
"El naranja oculta el locus A" / "Orange hides the A locus".
- Statement (shown; R2, R28, research 1.2, 11.3): "El naranja actúa
  después de la señal de agutí, sobre PKA, así que el genotipo de A no
  cambia una zona naranja: un gato naranja enseña sus rayas aunque sea
  {a}/{a}. En una carey, {a}/{a} quita las rayas de las manchas negras
  y deja las de las naranja." / "Orange acts after the agouti signal,
  on PKA, so the genotype at A does not change an orange area: an
  orange cat shows its stripes even when it is {a}/{a}. In a
  tortoiseshell, {a}/{a} takes the stripes off the black patches and
  leaves them on the orange ones."
- Rows: O/Y a/a `redTabby` | o/Y a/a `solidBlack`; XX O/o `torbie` |
  XX O/o a/a `tortie` (seeds chosen).

**`orangeHidesBrown`**, loci O, B. Heading: "En lo naranja no se ve el
locus B" / "Orange areas do not show the B locus".
- Statement (inferred; R2, R7, R9, research 11.3): "TYRP1 solo actúa
  en la {term:eumelanin}, y las células naranja apenas la fabrican: un
  gato naranja puede llevar chocolate sin que se note. Sus hermanas
  carey lo mostrarían en sus manchas oscuras. Ningún estudio ha
  comparado gatos naranja {b}/{b} con {B}/{B}." / "TYRP1 acts on
  {term:eumelanin} only, and orange cells hardly make it: an orange
  cat can carry chocolate without showing it. Its tortoiseshell
  sisters would show it in their dark patches. No study has compared
  orange {b}/{b} cats with {B}/{B} ones."
- Rows: O/Y `redTabby` | O/Y b/b `redTabby`, alike; XX O/o a/a `tortie`
  | XX O/o a/a b/b `chocolateTortie` (seeds chosen).

**`diluteBothPigments`**, loci D, O. Heading: "El diluido aclara los
dos pigmentos" / "Dilute pales both pigments".
- Statement (shown; R10, research 11.3): "La dilución afecta a la
  {term:eumelanin} y a la {term:phaeomelanin}: el pigmento llega al
  pelo en grumos, sea negro o naranja. El naranja pasa a naranja
  claro, y una carey a azul y naranja claro." / "Dilute affects both
  {term:eumelanin} and {term:phaeomelanin}: the pigment reaches the
  hair in clumps, black or orange alike. Orange turns light orange,
  and a tortoiseshell blue and light orange."
- Rows: O/Y `redTabby` | O/Y d/d `creamTabby`; XX O/o a/a `tortie` |
  XX O/o a/a d/d `blueCream` (seeds chosen).

**`spottingPatches`**, loci KIT, O. Heading: "Las manchas blancas
agrandan las de la carey" / "White spotting makes a tortoiseshell's
patches larger".
- Statement (proposal; R2, research 11.3, 11.5): "En una calicó, {S}
  deja sobrevivir menos líneas de células de pigmento, y las que
  quedan ocupan más piel, así que las manchas naranja y negras salen
  más grandes. Es la explicación de los autores; nadie ha medido el
  tamaño de las manchas." / "In a calico, {S} lets fewer lines of
  pigment cells survive, and those left cover more skin, so the orange
  and black patches are larger. This is the authors' explanation;
  nobody has measured the size of the patches."
- Rows: XX O/o a/a `tortie` | XX O/o a/a S/w<sup>+</sup> `calico`, white
  bicolour (seeds chosen).

**`silverOnOrange`**, loci I, O. Heading: "El plateado en un gato
naranja: <en>cameo</en>" / "Silver on an orange cat: cameo".
- Statement (shown; R11, R12, research 9.5, 11.3): "{I} frena más la
  {term:phaeomelanin} que la {term:eumelanin}, así que en un gato
  naranja deja un pelo casi blanco con la punta naranja pálido, el
  <en>cameo</en>; en un atigrado negro quita el fondo amarillo y deja
  las rayas negras." / "{I} holds back {term:phaeomelanin} more than
  {term:eumelanin}, so on an orange cat it leaves a near-white hair
  with a pale orange tip, the cameo; on a black tabby it takes away
  the yellow ground and leaves the black stripes."
- Rows: O/Y `redTabby` | O/Y I/i `cameo` | I/i `silverTabby`.

**`pointOnOrange`**, loci C, O. Heading: "Los alelos del colorpoint
también aclaran el naranja" / "The colourpoint alleles pale orange too".
- Statement (inferred; research 3, 11.3): "La {term:tyrosinase} hace
  falta para los dos pigmentos, así que {cs}/{cs} también deja pálido
  el cuerpo de un gato naranja, con las puntas naranja." / "The enzyme
  {term:tyrosinase} is needed for both pigments, so {cs}/{cs} also
  leaves an orange cat's body pale, with orange points."
- Rows: O/Y `redTabby` | O/Y c<sup>s</sup>/c<sup>s</sup> `redPoint`.

**`agoutiHidesPattern`**, loci A, T. Heading: "{a}/{a} oculta el dibujo
del atigrado" / "{a}/{a} hides the tabby pattern".
- Statement (shown; R13, research 9.3, 11.3): "Un gato negro también
  tiene un genotipo de atigrado: las rayas están, pero negras sobre
  negro, y apenas se ven. Lo mismo pasa con los loci Ti y Sp." / "A
  black cat has a tabby genotype too: the stripes are there, but black
  on black, and can hardly be seen. The same holds for the Ti and Sp
  loci."
- Statement (proposal; R13): "Los autores lo explican porque, sin
  agutí, los genes de la {term:eumelanin} ya están encendidos en todo el
  pelo." / "The authors explain it by the genes of {term:eumelanin}
  being already switched on throughout the hair, without agouti."
- Rows: `tabby` | a/a `solidBlack`; a/a `solidBlack` | a/a
  t<sup>b</sup>/t<sup>b</sup> `solidBlack`, alike.

**`silverAndSmoke`**, loci A, I. Heading: "Plateado y humo son el mismo
alelo" / "Silver and smoke are the same allele".
- Statement (review; R12, R67, research 9.5, 11.3): "{I} sobre un pelo
  con bandas da el atigrado plateado; sobre un pelo sin bandas, el de un
  {a}/{a}, da el humo: un gato de color liso con la base del pelo
  blanca." / "{I} on a banded hair gives the silver tabby; on an
  unbanded hair, an {a}/{a} cat's, it gives smoke: a solid-coloured cat
  with white hair bases."
- Rows: I/i `silverTabby` | a/a I/i `smoke`.

**`brownEumelaninOnly`**, locus B. Heading: "El marrón cambia solo el
pigmento negro" / "Brown changes the black pigment only".
- Statement (shown; R7, R9, research 9.8, 11.3): "El chocolate y la
  canela cambian solo la {term:eumelanin}: las partes oscuras del pelo
  pasan a marrón, y la banda amarilla de cada pelo queda como estaba." /
  "Chocolate and cinnamon change {term:eumelanin} only: the dark parts
  of the hair turn brown, and the yellow band of each hair stays as it
  was."
- Rows: `tabby` | b<sup>l</sup>/b<sup>l</sup> `cinnamonTabby`.

**`lilac`**, loci B, D. Heading: "Marrón y diluido juntos: lila" /
"Brown and dilute together: lilac".
- Statement (registry; R10, research 3, 10.6): "Los dos loci cambian la
  eumelanina de maneras distintas, y sus efectos se suman: el chocolate
  diluido es lila." / "The two loci change eumelanin in different ways,
  and their effects add up: chocolate diluted is lilac."
- Rows: a/a b/b `solidChocolate` | a/a b/b d/d `solidLilac`.

**`brownOnPoints`**, loci B, C. Heading: "El marrón se ve en las puntas"
/ "Brown shows on the points".
- Statement (registry; research 3, 11.3): "En un colorpoint, el color de
  las puntas es el de su locus B: con {B}, marrón muy oscuro; con
  {b}/{b}, chocolate." / "In a colourpoint, the colour of the points is
  that of its B locus: with {B}, very dark brown; with {b}/{b},
  chocolate."
- Rows: a/a c<sup>s</sup>/c<sup>s</sup> `sealPoint` | a/a b/b
  c<sup>s</sup>/c<sup>s</sup> `chocolatePoint`.

**`albinoHidesAll`**, locus C. Heading: "{c}/{c} oculta todo el color"
/ "{c}/{c} hides every colour".
- Statement (shown; R8, research 2.1, 11.3): "Sin tirosinasa no se
  fabrica ningún pigmento: un gato albino es blanco, con ojos azul
  pálido, lleve lo que lleve en los demás loci. Estos dos gatos se ven
  iguales; cruzados con un gato de color, darían gatitos distintos." /
  "Without tyrosinase no pigment is made: an albino cat is white, with
  pale blue eyes, whatever it carries at the other loci. These two cats
  look the same; crossed with a coloured cat, they would give different
  kittens."
- Statement (inferred; research 11.3): "Que oculte también el naranja
  se deduce de que la tirosinasa hace falta para los dos pigmentos." /
  "That it hides orange too is inferred from tyrosinase being needed
  for both pigments."
- Rows: O/Y c/c `albino` | a/a c/c `albino`, alike.

**`patternOnPoints`**, loci C, A. Heading: "El dibujo se ve en las
puntas" / "The pattern shows on the points".
- Statement (registry; research 3, 11.3): "Un colorpoint deja ver el
  dibujo del atigrado en las puntas: un gato {A}/{A}
  {cs}/{cs} es un colorpoint atigrado, el <en>lynx point</en> o
  <en>tabby point</en> de los estándares." / "A colourpoint shows the
  tabby pattern on its points: an {A}/{A} {cs}/{cs} cat is a
  tabby colourpoint, the lynx point or tabby point of the standards."
- Rows: c<sup>s</sup>/c<sup>s</sup> `tabbyPoint` | a/a
  c<sup>s</sup>/c<sup>s</sup> `sealPoint`.

**`eyesUnderWhite`**, loci C, KIT. Heading: "Bajo el blanco, TYR puede
decidir los ojos" / "Under white, TYR can set the eyes".
- Statement (shown; R17, research 2.1, 4.1): "{W} hace más frecuentes
  los ojos azules, pero no los fija: un gato {W}/{wwt} puede tener ojos
  de otro color." / "{W} makes blue eyes more frequent, but does not fix
  them: a {W}/{wwt} cat can have eyes of another colour."
- Statement `interaction.eyesUnderWhite.dose` (suggested; R17, research
  4.1, 11.2; Decision 14): "Que lo haga más con dos copias que con una
  lo sugiere un estudio de 270 gatos, con solo 6 {W}/{W} y 27
  {W}/{wwt}, que comparó cada genotipo con todos los demás gatos, no
  los dos entre sí." / "That it does so more with two copies than with
  one is suggested by a survey of 270 cats, with only 6 {W}/{W} and 27
  {W}/{wwt}, which compared each genotype with all the other cats, not
  the two with each other."
- Statement (inferred; R6, research 2.1, 2.2): "{cs}/{cs} da ojos azules
  a cualquier gato, blanco o no; por eso un gato blanco {cs}/{cs} tiene
  siempre los ojos azules: el pelo es blanco por KIT, y los ojos, azules
  por TYR." / "{cs}/{cs} gives any cat blue eyes, white or not; so a
  white {cs}/{cs} cat always has blue eyes: the coat is white because of
  KIT, the eyes blue because of TYR."
- Rows: W/w<sup>+</sup> `white` (seed chosen so that the eyes are not
  blue; the chance line of the eyes) | W/w<sup>+</sup>
  c<sup>s</sup>/c<sup>s</sup> `whiteBlueEyes`.

The draft quoted a review, that most blue-eyed white cats are
colourpoints [R12]; the session proposes to drop it (Decision 11).

**`tickedHidesTabby`**, loci Ti, T. Heading: "<en>Ticked</en> oculta el
locus T" / "Ticked hides the T locus".
- Statement (stated; R14, research 11.3): "Un gato <en>ticked</en>
  también tiene un genotipo de atigrado, que solo se ve en sus crías no
  <en>ticked</en>: rayado y clásico solo se distinguen en un gato sin
  {TiA}." / "A ticked cat has a tabby genotype too, which shows only in
  its non-ticked kittens: mackerel and blotched can be told apart only
  in a cat without {TiA}."
- Statement (stated; R13, research 12.1): "Por eso {tb} abunda en razas
  que lo ocultan: entre los abisinios analizados, W841* tenía una
  frecuencia de 1." / "That is why {tb} is common in breeds that hide
  it: among the Abyssinians typed, W841* had a frequency of 1."
- Rows: Ti<sup>A</sup>/Ti<sup>A</sup> `ticked` | Ti<sup>A</sup>/Ti<sup>A</sup>
  t<sup>b</sup>/t<sup>b</sup> `ticked`, alike; `mackerel` |
  t<sup>b</sup>/t<sup>b</sup> `blotched`.

**`tickedOnSolid`**, loci Ti, A. Heading: "<en>Ticked</en> en un gato
liso" / "Ticked on a solid cat".
- Statement (stated; R14, research 11.3): "En el burmés, que es
  {a}/{a}, se seleccionó <en>ticked</en> porque borra las marcas
  fantasma de un gato liso, las rayas tenues que a veces se ven en un
  negro, según los autores. En un gato real, esa sería la única
  diferencia visible entre los dos gatos lisos. Este sitio no dibuja
  marcas fantasma, así que aquí se ven iguales: {a}/{a} oculta el
  <en>ticked</en> como oculta las rayas. Con {A}, en cambio, se
  distinguen." / "In the Burmese, which is {a}/{a}, ticked was selected
  because it removes the ghost markings of a solid cat, the faint
  stripes sometimes seen on a black one, according to the authors. In a
  real cat that would be the only visible difference between the two
  solid cats. This site draws no ghost markings, so they look the same
  here: {a}/{a} hides ticking as it hides stripes. With {A}, they
  differ."
- Rows: Ti<sup>A</sup>/Ti<sup>A</sup> a/a `solidBlack` | a/a
  `solidBlack`, alike, without the line `genePages.interactions.alike`,
  since the statement says what a real cat would show;
  Ti<sup>A</sup>/Ti<sup>A</sup> `ticked` | `tabby`.

**`tickedOnOrange`**, loci Ti, O. Heading: "<en>Ticked</en> en un gato
naranja" / "Ticked on an orange cat".
- Statement (registry; research 2.1, 3.2, 11.3): "{TiA}/{TiA} en un
  gato naranja da un naranja <en>ticked</en>, sin rayas en el cuerpo:
  el abisinio que FIFe registra con el código ABY d." / "{TiA}/{TiA}
  on an orange cat gives a ticked orange, with no stripes on the body:
  the Abyssinian that FIFe registers with the code ABY d."

The draft compared it with the "red Abyssinian" of the standards, which
is genetically cinnamon, b<sup>l</sup>/b<sup>l</sup>, not orange
(research, executive summary item 19).
- Rows: O/Y Ti<sup>A</sup>/Ti<sup>A</sup> `tickedRed` | O/Y `redTabby`.

**`tickedHidesSpotted`**, loci Ti, Sp. Heading: "<en>Ticked</en> oculta
el moteado" / "Ticked hides spotting".
- Statement (classical, unverified; R16, research 11.3): "En la serie
  clásica de un solo locus, el abisinio dominaba sobre el moteado, que es
  lo que se vería si {TiA} ocultara el moteado. Con los loci ya separados
  no se ha comprobado; este sitio lo dibuja así." / "In the classical
  single-locus series, Abyssinian was dominant over spotted, which is
  what {TiA} hiding spotting would look like. With the loci now apart,
  it has not been tested; this site draws it so."
- Rows: Ti<sup>A</sup>/Ti<sup>A</sup> Sp/sp `ticked` | Sp/sp `spotted`.

**`spottedNeedsMackerel`**, loci Sp, T. Heading: "El moteado rompe las
rayas del rayado" / "Spotting breaks a mackerel tabby's stripes".
- Statement (shown; R16, research 11.3): "Las manchas son las rayas de
  un atigrado rayado, rotas en trozos por otro locus." / "Spots are the
  stripes of a mackerel tabby, broken into pieces by another locus."
- Statement (assumed; research 1.2, 11.3): "Los criadores describen
  también manchas que salen del dibujo clásico, más grandes e
  irregulares; no hay datos, y este sitio supone que {Sp} no cambia a
  un gato clásico." / "Breeders also describe spots that come from the
  blotched pattern, larger and irregular; there are no data, and this
  site assumes that {Sp} does not change a blotched cat."
- Rows: Sp/sp `spotted` | `mackerel` (the cats of the typical variation
  of Sp, drawn again here beside the pair they explain); Sp/sp
  t<sup>b</sup>/t<sup>b</sup> `blotched` | t<sup>b</sup>/t<sup>b</sup>
  `blotched`, alike.

**`whiteHidesAll`**, locus KIT. Heading: "{W} oculta todo el color" /
"{W} hides every colour".
- Statement (shown; R17, R12, research 11.3): "Un gato blanco tiene un
  genotipo de color completo, pero ninguna célula de pigmento llega a su
  piel para mostrarlo: los 33 gatos con {W} de un estudio eran blancos.
  {W} no oculta lo que TYR hace en los ojos." / "A white cat has a full
  colour genotype, but no pigment cells reach its skin to show it: all
  33 cats with {W} in one study were white. {W} does not hide what TYR
  does to the eyes."
- Rows: XX O/o W/w<sup>+</sup> `white` (seed chosen) | XX O/o `torbie`
  (seed chosen).

**`spottingLocal`**, locus KIT. Heading: "{S} solo oculta el color donde
hay blanco" / "{S} hides the colour only where there is white".
- Statement (shown; R17, research 1.2): "Un gato con {S} tiene color
  fuera del blanco, y ese color lo deciden los demás loci." / "A cat
  with {S} has colour outside the white, and the other loci decide that
  colour."
- Rows: a/a S/w<sup>+</sup> `blackAndWhite`, white bicolour (seed
  chosen) | a/a `solidBlack`.

**`birman`**, loci KIT, C. Heading: "Guantes y colorpoint: el sagrado
de Birmania" / "Gloves and colourpoint: the Birman".
- Statement (shown; R87, research 12.2): "El sagrado de Birmania es un
  colorpoint con guantes blancos: de 174 gatos de la raza analizados,
  172 eran {cs}/{cs} y 159 {wg}/{wg}." / "The Birman is a colourpoint
  with white gloves: of 174 cats of the breed typed, 172 were {cs}/{cs}
  and 159 {wg}/{wg}."
- Rows: a/a c<sup>s</sup>/c<sup>s</sup> `sealPoint` | a/a
  c<sup>s</sup>/c<sup>s</sup> w<sup>g</sup>/w<sup>g</sup>
  `sealPointGloves`.

**`linkage`**, loci KIT, L. Heading: "KIT y FGF5 están ligados" / "KIT
and FGF5 are linked". No cats.
- Statement (no mark; R75, research 6): "KIT y FGF5 están en el
  cromosoma B1, a unos 22 millones de bases uno de otro. Es
  {term:linkage}, no epistasia: no cambia cómo es ningún gato, sino
  cómo se reparten los alelos de los dos loci entre los gatitos de un
  cruce." / "KIT and FGF5 lie on chromosome B1, about 22 million bases
  apart. It is {term:linkage}, not epistasis: it changes no cat's look,
  but how the alleles of the two loci are shared among the kittens of a
  cross."
- Statement (computed; R24, research 6): "Con la tasa media de
  recombinación de ese cromosoma, se separarían en algo más de una
  cuarta parte de los gametos. La distancia genética de la que sale esa
  cifra es solo orientativa, ±50 %." / "At the average recombination
  rate of that chromosome, they would be separated in a little over a
  quarter of the gametes. The genetic distance that figure comes from is
  a rough guide only, ±50%."

**`hairLength`**, locus L. Heading: "La longitud del pelo no cambia el
color" / "Hair length changes no colour". No cats: the cats of the
typical variation of L show it.
- Statement (analogy, abstractOnly; R86, research 11.3): "La longitud
  del pelo la fija otro gen en otra célula, el folículo, no la célula de
  pigmento: un gato de pelo largo puede llevar cualquier color. Es la
  explicación general, con datos del ratón; ningún estudio con gatos lo
  ha comprobado." / "Hair length is set by another gene in another cell,
  the follicle, not the pigment cell: a long-haired cat can carry any
  colour. This is the general explanation, with data from the mouse; no
  study of cats has tested it."

That long hair makes the stripes look softer is a breeder observation
(research 11.3, 11.5) and is left out.

The interactions in which a white cat hides a colour locus,
`whiteHidesAll` and `albinoHidesAll`, are drawn on the KIT and C pages
only; every other page whose locus a white cat hides has the line
`genePages.interactions.hiddenBy` instead (page.md, section 6).

## 7. How it is verified

The data test, in Vitest under node, over the files of section 1:
- **Every locus is covered.** There is one `genePages/<LOCUS>.json` and
  one `i18n/genePages/<LOCUS>.json` for every id of `LOCI`, and no
  other; each locus's entry imports its own two files and no other
  locus's; every allele of `ALLELES` has a row in its locus's table, in
  the order of `ALLELES`, before the rows of alleles the builder does
  not offer; the genotypes of a locus's typical variation, `also`
  included, cover every canonical genotype of the locus exactly once,
  at O every genotype of XY and XX and the XXY male O/o/Y; every
  interaction names at least one locus, and every locus but L has at
  least one interaction with cats.
- **Every genotype is valid**: each allele id belongs to its locus, two
  per autosomal locus, and at O as many as the complement has X.
- **Both languages**: every key named in the structure files exists in
  the locus's text file or the common one, with `es` and `en`, the same
  placeholders and tags, as `i18n.md` asks; every allele placeholder
  names an allele of `ALLELES` or a `key` of a row not in the builder,
  but the named values of the screen's texts (`{cc}`, `{kitPage}`,
  `{cPage}`, `page.md`, section 6); every `{term:…}` is in the glossary.
- **Sources exist**: every text entry has sources, and each is an id of
  `sources.json`, R1 to R93 or a research section; every variant has
  sources.
- **Marks**: every mark is one of section 3, and `genePages.mark.<mark>`
  and `.about` exist for each; a statement of `about`, `notes`,
  `dominance` or an interaction has a mark, but those this spec gives
  without one, which the test lists by key.
- **No "factor"**: no text that a gene page shows contains "factor" or
  "factores" as a word of its own, in either language. The texts are
  those the page's entry imports and shows: the locus's and the common
  gene-page texts, the `genes.json` and `genePages.json` lines it
  shows, the words and glosses of the glossary terms they name, and the
  `look` words. A placeholder such as `{term:growthFactor}` is not a
  word. The official gene names of `genePages/<LOCUS>.json` and their
  Spanish names, `genePages.<LOCUS>.geneName`, are exempt (Decision 9).
- **The HGVS names** are well formed, beyond their prefix. A c. name is
  the locus's `mrna` accession, a colon and `c.`, then positions
  (`\d+`, with an optional `[+-]\d+`) and one change: `X>Y` with X and Y
  bases, `del`, `dup`, `ins` followed by bases or `N[\d+]`, `delins`
  followed by bases, or `=`; a bracketed list `c.[…;…]` holds several. A
  g. name is an `NC_` accession (for O, `NC_018741.3`) and `g.` in the
  same form, and must contain a change: a bare position fails. A p. name
  is `p.(`…`)` or a list of them, with three-letter or one-letter amino
  acids as the research writes them. The published names are not
  checked. Each OMIA variant number is a whole number.
- **The links** are made from the ids alone, and each id has its
  pattern: an NCBI Gene id is a whole number, an accession matches
  `^(NM|XM|NP|XP|NC)_\d+\.\d+$`, an OMIA phene `^\d{6}-9685$`.
- **The cats**: every cat of every locus file and of the interactions
  is checked against its caption, as `page.md`, section 8, says.

- **Added after the code review of 2 December 2026**: the gene symbol,
  the chromosome and the kind of location of each locus agree with
  `loci.json`; every seed is a `Seed` of the core, and the reader
  refuses one that is not; the background sentence of each locus is
  `.background` on every page but O and C; each tortoiseshell cat's
  visible patches hold both colours; every reference a page lists has
  a reader's citation with no working note ("read", "section",
  "E-utilities", "abstract"), ending with its identifiers; the numbers
  of the Spanish texts are written as `Intl.NumberFormat("es")` writes
  them, 95.000 and 7125.

The glossary's terms of section 2 are checked by `glossary.md`'s test
and script, as every term.

## 8. Decided by the owner

These continue the numbering of `page.md`, whose Decisions 1 to 4 are
the address, the builder's link, the place of the cats and the sentence
on epistasis. The owner approved the recommendation of each on 2
December 2026, and the spec is written to it; the options not taken are
kept below.

**Decision 5. Statements the research gives without a mark.** For a few
statements the research names a source but gives no label of
certainty.
- (a) Leave out every such statement.
- (b) Keep those whose mark follows from the research's own words, and
  leave out the rest.

Decided: (b). Kept, with why: `spottingLocal`,
`shown`, since its claim is the look of the 94 spotted cats of R17;
`lilac`, `brownOnPoints` and `patternOnPoints`, `registry`, since the
research points to its section 3, the registries' names; `tickedOnOrange`,
`registry`, from the FIFe code of section 2.1; `pointOnOrange`,
`inferred`, research 11.3's label for "restriction acts on both
pigments"; the protein descriptions (`about`), `analogy` where UniProt
annotates the cat's protein by similarity to other species, `shown`
where a cat study measured the effect. Nothing else is left without a
label.

**Decision 6. "Burmese" in Spanish.** The Burmese is "burmés" in Spanish
registries, and the Birman "sagrado de Birmania", which many call
"birmano". The builder's `genetics.json` and `genes.json` called
c<sup>b</sup> "sepia (birmano)", which reads as the Birman, the breed
of the gloves.
- (a) "burmés" for the Burmese everywhere, the builder's two texts
  included, and "birmano" or "sagrado de Birmania" for the Birman only.
- (b) Leave the builder as it is.

Decided: (a), decided by the session within the
owner's delegation; `genes.md` and `genotype-editor.md` are corrected
on this branch, and the two data files change with the code.

**Decision 7. The alleles the builder does not offer.** Research 10 lists
c<sup>2</sup>, c<sup>m</sup>, A<sup>Pbe</sup>, Ta<sup>as</sup> and
w<sup>sal</sup> for the gene pages.
- (a) Show them in the allele table, marked "not in the builder".
- (b) Leave them out, so that the table matches the builder.

Decided: (a), so that the page shows all the
Mendelian variation known at the locus.

**Decision 8. The length of the O deletion.** Kaelin et al. give 5,076
bases, Toh et al. "5.1 kb"; OMIA's g. name spans 5,074 (research 10.2,
a difference the research leaves UNVERIFIED). Decided: the note gives 5,076 bases with Toh's 5.1 kb beside it, the
table OMIA's name, and the 2-base difference is left to the research.

**Decision 9. The word "factor" in gene names.** The owner asked that no
text use the word "factor". It appears in FGF5's official name,
"fibroblast growth factor 5", its Spanish name "factor de crecimiento
de fibroblastos 5", and the glossary's "growth factor", which the
builder's L line uses. None means Mendel's factor. Decided: these stay, exempt from the test; the gene pages' own texts
call FGF5 "a signal".

**Decision 10. The breeds named.** The texts name a breed where a cited
paper does: the Ragdoll, the Norwegian Forest Cat and the Maine Coon
(L), the Burmese, the Singapura and the Tonkinese (C, Ti), the Birman
(KIT), the Abyssinian (T, Ti) and the Bengal (A, Sp). Research 12 adds
counts per breed for every locus. Decided: keep the
breeds where a paper supports them, and leave research 12's counts for
the builder's presets.

**Decision 11. Blue eyes in white cats.** The draft quoted a review, that
most white cats with blue eyes are colourpoints, {cs}/{cs} [R12].
- (a) Drop the review's claim, and say what the data show: W raises
  the frequency of blue eyes, more with two copies (R17, 6 W/W and 27
  W/w<sup>+</sup> cats), and
  c<sup>s</sup>/c<sup>s</sup> gives blue eyes in any cat.
- (b) Keep it, marked "from a review".

Decided: (a), as `eyesUnderWhite` is written.

**Decision 12. The names of the genes in Spanish.** NCBI gives each gene's
official name in English.
- (a) On the Spanish page, the Spanish name, with the official English
  name in brackets, marked as English; on the English page, the
  official name.
- (b) The official English name on both pages.

Decided: (a), with the names of section 5. Either
way the English name is shown untranslated, which `docs/architecture.md`
records as the one exception to its invariant 5.

**Decision 14. W's dose effect on the eyes.** Added after the code
review of 2 December 2026, which found that the survey of 270 cats
gives odds ratios of each genotype against all the other cats, not W/W
against W/w<sup>+</sup>; the direct comparison of the pedigree is for
deafness. Decided by the owner on 2 December 2026: the hearing keeps
"shown in cats"; that two copies of W give blue eyes more often than
one gets a new mark, `suggested`, "sugerido por los datos" / "suggested
by the data", with the sentence "Los datos de gatos apuntan a ello,
pero no lo comparan directamente." / "Cat data point to it, but do not
compare it directly.", in section 3. It applies to the eye part of
`interaction.eyesUnderWhite.1`, of `look.whiteTwoW` and of
`genePages.KIT.dominance.4`, which is split so that each part has its
mark. Not taken: "shown in cats" for both.

**Decision 15. The cats of C are drawn on a/a.** Added after the
render review of 2 December 2026, which measured that on the wild type
at the other loci the black stripes cover body and points alike, so
sepia (c<sup>b</sup>/c<sup>b</sup>) and mink (c<sup>b</sup>/c<sup>s</sup>)
look nearly the same, though their plans differ (the body paled 0.25
against 0.55). Decided by the owner on 2 December 2026: the typical
variation of C, and only of C, is drawn on a/a, a solid cat, as the
Burmese and the Tonkinese are, so that the body against the points
shows. A sentence of its own replaces `genePages.drawings.background`
on the C page, `genePages.drawings.backgroundC`: "Cada gato difiere de
los demás solo en este locus. En los otros loci lleva el {term:wildType},
salvo en A, donde lleva {a}/{a}: es un macho negro de pelo corto, sin
rayas, para que se vea el contraste entre el cuerpo y las puntas." /
"Each cat differs from the others at this locus alone. At every other
locus it carries the {term:wildType}, but at A, where it carries
{a}/{a}: a short-haired black male with no stripes, so that the
contrast between the body and the points shows." The `look` words of
C's classes lose their stripes, and the test of every caption against
its cat holds as before. Not taken: the wild type at every other locus.

## 9. Not in this spec

- The screen: [`page.md`](../apps/genes/page.md).
- The texts of the builder's panel, `.molecular` and `.looks`:
  [`genes.md`](genes.md).
- The loci of the "more genes" panel (research, section 5).
- Ensembl and UniProt links: research 10.13 gives them; the owner asked
  for NCBI Gene and RefSeq, and UniProt is cited as R77 in the sources.
- The coordinates of each variant on the previous assembly, felCat9,
  but O's.
