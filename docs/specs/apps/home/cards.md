# The home page: a card for each application

The home page, at `jblanca.net/cat/`, shows today the site's name and
three links, each with a line of text (`src/apps/home/HomeApp.tsx`).
This spec replaces the links with cards. Each card has a small picture
and a heading, and its line says what a user does there. The cards are
the coat builder, the cross simulator and the gene pages. A fourth card,
for the genotype finder, is made here and shown only once that page is
live. Written on 3 December 2026 from what the owner asked that day.
State: draft. No code yet. It develops section 7 of
`docs/architecture.md`, on the pages and their addresses. It changes no
module of `src/core` or `src/render`.

It serves the first moment of every use case of `docs/use-cases.md`, a
student, a teacher or a visitor who arrives at the site and chooses
where to go. The case "A visitor at an outreach event, often on a
tablet, with a minute or two" sets the two constraints the owner gave:
a picture that says what the tool does before the text is read, and a
page that loads fast on a school's network.

## 1. What it shows

Under the site's name, as today, a list of cards in this order:

| card | heading, en / es | picture | goes to |
|---|---|---|---|
| builder | From genes to coat / De los genes al pelaje | a DNA double helix, an arrow, a cat | `builderHref` |
| finder | From coat to genes / Del pelaje a los genes | the same cat, an arrow, a helix: the builder's picture reversed | the finder's address, `/cat/infer/` |
| cross | Crosses / Cruces | two seated cats of different coats, with × between them | `crossHref` |
| genes | The genes of the coat / Los genes del pelaje | three short helices, the same but for the colour of one base pair | `genesIndexHref` |

The order puts the two tools that turn genes into a coat, and back,
first, side by side. The finder's card waits for the finder's page
(below, "The finder's card").

The heading of the builder's card is "From genes to coat", not "Coat
builder", the name of its page, so that it mirrors the finder's name,
"From coat to genes", which the owner approved on 3 December 2026
(`docs/specs/apps/infer/screen.md`). The line under it names the
builder, so that a user who arrives at a page called "Coat builder"
knows they are where the card sent them.

### The pictures

Each picture is a small fixed image, drawn once and saved in the
repository. The page does not draw a cat with code. The two cats of the
builder and the finder are the site's present cat, the three-quarter
kawaii cat of `assets/cat/cat.svg`. The two cats of the cross are the
site's first cat, which sat facing the viewer: the owner asked for "the
old pose, sitting". Its file is in the history of the repository, at
commit `5b44e9b`.

Each cat has the colours a real genotype gives in the builder, so that
no picture shows a coat that no genotype gives:

- **The builder's and the finder's cat**: a calico, a tortoiseshell
  with white: female, A/A, T<sup>m</sup>/T<sup>m</sup> (a mackerel
  tabby), O/o, S/w⁺, wild type elsewhere. It shows three loci at a
  glance, orange, white spotting and the tabby pattern, and it is the
  owner's example for the finder: a calico is heterozygous at O, so it
  has two X chromosomes (research, section 1.2, O).
- **The cross's two cats**: a solid black female, a/a o/o, and an
  orange mackerel tabby male, O/Y, wild type elsewhere. Two cats that differ at a glance, so that the ×
  reads as "these two are crossed".

The site draws no helix today, so the helices are new, drawn simply:
two strands that wind round each other, joined by rungs, the base
pairs, in a few colours. In the genes card, the three
helices are the same apart from one base pair, which has a different
colour in each. That shows the idea of the gene pages: alleles are
variants of the same sequence. The colour of a base pair carries no
meaning a user needs to read.

The pictures are decorative: the heading and the line of the card say
everything a user needs. So each has an empty text alternative, and a
screen reader reads the card as its heading and its line (WCAG 2.2,
success criterion 1.1.1, decorative images).

### The cards

A card is one link: the picture, the heading and the line together, so
that a touch anywhere on it follows it. The link's accessible name is
the heading, and the line is its description. The cards are a list, as
today. The heading of a card is a level-2 heading under the page's
level-1 heading.

### The words

| key | es | en |
|---|---|---|
| `home.builder.title` | De los genes al pelaje | From genes to coat |
| `home.builder.about` | El constructor de pelajes: elige los alelos de cada locus y mira el gato que dan. | The coat builder: choose the alleles at each locus and see the cat they give. |
| `home.infer.title` | Del pelaje a los genes | From coat to genes |
| `home.infer.about` | Responde unas preguntas sobre un gato que veas y descubre qué parte de su genotipo se puede saber por su pelaje, y qué parte no. | Answer a few questions about a cat you can see, and find out which part of its genotype its coat reveals and which part it does not. |
| `home.cross.title` | Cruces | Crosses |
| `home.cross.about` | Elige una madre y un padre y mira en qué proporciones salen sus crías, o una muestra al azar de ellas. | Choose a mother and a father and see the proportions of their kittens, or a random sample of them. |
| `home.genes.title` | Los genes del pelaje | The genes of the coat |
| `home.genes.about` | Una página por gen: su ADN, sus alelos y los gatos que dan. | A page per gene: its DNA, its alleles and the cats they give. |

The lines of the cross and the genes are today's, unchanged. The keys
`home.*.link` become `home.*.title`, since they are no longer the text
of a bare link.

### The finder's card

The finder's card is made in this piece, with its picture, its words
and its address in `src/ui/siteLinks.ts`, and hidden until the finder
is live: the owner decided on 3 December 2026 that the home page shows
no "coming soon" card. The piece of the finder, work package 4 of
`docs/plans/genotype-finder.md`, shows it, as its task 4.3, "the home
page's link", says. Until then nothing of the finder's card reaches
the page: neither its picture nor its words are in what the page loads.

## 2. The states

| state | what the user sees |
|---|---|
| first open | the site's name and three cards, in the language chosen as today (`docs/architecture.md`, section 8) |
| the other language | the same three cards, the headings and lines in that language; the pictures carry no text and are the same |
| narrow, 320 px | the cards in one column, each picture above its heading or beside it, nothing cut and no scroll to the side |
| dark theme | the same pictures, which stay legible on the dark background: their outlines do not vanish into it |
| a picture fails to load | the card keeps its heading and its line, and still works as a link; the picture's empty alternative shows nothing |

Masked, uncertain and error states do not apply: the page shows no
genotype.

## 3. The cost of the pictures

The home page loads today 90.40 KB gzipped, almost all of it React
(measured by the bundle reviewer on 3 December 2026, the build of
`84f95e1`). The four pictures together, as served, are no more than
30 KB, and none more than 10 KB. The home page's first load, pictures
included, stays under 125 KB. That is 75 KB under the 200 KB budget of
a page (`docs/architecture.md`, section 14). The finder's picture is
not loaded until its card is shown.

The pictures are at least twice the size at which they are shown, so
that they are sharp on a high-density screen.

## 4. How it is verified

- `e2e/home.spec.ts`, in both languages: three cards, each a link with
  the heading as its name, each going to its page; no finder card; the
  axe check with no violations.
- A test of the texts: each key of the table exists in both languages.
  The texts test of `src/data/i18n/` does it already.
- The build: the size of each picture, and the home page's first load
  with its pictures, against the figures of section 3.
- The screen, seen in Chromium and WebKit, in both languages and both
  themes, at 1280 and 320 pixels of width, as
  `.claude/skills/coding/testing.md` says, with the screenshots of
  `npm run screens`.

## 5. Left for the running application

The size of the pictures on the screen, the layout of the cards, two
columns or one, and whether a card's picture sits above its heading or
beside it. The style of the helices and of the arrow.

## 6. Not in this spec

- The finder's page, and the showing of its card, which are work
  package 4 of the finder's plan.
- A page of problems for class, which will need its own card when it
  exists.
