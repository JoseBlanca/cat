# Use cases

What the people who come to cat_coat come to do. Written on 1 December
2026 with the first piece of the coat builder, as the `building` skill
asks; it grows with the pieces. Each piece of work names the case it
serves. The architecture is in [`docs/architecture.md`](architecture.md),
the genetics in the domain spec and the research it points to.

## Who comes

- **A student**, from secondary school to the first years of a degree in
  biology, in Spanish or in English. They come in a class, sent by a
  teacher, or alone to revise. They know some Mendelian genetics, or
  none.
- **A teacher** preparing a class or giving it. They look for a cat that
  shows one idea, dominance, an allelic series, X-linkage, epistasis, and
  show it projected or send it to the class. They decide from the text of
  the screen whether it can be shown to students.
- **A visitor** at an outreach event, often on a tablet at a stand, with
  no genetics and a minute or two. They come to make a cat and to be
  surprised by it.

## The coat builder

**B1. Make a cat from a genotype.** The user chooses two alleles at each
locus and the sex chromosomes, in one compact row per locus, and sees
the cat drawn at once. A student
checks what a genotype gives; a visitor makes the cat they have at home.
Built by piece 1.

**B2. See what the genotype leaves to chance and to genes we don't
model.** The user sees four other cats of the same genotype under the
cat, and how the white of a spotted cat, the patches of a tortoiseshell,
the eyes of a white cat or the warmth of the coat differ while the
genotype stays; a press on
one brings it large. A teacher uses it to separate
the genotype from the phenotype, phenotype = reaction norm +
environment, where the environment is what the builder leaves to
chance and to the genes it does not model, and the row shows the range
that environment gives: variable expressivity, X-inactivation. When a
genotype leaves nothing to chance, there is no row. Built by piece 1 as
a re-roll button; the row is the amendment of 2 December 2026, a draft
(`docs/specs/apps/builder/screen.md`, section 9). Since the owner's
decision of 2 December 2026 the seed also draws the warmth of the coat,
so nearly every cat, the wild type among them, has its row.

**B3. See one locus hide another.** The user changes an allele and the
cat does not change, or turns white whatever else is chosen: a/a hides
the stripes; W hides the colour of the coat, though TYR can still set
the colour of the eyes and L still shows in the length of the hair.
Piece 1 shows it, and says when the cat looks the same; why it happens,
the steps of the explanation, comes in piece 2.

**B4.** Withdrawn by the owner on 1 December 2026: choosing the colour
of the eyes where no locus decides it. The builder offers no choice of
what its loci do not decide; such eyes are gold, and a line says that
iris colour depends on many genes the builder does not model.

**B5. Read why the cat looks as it does**, the steps from the genotype to
the cat, and its name in a registry. Piece 2.

**B6. Send a cat to someone**, a teacher to a class, by a link that keeps
the genotype, the seed and the language; and switch the language on the
page. Piece 3.

**B7. Read about a gene while choosing its alleles.** The user moves to
a locus in the editor and reads, beside it, what its gene does and what
each allele gives, and which of them the cat carries, with each
technical word opening a short definition and a link to Wikipedia, so
as to choose an allele knowing what it is. On a phone, the same text
opens under the row. A teacher uses it to show the difference
between the molecular gene, a stretch of DNA, and the Mendelian gene,
Mendelian variation between cats. Phase 6 of the builder; the full gene pages
are cases G1 to G3 below.

## The gene pages

One page per locus, at an address of its own, and an index of the
eleven. A page says where the gene of the locus is, what its protein
does, which changes in its DNA make each allele, why one allele is
dominant over another, how the locus works with the other loci, and
what the cat of each genotype looks like, each statement marked with
how sure it is. Specified in
[`docs/specs/apps/genes/page.md`](specs/apps/genes/page.md), a piece
after the builder's gene panel.

**G1. Read about a gene after using the builder.** A student who has
just made a cat, or read a gene's summary in the builder, opens the
locus's page from the summary's heading, and reads more than the
summary holds: the molecular gene, a stretch of DNA they can follow to
NCBI, against the Mendelian gene, the variation between cats whose
segregation gives the ratios among kittens; the change in the DNA behind
each allele; why c<sup>s</sup> does not show beside C while
Ti<sup>A</sup> shows in one copy; and the cats drawn side by side. Where the
literature is not sure, the page says so, in words, at the statement.
The builder stays open in its own tab, with the student's cat.
Since 2 December 2026 the student can also, on the index of the gene
pages, change a cat's alleles and see which loci that cat hides, placed
in the order in which the loci act, and per kind of patch on a
tortoiseshell (`docs/specs/apps/genes/diagram.md`).

**G2. Share a gene page with a class.** A teacher preparing a class on
dominance, epistasis or the molecular and the Mendelian gene opens the
page of the locus that shows it, the C locus for an allelic series, the
L locus for five DNA changes that are one allele, the KIT locus for two
insertions at one site that are two alleles, decides from its text and
its marks of certainty that it can be shown, and projects it or sends
its address, in the class's language, to the students. The address
names the locus, so the teacher can also say it aloud or write it on
the board.

**G3. Look up what is not known.** A student or a teacher opens the I
or the Sp page and reads that no molecular gene is known for it: the
page says so, says what is known instead, and still shows its alleles,
their dominance as the breeding data or the site's assumption give it,
and its cats.

**B8. Start from a breed.** The user chooses a breed and a variety,
"Siamese, seal point", from a menu under the editor, and every locus and
the sex chromosomes take that breed's genotype. A teacher starts from a
cat the class knows, has them read its genotype row by row, and changes
one locus to make another variety: from the Siamese's B/B, b/b at B for
a chocolate point, two presses, one on each toggle; or
shows that a breed is a genotype fixed by selection at some loci and
free at others. A breed replaces the genotype the user had, and
nothing brings that cat back: choosing "No breed" keeps the breed's
alleles. A line under the menu says how sure that genotype is:
which loci were measured in genotyped cats of the breed, which follow
the breed standard and which are assumed. Specified on 2 December 2026
([`docs/specs/ui/breed-menu.md`](specs/ui/breed-menu.md), revised).

## The cross simulator

A mother and a father, each with a genotype at every locus, and their
kittens, one class per row, by phenotype, how the kitten looks as its
genes decide it, or by genotype, at the loci the kittens can differ at;
each class drawn, with its exact proportion and, on request, a random
sample counted beside it; a cross of more than 16 classes as a file to
download. The cases C1 to C4 were approved by the owner on 2 December
2026 ([`docs/designs/cross-simulator.md`](designs/cross-simulator.md),
[`docs/specs/apps/cross/screen.md`](specs/apps/cross/screen.md)), and
built the same day on the branch `crosses`, at `/cat/cross/`
([`docs/plans/cross-simulator.md`](plans/cross-simulator.md)); amended
the same day after the owner tried the page, revised 2 December 2026,
and approved by the owner on 3 December 2026.

**C1. See the proportions of a cross.** A teacher projects B/b D/d ×
B/b D/d and shows black, blue, chocolate and lilac in 9:3:3:1, then the
same cross by genotype, 1:2:1:2:4:2:1:2:1, to show what dominance hides;
or a red father and a black mother, for tortoiseshell daughters and
black sons, and the reciprocal cross. A student checks the fraction of
their own Punnett square against the table. A larger cross, more than
16 classes, the teacher downloads and opens in a spreadsheet.

**C2. Compare a sample with what is expected.** A teacher asks each
student for a random sample of 100 or 200 kittens of a cross; each
student gets a different one, compares the kittens counted in each class
with those expected, and computes χ² by hand or in a spreadsheet from
the downloaded file. The sample can be made larger to see the counts
come closer to the proportions. The page does not compute the test
(decided by the owner, 2 December 2026).

**C3. See two linked genes.** A student crosses a cat heterozygous at
KIT and L with one w⁺/w⁺ l/l, sees four classes that are not 1:1:1:1,
swaps the phase of the heterozygous parent and sees the proportions
exchange; with a sample, compares the counts with those expected under
independent inheritance.

**C4. See one locus hide another.** A white parent, W/w⁺ B/b, crossed
with a coloured one: by phenotype, half the kittens white in one row,
and among the coloured half the colours the white parent carried,
drawn; by genotype, the white kittens split into rows drawn alike. W/w⁺
B/b × W/w⁺ B/b gives 12:3:1, a dominant epistasis; C/c B/b × C/c B/b
gives 9:3:4, black, chocolate and albino, a recessive one.

## The genotype finder

**Approved by the owner on 3 December 2026**, with the design
[`docs/designs/genotype-finder.md`](designs/genotype-finder.md). The
page is "From cat to genes" / "Del gato a los genes", at
`/cat/infer/`. The student answers questions about a
cat they can see, each answer a picture, and after each answer the page
shows, for the sex chromosomes and each of the eleven loci, what the
coat so far tells of the genotype and what stays out of reach, and why:
dominance, epistasis, X-linkage, or two genotypes whose looks overlap.
It does not name one genotype.

F1 to F3 were built on 3 December 2026 on the branch
`genotype-finder`, at `/cat/infer/`, with its card on the home page
([`docs/plans/genotype-finder.md`](plans/genotype-finder.md)).

**F1. Find out what a pet's coat says of its genes.** A student looks
at their own cat, or a photograph of it, and answers a few questions
of pictures, "which of these looks like your cat?": whether it is white
all over, the orange, the points, the colour, tabby or one colour, the
pattern, the white, the hair; and short questions on the sex and the
roots of the hair. They see O/o and XX follow from a calico, B/– from
a black coat with the other allele hidden by dominance, and the pattern
loci hidden by a/a in a solid cat; and that the amount of white does not
say whether the cat has one copy of S or two. The last screen tells
them what the coat could not show and why, which is the lesson: from
the phenotype alone the whole genotype cannot be read. They can go back
and change an answer.

**F2. See epistasis from the other side.** A student with a white cat
answers one question and sees eight of the loci hidden by W, with the
reason, and the eyes still telling something of C through the white.
A teacher has the class do F1 with their own cats and compares, on the
board, which loci each coat left out of reach and which locus hid them.

**F3. A visitor's cat at a stand.** A visitor with no genetics answers
four to ten picture questions about the cat they have at home, in a
minute or two, and reads, in words, which of its genes the coat shows
and which it keeps hidden.

## Later

- **The problems**: genetics exercises for class, which a student solves
  and checks.
- **A page on eye colour and the coat genes**: what decides the iris, and
  why the builder draws most eyes gold.

Each gets its own cases when it is planned.
