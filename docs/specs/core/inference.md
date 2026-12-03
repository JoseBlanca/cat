# Module spec: the inference, from a coat to what it tells of the genotype

`inference.ts` takes the answers a student gave about a cat they can
see and gives, for each of the twelve parts of the genotype the finder
reports on, which genotypes are still possible and why the others are
out of reach or cannot be told apart: known, one allele known with the
other hidden by dominance, hidden by another locus, the looks overlap,
not yet asked, or "you could not tell". It also names the next question
and the cat to draw for each of its answers. The page "From coat to
genes" / "Del gato a los genes", at `/cat/infer/`, reads nothing
else of genetics ([`docs/specs/apps/infer/screen.md`](../apps/infer/screen.md)).

Written on 3 December 2026. State: **approved by the owner on 3
December 2026**, with the owner's answer to its open point, whether
white paws allow two copies of S, recorded in section 6; revised before
that, the same day, after two spec-reviewers and two first-readers; a
draft before that. Section 2's comment on `hiddenBy` was made exact
on 3 December 2026, after the code review of work package 2: an
allele hidden by dominance names its locus's causes where they act, and
the field is empty only for an allele that shows everywhere. Revised
on 3 December 2026 after the code review of work package 3: each
question has its subject, the units it asks about, apart from the units
its table reads, and the question a state names is read from the
subjects; a unit is also `notYetAsked` when a question still to come
would change whether it is hidden; `couldNotTell` says whether the
answer was "I can't tell" or `shaded`; a picture's seed follows the
answers about chance already kept; the order of a written set is that
of the class list; and the pieces hold at most 1,200 combinations. The
same day, from the same review, the marks of the finder's own
assumptions on Sp, T, I and C, `whiteOverlaps` where white spotting was
seen, and the note `twoSRare` after `little` as well, as the owner
decided. After the code review of 3 December 2026 of the page, the mark
of I after `shaded` is `classicalHypothesis`, its own, not `classical`. It
develops the design
[`docs/designs/genotype-finder.md`](../../designs/genotype-finder.md),
approved by the owner on 3 December 2026, whose terms it uses: section
2 (the questions), 3 (the states), 4 (the order G′), 6 (how the
narrowing is computed) and 11 (the owner's decisions). It serves the
use cases F1 to F3 of [`docs/use-cases.md`](../../use-cases.md). It
adds `src/core/inference.ts` and one field to `allelesInView` of
`src/core/reactionNorm.ts` (section 2). It depends on:
- [`genotype-and-reaction-norm.md`](genotype-and-reaction-norm.md):
  `reactionNorm(g)`, the **reaction norm**, what the genes give when
  they interact, with no chance in it; `allelesInView(norm, locus)`,
  which alleles of a locus a cat hides, and the marks of a hiding the
  research does not show in cats; `classOf(locus, pair)`, the class of
  dominance of a pair, black for B/b; `ALLELES` and `WILD_TYPE`;
- [`phenotype.md`](phenotype.md): `phenotype(norm, environment)`, one
  cat drawn from a seed, and the weights of `phenotype.json`, which this
  piece widens (`phenotype.md`, section 8);
- [`cross.md`](cross.md), section 1: `phenotypeClass(norm)` of
  `src/core/phenotypeClass.ts`, the **phenotype class**, what of a
  reaction norm can be seen, with every part the chain hides left out.
  On a coat orange all over its `silver` is `"silverOrSmoke"` instead
  of `"silver"` or `"smoke"`. `LOCUS_ORDER` of `src/core/loci.ts` is
  the one order of the loci, O, B, C, D, I, A, T, Ti, Sp, KIT, L. Both
  are on `main` since the cross simulator was merged, on 3 December
  2026, as are `Mark` of `src/core/cross.ts`, the four marks of an
  assumption.

Terms, in the order they are used:
- **G′** is the design's name for the order of the questions the owner
  chose on 3 December 2026 (design, section 4), the order of section 1
  below; a **path** of it is a sequence of answers asked in that order,
  and its **tree** every such path;
- a **unit** is one of the twelve parts the finder reports on: the
  sex-chromosome **complement**, XX, XY or XXY; the alleles of O on the
  X chromosomes; and each of the ten autosomal loci;
- the **sex chromosomes** are the complement and O computed together,
  one of eight **sex states**: XX with O/O, O/o or o/o; XY with O or o;
  XXY with O/O, O/o or o/o. Held apart, the complement and O would
  allow an XY cat with O/o (design, Terms);
- a **combination** is one sex state and one class of dominance at each
  autosomal locus; the model's 10,497,600 genotypes fall into 115,200
  combinations (design, section 6, the first fact);
- an **answer** is a picture of a question, a **merged answer** that
  joins two pictures a real cat can make look alike, or "I can't tell",
  which every question offers and which allows every cat;
- the cats **still possible** are the combinations that could give
  every answer kept so far;
- an **explanation** is the cats still possible whose phenotype class
  has one coat: coloured, white by W, or albino. The design found each
  explanation to be the product of eleven sets, one per autosomal locus
  and one of sex states (design, section 6, the second fact);
- a question's **table** holds, for each combination of the units it
  reads, the answers the cats of that combination can give.

## 1. What it does

### What a user would see go wrong

A wrong rule here tells a student something false about their own cat,
and nothing on the screen shows it: a black cat whose T locus is called
known, a white cat whose O is called o/o, a calico male called XY. Each
answer and each hiding is therefore read from the chain's own
functions, never written again in this module (`docs/architecture.md`,
invariant 10), and the tests compare every answer with every genotype
(section 4).

### The questions and their answers

Eleven questions, in this order, the order G′ of the design (section
4). For each, the coats on which its subject is **visible**, read from
the phenotype class, the units its answers read, and the answers a cat
gives, as a set, since chance can let one genotype give several. The
units a question **reads** are those its answers depend on, which its
table holds; its **subject** is the units it asks about, which a state
names it for (below): `white`, C and KIT; `eyes`, C; `sex`, the
complement and O; `orange`, O; `points`, C; `colour`, B and D; `tabby`,
A and I; `pattern`, T, Ti and Sp; `roots`, I; `whiteSpotting`, KIT;
`hair`, L. The sex states and C and KIT are read by many questions only
to know whether their subject is visible, and are not their subject. A cat
on which the subject is not visible gives no answer but "I can't tell".
The sources of each mapping are those of the design, section 2, and are
written in the code beside each rule, as the class tables of `loci.ts`
are.

| question | visible on | reads | the answers a cat gives |
|---|---|---|---|
| `white`, white all over? | every coat | C, KIT | `white` for a class white or albino; `notWhite` for a coloured class |
| `eyes`, the eyes of a white cat | a class white or albino | C, KIT | from the norm's eyes: forced blue or pale blue, `bothBlue`; forced aqua, `bothBlue` and `neitherBlue` (design, section 11, point 3); left to the KIT pair, each outcome whose weight in `eyesUnderW.byPartner` of that pair is above zero, today all three |
| `sex` | every coat | sex states, C, KIT | XX, `female`; XY, `male`; XXY, `male` when the class is coloured with orange in patches, and no answer otherwise (section 11, point 5 of the design) |
| `orange` | a coloured class | sex states, C, KIT | `none`, `full` or `patches`, from the class's orange |
| `points` | a coloured class | C, KIT | `full`, `sepia`, `mink` or `point`, from the class's restriction |
| `colour` | a coloured class | sex states, B, C, D, KIT | on a coat orange all over, `red` or `cream` by dilution; otherwise the type of black pigment by dilution, `black`, `blue`, `chocolate`, `lilac`, `cinnamon` or `fawn`. On a tortoiseshell, `black` is the black and red pair |
| `tabby`, tabby or one colour | a coloured class not orange all over | sex states, A, C, I, KIT | `tabby` when agouti, `oneColour` when not; and `shaded` as well when the class has silver or smoke (design, section 11, point 7) |
| `pattern` | a coloured class whose pattern shows somewhere | sex states, A, C, T, Ti, Sp, KIT | the class's pattern: `mackerel`, `blotched`, `spotted`, `ticked` or `tickedResidual` |
| `roots`, white roots? | a coloured class | C, I, KIT | `white` when the class has silver, smoke or "silver or smoke"; `notWhite` otherwise |
| `whiteSpotting` | a coloured class | C, KIT | none, `none`; gloves, `paws`; a class of S, `paws` and each amount whose grades have a weight above zero in that class's row of `phenotype.json`: `little`, `half` and `mostly` for the grades whose class for names is `low`, `bicolour` and `high` |
| `hair` | every coat | L | `short` or `long` |

The merged answers allow the cats of their two pictures: `minkOrSepia`
and `sepiaOrNone` of `points`, mink with sepia and sepia with full
colour; `mackerelOrSpotted` of `pattern` (design, section 2,
"Look-alikes").

Three answers rest on a decision, not on the chain, and carry it:
- **`male`** allows XXY only with orange in patches: a male is shown
  as XY, as most males are, and only a tortoiseshell or calico male as
  XXY (owner, 3 December 2026; research 4.2);
- **`paws`** allows the classes of S as well as gloves, since mitted
  Ragdolls carry the KIT insertion; that the mitted pattern is S/w⁺ is
  the breeders' model, not a finding (research 12, Ragdoll, UNVERIFIED),
  and the answer carries the mark `breedersModel`. It allows S/S too,
  with the note `twoSRare` (owner, 3 December 2026; section 6);
- **`shaded`** allows every class with silver or smoke, whatever its
  agouti class, and counts as "I can't tell" for the questions that
  depend on `tabby` (below): the tipping of a shaded or chinchilla cat
  is outside the model (research 9.6).

A question **depends on** the questions whose answers decide whether
its subject is visible: `eyes`, `orange`, `points`, `roots` and
`whiteSpotting` on `white`; `colour` and `tabby` on `white` and
`orange`; `pattern` on `white`, `orange` and `tabby`. `sex` and `hair`
depend on none.

### The state after some answers

The cats still possible are held as up to three explanations, each a
coat, coloured, white or albino, with eleven sets: the sex states, and
the classes of dominance still possible at each autosomal locus. Before
any answer, there are three: coloured, with C at full, sepia, mink or
point and KIT at none, gloves or either class of S; white, with C at
any class but albino and KIT white; albino, with C albino and KIT at
any class. Every other set is full.

**Applying an answer.** For each explanation, the combinations of the
units the question reads, taken within the explanation's sets, are
enumerated; those whose cats can give the answer are kept, and each read
unit's set becomes the classes found among the kept ones. An
explanation with none kept is dropped. "I can't tell" changes nothing.
The design measured that the kept combinations are always the product
of those sets along every path of option A and of option G with its
first two merged answers; G′, `sepiaOrNone` and `shaded` were not
measured, and the tests check them (section 4).

**The answers kept.** The page holds the list of answers given once
(`docs/architecture.md`, invariant 3). `withAnswer` puts a new answer in
place of its question's earlier one, or adds it; then the questions are
walked in the order above, from no answers, as the page asks them: at
each question that would be asked there (the next question, below), its
answer in the list is kept when that question offers it, and the walk
goes on, the state updated with each answer kept before the next
question is found; a question with no answer, or whose answer is no longer
offered, ends the walk, and the answers after it are dropped, their
questions coming back. So every list the page holds is a path of the
order G′, which the tests walk whole (section 4): a list kept out of
that order could hold an answer whose allowed cats are not a product of
the sets. Everything else is made from the list on each change.

**The next question** is the first, in the order above, that is not
answered, is visible on every cat still possible, and is not
**skipped**. A question is skipped when every answer it offers leaves
every set of every explanation as it is: after "white all over" every
question of the colour; after `shaded`, `roots`. The answers it
**offers** are those that allow some cat still possible. When no
question is left, the page shows its last screen.

### What each unit shows

A question is **still to come** when it is not answered and either is
visible on every cat still possible, or becomes so after some answer of
a question still to come, applied now. The second part is repeated until
no question is added: after "I can't tell" to `orange`, `colour` is
still to come, its answer `red`, applied alone to the present state,
makes `pattern` visible on every cat,
and `black` makes `tabby` visible, so both are still to come; after "I
can't tell" to `white`, no answer of `sex` or `hair` removes the white
cats, so no question of the colour is.
The state of a unit in an explanation is the first of these that holds:

| state | when |
|---|---|
| `notYetAsked` | some answer offered by a question still to come, applied alone to the present state, would change the unit's set in this explanation, change whether the locus is `hidden` in it, or drop the explanation; it names the first question still to come and not skipped, in the order, whose subject is the unit, or else the first that would change it. So A of a red cat before the roots is `notYetAsked`, naming `roots`, since its answer `notWhite` would hide A (`orangeHidesA`) and `white` would leave its looks overlapping (`silverOrSmoke`). `preparing()` follows the same rule |
| `hidden` | in every cat still possible in this explanation, no allele of the locus shows: every answer of `allelesInView` has `shows` false and `actsOnEyes` false. Never for the complement |
| `known` | one genotype is still possible at the unit |
| `oneAllele` | more than one genotype, all of one class of dominance, all carrying one allele, the others hidden by dominance: B/– for black |
| `overlap`, by an answer | more than one class still possible, and an answer kept that reads the unit gives a reason for it (below) |
| `couldNotTell` | the student answered "I can't tell", or `shaded`, to a question whose subject is the unit, or to a question that such a question depends on; it names the first question whose subject is the unit that was so answered, or else the first, in the order, that such a question depends on; and it says whether the answer was "I can't tell" or `shaded`. After orange "I can't tell" and colour "I can't tell", B and D name `colour` |
| `overlap` | more than one class still possible, by the reasons below read from the phenotype class |

The **genotypes** of a unit are every pair of the classes still
possible, the classes in the order of their class list in `loci.ts`
and the pairs of a class in order of dominance; of the complement, the complements of
the sex states; of O, the alleles of O of each sex state, written O/o,
o/Y, O/o/Y. They are given with every state but `hidden`, so that the
screen can write them.

**How a set is written.** The pairs of one class of dominance that are
every pair x/y with y at or below x in order of dominance, more than
one, are written x/–, the dash standing for an allele hidden by
dominance: B/– for B/B, B/b and B/b<sup>l</sup>; C/– for the four pairs
of full colour; w⁺/– for w⁺/w⁺ and w⁺/w<sup>g</sup>; c<sup>s</sup>/– for
c<sup>s</sup>/c<sup>s</sup> and c<sup>s</sup>/c. A dash never joins two
classes, since a student reads x/– as dominance: S/S, S/w⁺ and
S/w<sup>g</sup> are written as three pairs, S being incompletely
dominant, and sepia with mink as c<sup>b</sup>/c<sup>b</sup>,
c<sup>b</sup>/c and c<sup>b</sup>/c<sup>s</sup>, sepia's pairs before
mink's in the class list. The other pairs are
written one by one. The core gives the parts, a dash or a pair; the
screen writes them.

**Why a unit is hidden.** The causes are those of `hiddenBy` of
`allelesInView` (section 2) common to every cat still possible in the
explanation, or, when none is common to all, their union; each with its
marks: W at KIT, c/c at C, a/a, an orange coat, ticking, ticking with
bars, blotched. So B in the albino explanation is hidden by c/c alone,
though some albinos carry W too.

**Why the looks overlap.** Each reason comes from an answer kept that
reads the unit, or from the phenotype class:

| reason | unit | from |
|---|---|---|
| `whiteAmount` | KIT | an amount of white, `little`, `half` or `mostly`: the amount of white is partly chance, and the ranges of one copy of S and two overlap (research 4.5, 11.2) |
| `paws` | KIT | `paws`: a gloved cat and a mitted cat with S look alike, the mitted being the breeders' model |
| `whiteEyes` | C, KIT, in the white explanation alone (an albino's KIT is `albinoAndW`) | an answer of `eyes`: the eyes of a cat white by W are partly chance, and TYR forces them in some (research 11.3 C, 11.2 KIT) |
| `merged` | C, Sp | a merged answer: two pictures were joined |
| `silverOrSmoke` | A | every cat still possible has a coat orange all over with silver or smoke: a red silver tabby and a red smoke look alike (research, executive summary, item 16; design, section 11, point 4) |
| `albinoAndW` | KIT | the albino explanation: an albino looks the same with W at KIT or without (`cross.md`, decided point of its Open 1) |
| `sameLook` | any | none of the above: the genotypes give one phenotype class. No worked path of section 3 reaches it, and a test says so; the screen has words for it all the same |

**The marks** of a state, the site's words for how sure a rule is:
- of a hiding, those of `allelesInView` (`inferred`, `classical`,
  `unverified`, `stated`, `assumed`);
- of an assumption, as the cross gives them (`cross.md`, section 1):
  `dominanceAssumed` when the genotypes hold Sp/sp drawn spotted;
  `pairAssumed` when they hold S/w<sup>g</sup>; `dosageUnshown` when they
  hold I/i; `whiteOverlaps` when they hold a class of S, in the coloured
  explanation and after an answer of `whiteSpotting` other than "I can't
  tell", where white spotting was seen;
- of an assumption of the finder's answers, added after the code review
  of 3 December 2026: `dominanceAssumed` also on Sp sp/sp when an answer
  of `pattern` decided it, since Sp's dominance is the spec's model,
  UNVERIFIED (research 1.2 Sp, 11.4, 11.5); `assumed` on T after the
  answer `spotted` or `mackerelOrSpotted`, since that Sp acts on T<sup>M</sup>
  alone is UNVERIFIED (research 11.4, T and Sp; 11.5);
  `classicalHypothesis` on I after `shaded`, since silver with a wide
  band is the classical explanation of shaded and chinchilla, which
  "remains a hypothesis", and the silver tipping of some blue breeds has
  no known cause (research 9.6; 12, Korat and table 12.9). It was
  `classical` until the code review of 3 December 2026, whose screen
  words, "from classical breeding studies", say something else; `assumed` on C when its genotypes hold
  c<sup>s</sup>/c or c<sup>b</sup>/c, drawn as the homozygotes, whether
  they are lighter being UNVERIFIED (research table 2.2; 11.2 C; 11.4;
  11.5);
- of the finder: `breedersModel` with the answer `paws`; `fromReview` on
  C whenever its overlap has the reason `whiteEyes`, after any answer of
  `eyes`, "both blue" included (decided on 3 December 2026, when the
  code found that "narrowed" left out section 3's "both blue"), since that TYR sets the eyes
  under W is "cat, from a review" [R12] (research 11.3 C); `suggested`
  on KIT W/– when some cat still possible has its eyes left to the KIT
  pair, since the
  partner of W changes the odds of blue eyes, as the data suggest
  (`changesEyeOdds` of `allelesInView`; research 11.2 KIT).

**The notes** of a unit, facts the screen adds to a state:
- `sWithoutWhite` on KIT w⁺/– after the answer `none`: in David et al.
  2014, 3 of 96 cats with S showed no white (research 11.2; design,
  section 11, point 2);
- `wgWithoutGloves` with it: 18 of 84 Chartreux were w<sup>g</sup>/w<sup>g</sup>
  without gloves (research 12, Chartreux [R87]);
- `mostMalesXY` on the complement XY after `male`;
- `tortieMale` on the complement XXY after `male` and `patches`: of 11
  tortoiseshell males karyotyped, 6 were XX/XY chimeras or mosaics and 2
  XXY, and a chimera is outside the model (research 4.2);
- `eyeOdds` on KIT W/–: the partner of W changes only the odds of blue
  eyes;
- `twoSRare` on KIT after the answer `paws` or `little`, when its
  genotypes hold S/S: two copies of S with so little white are rare
  (`little` added by the owner on 3 December 2026, from the code review
  of work package 3). The site draws
  an S/S cat at grade 1 or 2 in 4 of 100 seeds, an illustrative figure
  (`phenotype.md`, section 8), and in David et al. 2014, 2 of 42 S/S
  cats had no white at all (research 11.2 [R17]).

### The pictures

Each answer the next question offers has a **picture**, a genotype and
a seed, but these, which are buttons of words: a merged answer, "I
can't tell", `female` and `male` (the drawing does not show the sex),
and `shaded` (the drawing has no tipping; design, section 11, point
7). The genotype is a cat
still possible that gives that answer, the first by these rules: the
explanations in the order coloured, white, albino; within the first
that holds a combination giving the answer, the smallest such
combination when combinations are compared unit by unit, in the order
sex states, then the loci of `LOCUS_ORDER`, by the nearness of each
unit's class to the wild type's: a lexicographic minimum over the
combinations that give the answer, not a choice made unit by unit. A
class's nearness is the number of places between it and the wild
type's class in the class list of `loci.ts`, in order of dominance,
either side, a tie going to the earlier: for KIT, none, gloves, one
copy of S, two, white. The sex states are taken in the order XY o, XX o/o, XXY
o/o, XY O, XX O/o, XXY O/o, XX O/O, XXY O/O. Each class is drawn as its
pair with most wild-type alleles, and among those the first in the
order of `ALLELES`,
as the cross chooses its representative (`cross.md`, section 1). So
after "colourpoint" the picture of `blue` is a blue point, and after
"no orange" the picture of `paws` is a cat with gloves and no other
white.

The seed is the first from 1 whose cat, by `phenotype`, agrees with
every answer kept about chance, an amount of white and the eyes of a
white cat, as the last screen's cat does (below), and, for an answer
about what chance draws itself, an amount of white or an outcome of the
eyes under W, falls in that answer: its grade's class for names, or its
eyes' outcome. So after "both blue" the pictures of the hair have both
eyes blue, and after "mostly white" the pictures of the hair are mostly
white. Where chance draws nothing the answers speak of, the seed is 1. Every browser draws the same picture
(`docs/architecture.md`, invariant 4). The search stops at seed 1,000
and throws, a defect: with the weights of `phenotype.md`, section 8, the
smallest share of an answer in a class allowed to give it is 4%, so the
search ends within 1,000 seeds with a probability above 1 − 10⁻¹⁷.

**The last screen's cat**, `cat`, is chosen by the same rules over all
the cats still possible, and its seed is the first from 1 whose cat
agrees with every answer kept about chance, an amount of white and the
eyes of a white cat, so that a cat answered "both blue" is never drawn
with gold eyes. The same cap holds.

**Before the tables are made**, `preparing()` gives the inference of no
answers: question 1 with its two pictures, made from that question's
table alone, 25 combinations of C and KIT, made at once in well under a
millisecond, and every unit `notYetAsked`, naming the first question
whose subject it is.

### The tables, made after the page shows

Every question's table, and for each locus a table of whether it shows
in each combination of the units that can change its hiding, are made
from the reaction norm, its phenotype class, its eyes and its complement,
of a genotype with those classes, each at its representative pair, and
the wild type elsewhere. The units each locus's hiding reads:

| locus | units |
|---|---|
| O | sex states, C, KIT |
| A | sex states, A, C, I, KIT |
| B | sex states, B, C, KIT |
| C, KIT | C, KIT |
| D | C, D, KIT |
| I | C, I, KIT |
| T | sex states, A, C, T, Ti, KIT |
| Ti | sex states, A, C, Ti, KIT |
| Sp | sex states, A, C, T, Ti, Sp, KIT |
| L | L |

Made at once they take about 25 ms in Node, over 50 ms on a school
laptop (design, section 6), so the work is cut into pieces of at most
1,200 combinations, which the page makes one per frame after it shows:
at 2,400 the longest piece took 13.8 ms in Node, cold, on the owner's
Mac, about 83 ms six times slower.
Each piece is pure; the tables are put together from all of them.

## 2. The TypeScript interface

`reactionNorm.ts` gains one field. An allele hidden in a white coat or
by a rule of an area names the cause, so that the finder can say which
locus hides it without a second copy of the rules. The causes are the
`Rule` names the module already has, now exported, and the white
coat's two.

```ts
export type HidingCause =
  | "kit" | "albino"                       // a white coat's causes
  | "orangeHidesB" | "tickedHidesSp" | "tickedHidesT" | "residualHidesTAndSp"
  | "blotchedHidesSp" | "solidHidesPattern" | "orangeHidesA";

export interface AlleleInView<L extends LocusId> {
  // ... the fields of today, unchanged
  /**
   * What hides the allele other than dominance, everywhere or in `hiddenIn`;
   * for an allele hidden by dominance, `hiddenIn` null, what hides its
   * locus, where it acts: in a tortoiseshell B/b, `orangeHidesB` for b,
   * which orange hides in the orange patches and B in the others. Empty
   * when the allele shows everywhere, or is hidden by dominance alone.
   */
  readonly hiddenBy: readonly HidingCause[];
}
```

`inference.ts`. The questions and their answers.

```ts
export const QUESTIONS = [
  "white", "eyes", "sex", "orange", "points", "colour",
  "tabby", "pattern", "roots", "whiteSpotting", "hair",
] as const;
export type QuestionId = (typeof QUESTIONS)[number];

/** The answers of each question, its pictures and merged answers. */
export interface AnswerOf {
  white: "white" | "notWhite";
  eyes: "bothBlue" | "odd" | "neitherBlue";
  sex: "female" | "male";
  orange: "none" | "full" | "patches";
  points: "full" | "sepia" | "mink" | "point" | "minkOrSepia" | "sepiaOrNone";
  colour: "black" | "blue" | "chocolate" | "lilac" | "cinnamon" | "fawn" | "red" | "cream";
  tabby: "tabby" | "oneColour" | "shaded";
  pattern: "mackerel" | "blotched" | "spotted" | "ticked" | "tickedResidual" | "mackerelOrSpotted";
  roots: "white" | "notWhite";
  whiteSpotting: "none" | "paws" | "little" | "half" | "mostly";
  hair: "short" | "long";
}

/** One answer given: a question and one of its answers, or "I can't tell". */
export type Answer = {
  [Q in QuestionId]: { readonly question: Q; readonly answer: AnswerOf[Q] | "cannotTell" };
}[QuestionId];

/** Whether an answer joins two pictures. */
export function isMerged(a: Answer): boolean;
```

The units and the sex states.

```ts
export type ReportUnit = "complement" | LocusId;
/** The complement, then the loci in `LOCUS_ORDER`. */
export const REPORT_UNITS: readonly ReportUnit[];

export interface SexState { readonly complement: Complement; readonly o: readonly OAllele[] } // o: one allele per X
/** The eight, in the order of nearness to the wild type of section 1. */
export const SEX_STATES: readonly SexState[];
```

The state of a unit.

Revised after the code review of 3 December 2026 (findings 9, 11 and
14): a written part is typed by its unit, so that a pair of B cannot
hold an allele of C, and the complement and O have their own shapes;
a report is a union over its unit; the kinds of reasons, marks and
notes are also lists, for the page's test that it has words for each;
and the types of the hidings and marks the states carry are exported
from this module.

```ts
export type { HidingCause, HidingMark } from "./reactionNorm.ts";
export type { Mark } from "./phenotypeClass.ts";

/** A part of a written set of a locus: x/–, or one pair, in order of dominance. */
export type LocusWritten<L extends AutosomalLocus> =
  | { readonly kind: "dash"; readonly allele: AlleleOf[L] }
  | { readonly kind: "pair"; readonly alleles: Alleles<AlleleOf[L]> };
/** A complement still possible. */
export interface ComplementWritten { readonly kind: "complement"; readonly complement: Complement }
/** The alleles of O of a sex state, one per X, and whether it has a Y: O/o, o/Y, O/o/Y. */
export interface XWritten { readonly kind: "x"; readonly o: readonly OAllele[]; readonly y: boolean }
/** The written parts of a unit. */
export type WrittenOf<U extends ReportUnit> =
  U extends "complement" ? ComplementWritten : U extends "O" ? XWritten :
  U extends AutosomalLocus ? LocusWritten<U> : never;
/** A written part of any unit. */
export type Written = WrittenOf<ReportUnit>;

export const OVERLAP_REASONS = [
  "whiteAmount", "paws", "whiteEyes", "merged", "silverOrSmoke", "albinoAndW", "sameLook",
] as const;
export type OverlapReason = (typeof OVERLAP_REASONS)[number];
export type FinderMark =
  | HidingMark | Mark | "breedersModel" | "fromReview" | "suggested" | "classicalHypothesis";
/** Every mark, in the order a state lists them. */
export const FINDER_MARKS: readonly FinderMark[];
export const UNIT_NOTES = [
  "sWithoutWhite", "wgWithoutGloves", "mostMalesXY", "tortieMale", "eyeOdds", "twoSRare",
] as const;
export type UnitNote = (typeof UNIT_NOTES)[number];

export type UnitState<W = Written> =
  | { readonly kind: "notYetAsked"; readonly question: QuestionId; readonly written: readonly W[] }
  | { readonly kind: "hidden"; readonly by: readonly HidingCause[] }
  | { readonly kind: "known"; readonly written: readonly W[] }
  | { readonly kind: "oneAllele"; readonly written: readonly W[] }
  | { readonly kind: "couldNotTell"; readonly question: QuestionId; readonly because: "cannotTell" | "shaded"; readonly written: readonly W[] }
  | { readonly kind: "overlap"; readonly reasons: readonly OverlapReason[]; readonly written: readonly W[] };

export type UnitReport = {
  [U in ReportUnit]: {
    readonly unit: U;
    readonly state: UnitState<WrittenOf<U>>;
    readonly marks: readonly FinderMark[];
    readonly notes: readonly UnitNote[];
  };
}[ReportUnit];

export interface Explanation {
  readonly coat: "coloured" | "white" | "albino";
  /** One report per unit, in the order of `REPORT_UNITS`. */
  readonly units: readonly UnitReport[];
}
```

The next question and its pictures.

```ts
export interface Picture<Q extends QuestionId = QuestionId> {
  readonly answer: AnswerOf[Q];
  readonly genotype: Genotype;
  readonly seed: Seed;
}

export type NextQuestion = {
  [Q in QuestionId]: {
    readonly question: Q;
    /** The answers that allow some cat still possible, pictures first, in the order of `AnswerOf`. */
    readonly offered: readonly AnswerOf[Q][];
    /** One per offered answer that has a picture (section 1, "The pictures"). */
    readonly pictures: readonly Picture<Q>[];
    /** The offered answers that join two pictures, in the order of `offered` (finding 10 of the code review of 3 December 2026). */
    readonly merged: readonly AnswerOf[Q][];
  };
}[QuestionId];
```

The tables and the inference.

```ts
/** One piece of the work of making the tables, at most 1,200 combinations. */
export interface TablePiece { readonly id: string }
export const TABLE_PIECES: readonly TablePiece[];
/** Opaque beyond its id: what it made is held by the module, not by the object (code review of 3 December 2026). */
export interface PieceResult { readonly id: string }
/** Makes one piece. Pure. */
export function makePiece(piece: TablePiece): PieceResult;
/** Opaque: the tables are held by the module, not by the object. */
export interface Tables { readonly ready: true }
/** The tables from the result of every piece. Throws when one is missing, or a piece is not whole: a defect. */
export function tablesFrom(results: readonly PieceResult[]): Tables;

export interface Inference {
  /** The answers kept, in the order given. */
  readonly answers: readonly Answer[];
  /** One to three, coloured, white, albino in that order. */
  readonly explanations: readonly Explanation[];
  /** Null when no question is left. */
  readonly next: NextQuestion | null;
  /** The cat still possible nearest the wild type, by the rules of the pictures, with the first seed from 1 whose cat agrees with every answer kept about chance: the last screen's cat. */
  readonly cat: { readonly genotype: Genotype; readonly seed: Seed };
}

/** What the answers tell. Pure; never throws for answers made by `withAnswer`, and throws a defect for a list that is not a path of G′. */
export function infer(answers: readonly Answer[], tables: Tables): Inference;

/** The inference of no answers, before the tables are made: question 1, its pictures, every unit not yet asked. */
export function preparing(): Inference;

/**
 * A question kept in the list, as it was offered: the `next` of the answers
 * before it in the list, so that the page can show it again to change it.
 */
export function questionAt(answers: readonly Answer[], question: QuestionId, tables: Tables): NextQuestion;

/** The list with `answer` in place of its question's, kept as a path of the order G′ (section 1, "The answers kept"). Throws a defect when the walk does not keep `answer` itself: an answer not offered where its question is asked, or a question the walk does not reach. */
export function withAnswer(answers: readonly Answer[], answer: Answer, tables: Tables): readonly Answer[];
```

## 3. The cases a reader might not expect

The worked paths of the design, section 5, each answers in the order
of G′ and the state of every unit at the end, are the cases the tests
pin. Beyond them:
- **A male that is not a tortoiseshell is XY, and its O is o/Y or
  O/Y**, though the model has XXY males: the answer `male` leaves XXY
  out unless the coat has orange patches.
- **A white cat's C is not hidden** when its eyes are left to the KIT
  pair, since C keeps TYR from forcing them (`actsOnEyes`); so after
  "neither blue" C is "C/–, c<sup>b</sup>/c<sup>b</sup>,
  c<sup>b</sup>/c<sup>s</sup> or c<sup>b</sup>/c", with the reason
  `whiteEyes`, and not "hidden by W".
- **After "white all over" and "both blue"**, in the white explanation C
  is every class but albino, full, sepia, mink and point, `overlap` by
  `whiteEyes` with the mark `fromReview`; KIT is W/– with the note
  `eyeOdds`.
- **A white female with blue eyes has two explanations**, white by W and
  albino; KIT is W/– in the first and `overlap`, `albinoAndW`, in the
  second.
- **After "I can't tell" to `white`**, three explanations, and no
  question of the colour is asked, since the white cats have no colour
  to show: B is `hidden` in white and albino, and `couldNotTell` in the
  coloured explanation, naming `white`.
- **A tortoiseshell a/a** shows T, Ti and Sp in its orange patches, so
  they are not hidden, and `pattern` is asked.
- **A red silver tabby**: after `full` and roots `white`, A is
  `overlap` by `silverOrSmoke`; with roots `notWhite`, A is `hidden` by
  `orangeHidesA`.
- **`shaded`** leaves A open, skips `roots`, and puts T, Ti and Sp at
  `couldNotTell`, naming `tabby`, when the pattern is not asked.

## 4. How it is verified

With Vitest, in node.

**Every answer against every genotype** (`npm run test:full`): for all
10,497,600 genotypes, the answers of each question equal those of the
genotype's combination in its table, so they depend on the genotype
only through the units the question declares; the same for the hiding
of each locus and its declared units. About 13 to 20 s in Node (design,
section 8).

**The finder against brute force** (`test:full`): along every path of
the tree of questions in the order of G′, with "I can't tell" and the
merged answers allowed at each question, the sets of each explanation
equal those found by filtering all 115,200 combinations with the
answers kept, and each explanation equals the product of its sets.

**The states against a full search** (`test:full`): at every point of
that tree, a unit is `notYetAsked` exactly when some sequence of the
questions still to come, asked in order, changes its set, changes
whether it is hidden, or drops its explanation; and the question it
names is the first asked somewhere below that point whose subject is
the unit, or else the first whose answer changes the unit somewhere
below. If this fails
for the one-question look-ahead of section 1, the look-ahead is replaced
by a search over those sequences, and the click is timed again.

**No dead end, and every kept list a path**: from every point of the
tree, every offered answer leaves some cat; and `withAnswer` with any
answer of any earlier question gives a list that is itself a point of
the tree, so the checks above cover it. The case the spec review found
on 3 December 2026 is one row: female, `patches`, `black`, tabby "I
can't tell", `mackerel`, then orange changed to "I can't tell": the
walk no longer reaches `pattern`, so `mackerel` is dropped. A list
`withAnswer` makes holds the answer it was given.

**The look-ahead**, one row each: after orange "I can't tell" and
`colour` not yet answered, A and T are `notYetAsked`; after `white` "I
can't tell", B is `couldNotTell` in the coloured explanation; at first
open every unit is `notYetAsked`. **The question a state names**, one row each, added after the code
review of 3 December 2026: after "not white", C names `points` and KIT
`whiteSpotting`, not `sex`; after "white all over", C in the white
explanation names `eyes`; after `shaded`,
no unit names `roots`; a red male before the roots: A `notYetAsked`,
naming `roots`, and no reason `silverOrSmoke`; orange "I can't tell"
then colour "I can't tell": B and D `couldNotTell`, naming `colour`,
because of "I can't tell"; after `shaded`, A `couldNotTell`, naming
`tabby`, because of `shaded`. **The pictures after an answer about
chance**: after "both blue", the pictures of the hair have both eyes
blue; after "mostly", the pictures of the hair are mostly white.
**The precedence of the states**:
orange "I can't tell", `black`, tabby `tabby`, `mackerelOrSpotted`
gives Sp `overlap`, `merged`, not `couldNotTell`. **The cat of the last
screen**: a white cat answered `bothBlue` is drawn with both eyes blue;
one answered `mostly` with a grade of 6 or more.

**The worked paths**, in the ordinary run, at `infer`: the eleven cats
of the design, section 5, the seven of its table and the four in a line,
each unit's state, written genotypes, reasons, marks and notes, and the
number of questions asked, 4, 10, 9, 10, 9, 10 and 9 for the table's
seven. Also: the calico male answers `male`, `patches`, and gets XXY,
O/o/Y and the note `tortieMale`; the black male gets XY and `mostMalesXY`.

**The answers of single genotypes**, at `infer` with the answers each
gives, one row each:

| cat | answer | expected |
|---|---|---|
| W/w⁺ c<sup>s</sup>/c<sup>s</sup> | eyes | offers `bothBlue` among its pictures; `odd` leaves no c<sup>s</sup>/c<sup>s</sup> |
| W/w⁺ c<sup>b</sup>/c<sup>s</sup> | eyes | `bothBlue` and `neitherBlue` both keep mink; `odd` drops it |
| S/S, any seed | whiteSpotting | `little`, `half`, `mostly` and `paws` all keep S/S (`phenotype.md`, section 8); after `paws`, KIT is S/S, S/w⁺, S/w<sup>g</sup> or w<sup>g</sup>/w<sup>g</sup>, in the order of the class list, `overlap` by `paws`, with the mark `breedersModel` and the note `twoSRare` |
| w⁺/w<sup>g</sup> | whiteSpotting | `none`; KIT w⁺/–, note `sWithoutWhite` |
| Sp/sp T<sup>M</sup>/T<sup>M</sup> A/A | pattern | `spotted`; Sp is Sp/–, mark `dominanceAssumed` |
| I/i a/a O/Y | roots | `white`; A `overlap` by `silverOrSmoke` |
| XXY o/o | sex | gives no answer; `male` leaves it out |

**The pictures**: for the first question, `white` is drawn as a white
W/w⁺ cat with C/C and `notWhite` as the wild type; after `notWhite`,
`none`, `full` (no points), `paws` is w<sup>g</sup>/w<sup>g</sup> and
`little` is S/w⁺ with the first seed whose grade is 1 or 2; every
picture's genotype gives its answer, checked at every point of the tree
in `test:full`; and the same answers give the same seeds twice.

**The time**, on the built site, as the design asks (section 8): the
longest frame while the pieces are made, and a click from the press of
an answer to the next question painted, in WebKit on the owner's Mac and
in Chromium slowed six times, each under 50 ms.

## 5. Decided points

Decided by the session within the design, 3 December 2026:
1. **`allelesInView` names its cause**, the field `hiddenBy`. The design
   said the finder reuses `allelesInView` unchanged, and also that a
   hidden locus is shown with the locus that hides it; the marks alone do
   not say which, and finding the cause in the finder would copy the
   rules of the chain. The field is added; nothing that reads
   `allelesInView` today changes.
2. **The male answer is a rule of the finder's answers**, not of the
   display: the brute-force test then checks it with every other answer.
3. **The look-ahead is one question deep**, over the questions still to
   come, with the full search as its test (section 4).

## 6. Decided by the owner

**White paws allow two copies of S, marked as rare**, decided by the
owner on 3 December 2026 (design, section 11, point 13). The design
lets `paws` allow S/– with the gloves, "as in the mitted Ragdolls" (its
section 2). The research gives the mitted Ragdoll as S/w⁺, and only as
the breeders' model (research 12, Ragdoll, UNVERIFIED); it has no count
of S/S cats with white on the paws alone, but 2 of its 42 S/S cats had
no white at all (research 11.2 [R17]), and the widened weights draw S/S
at grade 1 or 2 in 4 seeds of 100 (`phenotype.md`, section 8). So
`paws` allows gloves and every class of S, and the note `twoSRare` says
that S/S is rare there. The owner added on 3 December 2026, after the
code review of work package 3, that the note is shown after `little`
as well: an S/S cat is drawn at grade 1 or 2, the grades of `little`,
in 4 of 100 seeds. Not taken: gloves and one copy of S alone, which
this spec had recommended.

No point of this spec is open.

## 7. Not in this spec

- The words of every state, reason, mark and note, in both languages:
  `docs/specs/apps/infer/screen.md`.
- The weights of the amount of white: `phenotype.md`, section 8.
- The phenotype class itself: `cross.md`, section 1.
- Questions about parents, kittens or breed: left out by the owner's
  decision of 3 December 2026 (design, section 2).
