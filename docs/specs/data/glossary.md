# Data spec: the glossary, `src/data/i18n/glossary.json`

The glossary gives each technical word the texts use, "stop codon",
"allele", "tyrosinase", a short definition and a link to the Wikipedia
article on it, in Spanish and in English. A student reading the gene
panel sees which words are technical, opens one to read what it means,
and can follow the link to read more. Decided by the owner on 1
December 2026: a technical term opens a popover with its definition and
a link to Wikipedia in the page's language; the link opens in a new
tab, so the cat on the page is kept, and says so by an icon and a text
for screen readers only. This replaces the gloss in parentheses of the
first version, decided the same day.

Written on 1 December 2026. State: **revised and approved by the owner**, 1 December 2026, for the popovers, the icon of a new tab
and the term `mendelianVariation`; the rest approved by the owner the
same day. It is read by the gene panel
([`docs/specs/ui/genotype-editor.md`](../ui/genotype-editor.md), section
7) through [`genes.json`](genes.md), and will be read by the gene pages
and the help. It extends `.claude/skills/coding/i18n.md`, which gains
the term placeholder below when it is built.

## 1. How a text names a term

A text names a term by a placeholder, `{term:stopCodon}`, or
`{term:stopCodon:plural}` for the plural. A placeholder, and not a tag,
because `i18n.md` allows no attribute on a tag, and the id of the term
is what the formatter needs. The formatter replaces it with a **term
button**: the term's word in the page's language, in the text's flow.
The words of the sentence around the placeholder agree with the term's
word: "un {term:stopCodon}", "una {term:deletion}", which the writer of
the text checks. A word kept in English on a Spanish page, "mink",
"ticked", is drawn with `lang="en"`, as the tag `<en>` does.

### The term and its popover

- **How it looks.** The term is in the colour of links and has a dotted
  underline, so that it is told from the text by more than its colour
  (WCAG 1.4.1), and from a link, whose underline is solid.
- **How it opens.** A click, a tap, or Enter or Space when it has the
  focus, opens a popover beside it (React Aria's `DialogTrigger` with a
  `Popover` and a `Dialog`). The popover holds the term's word as its
  heading, its definition, and the link to Wikipedia. Escape, a second
  press of the term, or a click outside closes it, and the focus goes
  back to the term.
- **For a screen reader.** The term is a button named by its word,
  "tyrosinase"; React Aria says it opens a dialog. The popover is a
  dialog labelled by the term's heading; the focus moves into it when it
  opens, and the link is reached by the Tab key.
- **The link** is an `<a>` to the article with `target="_blank"` and
  `rel="noopener noreferrer"`, underlined. Its visible text is
  "Wikipedia"; a small external-link icon follows it, hidden from screen
  readers, and a text for screen readers only follows the icon, "(se
  abre en una pestaña nueva)" / "(opens in a new tab)". No visible text
  says that it opens a tab (decided by the owner on 1 December 2026),
  here or in any link of the site that opens one. Its accessible name
  is "Wikipedia: {word} (opens in a new tab)" (`glossary.link`, with
  `glossary.newTab`).
- **At 320 CSS pixels** the popover fits the width of the window, its
  text wraps, and nothing scrolls sideways.
- **Every appearance** of a term is a button, the first and the later
  ones alike, so that the student can open whichever they meet.

| key | es | en |
|---|---|---|
| `glossary.link` | Wikipedia: {word} | Wikipedia: {word} |
| `glossary.newTab` | (se abre en una pestaña nueva) | (opens in a new tab) |

`glossary.link` is the link's accessible name before the screen-reader
text, of which the visible "Wikipedia" is the start (WCAG 2.5.3).

## 2. The format

A page whose texts use terms no other page uses keeps them in a file of
its own, `src/data/i18n/glossary/<page>.json`, in the same format, and
passes them to the formatter with its texts, so that the other pages do
not download them: the cross simulator's seven terms, meiosis to p,
since 2 December 2026, when they put the builder's first load at 197.21
of its 200 KB. The tests and `scripts/check-wikipedia.ts` read every
file.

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

- `gloss` is the popover's definition.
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
| `mendelianVariation` | variación mendeliana / Mendelian variation | las diferencias entre individuos que se heredan en proporciones previsibles, las que estudió Mendel; lo que se llama el gen en el sentido mendeliano | the differences between individuals that are inherited in predictable proportions, the ones Mendel studied; what is called the gene in the Mendelian sense | Leyes de Mendel | Mendelian inheritance |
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
- every title gives a well-formed address;
- no glossary term stands for Mendel's factor, and no text of
  `src/data/i18n/` has the phrase "Mendel's factor" / "factor de
  Mendel"; the site says "Mendelian variation" / "variación mendeliana"
  (decided by the owner on 1 December 2026). The word "factor" itself is
  allowed, as in "growth factor";
- no gloss holds a `{term:…}`, so that a popover never opens another.

In Playwright, in the builder, in both languages, with axe: a term has
the role of a button and its word as its name; a click opens its
popover, and so do Enter and Space from the keyboard; the popover is a
dialog named by the term; Escape closes it and the focus is on the term
again; the link has `target="_blank"`, its visible text has no "new
tab", and its accessible name ends "(opens in a new tab)" / "(se abre
en una pestaña nueva)"; at 320 px the open popover fits and nothing
scrolls sideways.

The script `scripts/check-wikipedia.ts` checks, with the network, that
each article exists, and is run when the glossary changes; a title that
became a redirect is written as its target.

## 5. Not in this spec

- The help and the gene pages, which will use the same terms and add
  their own.
- A page of the whole glossary: not planned.
