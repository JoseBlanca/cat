# Design: the genotype finder, from a cat's coat to what it tells of its genes

This design decides how a new application of cat_coat, the **genotype
finder**, asks a student about a cat they can see, usually their own
pet, and shows after each answer what the coat so far tells of the
cat's genotype, locus by locus, and what stays out of reach. It decides
which questions are asked and with which pictures, in what order, what
each locus shows after each answer, and how that is computed in the
browser. Its goal, the owner's, is not to find one genotype: a white
cat ends with most of its genotype out of reach, and that is the lesson.
Written on 3 December 2026, on the branch `genotype-finder`, made from
the branch `crosses` at the approved amendment of its specs. State:
**revised, awaiting the owner's approval**, 3 December 2026, after an
architecture-reviewer and a first-reader; a draft before that. It adds an application and a module of the core, which
sections 5, 6, 7, 8, 12, 13 and 14 of
[`docs/architecture.md`](../architecture.md) would name on approval
(section 9 below); it changes no invariant of section 11. It relies on
the **phenotype class** of
[`docs/specs/core/cross.md`](../specs/core/cross.md), section 1,
approved by the owner on 3 December 2026, whose code is being built on
another branch. Its use case is F1 to F3 of
[`docs/use-cases.md`](../use-cases.md), a draft.

"Genotype finder" is the working name, the branch's. The screen's name
and address are Open point 9.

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
- an **answer** is one picture of a question, or "I can't tell", which
  every question offers and which tells nothing;
- the cats **still possible** after some answers are the genotypes of
  the model whose phenotype class could give every answer so far;
- a unit is **settled** when no question still to come could change
  which of its genotypes are still possible. A unit not yet settled is
  "not yet seen" on the screen; a settled one is known, one allele
  known, hidden, not told apart, or "not answered" (section 3);
- the **tree of questions** is every sequence of answers the order of
  section 4 allows, each sequence a path from the first question to the
  last; a **point** of the tree is the state after some of the answers;
- the **spike** is a throwaway script, written to measure, and not part
  of the site (designing skill, "Measuring before choosing");
- a **long task** is work that keeps the browser from answering a click
  for more than 50 ms, the browser's own measure; **Chromium slowed six
  times** is the engine of Chrome with its processor throttled, the
  stand-in for a school laptop that `docs/architecture.md`, section 12,
  uses. A **frame** is one redraw of the screen, about 17 ms apart; work
  split one piece per frame leaves the page answering between pieces.

## 1. The problem, and what forces a design

A student looks at a cat and answers questions with pictures: is it
white all over, is it orange, which of these colours, which of these
patterns. After each answer the page shows the twelve units, each in
one of the states of section 3: both alleles known, one known and the
other hidden by dominance (B/–), hidden by another locus, or not told
apart because the looks of two genotypes overlap. The owner's example:
"is your cat female?", "is it calico?" gives XX and O/o; "is it white
all over?", yes, leaves nearly everything else out of reach, by
epistasis.

The owner decided on 3 December 2026:
- the answers are pictures, as in the breed menu and the row of four
  cats, since a student cannot be trusted to tell blue from grey, or
  dilute from dense, by a word;
- the questions narrow one after another, the ones that narrow most
  first;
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

Twelve questions, each about something a student can see on a cat or
knows of it. Each answer is a picture drawn with the site's own cat,
with its words beside it, and each question also offers "I can't tell".
The table gives, for each answer, which genotypes can give it, in the
model, and the source of that mapping in
[`docs/research/cat-coat-genetics-research.md`](../research/cat-coat-genetics-research.md)
("research" below). A question is asked only of a cat on which its
subject is visible (section 4).

| # | question | picture answers | what each answer allows | source |
|---|---|---|---|---|
| 1 | Is the cat white all over? | white all over; has colour somewhere | white: W/– at KIT, or c/c at C (albino, with or without W). Colour: no W, and not c/c | research 2.1 rows 1 and 2; 11.3 KIT, 33 of 33 W carriers white [R17]; 11.3 C [R8] |
| 2 | (white cats) What colour are its eyes? | both blue; one blue, one not; neither blue | both blue: any white or albino cat (blue by chance under W, forced by c<sup>s</sup>/c<sup>s</sup> or c<sup>s</sup>/c, pale blue when albino). One blue: W/–, C not point, mink or albino. Neither: W/–, C not point or albino; mink's aqua could be called either | read from the reaction norm's eyes, not from the phenotype class, which leaves them out; which answers W allows, from the outcomes of `eyesUnderW` in `phenotype.json` whose weight is above zero; research 2.1 row 1, table 2.2; 11.3 C, "cat, from a review" [R12]; Open point 4 |
| 3 | Is it female or male? | female; male (words and symbols, no cat: the drawing does not show the sex) | female: XX. Male: XY or XXY | read from the reaction norm's complement; `docs/architecture.md`, section 2 |
| 4 | Are the face, ears, paws and tail darker than the body? | no; a little (as a Burmese); clearly, softly (as a Tonkinese); strongly, with blue eyes (as a Siamese) | full colour C/–; sepia c<sup>b</sup>/c<sup>b</sup> or c<sup>b</sup>/c; mink c<sup>b</sup>/c<sup>s</sup>; point c<sup>s</sup>/c<sup>s</sup> or c<sup>s</sup>/c | research table 2.2; Open point 7 |
| 5 | Is there orange (red or cream) in the coat? | none; all over; in patches with black or grey (tortoiseshell, calico) | none: no X carries O. All over: every X carries O. Patches: O/o, so two X: a female, or an XXY male in the model | research 1.2 O [R1, R2]; 11.2 O; 4.2; Open point 6 |
| 6 | (parts not orange) Which colour? | black, blue, chocolate, lilac, cinnamon, fawn; drawn as points after a "point" answer to question 4 | B and D: black B/– D/–, blue B/– d/d, chocolate b/b or b/b<sup>l</sup> with D/–, lilac the same with d/d, cinnamon b<sup>l</sup>/b<sup>l</sup> D/–, fawn b<sup>l</sup>/b<sup>l</sup> d/d | research 1.1; 10.6; 11.3 B and D |
| 7 | (orange parts) Red or cream? | red; cream | D/– or d/d | research 11.3 O and D [R10], shown in cats |
| 8 | (parts not orange) Striped, spotted or ticked, or one colour? | tabby; one colour | A/– or a/a. Faint "ghost" stripes, mostly in kittens, count as one colour | research 11.3 A [R13], shown in cats; 2.1 row 6 |
| 9 | (where a pattern shows) Which pattern? | mackerel; blotched (classic); spotted; ticked all over; ticked with bars on the legs and tail | mackerel: Ti⁺/Ti⁺, T<sup>M</sup>/–, sp/sp. Blotched: Ti⁺/Ti⁺, t<sup>b</sup>/t<sup>b</sup>, Sp hidden. Spotted: Ti⁺/Ti⁺, T<sup>M</sup>/–, Sp/–. Ticked: Ti<sup>A</sup>/Ti<sup>A</sup>, T and Sp hidden. Ticked with bars: Ti<sup>A</sup>/Ti⁺, T and Sp hidden | research 2.1 row 5; 11.3 Ti, T, Sp [R14, R16]; marks below |
| 10 | Are the roots of the hairs white (silver or smoke)? A picture shows how to part the fur | yes; no | I/– or i/i. On a coat orange all over, silver and smoke are one answer, so A stays out of reach | research 1.2 I; 2.1 row 7; executive summary, item 16; Open point 5 |
| 11 | How much white? | none; white paws only; a little (chest, belly: grades 1 and 2); about half (grades 3 to 5); mostly white, colour on the head and tail (grades 6 to 10) | none: w⁺/w⁺ or w⁺/w<sup>g</sup>. Paws only: w<sup>g</sup>/w<sup>g</sup>, and S/– meanwhile (Open point 1). An amount: the classes of S whose weight in `phenotype.json` is above zero at some grade of that amount: today a little, S/w⁺ or S/w<sup>g</sup>; about half and mostly, S/S, S/w⁺ or S/w<sup>g</sup> | research 1.2 KIT; 4.5 [R18]; 11.2 KIT [R17]; Open points 1 to 3 |
| 12 | Short hair or long? | short; long | L/– or l/l | research 1.2 L; 11.2 L [R21] |

The marks of the site go with the answers that rest on them, as the
cross shows them (`cross.md`, section 1, the marks of a hiding and of an
assumption): Sp/– is spotted by an assumed dominance; S/w<sup>g</sup>
gives white spotting by an assumed order; I/I and I/i are drawn alike,
since no difference between them "has been substantiated"; the amounts
of white of S/S and S/w⁺ overlap; T hidden by Ti<sup>A</sup>/Ti<sup>A</sup>
is stated by the source without a count; Sp hidden by ticking is
classical and unverified; T and Sp hidden by Ti<sup>A</sup>/Ti⁺, and Sp
by blotched, are assumed; B hidden by an orange coat is inferred.

**What is not asked**, and why:
- the eyes of a coloured cat outside what question 4 asks: they depend
  on genes the model leaves out (research, table 2.2, "polygenic"), and
  the builder draws them gold;
- the warmth of the coat, how red its red is: polygenic, outside the
  model;
- the size of a tortoiseshell's patches: UNVERIFIED (research, executive
  summary, item 18);
- the parents, the kittens and the breed: the owner's decision of 3
  December 2026;
- deafness: not a coat trait, and a student cannot test it.

**What a student may not see reliably**, and how each is handled:
- blue against grey, chocolate against cinnamon: pictures, not words,
  as the owner decided, drawn with the colours of the cat the student
  has described so far (section 4);
- smoke against solid, at a glance: question 10 asks to part the fur,
  and "I can't tell" leaves I as it was. The research describes smoke as
  a solid cat with pale hair bases [R12];
- a slight darkening of the points of a sepia cat: Open point 7;
- the amount of white: read from the same weights the builder draws
  from, so the two pages never disagree about which amounts a genotype
  can give; whether those weights should let every amount come from one
  copy of S or two is Open point 2;
- semi-long hair: "I can't tell".

## 3. What each unit shows

After each answer, every unit is in one of six states. Each state is
said in words of genetics and in notation, and the reason in words
names the locus or the rule behind it; a state never rests on its colour
or its place on the screen alone.

| state | when | example | reason given |
|---|---|---|---|
| **known** | one genotype possible | a/a; O/o | — |
| **one allele known** | every genotype still possible carries one allele; the other is hidden by dominance | B/– (B/B, B/b or B/b<sup>l</sup>); c<sup>s</sup>/– (c<sup>s</sup>/c<sup>s</sup> or c<sup>s</sup>/c) | dominance, with the alleles the dash stands for |
| **hidden** | `allelesInView` says the locus shows in none of the cats still possible | T, Ti, Sp in a solid black cat | the locus that hides it, the rule (W, c/c, a/a, orange, ticking, blotched) and its marks |
| **not told apart** | settled, not hidden, and more than one class still possible | KIT S/S or S/w⁺; complement XY or XXY | why the looks overlap: the amount of white is partly chance (research 4.5); a second X shows only in a tortoiseshell; the eyes of a white cat are partly chance |
| **not yet seen** | a question still to come could narrow it | D before question 6 | the question that will ask |
| **not answered** | no question still to come can narrow it, because the student answered "I can't tell" to a question that could, or to one it depends on | I after "I can't tell" to question 10; the colour, after "I can't tell" to the orange, since question 6 is asked only of a cat known to have parts that are not orange | the question that was skipped |

**Explanations.** A white cat with blue eyes can be white by W or
albino by c/c, and nothing a student can see tells them apart. The cats
still possible then fall into two groups, by the coat of their phenotype
class, white and albino, and the page shows both: "white because of W at
KIT, or albino because of c/c at C; blue eyes fit both". KIT and C are
shown per explanation; every other unit is the same in both. After "I
can't tell" to the first question there is a third, a coloured coat; the
page then says that the coat may be white, albino or coloured, and shows
each unit's state across the three. No other grouping is needed
(section 6, the second fact).

The words of each state, in Spanish and in English, with the source of
each reason, are in the data, as every text of the site
(`docs/architecture.md`, invariant 5).

**Within the model.** One line on the page says that what it concludes
holds within the site's eleven loci, and that a real cat can carry genes
the model leaves out: white spotting without S, 1 of 94 white-spotted
cats in David et al. 2014 (research 1.2 KIT); silver cats without the
variants of the commercial test (research 1.2 I); a tortoiseshell male
that is a chimera, not XXY (Open point 6).

## 4. The order of the questions

### Two rules every order keeps

- **A question is asked only of a cat on which its subject is visible.**
  The pattern is asked only when every cat still possible shows a
  pattern somewhere; the colour of the parts that are not orange, only
  when every cat still possible has such parts. Before "is it white all
  over?" is answered, no question about the colour can be asked, since
  a white cat would have no answer. This rule alone puts each locus that
  hides others before the loci it hides.
- **A question is skipped when every answer it could get leaves every
  unit as it is.** After "blue" to question 6, which gives D, question
  7, red or cream, is skipped for a tortoiseshell. After "white all
  over", questions 4 to 11 are skipped.

### The options

- **A. A fixed order, following the chain.** The order of the chain's
  explanation in the builder, white, the colour, the pattern, silver,
  the points, the white spotting, the hair, with the two rules above.
- **B. The question that narrows most, chosen after each answer.**
  Narrowing is measured in the units of the goal: a question's **score**
  is the number of units settled after it, out of twelve, averaged over
  its possible answers, each answer counted once; a tie goes to the
  question that leaves fewer genotypes at each unit, in bits, and then
  to the order of A.
- **C. As B, but by the worst answer** (minimax): the question whose
  least informative answer settles most.

**Why each answer counts once, and no prior is used.** A score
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
since `phenotypeClass` is not yet on this branch. Each path is a cat,
its answers those the cat gives.

- **A and B ask the same number of questions on every path tried**: 4
  for a white or albino cat, 9 or 10 for a coloured one, over the eleven
  paths of section 5. Both ask every question that is not skipped, and
  the first rule already makes the answers that hide come before the
  questions they would make pointless.
- **B asks "white all over?" first**, with a score of 3.5 units, against
  1 for the hair and 0.5 for the sex: a white answer settles 7 of the 12
  units at once and a coloured one none, (7 + 0) / 2; long hair or short
  settles L either way, (1 + 1) / 2; female settles the complement and
  male nothing yet, (1 + 0) / 2. After that, B's order changes with
  the details of the measure: it asked the points second, and the sex
  anywhere from sixth to last.
- **C is useless here**: every question has an answer that settles
  nothing at first, so C ties everywhere and asks the hair and the sex
  first.
- **How fast the units settle**, summed over the six coloured paths of
  section 5, after six questions, out of 72 (six paths of twelve units):
  49 units by B; 51 by A with the sex first and the points eighth; 45 by
  A as recommended below, with the points fourth. The difference is
  about one unit per cat that becomes known one question later; every
  path ends with the same states.
- **Cost.** B scores each candidate question by looking one question
  further for each of its answers. In the spike, written plainly, that
  took 0.6 to 1.3 s per choice. Even with the computation of section 6,
  where one look ahead takes 0.2 to 1.0 ms, a choice among eleven
  questions of up to six answers each comes to about 10 to 60 ms in Node, and
  about six times that on a school laptop: a long task on every click.
  A costs nothing at run time.

### The choice: A, with the points fourth

This departs from the owner's decision that the questions that narrow
most come first: it keeps that rule for the first question, where B's
choice is clear, and replaces it after that by the chain's order, for
the reasons below. Open point 8 asks the owner to confirm it.

The order is: 1 white all over; 2 the eyes, for a white cat; 3 the sex;
4 the points; 5 the orange; 6 the colour of the parts that are not
orange; 7 red or cream; 8 tabby or one colour; 9 the pattern; 10 silver
or smoke; 11 the white; 12 the hair.

- White comes first because it is what B chose first, by a large
  margin, and because it is the owner's example of the epistasis the
  page teaches: one answer, seven units out of reach.
- The sex comes third, not first as in the owner's example, so that a
  white cat settles seven units with its first answer. It costs a
  coloured cat little: until the orange is known, the sex settles only
  the complement of a female.
- The points come fourth, earlier than in the chain, so that the
  pictures of questions 5 to 9 are drawn as points for a colourpoint
  cat: a Siamese's owner sees seal, blue and chocolate points to choose
  from, not black, blue and chocolate cats. This costs settling speed,
  45 units after six questions against 51, and no question on any path.
- The rest follows the chain, which the builder's explanation follows
  too, so a student who later opens the builder meets the loci in the
  same order.

B would win if a measure that weighs answers by how common they are in
pets could be sourced, and if it then gave an order that settles
clearly faster; at the cost found, it would also need its order
computed at build time.

## 5. Worked paths

Seven cats, each with the answers it gives, in the order of section 4.
Each cell is the state of a unit when the questions end.

| | white male, eyes not blue | calico female | black male | brown mackerel tabby female | seal point male | silver blotched tabby with white, female | red male |
|---|---|---|---|---|---|---|---|
| questions (count) | white; eyes; sex; hair (4) | 1, 3, 4, 5, 6, 8, 9, 10, 11, 12 (10) | 1, 3, 4, 5, 6, 8, 10, 11, 12 (9) | 1, 3, 4, 5, 6, 8, 9, 10, 11, 12 (10) | 1, 3, 4, 5, 6, 8, 10, 11, 12 (9) | 1, 3, 4, 5, 6, 8, 9, 10, 11, 12 (10) | 1, 3, 4, 5, 7, 9, 10, 11, 12 (9) |
| complement | XY or XXY: not told apart | XX | XY or XXY | XX | XY or XXY | XX | XY or XXY |
| O | hidden by W | O/o | o/Y (o/o if XXY) | o/o | o/Y | o/o | O/Y |
| A | hidden by W | a/a, from the black patches | a/a | A/– | a/a | A/– | hidden by orange |
| B | hidden by W | B/– | B/– | B/– | B/– | B/– | hidden by orange [inferred] |
| C | C/–, c<sup>b</sup>/c<sup>b</sup>, c<sup>b</sup>/c or c<sup>b</sup>/c<sup>s</sup>: not point, not albino | C/– | C/– | C/– | c<sup>s</sup>/– | C/– | C/– |
| D | hidden by W | D/– | D/– | D/– | D/– | D/– | D/– |
| I | hidden by W | i/i | i/i | i/i | i/i | I/– [I/I and I/i drawn alike] | i/i |
| T | hidden by W | T<sup>M</sup>/–, from the orange patches | hidden by a/a | T<sup>M</sup>/– | hidden by a/a | t<sup>b</sup>/t<sup>b</sup> | T<sup>M</sup>/– |
| Ti | hidden by W | Ti⁺/Ti⁺ | hidden by a/a | Ti⁺/Ti⁺ | hidden by a/a | Ti⁺/Ti⁺ | Ti⁺/Ti⁺ |
| Sp | hidden by W | sp/sp | hidden by a/a | sp/sp | hidden by a/a | hidden by blotched [assumed] | sp/sp |
| KIT | W/– | S/–: S/S or S/w⁺ not told apart [amounts overlap] | w⁺/– | w⁺/– | w⁺/– | S/– [amounts overlap] | w⁺/– |
| L | L/– | L/– | L/– | L/– | L/– | L/– | L/– |

What each path teaches:
- **The white cat**: four answers, and eight of the twelve units hidden
  by W, which the research shows in cats (33 of 33 W carriers white,
  David et al. 2014 [R17]). The eyes still tell something of C through
  the white: eyes that are not blue rule out c<sup>s</sup>/c<sup>s</sup>,
  c<sup>s</sup>/c and albino, since those force blue eyes. W's partner
  stays unknown: it changes only the odds of blue eyes, which the data
  suggest (research 11.2 KIT).
- **The calico**: X-inactivation shows at once, O/o and XX; the orange
  patches show the pattern even though the black patches say a/a, since
  orange acts after the agouti signal (research 11.3 O, shown in cats).
- **The black male**: a/a hides the three pattern loci, shown in cats
  (research 11.3 A); a male that is not a tortoiseshell could be XXY,
  and nothing on its coat says so.
- **The seal point**: c<sup>s</sup>/– and not c<sup>s</sup>/c<sup>s</sup>,
  since c<sup>s</sup>/c looks the same in the model (research table
  2.2; that it is lighter is UNVERIFIED).
- **The red male**: orange hides A, shown in cats, and B, inferred; the
  marks say which.

Four more paths, in a line each:
- **A white female with blue eyes**: two explanations, white by W or
  albino by c/c; in each, the eight loci of the colour hidden; under W,
  KIT is W/– and C anything but c/c, since blue eyes can be chance; in
  the albino, C is c/c and KIT not told apart.
- **An albino male**: the same answers as the white female's, so the
  same two explanations; the page cannot tell it is albino, and says
  why.
- **A red silver tabby male**: I/–; A not told apart, since silver and
  smoke are one answer on an orange coat (Open point 5).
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
   autosomal locus, at every one of the 185,801 points of the tree of
   questions in the order of section 4, with "I can't tell" allowed at
   each question (counted by the architecture-reviewer; 184,390 in the
   spike's earlier order, 128,025 complete paths, 11.8 s in Node). With
   the complement and O as two sets instead, the check fails at the
   very first point: their product holds 3 × 5 = 15 pairs of a
   complement and an O genotype, of which only 8 exist; XY with O/o is
   one of those that do not. So the state is held as eleven small sets per
   explanation, the complement and O read apart from the first only on
   the screen, and a unit's state is read from its set alone.
3. **Each question's answer reads only a few units.** Found by
   comparing every combination with its neighbours one class apart:
   the white question reads C and KIT; the pattern question, the most,
   reads the X, A, C, T, Ti, Sp and KIT, 4,800 combinations of their
   classes; all twelve questions together, 7,160 combinations.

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
  settled from one that is not yet seen, which needs a look one question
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
  for each question still to come. Measured: the tables of all twelve
  questions are 7,160 reaction norms, 7.6 to 12.1 ms in Node, the
  largest, the pattern's, two thirds of that; an answer with the look
  ahead over the eleven other questions takes 0.2 to 1.2 ms, for either
  answer to question 1. The white answer was measured with all its cats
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
135 to 150 ms at six times slower. So they are made after the page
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
It adds one module to the core, `src/core/inference.ts`: the twelve
questions, each with its answers, the units it reads, and which answers
each reaction norm can give, read from its phenotype class for ten of
them, from its eyes for question 2 and from its complement for question
3; the eyes that TYR forces come from the norm's eyes, which the chain's
`eyesOf` sets, never from a rule in `inference.ts`; and the function that turns a list of
answers into the state of each unit, per explanation, and names the
next question. The units a question reads are declared in the module,
not found at run time, and the tests check every declaration against
every genotype (section 8). Which answers a phenotype class can give
holds the decisions of section 2 and the Open points, each with its
source in a comment, as the class tables of `loci.ts` do.

**The pictures.** The picture of an answer is a cat drawn by the site's
own drawing, from a genotype still possible that gives that answer, each
unit at its class nearest the wild type: after "point" the picture of
"blue" is a blue point, after "has colour" the picture of "white paws
only" is a cat with gloves and no other white. Where the answer is
about what chance draws, the amount of white or the eyes of a white cat,
the picture's seed is the first, counting from 1, whose cat falls in
that answer, so every browser draws the same picture (invariant 4). The
search stops after 1,000 seeds; it cannot reach that, since the
representative is taken from a class whose weight in that answer's
grades is above zero, at least 3% per grade in `phenotype.json`, but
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
  each unit's state, settled or not yet seen, equals what a search of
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
  question apart, chocolate from cinnamon, no points from a sepia's
  slight ones: the question's answers would then be merged, or each
  allowed for the other's genotypes.

## 9. What is hard to undo, and what changes in the architecture

- **The address**: Open point 9. Nothing else: the page keeps no link
  and no stored data, and its module of the core is used by no other
  application.

On approval, `docs/architecture.md` gains, each marked "genotype
finder" and pointing here: section 5, the folder `src/apps/infer/` (or
the address chosen) and `inference.ts` in the core; section 6,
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
  The pictures, up to six for question 6, are drawn one per frame as
  they come into the window, as on the gene pages, where one cat took 18
  ms in WebKit on the owner's Mac (architecture, section 9).
- **The browsers.** Nothing beyond what the site already uses: arrays
  of small integers, the browser's call that runs a piece of work before
  the next frame, and the buttons of React Aria, the library of
  accessible controls the site uses. No web worker, the second thread a
  page can run long work on.
- **GitHub Pages.** Nothing the host does not allow.
- **Accessibility**, WCAG 2.2 AA, the accessibility standard the site
  meets. Each answer is a button whose label
  is the answer's words, "orange in patches with black or grey:
  tortoiseshell or calico"; the picture inside it repeats the words and
  is hidden from screen readers, so no answer rests on its picture
  alone, and none on colour alone, as the standard asks. A button, not a
  radio button: in a group of radio buttons the arrow keys also choose,
  so a student using the keyboard would answer with every answer the
  arrow passed, which the standard forbids (a control must not change
  the page merely by being reached). The Tab key moves between the
  answers and Enter or the space bar answers; the keyboard's place on
  the page then moves to the next question's heading. "I can't tell" is an answer like the others. The answers
  given so far are a list of buttons, each of which goes back to its
  question to change it. After each answer, a screen reader is told,
  once it has finished what it was reading, the units that changed and their new state, "C: c<sup>s</sup>/–,
  from the points", read as words, not symbols.
- **What is lost when the tab is closed**: the answers, and with them
  everything on the page. A reload starts again. Open point 10.

## 11. Open points for the owner

Each has a recommendation, followed meanwhile.

1. **White paws only.** The model gives white paws alone to gloving,
   w<sup>g</sup>/w<sup>g</sup>, which the research knows as
   breed-defining in the Birman (research 1.2 KIT; 12, 159 of 174
   Birmans); it has no source on white paws in a random-bred cat, which
   breeders would read as a little S. Recommended: the answer allows
   both, w<sup>g</sup>/w<sup>g</sup> and S/–, and says that gloving is
   the Birman's.
2. **The amount of white never says one copy of S or two.** The
   builder's illustrative distributions give grades 1 and 2 to S/w⁺
   alone and 8 to 10 to S/S alone (`phenotype.json`), but the research's
   data overlap further: 2 of 42 S/S cats had no white (research 11.2),
   and a harlequin crossed with a cat with no white gave 13.2% van or
   harlequin kittens, where S/S would give none (research 4.5).
   The finder reads the same weights as the builder, so that the two
   never disagree. Recommended: widen the weights in `phenotype.json`,
   giving S/S a small weight at grades 1 and 2 and S/w⁺ at 8 to 10, so
   that every amount allows S/S, S/w⁺ and S/w<sup>g</sup> on both pages;
   the page says that cats with two copies "generally carry more white,
   with wide overlap" (research 11.2). Meanwhile "a little" says S/w⁺
   or S/w<sup>g</sup>, marked as the builder's illustrative ranges.
3. **No white does not prove w⁺/w⁺.** In the model it does; in David et
   al. 2014, 3 of 96 cats with S showed no white (research 11.2).
   Recommended: KIT is w⁺/– as the model says, with that note.
4. **The eyes of a white cat are asked**, although the phenotype class
   puts every white cat in one class whatever its eyes. They are the one
   place where C shows through W, the research's line "the coat is white
   because of KIT; the eyes are blue because of TYR" (research 11.3 C),
   which rests on a review [R12]. Recommended: ask them, with that mark;
   allow mink's aqua under either "blue" or "not blue".
5. **A on an orange silver coat.** `allelesInView` says A shows on an
   orange coat with silver, silver tabby against smoke; the phenotype
   class makes silver and smoke one value on a coat orange all over, as
   the research says they "look alike" (executive summary, item 16;
   `cross.md`, its Open 2). Recommended: follow the phenotype class, A
   not told apart, and align `allelesInView` when the cross's Open 2 is
   decided.
6. **The sex chromosomes of a male.** A male that is not a
   tortoiseshell can be XY or XXY in the model, and a tortoiseshell male
   is XXY in it, while the research finds most such males to be XX/XY
   chimeras, which the model leaves out (research 4.2: 6 of 11, against
   2 XXY). Recommended: show "XY or XXY: a second X shows only in a
   tortoiseshell coat"; for a tortoiseshell male, "XXY in this model;
   most tortoiseshell males are chimeras" with the source.
7. **The points of a sepia cat.** The research gives the Burmese a
   slight contrast between body and points (table 2.2), which a student
   may not see. Recommended: keep "a little darker" as its own picture,
   with "I can't tell", and watch for it when students try the page; the
   other option, "no darker points" also allowing sepia, would leave
   every ordinary cat at "C/– or sepia".
8. **The order.** The owner asked for the questions that narrow most
   first. The design keeps that for the first question, white all over,
   and then follows the chain, with the sex third and the points fourth
   (section 4): on the eleven paths tried it asks as many questions as
   the narrowest-first rule, settles the units a little more slowly
   after six questions (45 units against 49 over the six coloured
   paths), draws a colourpoint's later pictures as points, and costs no
   computation per click, where the other rule costs a long task on
   every click. What the owner gives up: after the first question the
   page no longer picks the most telling question for each cat, so a
   unit can become known one question later than it could; and the
   order does not adapt by itself when a question is added.
   Recommended: confirm the fixed order; the owner's example began with
   the sex.
9. **The name and the address**, hard to undo: a teacher writes the
   address on a board or in a class's notes and a student bookmarks it,
   and a changed address breaks those, unless the site's 404 page sends
   the old one on. Recommended: "From coat
   to genes" / "Del pelaje a los genes", at `/cat_coat/infer/`: the
   name says the direction, the reverse of the builder's, without
   promising one genotype, which "finder" does; the address is a verb
   that Spanish shares, *inferir*. Others: `/cat_coat/finder/`, the
   branch's name; `/cat_coat/your-cat/`, English alone.
10. **The answers in a link.** Recommended: not now. A link with the
    answers is a format to keep working once teachers send it, like the
    builder's; it can follow the builder's link format, and meanwhile a
    reload starts again.
