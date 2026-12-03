# Design: the genotype finder, from a cat's coat to what it tells of its genes

This design decides how a new application of cat_coat, the **genotype
finder**, asks a student about a cat they can see, usually their own
pet, mostly with questions of pictures, "which of these looks like
your cat?", and shows after each answer what the coat so far tells of the
cat's genotype, locus by locus, and what it cannot tell, and why. It
decides which questions are asked, in what order, what each
locus shows after each answer, and how that is computed in the browser.
Its goal, the owner's, is not to find one genotype: from the phenotype
alone the whole genotype cannot be read, a white cat hides most of it,
and the page teaches why.
Written on 3 December 2026, on the branch `genotype-finder`, made from
the branch `crosses` at the approved amendment of its specs, and
rebased on `main` on 3 December 2026, once the cross simulator was
merged. State:
**approved by the owner on 3 December 2026**, with the owner's answers
to its ten open points the same day, recorded in section 11, with
three more answers the same day, given on its specs (section 11, "The
answers on the specs"), and
section 4 revised for the sixth (a grid only where its questions do not
depend on each other's answers); revised before that on 3 December
2026, after an architecture-reviewer and a first-reader, and again for
the owner's grids of pictures and for what the page teaches when a
locus stays out of reach; a draft before that. It adds an application
and a module of the core, which sections 5, 6, 7, 8, 12, 13 and 14 of
[`docs/architecture.md`](../architecture.md) name once the finder is
built (section 9 below); it changes no invariant of section 11. It relies on
the **phenotype class** of
[`docs/specs/core/cross.md`](../specs/core/cross.md), section 1,
approved by the owner on 3 December 2026, whose code is on `main`
since 3 December 2026, in `src/core/phenotypeClass.ts`. Its use case is F1 to F3 of
[`docs/use-cases.md`](../use-cases.md), approved with it.

"Genotype finder" is the working name, the branch's. The page is "From
coat to genes" / "Del pelaje a los genes", at `/cat_coat/infer/`
(section 11, point 9).

## Terms

Of the genetics and the code, in the order they are used:
- the **reaction norm** is what the core's function `reactionNorm`
  gives for a genotype: what its genes give when they interact, with no
  chance in it. The **phenotype class** is the part of it a person can
  see, the coat with everything the chain hides left out:
  `phenotypeClass(reactionNorm(g))`. Two cats with the same class look
  alike except for what chance draws, the amount of white of a cat with
  S, the eyes of a cat white by W, the patches of a tortoiseshell, the
  warmth of the coat (`cross.md`, section 1). The owner decided on 3
  December 2026 that a cat with W and c/c is albino, that white cats are
  one class whatever their eyes, that on a coat orange all over silver
  and smoke are one class, and that S/S and S/w⁺ are two classes, "much
  white" and "some white", whose amounts overlap;
- a **class of dominance** of a pair is the class the core's tables give
  it at one locus: B/B, B/b and B/b<sup>l</sup> are all "black";
  c<sup>s</sup>/c<sup>s</sup> and c<sup>s</sup>/c are "point";
- `allelesInView` is the core's function that says, for each allele a
  cat carries at one locus, whether it shows in the cat or is hidden,
  and, when the hiding rests on a rule the research does not show in
  cats, the **marks** of that rule, the site's words for how sure it
  is: inferred, it follows from what is known but nobody compared the
  cats; classical, from breeding studies made before DNA; unverified, no
  source shows it; stated, the source says it without the count that
  shows it; assumed, assumed by the site so as to draw the cat
  (`reactionNorm.ts`; the gene diagram uses it);
- the **eyes** of a reaction norm say whether TYR, the C locus, forces
  their colour (blue for point, aqua for mink, pale blue for albino),
  or, in a cat white by W, leave it to chance; the core's `eyesOf` sets
  them, and `phenotype.json`, the file of the builder's illustrative
  ranges, holds in `eyesUnderW` the odds of both blue, one blue and
  neither blue for each KIT pair. The same file holds the **grades** of
  white, the breeders' scale from 1, a few white hairs, to 10, almost all
  white, with the odds of each grade for one copy of S and for two;
- a **unit** is one of the twelve parts of the genotype the finder
  reports on: the sex-chromosome complement, XX, XY or XXY; the alleles
  of O on the X chromosomes; and each of the ten autosomal loci, A, B,
  C, D, I, T, Ti, Sp, KIT and L. The complement and O are reported
  apart, since a student learns one from "female or male" and the other
  from the orange, but computed together, as the **sex chromosomes**,
  one of eight states (XX with O/O, O/o or o/o; XY with O or o; XXY with
  O/O, O/o or o/o): held apart, they would allow an XY cat with O/o,
  which the types of the genotype cannot write (architecture, invariant
  9);
- the **model** is the site's genetics: the eleven loci, their alleles
  and the chain. A real cat can carry genes the model leaves out, which
  the builder calls "genes we don't model";
- an **answer** is one picture of a question, a **merged answer** that
  joins two pictures a real cat can make look alike, or "I can't tell",
  which every question offers and which tells nothing. A question of
  pictures asks "which of these looks like your cat?"; a **grid** is a
  question whose pictures cross two questions, as the colour crosses B
  with D;
- the cats **still possible** after some answers are the genotypes of
  the model whose phenotype class could give every answer so far;
- a unit is **settled** when no question still to come could change
  which of its genotypes are still possible. A unit not yet settled is
  "not yet asked" on the screen; a settled one is known, one allele
  known, hidden by epistasis, the looks overlap, or "you could not
  tell" (section 3);
- the **tree of questions** is every sequence of answers the order of
  section 4 allows, each sequence a path from the first question to the
  last; a **point** of the tree is the state after some of the answers;
- a number in brackets, [R17], is a reference in the research's list;
  **EMS** is the code system of FIFe, a European registry, in which 01
  is van, 02 harlequin, 03 bicolour and 04 mitted (research 3.2);
- the **spike** is a throwaway script, written to measure, and not part
  of the site (designing skill, "Measuring before choosing");
- a **long task** is work that keeps the browser from answering a click
  for more than 50 ms, the browser's own measure; **Chromium slowed six
  times** is the engine of Chrome with its processor throttled, the
  stand-in for a school laptop that `docs/architecture.md`, section 12,
  uses. A **frame** is one redraw of the screen, about 17 ms apart; work
  split one piece per frame leaves the page answering between pieces.

## 1. The problem, and what forces a design

A student looks at a cat and answers a few questions, most of them
pictures, "which of these looks like your cat?". After each
answer the page shows the twelve units, each in one of the states of
section 3: both alleles known; one known, the other hidden by dominance
(B/–); hidden by another locus, by epistasis; or two genotypes whose
looks overlap. The owner's example: "is your cat
female?", "is it calico?" gives XX and O/o; "is it white all over?",
yes, leaves nearly everything else out of reach, by epistasis.

What stays out of reach is the lesson, not a shortcoming: the owner put
it on 3 December 2026 as "an opportunity to teach that from phenotype
alone we can't get the whole genotype". So the page ends on what the
coat could not tell, locus by locus, and why (section 3, "The last
screen").

The owner decided on 3 December 2026:
- the answers are pictures, as in the breed menu and the row of four
  cats, since a student cannot be trusted to tell blue from grey, or
  dilute from dense, by a word; the pictures are drawn with the site's
  own cat, never taken from the reference sheets the owner showed, which
  are someone else's;
- the questions narrow one after another, the ones that narrow most
  first;
- a question can be a grid of many pictures at once, "which of these
  looks like your cat?", each picture saying something of several loci;
  revised by the owner the same day: a grid only where its questions do
  not depend on each other's answers (section 11, point 6);
- pictures that a real cat can make look alike are merged into one
  answer, or the answer says that it is uncertain;
- no question about parents or kittens: owners seldom know them.

Three things make this more than a new screen on the existing core:
- **The inference runs backwards.** The core goes from a genotype to a
  coat. The finder goes from a coat to the set of genotypes that could
  give it, which no function of the core does, and the set is large:
  the model has 10,497,600 genotypes once each pair is in order of
  dominance, 1,312,200 sets of autosomal pairs times eight states of
  the sex chromosomes. Trying each one in the browser would freeze the
  page for seconds.
- **The state of a unit is not a list of alleles.** Whether a locus is
  hidden, and by which rule, is the core's to say, through
  `allelesInView`, and a second copy of those rules in the finder would
  break invariant 10 of the architecture: a rule of genetics written
  outside the chain is one the chain's tests do not see.
- **Chance blurs some answers.** Two cats with the same genotype can
  answer differently, one S/w⁺ cat with a little white and its sibling
  with half, and two genotypes can answer alike. The questions must say
  which answers each genotype can give, not only the one it usually
  gives.

## 2. The questions

Eleven questions, in the order of section 4. Each answer, but those of
the sex, is a picture drawn with the site's own cat, with its words
beside it, and every question also offers "I can't tell". A picture
stands for one **answer**, and each answer allows a set of genotypes,
which the table below gives, in the model, with the source of each
mapping in
[`docs/research/cat-coat-genetics-research.md`](../research/cat-coat-genetics-research.md)
("research" below). A question is asked only of a cat on which its
subject is visible (section 4), and shows only the pictures that a cat
still possible could give: after "orange all over", the colour holds
red and cream alone.

One question is a **grid** that crosses two questions, since neither
depends on the answer of the other: the colour, the type of black
pigment by B against dense or dilute by D, in two rows as the owner's
sheet arranges them. Every other question asks one thing, and a
question whose subject shows only after an earlier answer is asked
after it, on its own (the owner's decision of 3 December 2026, section
11, point 6). The pictures of a question are drawn in the coat the
earlier answers give: after "colourpoint", the colour grid shows seal,
chocolate and blue points.

| question | answers | allows | source |
|---|---|---|---|
| 1. Is your cat white all over? | white all over; not white | white: W/– at KIT, or c/c at C (albino, with or without W). Not white: the rest | research 2.1 rows 1 and 2; 11.3 KIT, 33 of 33 W carriers white [R17]; 11.3 C [R8] |
| 2. (white cats) What colour are its eyes? | both blue; one blue, one not; neither blue | both blue: any white or albino cat (blue by chance under W, forced by c<sup>s</sup>/c<sup>s</sup> or c<sup>s</sup>/c, pale blue when albino). One blue: W/–, C not point, mink or albino. Neither: W/–, C not point or albino. Mink's aqua is allowed under both blue and neither blue (section 11, point 3) | read from the reaction norm's eyes, not from the phenotype class, which leaves them out; which answers W allows, from the outcomes of `eyesUnderW` whose weight is above zero; research 2.1 row 1, table 2.2; 11.3 C, "cat, from a review" [R12] |
| 3. Is it female or male? (words and symbols, no cat: the drawing does not show the sex) | female; male | female: XX. Male: XY; XXY only with a coat with orange patches (section 11, point 5) | read from the reaction norm's complement and the phenotype class's orange; research 4.2 |
| 4. (coloured cats) Where is its coat orange? | nowhere; all over (red or cream); in patches, with the other patches of another colour (tortoiseshell or calico) | nowhere: no X carries O. All over: every X carries O. In patches: O/o, so two X: a female, or an XXY male in the model | research 1.2 O [R1, R2]; 11.2 O; 4.2 |
| 5. (coloured cats) Does it have darker points? | no; sepia, as a Burmese, points only a little darker, gold eyes; mink, as a Tonkinese, softer points, aqua eyes; colourpoint, as a Siamese, dark points, blue eyes | C/–; c<sup>b</sup>/c<sup>b</sup> or c<sup>b</sup>/c; c<sup>b</sup>/c<sup>s</sup>; c<sup>s</sup>/c<sup>s</sup> or c<sup>s</sup>/c | research table 2.2 |
| 6. (coloured cats) Which colour? The grid | black, chocolate, cinnamon in the dense row; blue, lilac, fawn in the dilute row; red and cream alone for a coat orange all over; for a coat with orange patches, the six pairs, black and red, blue and cream, and so on | B/–, b/b or b/b<sup>l</sup>, b<sup>l</sup>/b<sup>l</sup>, each with D/– or d/d; red or cream: D/– or d/d, B hidden by orange [inferred] | research 1.1; 1.2 B; 10.6; 11.3 B, D [R10] and O |
| 7. (a coat with parts that are not orange) Is it a tabby, or one colour? | tabby: stripes, spots or ticking in the parts that are not orange; one colour; shaded or chinchilla, white with dark tips (words, section 11, point 7) | tabby: A/–; one colour: a/a, with I open, since a smoke looks plain at a distance; shaded: I/–, A open | research 11.3 A [R13], shown in cats; 11.3 A and I [R12]; 9.6 |
| 8. (a coat that shows a pattern) Which pattern? | mackerel; classic (blotched); spotted; ticked all over; ticked, with bars on the legs and tail | mackerel: Ti⁺/Ti⁺, T<sup>M</sup>/–, sp/sp. Classic: Ti⁺/Ti⁺, t<sup>b</sup>/t<sup>b</sup>, Sp hidden by blotched [assumed]. Spotted: Ti⁺/Ti⁺, T<sup>M</sup>/–, Sp/– [dominance assumed]. Ticked: Ti<sup>A</sup>/Ti<sup>A</sup>, T hidden [stated], Sp hidden [classical, unverified]. Ticked with bars: Ti<sup>A</sup>/Ti⁺, T and Sp hidden [assumed] | research 2.1 row 5; 1.2 Ti and Sp; 11.3 T, Ti, Sp [R14, R16]; 11.4 Sp |
| 9. (coloured cats) Are the roots of the hairs white? A picture shows how to part the fur | yes (silver or smoke; on a red cat, cameo); no | I/– or i/i. On a coat orange all over silver and smoke are one answer, so A stays out of reach | research 1.2 I; 2.1 row 7; 3.1, cameo; executive summary, item 16 |
| 10. (coloured cats) How much white? | none; white paws only (mitted or gloved); a little: chest, belly, a spot on the throat (grades 1 and 2); about half, as a bicolour (grades 3 to 5); mostly white, colour on the head and tail, as a harlequin or a van (grades 6 to 10) | none: w⁺/w⁺ or w⁺/w<sup>g</sup> (section 11, point 2). Paws: w<sup>g</sup>/w<sup>g</sup>, the Birman's gloves, or S/w⁺ or S/w<sup>g</sup>, as in the mitted Ragdolls, which carry the KIT insertion, or S/S, marked as rare (section 11, "The answers on the specs"). Each amount: S/S, S/w⁺ or S/w<sup>g</sup>, the classes of S whose weight in `phenotype.json` is above zero at those grades, every one of them since the owner's decision (section 11, point 1) | research 1.2 KIT; 3.2 (EMS 01 to 04); 4.5 [R18]; 11.2 KIT [R17]; 12, Birman (159 of 174 w<sup>g</sup>/w<sup>g</sup>) and Ragdoll |
| 11. Short hair or long? | short; long | L/– or l/l | research 1.2 L; 11.2 L [R21] |

The **grade** of white is the breeders' scale from 1, a few white hairs,
to 10, almost all white (`phenotype.json`, which the builder draws
from). A cat with points can still be a tabby, a lynx point (research
11.3 C: restriction keeps the pattern on the points), so questions 7
and 8 are asked of it too, their pictures drawn as points; "I can't
tell" is expected there.

The marks go with the answers that rest on them, as the cross shows
them (`cross.md`, section 1): Sp/– is spotted by an assumed dominance;
S/w<sup>g</sup> gives white spotting by an assumed order; I/I and I/i
are drawn alike, since no difference between them "has been
substantiated"; the amounts of white of S/S and S/w⁺ overlap; T hidden
by Ti<sup>A</sup>/Ti<sup>A</sup> is stated by the source without a
count; Sp hidden by ticking is classical and unverified; T and Sp
hidden by Ti<sup>A</sup>/Ti⁺, and Sp by blotched, are assumed; B hidden
by an orange coat is inferred.

### Look-alikes: merged, or said to be uncertain

As the owner decided, two pictures a real cat can make look alike are
offered also as one answer, a button of words under the pictures,
which allows the genotypes of both:
- **"mackerel or spotted: stripes broken into bars"**, since spots are
  mackerel stripes broken up by another gene (research 11.3 Sp [R16]):
  leaves Sp open: the looks overlap;
- **"mink or sepia"** and **"sepia, or no points at all"**, since the
  contrast of a Burmese is slight (research table 2.2): the first leaves
  C at c<sup>b</sup>/c<sup>s</sup>, c<sup>b</sup>/c<sup>b</sup> or
  c<sup>b</sup>/c, the second at C/–, c<sup>b</sup>/c<sup>b</sup> or
  c<sup>b</sup>/c, and the looks of C overlap;
- **smoke against one colour** is not merged but sent to the question on
  the roots of the hair, which a student can check by parting the fur.

Each merged answer differs from its two pictures at one locus only, so
the cats it allows are still every combination of the classes allowed at
each locus, which is what keeps the computation exact (section 6, the second fact, measured with
the first two merges).

### What the owner's reference sheets have that the model does not

The owner's three sheets group the coats much as the questions above do. Their
genetics is not a source; the research is. Each of their coats the
model does not cover is handled so:
- **rosette** (Bengal): left out. What makes a Bengal look like one is
  outside the site's loci (research 12, Bengal); a rosetted cat is
  answered "spotted", and the last screen says that rosettes come from
  genes the model leaves out;
- **shaded and chinchilla** (white hair with coloured tips): the research
  gives silver with a wide band as the classical explanation, a
  hypothesis, and the wide band, *CORIN*, is outside the model (research
  9.6; 5). One answer of words, "white with dark tips: shaded or
  chinchilla", allows I/– (section 11, point 7);
- **cameo**: covered; it is the registries' name for a red silver
  (research 3.1), the roots question on a red cat;
- **locket, magpie, tuxedo, mask and mantle, cap and saddle**: names of
  where the white lies; the model draws the amount of white, not its
  shape, and the research has no source on these shapes. Merged into the
  amounts of question 10 by how much white they show (section 11,
  point 8);
- **tortoiseshell and white, calico, caliby, dilute calico and the
  rest**: covered, as the orange, the colour and the white.

**What is not asked**, and why:
- the eyes of a coloured cat outside what the points ask: they depend on
  genes the model leaves out (research, table 2.2, "polygenic"), and the
  builder draws them gold;
- the warmth of the coat, how red its red is: polygenic, outside the
  model;
- the size of a tortoiseshell's patches: UNVERIFIED (research, executive
  summary, item 18);
- the parents, the kittens and the breed: the owner's decision of 3
  December 2026;
- deafness: not a coat trait, and a student cannot test it.

### How large a question can be

A phone 320 px wide, the narrowest the site serves, leaves 288 px
between its margins of 16 px. Two columns of pictures fit, each cat
about 136 px wide and 110 px high (the artwork's proportions, 520 ×
420), with two lines of words under it: about 170 px a row. The largest
question, the colour grid, has six pictures, three rows, 510 px, about
one screen of such a phone; on a screen 480 px wide or more, three
columns. The merged answers and "I can't tell" are buttons of words
under the pictures. Whether a cat 136 px wide shows mackerel, classic
and spotted apart has not been seen; it is the first thing checked in a
browser when the screen is built, and if it fails, the pictures of the
pattern are drawn larger, one to a row.

## 3. What each unit shows, and what the student learns from it

After each answer, every unit is in one of six states. Each is said in
words of genetics and in notation, with its reason; a state never rests
on its colour or its place on the screen alone. Four of the six,
one allele known, hidden by epistasis, the looks overlap and "you could
not tell", are about what the coat cannot tell, and each names the genetics that
keeps it out of reach.

| state | when | example | what the student reads |
|---|---|---|---|
| **known** | one genotype possible | a/a; O/o | — |
| **one allele known** | every genotype still possible carries one allele; the other is hidden by dominance | B/– (B/B, B/b or B/b<sup>l</sup>); c<sup>s</sup>/– | dominance: the dominant allele shows whatever its partner is, so the coat cannot say which partner it has |
| **hidden by epistasis** | `allelesInView` says the locus shows in none of the cats still possible | T, Ti, Sp in a solid black cat | which locus hides it and how: W keeps pigment cells from the skin; c/c makes no pigment; a/a hides the stripes; orange hides the black pigment's type; ticking hides the tabby pattern; with the marks of the rule |
| **the looks overlap** | settled, not hidden, and more than one class still possible | KIT S/S or S/w⁺; A on a red silver cat | why: the amount of white is partly chance and the two ranges overlap (research 4.5); a red silver tabby and a red smoke look alike; the eyes of a white cat are partly chance; two pictures were merged |
| **not yet asked** | a question still to come could narrow it | D before the colour grid | the question that will ask |
| **you could not tell** | no question still to come can narrow it, because the student answered "I can't tell" to a question that could, or to one it depends on | I after "I can't tell" to the roots question | the question that was skipped, and that another look at the cat could answer it |

**Explanations.** A white cat with blue eyes can be white by W or
albino by c/c, and nothing a student can see tells them apart. The cats
still possible then fall into two groups, by the coat of their phenotype
class, white and albino, and the page shows both: "white because of W at
KIT, or albino because of c/c at C; blue eyes fit both". KIT and C are
shown per explanation; every other unit is the same in both. After "I
can't tell" to question 1 there is a third, a coloured coat; the page then
says that the coat may be white, albino or coloured, and shows each
unit's state across the three. No other grouping is needed (section 6,
the second fact).

**The last screen.** When no question is left, the page says what the
coat told and, at more length, what it could not, grouped by the
reason, so that the reason is what the student takes away:
- "hidden by epistasis": the loci and the locus that hides each, "W at
  KIT hides O, A, B, D, I, T, Ti and Sp: a white cat has a full colour
  genotype, and no pigment cells reach its skin to show it" (research
  11.3 KIT);
- "hidden by dominance": the partners of the dominant alleles;
- "the looks overlap": the loci where two genotypes give coats that
  cannot be told apart;
- "outside the model": the genes the site leaves out, below;
- and, for each, what would tell it: the kittens of a cross, which the
  cross simulator shows, or a DNA test where the gene is known.

The words of each state and each reason, in Spanish and in English,
with the source of each, are in the data, as every text of the site
(`docs/architecture.md`, invariant 5).

**Outside the model.** The last screen says that what the page concludes
holds within the site's eleven loci, and that a real cat can carry
genes the model leaves out: white spotting without S, 1 of 94
white-spotted cats in David et al. 2014 (research 1.2 KIT); silver cats
without the variants of the commercial test (research 1.2 I); rosettes
(research 12, Bengal); the tipping of a shaded or chinchilla cat
(research 9.6); a tortoiseshell male that is a chimera, not XXY
(section 11, point 5); the shape of the white, a locket or a tuxedo
(section 11, point 8).

## 4. The order and the form of the questions

### Three rules every order keeps

- **A question is asked only of a cat on which its subject is visible.**
  The pattern is asked only when every cat still possible shows a
  pattern somewhere; the colour of the parts that are not orange, only
  when every cat still possible has such parts. Before question 1 is
  answered, no question about the colour can be asked, since a white
  cat would have no answer. This rule alone puts each locus that hides
  others before the loci it hides.
- **A question is skipped when every answer it could get leaves every
  unit as it is.** After "white all over", every question about the
  colour is skipped; after "shaded or chinchilla", the roots question.
- **A question whose subject shows only after an earlier answer comes
  after that answer, on its own screen**, and a grid joins only
  questions that do not depend on each other's answers (the owner's
  decision of 3 December 2026, section 11, point 6).

### The options

- **A. One question at a time, in a fixed order following the chain**:
  white all over; the eyes, for a white cat; the sex; the points; the
  orange; the colour of the parts that are not orange; red or cream;
  tabby or one colour; the pattern; silver or smoke; the white; the
  hair. Twelve questions of two to six pictures.
- **B. One question at a time, the one that narrows most chosen after
  each answer.** Narrowing is measured in the units of the goal: a
  question's **score** is the number of units settled after it, out of
  twelve, averaged over its possible answers, each answer counted once;
  a tie goes to the question that leaves fewer genotypes at each unit,
  in bits, and then to the order of A.
- **C. As B, by the worst answer** (minimax): the question whose least
  informative answer settles most.
- **G. Grids of every question that can share a screen**, the owner's
  first idea: a grid of the coat (white, no orange, orange all over,
  tortoiseshell, torbie), the eyes (white cats), the sex, a grid of the
  look (one colour, smoke, five patterns and three kinds of points), a
  grid of the colour, two follow-ups for points, the roots, a grid of
  the white, the hair.
- **G′. G revised by the owner on 3 December 2026**: a grid only where
  its questions do not depend on each other's answers. Question 1, white
  all over or not; the eyes, for a white cat; the sex; the orange; the
  points; the colour, the one grid, B by D; tabby or one colour; the
  pattern; the roots; the white; the hair (section 2). These are the
  questions of A, with the orange asked before the points, so that the
  points are drawn in the student's orange, and A's colour and "red or
  cream" asked together as the grid of B and D.

**Why each answer counts once in B, and no prior is used.** A score
weighted by how often each answer comes needs the frequency of each
coat among pets, and the research has none: its only population figure
is the frequency of O in British cats, q = 0.197 (Leaman et al. 1999,
research 4.3), one locus; its breed counts (research 12) are of breeds,
not of pets. A uniform weight over the model's genotypes is wrong for
pets: it makes 36% of the combinations of classes white (41,472 of
115,200), since four of the ten KIT pairs carry W. So B counts each
answer once, which says "on average over the pictures", and claims
nothing about pets.

### What they give

Measured on 3 December 2026 in Node 26.13.1 on an Apple M5 Pro, in a
throwaway script that runs the core's `reactionNorm` and `allelesInView`
of this branch and reads the phenotype class as `cross.md` defines it,
since `phenotypeClass` was not yet on this branch. Each path is a cat,
its answers those the cat gives. G was measured with its two first
merged answers and without the shaded picture. G′ was not measured: its
counts below are those of the worked paths of section 5, counted by
hand.

| | A | B | G | G′ |
|---|---|---|---|---|
| questions, white or albino cat | 4 | 4 | 4 | 4 |
| questions, the six coloured cats of section 5 | 9 or 10 | 9 or 10 | 7 or 8 | 9 or 10 |
| questions per path over the whole tree, without "I can't tell" | 4 to 10, mean 9.84 over 10,188 paths | — | 4 to 10, mean 8.37 over 16,236 paths | not measured |
| computation per click | none for the order | about 10 to 60 ms in Node, a long task at six times slower | none for the order | none for the order |
| exact (section 6, the second fact) | yes, 185,801 points | — | yes, 349,628 points, 16.6 s | not measured; the tests of section 8 check it |
| pictures on one screen | 2 to 6 | 2 to 6 | up to 10, and up to 3 merged answers | 2 to 6, and up to 2 merged answers |

The means over the tree are not of the same paths: G's merged answers
add paths, and each path counts once, not by how common its cat is.

Of B and C: B asks "white all over?" first, with a score of 3.5 units,
against 1 for the hair and 0.5 for the sex (a white answer settles 7 of
the 12 units and a coloured one none, (7 + 0) / 2); after that its
order changes with the details of the measure. C ties everywhere at
first, since every question has an answer that settles nothing, and
asks the hair and the sex first. Neither asks fewer questions than A on
any path tried, and B costs a long task on every click, since it looks
one question ahead for every answer of every candidate.

### The choice: G′, the owner's

- **Each screen asks one thing, or two that do not depend on each
  other.** A student answers what the coat shows, and is never shown a
  picture whose meaning rests on an answer not yet given, as G's look
  grid did, where a colourpoint stood beside the tabby patterns.
- **It keeps the narrowest-first rule.** Question 1 settles seven units
  for a white cat, as B's first choice does, and the order follows the
  chain, as A's does.
- **The pictures look like the student's cat.** The orange and the
  points come before the colour, so the colour grid of a Siamese shows
  seal, chocolate and blue points, and that of a red cat red and cream.
- **What it costs.** One to three questions more than G for a coloured
  cat, nine or ten in all, against seven or eight; the same as A. It
  asks the same questions as A, so every path ends with the states A
  would give.

G would win if students, trying the page, found ten or eleven short
screens too long for a cat at a stand (use case F3); the page could
then join the questions that do not depend on each other into larger
grids, the white with the hair, the roots with tabby or one colour.


## 5. Worked paths

Seven cats, each with the answers it gives, in the order of G′. Each
cell is the state of a unit when the questions end.

| | white male, eyes not blue | calico female | black male | brown mackerel tabby female | seal point male | silver blotched tabby with white, female | red male |
|---|---|---|---|---|---|---|---|
| answers | white; eyes neither blue; male; short | not white; female; orange in patches; no points; black and red; one colour (the patches not orange plain); mackerel; roots no; about half; short | not white; male; no orange; no points; black; one colour; roots no; no white; short | not white; female; no orange; no points; black; tabby; mackerel; roots no; no white; short | not white; male; no orange; colourpoint; seal; one colour (plain points); roots no; no white; short | not white; female; no orange; no points; black; tabby; classic; roots yes; about half; short | not white; male; orange all over; no points; red; mackerel; roots no; no white; short |
| questions | 4 | 10 | 9 | 10 | 9 | 10 | 9 |
| complement | XY | XX | XY | XX | XY | XX | XY |
| O | hidden by W | O/o | o/Y | o/o | o/Y | o/o | O/Y |
| A | hidden by W | a/a, from the plain patches | a/a | A/– | a/a | A/– | hidden by orange |
| B | hidden by W | B/– | B/– | B/– | B/– | B/– | hidden by orange [inferred] |
| C | C/–, c<sup>b</sup>/c<sup>b</sup>, c<sup>b</sup>/c or c<sup>b</sup>/c<sup>s</sup>: not point, not albino | C/– | C/– | C/– | c<sup>s</sup>/– | C/– | C/– |
| D | hidden by W | D/– | D/– | D/– | D/– | D/– | D/– |
| I | hidden by W | i/i | i/i | i/i | i/i | I/– [I/I and I/i drawn alike] | i/i |
| T | hidden by W | T<sup>M</sup>/–, from the orange patches | hidden by a/a | T<sup>M</sup>/– | hidden by a/a | t<sup>b</sup>/t<sup>b</sup> | T<sup>M</sup>/– |
| Ti | hidden by W | Ti⁺/Ti⁺ | hidden by a/a | Ti⁺/Ti⁺ | hidden by a/a | Ti⁺/Ti⁺ | Ti⁺/Ti⁺ |
| Sp | hidden by W | sp/sp | hidden by a/a | sp/sp | hidden by a/a | hidden by blotched [assumed] | sp/sp |
| KIT | W/– | S/S, S/w⁺ or S/w<sup>g</sup>: the looks overlap | w⁺/– | w⁺/– | w⁺/– | S/S, S/w⁺ or S/w<sup>g</sup>: the looks overlap | w⁺/– |
| L | L/– | L/– | L/– | L/– | L/– | L/– | L/– |

A male's complement is XY, as most males are; only a tortoiseshell male
is XXY (section 11, point 5). What each path teaches:
- **The white cat**: four answers, and eight of the twelve units hidden
  by W, which the research shows in cats (33 of 33 W carriers white,
  David et al. 2014 [R17]). The eyes still tell something of C through
  the white: eyes that are not blue rule out c<sup>s</sup>/c<sup>s</sup>,
  c<sup>s</sup>/c and albino, since those force blue eyes. W's partner
  stays unknown: it changes only the odds of blue eyes, which the data
  suggest (research 11.2 KIT).
- **The calico**: X-inactivation shows at once, O/o and XX; the orange
  patches show the pattern even though the plain patches say a/a, since
  orange acts after the agouti signal (research 11.3 O, shown in cats).
  Its white says S but not how many copies: the looks overlap.
- **The black male**: a/a hides the three pattern loci, shown in cats
  (research 11.3 A).
- **The seal point**: c<sup>s</sup>/–, not c<sup>s</sup>/c<sup>s</sup>,
  since c<sup>s</sup>/c looks the same in the model (research table
  2.2; that it is lighter is UNVERIFIED).
- **The red male**: orange hides A, shown in cats, and B, inferred; the
  marks say which.

Four more paths, in a line each:
- **A white female with blue eyes**: two explanations, white by W or
  albino by c/c; in each, the eight loci of the colour hidden; under W,
  KIT is W/– and C anything but c/c, since blue eyes can be chance; in
  the albino, C is c/c and the looks of KIT overlap.
- **An albino male**: the same answers as the white female's, so the
  same two explanations; the page cannot tell it is albino, and says
  why.
- **A red silver tabby male**: I/–; the looks of A overlap, since silver
  and smoke are one answer on an orange coat (section 11, point 4).
- **A tortoiseshell male**: XXY in the model, with O/o; the page adds
  that most tortoiseshell males are chimeras, which the model does not
  have (research 4.2: 6 of 11 karyotyped, against 2 XXY).


## 6. How the narrowing is computed

### Three facts, each measured

The design rests on three facts about the model, each checked on 3
December 2026 in the spike of section 4.

1. **Every answer depends on the genotype only through the class of
   dominance of each autosomal locus and the alleles of the X.** The
   phenotype class is made from those (`cross.md`, section 1, "The
   classes, their order and their count", which states the same
   property for the cross). The 10,497,600 genotypes therefore fall into
   115,200 **combinations of classes**: eight states of the sex
   chromosomes, times two classes of A, three of B, five of C, two of D,
   I and T, three of Ti, two of Sp, five of KIT and two of L. Whether a
   locus is hidden depends on them too, since `allelesInView` reads the
   reaction norm.
2. **Within one explanation, the cats still possible are always every
   combination of the classes still possible at each unit, with the sex
   chromosomes as one unit of eight states.** Grouping the cats still
   possible by the coat of their phenotype class, coloured, white or
   albino, each group was found to be exactly the product of its eleven
   sets, the eight states of the sex chromosomes and the classes of each
   autosomal locus, at every one of the 349,628 points of the
   tree of option G of section 4, with "I can't tell" allowed at each
   question and the merged answers "mackerel or spotted" and "mink or
   sepia" among the answers (16.6 s in Node), and at every one of the
   185,801 points of the tree of option A. With
   the complement and O as two sets instead, the check fails at the
   very first point: their product holds 3 × 5 = 15 pairs of a
   complement and an O genotype, of which only 8 exist; XY with O/o is
   one of those that do not. So the state is held as eleven small sets per
   explanation, the complement and O read apart from the first only on
   the screen, and a unit's state is read from its set alone.
3. **Each question's answer reads only a few units.** Found by
   comparing every combination with its neighbours one class apart:
   white all over reads C and KIT; the pattern, the most, reads the X,
   A, C, T, Ti, Sp and KIT, 4,800 combinations of their classes; the
   twelve questions of option A together, 7,160 combinations, at the
   1.1 to 1.4 µs per reaction norm measured. The questions of G′, the
   order chosen, are A's (section 4), so their tables are of that
   size.

### The options

- **1. Try every genotype.** 10,497,600 reaction norms, about 13 s in
  Node at the 1.1 to 1.4 µs each measured, and about six times that on
  a school laptop. Rejected; it stays as the check of the tests.
- **2. A table of the 115,200 combinations**, with each question's
  answers and each locus's hiding, made at build time or when the page
  loads. Made at load, it takes 123 to 156 ms of reaction norms and 384
  to 398 ms of `allelesInView` in Node, over 3 s at six times slower,
  so it would need its work split over many frames or a web worker.
  Made at build time, it is 13.5 KB gzipped as a module of the page,
  2.15 MB before compression, decoded in 2 to 8 ms. Either way, each
  answer filters the table in 2 to 7 ms, but telling a unit that is
  settled from one that is not yet asked, which needs a look one question
  ahead, takes 21 to 39 ms in Node, about 120 to 230 ms at six times
  slower: a long task on every click.
- **3. Rules per locus written for the finder**, "white hides O, B, D…".
  Rejected: a second copy of the chain (invariant 10), which the
  chain's tests do not see, and which would go wrong silently the day
  the chain changes.
- **4. The chain run backwards**, from a phenotype class to its
  genotypes, written by hand. The same second copy, harder to check.
- **5. Eleven sets per explanation, and per question a small table of
  the units it reads.** Each question's table holds its answer for each
  combination of the classes of the units it reads, made from
  `reactionNorm` and `phenotypeClass` of a genotype with those classes
  and the wild type elsewhere, when the question is first needed. An
  answer enumerates only the combinations of those units still possible
  and keeps the classes that could give it; the look ahead does the same
  for each question still to come. Measured with the questions of
  option A, which G′ asks (section 4): the tables of
  all twelve are 7,160 reaction norms, 7.6 to 12.1 ms in Node, the
  largest, the pattern's, two thirds of that; an answer with the look
  ahead over the eleven other questions takes 0.2 to 1.2 ms, for either
  answer to "white all over". The white answer was measured with all its cats
  in one group, not yet split into its two explanations, which the
  split should make faster, not slower. Whether a
  locus is hidden is read the same way, from `allelesInView`, over the
  units that can change it (at most 2,400 combinations, for Sp).

### The choice: option 5

It is exact, by the second fact, and each click costs about a
millisecond in Node, a few at six times slower; it downloads nothing
beyond the code; and every answer and every hiding comes from the
chain's own functions, so a change to the chain changes the finder with
it. The look ahead needs the tables of every question still to come,
and the states need those of every locus's hiding, 4,726 combinations
more, so the first answer needs them all: made at once, they took 22.6
to 25.4 ms in Node, cold (measured by the architecture-reviewer), about
135 to 150 ms at six times slower, a long task at load, over the 50 ms
limit. So they are made after the page
shows, one table per frame, the pattern's split over two frames, and
the answers of the first question can be pressed once they are done,
about twenty frames, a third of a second; until then the answers show
but cannot be pressed, and the words "preparing" say why. The built site is timed for
this (section 8).

Option 2 would win if the second fact failed for some order of
questions, since its table holds any set of combinations; it would then
need the look ahead moved to a web worker.

### What it reuses, and what is new

It reuses `reactionNorm`, `phenotypeClass`, `allelesInView`, the class
tables of `loci.ts`, `phenotype` and the drawing of the cat, unchanged.
It adds one module to the core, `src/core/inference.ts`: the eleven
questions, each with its answers, merged answers among them, the units
it reads, and which answers each reaction norm can give, read from its
phenotype class, but from its eyes for the eyes of a white cat and from
its complement for the sex; the eyes that TYR forces come from the norm's eyes, which the chain's
`eyesOf` sets, never from a rule in `inference.ts`; and the function that turns a list of
answers into the state of each unit, per explanation, and names the
next question. The units a question reads are declared in the module,
not found at run time, and the tests check every declaration against
every genotype (section 8). Which answers a phenotype class can give
holds the decisions of section 2 and of section 11, each with its
source in a comment, as the class tables of `loci.ts` do.

**The pictures.** The picture of an answer is a cat drawn by the site's
own drawing, from a genotype still possible that gives that answer, each
unit at its class nearest the wild type: after "colourpoint" the
picture of "blue" is a blue point, after "no orange" the picture of
"white paws only" is a cat with white paws and no other white. A merged
answer has no picture of its own: its words name the two pictures it
joins. Where the answer is
about what chance draws, the amount of white or the eyes of a white cat,
the picture's seed is the first, counting from 1, whose cat falls in
that answer, so every browser draws the same picture (invariant 4). The
search stops after 1,000 seeds; it cannot reach that, since the
representative is taken from a class whose weight in that answer's
grades is above zero, at least 4% per answer with the weights of
section 11, point 1 (S/S at grades 1 and 2, 2% each), but
the cap keeps a later change of the weights from hanging the page.

**Changing an answer.** The answers given so far are a list, each of
which can be pressed to go back to its question. A new answer keeps the
later answers that still allow some cat, in their order, and drops the
others, whose questions come back; the state is then made again from
the list. A test checks that no list of answers leaves no cat
possible.

## 7. The invariants

All eleven of `docs/architecture.md`, section 11, are kept:
- **3, one source of truth**: the page holds the list of answers once.
  The sets of each unit, the states, the next question and the pictures
  are made from it on each change and never stored, so going back and
  changing an answer cannot leave a state of the old answer on the
  screen.
- **4, the same seed gives the same cat**: the pictures' seeds are found
  by a fixed search from 1, as above.
- **5 and 6, every text in the data, with its source**: the questions,
  the answers' words, the six states and every reason, in both
  languages, each reason with its source and its mark.
- **9, an impossible complement cannot be written**: the sex
  chromosomes are one unit of eight states, so no state holds XY with
  O/o.
- **10, the screen holds no rule of genetics**: every answer is read
  from the reaction norm, its phenotype class, its eyes or its
  complement, and every hiding from `allelesInView`; which amounts of
  white and which eyes chance can give come from the weights of
  `phenotype.json` that the builder draws from. The declared lists of units a question reads are a
  shortcut for speed, not a rule: one that leaves out a unit fails the
  full test before any screen shows a wrong inference.

## 8. How it is tested, and what would prove it wrong

- **Every answer against every genotype** (`npm run test:full`): for all
  10,497,600 genotypes, each question's answers equal those of the
  genotype's combination of classes, and depend only on the units the
  question declares. About 13 to 20 s in Node.
- **The finder against brute force**: at every point of the tree of
  questions of section 5, with "I can't tell" allowed, the sets of each
  unit equal those found by filtering all 115,200 combinations, and each
  explanation is the product of its sets (`test:full`, about 12 s).
- **The units each locus's hiding reads**, checked like those of the
  questions, over every combination of classes.
- **The states against a full search**: at every point of that tree,
  each unit's state, settled or not yet asked, equals what a search of
  every sequence of the questions still to come finds.
- **No dead end**: no list of answers, kept or changed as section 6
  says, leaves no cat possible.
- **The worked paths of section 5** as tests in the ordinary run, each
  state and reason checked.
- **Each mark** of section 2 reaches the state it belongs to: Sp/– with
  its assumed dominance, I/– with its unshown dosage, S/– with its
  overlap.
- **The time on the built site**, in WebKit on the owner's Mac and in
  Chromium slowed six times, as the cross is timed: the longest frame
  while the tables are made after load, and a click, from the press of
  an answer to the next question painted with its first picture.

What would send the design back:
- the second fact failing for some order or some later question: the
  state would then need option 2, a table of all combinations, with its
  look ahead in a web worker;
- a click over 50 ms on the built site in either engine;
- students, tried in a class, unable to tell two pictures of one
  question apart, chocolate from cinnamon, mackerel from classic: the
  two would then be merged, as section 2 merges the look-alikes;
- a cat drawn 136 px wide on a phone not showing its pattern clearly
  enough to choose (section 2, "How large a question can be").

## 9. What is hard to undo, and what changes in the architecture

- **The address**, `/cat_coat/infer/` (section 11, point 9). Nothing else: the page keeps no link
  and no stored data, and its module of the core is used by no other
  application.

On approval, `docs/architecture.md` gains, each marked "genotype
finder" and pointing here: section 5, the folder `src/apps/infer/` and
`inference.ts` in the core; section 6,
`i18n/infer.json` for the page's words, read by the finder alone;
section 7, the page; section 8, what is lost when the tab is closed;
section 12, the tests above; section 13, the address; section 14, the
costs below.

## 10. The costs of the web

- **Download.** The page loads the code shared by the site's pages,
  86.9 KB gzipped at the last measure (architecture, section 14), and
  cached once for the whole site; React Aria's buttons, already in the
  shared code; the core with `inference.ts`, estimated at under
  10 KB; and the page's words in both languages, estimated at 8 to 12
  KB. Estimated first load 130 to 160 KB gzipped, against the budget of
  200 KB per page; not measured, since there is no code. The code that
  draws the cat, 38.3 KB, loads after the first question is shown, as
  on the gene pages. No table is downloaded.
- **The page frozen.** A click costs 0.2 to 1.2 ms in Node, as measured
  above; the tables, about 25 ms in Node in all, are made after load
  one per frame, the longest about 5 ms in Node.
  The pictures, up to six for the colour grid, are drawn one per frame
  as they come into the window, about 0.1 s for six in WebKit, as on the gene pages, where one cat took 18
  ms in WebKit on the owner's Mac (architecture, section 9).
- **The browsers.** Nothing beyond what the site already uses: arrays
  of small integers, the browser's call that runs a piece of work before
  the next frame, and the buttons of React Aria, the library of
  accessible controls the site uses. No web worker, the second thread a
  page can run long work on.
- **GitHub Pages.** Nothing the host does not allow.
- **Accessibility**, WCAG 2.2 AA, the accessibility standard the site
  meets. A question is a heading and a list; a screen reader says how many
  answers it holds. Each answer is a button whose label
  is the answer's words, "orange in patches with black or grey:
  tortoiseshell or calico"; the picture inside it repeats the words and
  is hidden from screen readers, so no answer rests on its picture
  alone, and none on colour alone, as the standard asks. A button, not a
  radio button: in a group of radio buttons the arrow keys also choose,
  so a student using the keyboard would answer with every answer the
  arrow passed, which the standard forbids (a control must not change
  the page merely by being reached). The Tab key moves between the
  answers, at most six pictures and three buttons of words in a question, and
  Enter or the space bar answers; the keyboard's place on
  the page then moves to the next question's heading. "I can't tell" is an answer like the others. The answers
  given so far are a list of buttons, each of which goes back to its
  question to change it. After each answer, a screen reader is told,
  once it has finished what it was reading, the units that changed and their new state, "C: c<sup>s</sup>/–,
  from the points", read as words, not symbols.
- **What is lost when the tab is closed**: the answers, and with them
  everything on the page. A reload starts again (section 11, point 10).

## 11. The owner's decisions

The owner answered the ten open points of this design on 3 December
2026 and approved it with them. Each is recorded here with the option
not taken. Two earlier points were settled before: white paws alone
allow both w<sup>g</sup>/w<sup>g</sup> and S/–, by the research's
Birman and Ragdoll data (section 2, the white), S/S among them as the
owner confirmed on the specs, below; and look-alike pictures
are merged or said to be uncertain, which settles the sepia's points
(section 2, "Look-alikes").

1. **The weights of the amount of white are widened** in
   `phenotype.json`, so that every amount of grade 1 to 10 allows S/S,
   S/w⁺ and S/w<sup>g</sup>, on the builder as on the finder, which read
   the same weights. The research's data overlap further than the
   builder's illustrative weights did: 2 of 42 S/S cats had no white
   (research 11.2), and a harlequin crossed with a cat with no white gave
   13.2% van or harlequin kittens, where S/S would give none (research
   4.5). The page teaches that cats with two copies "generally carry
   more white, with wide overlap" (research 11.2). This changes what the
   builder draws; the new weights and what a user of the builder sees
   differently are in `docs/specs/core/phenotype.md`. Not taken: keeping
   the weights, so that "a little" white would say S/w⁺ or S/w<sup>g</sup>
   and "mostly white" mainly S/S, a precision the research does not have.
2. **No white: KIT is w⁺/–, as the model says**, with a note that in
   David et al. 2014, 3 of 96 cats with S showed no white (research
   11.2). Not taken: leaving S possible in a cat with no white, which the
   model cannot draw.
3. **The eyes of a white cat are asked**, with the mark of the rule that
   TYR sets the eyes under W ("cat, from a review" [R12], research 11.3
   C), and mink's aqua allowed under both "both blue" and "neither
   blue". Not taken: leaving the eyes out, as the phenotype class does,
   which would leave C out of reach in every white cat.
4. **A on a coat orange all over with silver: the looks overlap**, as
   the phenotype class has it, since a red silver tabby and a red smoke
   look alike (research, executive summary, item 16; `cross.md`,
   decided point of its Open 2). The gene diagram keeps showing A on such
   a cat, as `cross.md` decided. Not taken: following `allelesInView`,
   which says A shows there.
5. **A male is shown as XY, as most males are; only a tortoiseshell or
   calico male is shown as XXY**, with the note that most such males are
   XX/XY chimeras, which the model leaves out (research 4.2: of 11
   tortoiseshell males karyotyped, 6 chimeras or mosaics and 2 XXY). So
   the answer "male" allows XY, and XXY only for a coat with orange
   patches. Not taken: the recommendation of this design, "XY or XXY: a
   second X shows only in a tortoiseshell coat", for every male.
6. **Grids only where one question does not depend on the answer of
   another; a question that depends on an earlier answer is asked after
   it, on its own.** Section 4 gives the order this makes, G′: one grid,
   the colour, which crosses B with D, and ten questions of one thing
   each. Not taken: the grids of option G, which joined in one screen a
   question and the questions that depend on its answer, white with
   orange, the points with the pattern.
7. **Shaded and chinchilla are offered** as one answer, "white with dark
   tips: shaded or chinchilla", which allows I/–, marked "the builder
   does not model the tipping", and leaves the pattern loci at "you
   could not tell". It is a button of words, not a picture, since the
   site's cat has no tipping to draw (`docs/specs/apps/infer/screen.md`);
   the owner, who had accepted a picture, took the words on the specs
   (below). Not taken: leaving it out, so that a student with
   such a cat would answer "I can't tell".
8. **Where the white lies** (locket, tuxedo, mask and mantle, cap and
   saddle, magpie) is merged into the amounts of white by how much white
   each shows, with no claim of genetics, and the last screen says that
   the shape of the white is not modelled. Not taken: a picture for each
   shape, which the research does not cover.
9. **The name and the address**: "From coat to genes" / "Del pelaje a
   los genes", at `/cat_coat/infer/`. Not taken: `/cat_coat/finder/`,
   the branch's name, and `/cat_coat/your-cat/`, English alone.
10. **No link with the answers** for now: a reload starts again. Not
    taken: the answers in the address, a format that would have to keep
    working once teachers send it.

### The answers on the specs

The owner answered three more points on 3 December 2026, raised by the
specs of the piece ([`docs/specs/core/inference.md`](../specs/core/inference.md)
and [`docs/specs/apps/infer/screen.md`](../specs/apps/infer/screen.md)),
and approved the specs with them:

11. **One question per screen, as point 6 gives it**, with the colour,
    B by D, as the only grid. Not taken: bringing back the grid of the
    pattern, which would show mackerel, classic, spotted and ticked
    beside one colour, on one screen.
12. **"Shaded or chinchilla" is an answer of words, not a picture**,
    since the site's cat cannot draw tipped hair: a silver tabby or a
    smoke drawn in its place would show a coat the answer does not
    mean. Not taken: the picture the owner had accepted under point 7.
13. **White paws allow S/S, marked as rare**: the answer "white paws
    only" allows w<sup>g</sup>/w<sup>g</sup>, S/w⁺, S/w<sup>g</sup> and
    S/S, and when S/S is among them the screen says that two copies of
    S with so little white are rare. It agrees with the widened weights
    of point 1, under which an S/S cat has grade 1 or 2 in 4 of 100
    seeds, and with the research, in which 2 of 42 S/S cats had no white
    at all (research 11.2 [R17]). Not taken: gloves or one copy of S
    only, the specs' recommendation, which no count in the research
    supports either way.
