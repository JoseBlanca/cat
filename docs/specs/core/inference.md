# Module spec: the inference, from a coat to what it tells of the genotype

`inference.ts` takes the answers a student gave about a cat they can
see and gives, for each of the twelve parts of the genotype the finder
reports on, which genotypes are still possible and why the others are
out of reach or cannot be told apart: known, one allele known with the
other hidden by dominance, hidden by another locus, the looks overlap,
not yet asked, or "you could not tell". It also names the next question
and the cat to draw for each of its answers. The page "From coat to
genes" / "Del pelaje a los genes", at `/cat_coat/infer/`, reads nothing
else of genetics ([`docs/specs/apps/infer/screen.md`](../apps/infer/screen.md)).

Written on 3 December 2026. State: **draft**. There is no code yet. It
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
- [`cross.md`](cross.md), section 1: `phenotypeClass(norm)`, the
  **phenotype class**, what of a reaction norm can be seen, with every
  part the chain hides left out. It is written here as it will stand
  after the fixes on the branch `crosses`: on a coat orange all over,
  `silver` is `"silverOrSmoke"` instead of `"silver"`, and `LOCUS_ORDER`
  of `src/core/loci.ts` is the one order of the loci, O, B, C, D, I, A,
  T, Ti, Sp, KIT, L.

Terms, in the order they are used:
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
gives, as a set, since chance can let one genotype give several. A cat
on which the subject is not visible gives no answer but "I can't tell".
The sources of each mapping are those of the design, section 2, and are
written in the code beside each rule, as the class tables of `loci.ts`
are.

| question | visible on | reads | the answers a cat gives |
|---|---|---|---|
| `white`, white all over? | every coat | C, KIT | `white` for a class white or albino; `notWhite` for a coloured class |
| `eyes`, the eyes of a white cat | a class white or albino | C, KIT | from the norm's eyes: forced blue or pale blue, `bothBlue`; forced aqua, `bothBlue` and `neitherBlue` (design, section 11, point 3); left to the KIT pair, each outcome whose weight in `eyesUnderW.byPartner` of that pair is above zero, today all three |
| `sex` | every coat | sex states, C, KIT | XX, `female`; XY, `male`; XXY, `male` when the class is coloured with orange in patches, and none otherwise (section 11, point 5 of the design) |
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
  and the answer carries the mark `breedersModel`;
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
of those sets, so nothing is lost by keeping the sets alone; the tests
check it (section 4).

**The answers kept.** The page holds the list of answers given, in the
order given, once (`docs/architecture.md`, invariant 3). `withAnswer`
puts a new answer in place of its question's earlier one, or at the
end; then each answer of the list, in order, is kept when applying it
to the answers kept before it leaves some cat, and dropped otherwise,
its question coming back. Everything else is made from the list on each
change.

**The next question** is the first, in the order above, that is not
answered, is visible on every cat still possible, and is not
**skipped**. A question is skipped when every answer it offers leaves
every set of every explanation as it is: after "white all over" every
question of the colour; after `shaded`, `roots`. The answers it
**offers** are those that allow some cat still possible. When no
question is left, the page shows its last screen.

### What each unit shows

A question is **still to come** when it is not answered, and is visible
on every cat still possible or depends on a question still to come.
The state of a unit in an explanation is the first of these that holds:

| state | when |
|---|---|
| `notYetAsked` | some answer offered by a question still to come, applied now, would change the unit's set in this explanation; it names the first such question |
| `hidden` | in every cat still possible in this explanation, no allele of the locus shows: every answer of `allelesInView` has `shows` false and `actsOnEyes` false. Never for the complement |
| `known` | one genotype is still possible at the unit |
| `oneAllele` | more than one genotype, all of one class of dominance, all carrying one allele, the others hidden by dominance: B/– for black |
| `couldNotTell` | the student answered "I can't tell", or `shaded`, to a question that reads the unit, or to a question that such a question depends on; it names that question |
| `overlap` | more than one class still possible, by the reasons below |

The **genotypes** of a unit are every pair of the classes still
possible, in order of dominance; of the complement, the complements of
the sex states; of O, the alleles of O of each sex state, written O/o,
o/Y, O/o/Y. They are given with every state but `hidden`, so that the
screen can write them.

**How a set is written.** A set of pairs that holds every pair x/y with
y at or below x in order of dominance, and more than one, is written
x/–: B/– for B/B, B/b and B/b<sup>l</sup>; S/– for S/S, S/w⁺ and
S/w<sup>g</sup>; w⁺/– for w⁺/w⁺ and w⁺/w<sup>g</sup>. The pairs that
remain are written one by one. So C/C to c<sup>b</sup>/c becomes "C/– or
c<sup>b</sup>/–", and the white spotting of one copy of S, S/w⁺ and
S/w<sup>g</sup>, is written so, not S/–, which would include S/S. The
core gives the parts, a dash or a pair; the screen writes them.

**Why a unit is hidden.** The causes are the union, over the cats still
possible, of `hiddenBy` of `allelesInView` (section 2), with the marks
of each: W at KIT, c/c at C, a/a, an orange coat, ticking, ticking with
bars, blotched. Where both W and c/c make a cat white, both are causes.

**Why the looks overlap.** Each reason comes from an answer kept that
reads the unit, or from the phenotype class:

| reason | unit | from |
|---|---|---|
| `whiteAmount` | KIT | an amount of white, `little`, `half` or `mostly`: the amount of white is partly chance, and the ranges of one copy of S and two overlap (research 4.5, 11.2) |
| `paws` | KIT | `paws`: a gloved cat and a mitted cat with S look alike, the mitted being the breeders' model |
| `whiteEyes` | C, KIT | an answer of `eyes`: the eyes of a cat white by W are partly chance, and TYR forces them in some (research 11.3 C, 11.2 KIT) |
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
  hold I/i; `whiteOverlaps` when they hold a class of S;
- of the finder: `breedersModel` with the answer `paws`; `fromReview` on
  C when an answer of `eyes` narrowed it, since that TYR sets the eyes
  under W is "cat, from a review" [R12] (research 11.3 C); `suggested`
  on KIT W/– in a cat whose eyes are left to the KIT pair, since the
  partner of W changes the odds of blue eyes, as the data suggest
  (`changesEyeOdds` of `allelesInView`; research 11.2 KIT).

**The notes** of a unit, facts the screen adds to a state:
- `sWithoutWhite` on KIT w⁺/– after the answer `none`: in David et al.
  2014, 3 of 96 cats with S showed no white (research 11.2; design,
  section 11, point 2);
- `mostMalesXY` on the complement XY after `male`;
- `tortieMale` on the complement XXY after `male` and `patches`: of 11
  tortoiseshell males karyotyped, 6 were XX/XY chimeras or mosaics and 2
  XXY, and a chimera is outside the model (research 4.2);
- `eyeOdds` on KIT W/–: the partner of W changes only the odds of blue
  eyes.

### The pictures

Each answer the next question offers, but a merged answer and "I can't
tell", has a **picture**: a genotype and a seed. The genotype is a cat
still possible that gives that answer, the first by these rules: the
explanations in the order coloured, white, albino; within one, each
unit at the class nearest the wild type's, unit by unit in the order
sex states, then the loci of `LOCUS_ORDER`. A class is nearer the wild
type's the fewer places it stands from it in the class list of
`loci.ts`, in order of dominance: for KIT, none, gloves, one copy of S,
two, white. The sex states are taken in the order XY o, XX o/o, XXY
o/o, XY O, XX O/o, XXY O/o, XX O/O, XXY O/O. Each class is drawn as its
pair with most wild-type alleles, then the first in order of dominance,
as the cross chooses its representative (`cross.md`, section 1). So
after "colourpoint" the picture of `blue` is a blue point, and after
"no orange" the picture of `paws` is a cat with gloves and no other
white.

The seed is 1, but for an answer about what chance draws, an amount of
white or an outcome of the eyes under W, where it is the first seed from
1 whose cat, by `phenotype`, falls in that answer: its grade's class for
names, or its eyes' outcome. Every browser draws the same picture
(`docs/architecture.md`, invariant 4). The search stops at seed 1,000
and throws, a defect: with the weights of `phenotype.md`, section 8, the
smallest share of an answer in a class allowed to give it is 4%, so the
search ends within 1,000 seeds with a probability above 1 − 10⁻¹⁷.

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
2,400 combinations, which the page makes one per frame after it shows.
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
  /** What hides the allele, everywhere or in `hiddenIn`; empty when it shows, or is hidden by dominance alone. */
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

```ts
/** A part of a written set: x/– , or one pair. */
export type Written =
  | { readonly kind: "dash"; readonly allele: string }
  | { readonly kind: "pair"; readonly alleles: readonly string[] };   // two alleles; for O, the alleles and "Y"

export type OverlapReason =
  "whiteAmount" | "paws" | "whiteEyes" | "merged" | "silverOrSmoke" | "albinoAndW" | "sameLook";
export type FinderMark = HidingMark | Mark | "breedersModel" | "fromReview" | "suggested";
export type UnitNote = "sWithoutWhite" | "mostMalesXY" | "tortieMale" | "eyeOdds";

export type UnitState =
  | { readonly kind: "notYetAsked"; readonly question: QuestionId; readonly written: readonly Written[] }
  | { readonly kind: "hidden"; readonly by: readonly HidingCause[] }
  | { readonly kind: "known"; readonly written: readonly Written[] }
  | { readonly kind: "oneAllele"; readonly written: readonly Written[] }
  | { readonly kind: "couldNotTell"; readonly question: QuestionId; readonly written: readonly Written[] }
  | { readonly kind: "overlap"; readonly reasons: readonly OverlapReason[]; readonly written: readonly Written[] };

export interface UnitReport {
  readonly unit: ReportUnit;
  readonly state: UnitState;
  readonly marks: readonly FinderMark[];
  readonly notes: readonly UnitNote[];
}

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
    /** One per offered answer that is not merged. */
    readonly pictures: readonly Picture<Q>[];
  };
}[QuestionId];
```

The tables and the inference.

```ts
/** One piece of the work of making the tables, at most 2,400 combinations. */
export interface TablePiece { readonly id: string }
export const TABLE_PIECES: readonly TablePiece[];
export interface PieceResult { readonly id: string }   // opaque beyond its id
/** Makes one piece. Pure. */
export function makePiece(piece: TablePiece): PieceResult;
export interface Tables { readonly ready: true }        // opaque
/** The tables from the result of every piece. Throws when one is missing: a defect. */
export function tablesFrom(results: readonly PieceResult[]): Tables;

export interface Inference {
  /** The answers kept, in the order given. */
  readonly answers: readonly Answer[];
  /** One to three, coloured, white, albino in that order. */
  readonly explanations: readonly Explanation[];
  /** Null when no question is left. */
  readonly next: NextQuestion | null;
  /** The cat still possible nearest the wild type, by the rules of the pictures, seed 1: the last screen's cat. */
  readonly cat: { readonly genotype: Genotype; readonly seed: Seed };
}

/** What the answers tell. Pure; never throws for answers made by `withAnswer`. */
export function infer(answers: readonly Answer[], tables: Tables): Inference;

/** The list with `answer` in place of its question's, the answers that no longer allow any cat dropped. */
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
  "neither blue" C is "C/– or c<sup>b</sup>/–", with the reason
  `whiteEyes`, and not "hidden by W".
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
questions still to come, asked in order, changes its set. If this fails
for the one-question look-ahead of section 1, the look-ahead is replaced
by a search over those sequences, and the click is timed again.

**No dead end**: from every point of the tree, every offered answer
leaves some cat, and `withAnswer` with any answer of any earlier
question gives a list that `infer` accepts, whose every answer allows
some cat.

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
| S/S, any seed | whiteSpotting | `little`, `half`, `mostly` and `paws` all keep S/S (`phenotype.md`, section 8) |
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

## 6. Open points

None. The genetics this module reads is settled by the design's
decisions of 3 December 2026 and by `cross.md`.

## 7. Not in this spec

- The words of every state, reason, mark and note, in both languages:
  `docs/specs/apps/infer/screen.md`.
- The weights of the amount of white: `phenotype.md`, section 8.
- The phenotype class itself: `cross.md`, section 1.
- Questions about parents, kittens or breed: left out by the owner's
  decision of 3 December 2026 (design, section 2).
