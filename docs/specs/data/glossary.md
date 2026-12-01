# Data spec: the glossary, `src/data/i18n/glossary.json`

The glossary gives each technical word the texts use, "stop codon",
"allele", "tyrosinase", a short gloss and a link to the Wikipedia
article on it, in Spanish and in English. A student reading the gene
panel meets the word with its meaning beside it, and can follow the link
to read more. Decided by the owner on 1 December 2026: a technical term
gets a short gloss where it first appears in a text, and a link to
Wikipedia in the page's language, whose text says it goes to
Wikipedia. The link opens in a new tab, so the cat on the page is kept,
and its text says so (decided on 1 December 2026, in place of the same
tab).

Written on 1 December 2026. State: **revised, awaiting the owner's
approval**, 1 December 2026. No code yet. It is read by the gene panel
([`docs/specs/ui/genotype-editor.md`](../ui/genotype-editor.md), section
7) through [`genes.json`](genes.md), and will be read by the gene pages
and the help. It extends `.claude/skills/coding/i18n.md`, which gains
the term placeholder below when it is built.

## 1. How a text names a term

A text names a term by a placeholder, `{term:stopCodon}`, or
`{term:stopCodon:plural}` for the plural. A placeholder, and not a tag,
because `i18n.md` allows no attribute on a tag, and the id of the term
is what the formatter needs. The formatter replaces it with the term's
word in the page's language, and in the place where the term first
appears in a **text unit**, one summary of the gene panel, or one page,
adds after the word its gloss and the link, in parentheses:

> a stop codon (three bases that tell the cell to end the protein
> there; *stop codon, on Wikipedia, opens in a new tab*) ends the
> protein early

The later appearances in the same unit are the word alone. The words of
the sentence around the placeholder agree with the term's word: "un
{term:stopCodon}", "una {term:deletion}", which the writer of the text
checks. A word kept in English on a Spanish page, "mink", "ticked", is
drawn with `lang="en"`, as the tag `<en>` does.

The link is an `<a>` to the article with `target="_blank"` and
`rel="noopener noreferrer"`, underlined. Its text is the term's word,
where it goes and what it does (`glossary.link`: "{word}, en
Wikipedia, se abre en una pestaña nueva" / "{word}, on Wikipedia, opens
in a new tab").

## 2. The format

One JSON object, keyed by the term's id, in camelCase:

```json
{
  "stopCodon": {
    "word":   { "es": "codón de parada", "en": "stop codon" },
    "plural": { "es": "codones de parada", "en": "stop codons" },
    "gloss":  { "es": "tres bases que indican a la célula que la proteína termina ahí",
                "en": "three bases that tell the cell to end the protein there" },
    "wikipedia": { "es": "Codón de terminación", "en": "Stop codon" },
    "checked": "2026-12-01"
  }
}
```

- `word`, required; `plural`, when a text uses it; `lang`, `{ "es": "en" }`
  for a word kept in English on a Spanish page.
- `wikipedia` holds the article's title in each language; the link is
  `https://<lang>.wikipedia.org/wiki/` and the title with its spaces as
  underscores, percent-encoded. The Spanish article is chosen by reading
  Spanish Wikipedia, not taken from the English one: where the closest
  Spanish article has another scope, it says so in the table below.
- `checked`, the date on which both titles were found to exist. The
  check is a script run by hand, `scripts/check-wikipedia.ts`, with the
  network, through each Wikipedia's API, and its date is written in the
  file. The tests run offline and do not fetch.
- A gloss is a definition of the kind a textbook gives, and its source
  is the article it links to; the data test takes the `wikipedia` field
  as the source of the gloss.

## 3. The terms

The titles were checked to exist on 1 December 2026, through the API of
each Wikipedia, by the session that wrote this spec.

| id | word es / en | gloss es | gloss en | Wikipedia es | Wikipedia en |
|---|---|---|---|---|---|
| `factor` | factor / factor | la palabra de Mendel para lo que se hereda: lo que hoy llamamos un gen en el sentido mendeliano, la variación entre individuos | Mendel's word for what is inherited: what we now call a gene in the Mendelian sense, the variation between individuals | Leyes de Mendel | Mendelian inheritance |
| `locus` | locus, loci / locus, loci | el sitio de un gen en un cromosoma | the place of a gene on a chromosome | Locus | Locus (genetics) |
| `allele` | alelo / allele | una de las formas de un gen | one of the forms of a gene | Alelo | Allele |
| `dominant` | dominante / dominant | un alelo que se nota con una sola copia | an allele that shows with one copy | Dominancia (genética) | Dominance (genetics) |
| `incompleteDominance` | dominancia incompleta / incomplete dominance | cuando el heterocigoto queda entre los dos homocigotos: una copia da algo, dos dan más | when the heterozygote falls between the two homozygotes: one copy gives some, two give more | Dominancia incompleta | Dominance (genetics) (Incomplete dominance redirects there) |
| `recessive` | recesivo / recessive | un alelo que solo se nota con dos copias | an allele that shows only with two copies | Dominancia (genética) | Dominance (genetics) |
| `pigmentCell` | célula de pigmento / pigment cell | una célula de la piel, de los folículos del pelo y del ojo que fabrica pigmento (un melanocito) | a cell of the skin, the hair follicles and the eye that makes pigment (a melanocyte) | Melanocito | Melanocyte |
| `eumelanin` | eumelanina / eumelanin | el pigmento negro o marrón | the black or brown pigment | Melanina | Melanin |
| `phaeomelanin` | feomelanina / phaeomelanin | el pigmento rojo-amarillo | the red-yellow pigment | Melanina | Melanin |
| `enzyme` | enzima / enzyme | una proteína que hace que una reacción ocurra en la célula | a protein that makes a reaction happen in the cell | Enzima | Enzyme |
| `tyrosinase` | tirosinasa / tyrosinase | la enzima que empieza la fabricación de todo pigmento | the enzyme that starts the making of every pigment | Tirosinasa | Tyrosinase |
| `aminoAcid` | aminoácido / amino acid | una de las veinte piezas con que se construye una proteína | one of the twenty building blocks of a protein | Aminoácido | Amino acid |
| `base` | base / base | una letra del ADN: A, C, G o T | one letter of DNA: A, C, G or T | Base nitrogenada | Nucleotide base |
| `stopCodon` | codón de parada / stop codon | tres bases que indican a la célula que la proteína termina ahí | three bases that tell the cell to end the protein there | Codón de terminación | Stop codon |
| `splicing` | corte y empalme / splicing | el recorte del mensaje de un gen, que quita las partes que no forman la proteína | the cutting of a gene's message, which removes the parts that do not make the protein | Empalme de ARN | RNA splicing |
| `intron` | intrón / intron | un tramo dentro de un gen que se recorta de su mensaje | a stretch inside a gene that is cut out of its message | Intrón | Intron |
| `deletion` | deleción / deletion | un trozo de ADN que falta | a piece of DNA that is missing | Deleción (genética) | Deletion (genetics) |
| `retrovirus` | retrovirus / retrovirus | un virus que escribe sus genes en el ADN de la célula; algunas copias antiguas se heredan | a virus that writes its genes into the DNA of the cell; some old copies are inherited | Retroviridae (the family; Spanish Wikipedia has no article "Retrovirus") | Retrovirus |
| `membraneProtein` | proteína de membrana / membrane protein | una proteína anclada en la envoltura de la célula | a protein set in the outer envelope of the cell | Proteína de membrana | Membrane protein |
| `growthFactor` | factor de crecimiento / growth factor | una proteína que indica a las células que crezcan o que paren | a protein that tells cells to grow or to stop | Factor de crecimiento | Growth factor |
| `follicle` | folículo piloso / hair follicle | la pequeña bolsa de la piel donde crece un pelo | the small pocket in the skin where a hair grows | Folículo piloso | Hair follicle |
| `anagen` | fase anágena / anagen | la fase en que el pelo crece | the phase in which a hair grows | Folículo piloso (no article of its own) | Hair follicle (Anagen redirects there) |
| `points` | puntas / points | las orejas, la cara, las patas y la cola, las partes más frías del cuerpo | the ears, face, legs and tail, the coolest parts of the body | Gato siamés (no article on the points) | Points (coat color) |
| `mink` | mink (en) / mink | entre el sepia y el siamés: puntas claramente más oscuras que el cuerpo y ojos aguamarina | between sepia and Siamese: points clearly darker than the body, and aqua eyes | Gato tonkinés | Tonkinese cat |
| `ticked` | ticked (en) / ticked | cada pelo con bandas y sin rayas en el cuerpo, como en el abisinio | every hair banded and no stripes on the body, as in the Abyssinian | Abisinio (gato) | Abyssinian cat |

## 4. How it is verified

The data test, in Vitest under node:
- every term has `word`, `gloss` and `wikipedia` in both languages,
  none empty, and a `checked` date;
- every `{term:id}` in any file of `src/data/i18n/` names a term of the
  glossary, and every `{term:id:plural}` one with a `plural`;
- every title gives a well-formed address.

The script `scripts/check-wikipedia.ts` checks, with the network, that
each article exists, and is run when the glossary changes; a title that
became a redirect is written as its target.

## 5. Not in this spec

- The help and the gene pages, which will use the same terms and add
  their own.
- A page of the whole glossary: not planned.
