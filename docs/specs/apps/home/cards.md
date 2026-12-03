# The home page: a card for each application

The home page, at `jblanca.net/cat/`, shows today the site's name and
three links, each with a line of text under it. This spec replaces the
links with cards: a small picture, a heading, and a line that says what
a user does there. There are three cards, for the coat builder, the
cross simulator and the gene pages. A fourth, for the genotype finder,
comes with the finder's page. Its picture is made here, and its card is
added by the finder's own piece. Written on 3 December 2026 from what
the owner asked that day; revised the same day after the
`spec-reviewer` and the `first-reader`. State: approved by the owner
on 3 December 2026, with open point 1 as recommended. It changes no module of the genetics or of the
drawing of the cat, and it adds one kind of file to the site, a picture
fetched by the page (section 3).

It serves the first moment of every use case of `docs/use-cases.md`: a
student, a teacher or a visitor arrives at the site and chooses where to
go. The visitor at an outreach event, "often on a tablet at a stand,
with no genetics and a minute or two", sets the two constraints the
owner gave: a picture that says what each tool does before the text is
read, and a page that loads fast on a school's network.

The owner renamed the site on 3 December 2026, "Genética gatuna" in
Spanish and "Cat genetics" in English (until then "Genética del pelaje
del gato" and "Cat coat genetics"). The name heads the home page and
ends the title of every page; the specs of the builder and of the gene
pages were brought to it, and the words of the home page's cards are
in this spec alone.

## 1. What it shows

Under the site's name, as today, a list of cards:

| card | heading, en / es | picture |
|---|---|---|
| builder | From genes to cat / De los genes al gato | a DNA double helix, an arrow, a cat |
| cross | Crosses / Cruces | two seated cats of different coats, with × between them |
| genes | The genes of the coat / Los genes del pelaje | three short helices, the same but for one base pair |

Each card goes to its page in the page's language, as today's links do.

When the finder is live, its card goes second, after the builder's:
"From cat to genes" / "Del gato a los genes", with the builder's
picture reversed, the cat first and the helix last (section 4).

The builder's card is headed "From genes to cat", which is not the
name of its page, "Coat builder" (**Open 1**, below). The line under the
heading names the builder, so that a user who arrives at a page called
"Coat builder" knows the card sent them there.

### The pictures

The cats are small fixed images, made once by a script and saved in the
repository. The helices, the arrows and the × are drawn by the page
itself, in SVG, the site's vector drawing format, with the colours of
the theme: they are a few lines, sharper and smaller drawn than as an
image (decided by the owner on 3 December 2026, after the first
pictures, which held them in the images). The home page does not draw a cat with code, which
would add the cat's drawing, about 35 KB, to what it loads.

The cats are the site's own:

- **The builder's cat**, and the finder's, is the site's first cat,
  which sat facing the viewer, as the cross's two cats are: the owner
  asked on 3 December 2026, after seeing the pictures, for sitting cats
  in every card, instead of the present three-quarter cat. It is a
  calico: female, a/a, O/o, S/w⁺, wild type elsewhere, so mackerel
  tabby at T. Its black patches are solid, since a/a hides the tabby
  pattern in black. Its orange patches show the mackerel stripes, since
  a/a does not hide the pattern in orange. Its white is the white
  spotting of one copy of S. It shows three loci at once, and it is the
  owner's example for the finder: a calico is heterozygous at O, so it
  has two X chromosomes (research, sections 1.2, O, and 11.3, A). The
  domain spec's table of names calls the same genotype a calico.
- **The cross's two cats** are the site's first cat, which sat facing
  the viewer: the owner asked for "the old pose, sitting". It was
  replaced on 1 December 2026, and its file is in the history of the
  repository, at commit `5b44e9b`. One is a solid black female, a/a o/o;
  the other an orange mackerel tabby male, O/Y, wild type elsewhere. They
  differ at a glance, so the × between them reads as "these two are
  crossed".

Each cat has the colours the builder gives its genotype, taken from the
site's palette, `src/data/palette.json`, by the script that makes the
pictures. So no picture shows a coat that no genotype gives. When the
palette changes, the script is run again.

The helices are new: the site draws none today. Each is two strands
that wind round each other, joined by rungs, the base pairs, in a few
colours. In the genes card, the three helices are identical except for
one base pair, which has a different colour in each, standing for a
different allele of the same gene. Which colour stands for which base
carries nothing a user has to read.

### The light panel, and the card's shadow

Each picture sits on a light panel of its own, in both themes. The
site's dark theme is chosen by a switch on the page, and a fixed image
cannot follow it, so a cat's dark outline would vanish on the dark
background without the panel.

Each card has a soft, diffuse shadow, which sets it off the page as
something to touch, as the owner asked on 3 December 2026. In the dark
theme, where a shadow barely shows, the card is a little lighter than
the page instead.

### The cards and the keyboard

The heading of a card is a link, and the link covers the whole card, so
that a touch or a click anywhere on it follows it. A screen reader then
reads the link as its heading alone, "From genes to cat, link", and the
line as the text after it. Each heading is a heading of the second
level, under the page's name, so that a user who moves by headings
finds the cards. When the Tab key reaches a card, the whole card is
outlined (WCAG 2.2, success criterion 2.4.7). The pictures are
decorative: the heading and the line say everything a user needs. So
each picture has an empty text alternative, and a screen reader skips
it (success criterion 1.1.1).

### The words

| key | es | en |
|---|---|---|
| `home.builder.title` | De los genes al gato | From genes to cat |
| `home.builder.about` | El constructor de pelajes: elige los alelos de cada locus y mira el gato que dan. | The coat builder: choose the alleles at each locus and see the cat they give. |
| `home.cross.title` | Cruces | Crosses |
| `home.cross.about` | Elige una madre y un padre y mira en qué proporciones salen sus crías, o una muestra al azar de ellas. | Choose a mother and a father and see the proportions of their kittens, or a random sample of them. |
| `home.genes.title` | Los genes del pelaje | The genes of the coat |
| `home.genes.about` | Los genes, su ADN, sus alelos y sus interacciones. | The genes, their DNA, their alleles and how they interact. |

The line of the cross is the one the home page shows today; the line
of the genes is the owner's, of 3 December 2026. The builder's line is today's, "Choose the alleles at each locus
and see the cat they give", with the builder's name before it. The keys
`home.*.link` become `home.*.title`.

## 2. The states

| state | what the user sees |
|---|---|
| first open | the site's name and three cards, in the language chosen as today (`docs/architecture.md`, section 8) |
| the other language | the same cards, the headings and lines in that language; the pictures carry no text and are the same |
| narrow, 320 px | the cards in one column, nothing cut and no scroll to the side |
| dark theme | the same pictures on their light panels |
| a picture fails to load | the card keeps its panel, its heading and its line, and still works as a link |

The states of a genotype, masked, uncertain, and a link with an allele
the data lacks, do not apply: the page shows no genotype.

## 3. The pictures as files, and their cost

The cats are WebP images; the genes card has no image. A WebP image of a drawn cat
is a few kilobytes, and the drawings as SVG are not: 35.3 KB gzipped
for the present cat and 26.4 KB for the first, measured on 3 December
2026. A drawing is shown at most about 260 CSS pixels wide, also in one
column on a phone, and each image of a cat is about twice the size at
which it is shown, so that it stays sharp on a screen of high density
(the code review of 3 December 2026 found the cats blurred on a phone
when they followed the card's width). The
files are in `src/apps/home/pictures/`, made by a script in
`tools/home-art/`, which draws the cats with the site's palette and
composes each picture. The page imports them, so the build gives each
file a name that changes when it changes, as it does for the scripts.

This is a new kind of file for the site: the artwork of the cat is
inside the script of a page (`docs/architecture.md`, section 9), while
these pictures are fetched by the page. Section 9 is revised in this
piece to say so.

The home page loads today 90.40 KB gzipped, almost all of it React, the
library that builds the page, measured on 3 December 2026 on the
build of commit `84f95e1`. Each picture is no more than 16 KB, and the
images shown no more than 30 KB together, so the home page's first load
stays under 125 KB, 75 KB under the budget of 200 KB of any page of the
site (`docs/architecture.md`, section 14). The finder's picture is in
the repository and in no page until its card is added.

## 4. The finder's card

The owner decided on 3 December 2026 that the home page shows the
finder's card only when the finder is live, and no "coming soon" card.
So this piece makes only the finder's picture. Its card, its words and
its link are added by task 4.3 of the finder's plan,
`docs/plans/genotype-finder.md`, which that plan is changed to say. The
words that task will add, given here so that the four cards are
written together:

| key | es | en |
|---|---|---|
| `home.infer.title` | Del gato a los genes | From cat to genes |
| `home.infer.about` | Responde unas preguntas sobre un gato que veas y descubre qué parte de su genotipo se puede saber por su pelaje, y qué parte no. | Answer a few questions about a cat you can see, and find out which part of its genotype its coat reveals and which part it does not. |

## 5. How it is verified

- The end-to-end test of the home page, `e2e/home.spec.ts`, in both
  languages: three links, each named by its heading alone and going to
  its page; three headings of the second level; each picture with an
  empty text alternative; and the automatic accessibility check, axe,
  with no violations. Task 4.3 of the finder's plan adds its card to
  this test.
- The test of the texts, which checks every key of `src/data/i18n/` in
  both languages, covers the new keys.
- A Vitest test reads the files of `src/apps/home/pictures/` and checks
  that each is no more than 16 KB, and the two shown no more than 30 KB
  together.
- The build: the home page's first load, its scripts, its style sheets
  and the two pictures of cats, gzipped, against 125 KB, recorded in the plan.
- The screen, seen in Chromium and WebKit, in both languages and both
  themes, at 1280 and 320 pixels of width, with the screenshots of
  `npm run screens`, as `.claude/skills/coding/testing.md` says.

## 6. Open points

1. **The heading of the builder's card.** Decided by the owner on 3
   December 2026: "From genes to coat", as recommended; not taken,
   "Coat builder". Changed by the owner the same day, after the first
   pictures, to "De los genes al gato", and the finder's card to "Del
   gato a los genes"; the English follows, "From genes to cat" and
   "From cat to genes", and the finder's page takes the same name. "From genes to coat" mirrors
   the finder's "From coat to genes", and the pair says that the two
   tools go opposite ways. Until the finder is live, the builder's card
   stands alone, and "Coat builder", the name of its page, would read as
   well. Recommended: "From genes to coat" now, so that the card does not
   change when the finder comes, with the builder's name in its line.

## 7. Left for the running application, and not in this spec

The layout of the cards, one column or two, and the size and style of
the helices and of the arrow are found in the running application.

The finder's page and the showing of its card are work package 4 of
the finder's plan. A page of problems for class will need its own card
when it exists.
