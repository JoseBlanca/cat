# UI spec: the breed menu

The breed menu is two drop-down lists, Breed and Colour, under the
genotype editor of the coat builder. Choosing an entry, "Siamese, seal point", sets every locus and
the sex chromosomes to the genotype of that breed and variety, and a
line under the menu says how sure that genotype is. This spec decides
which breeds and varieties the menu offers, with the genotype, the
sources and the certainty of each; the format of the data file that
holds them, `src/data/presets.json`, and its reader in the core; what
the screen shows and says in Spanish and in English; and how it is
tested. It serves use case B8
of [`docs/use-cases.md`](../../use-cases.md), added with the draft.

State: draft, 2 December 2026; revised, 2 December 2026, after a
spec-reviewer; **revised again, 2 December 2026, after a first-reader**,
who read it as the owner and, for the texts of the screen, as a
secondary-school student; **approved by the owner on 2 December
2026**, who will judge the look and the use of the menu on the built
page; **amended the same day by the owner**: two selects, Breed and
Colour, in place of one with an option group per breed (sections 4 to
7); **amended again the same day by the owner**, who reviewed the menu's
widgets: the button "Back to the cat before" and the cat it restored go
(decision 10, sections 4 to 7).

It reads:
- the research, [`docs/research/cat-coat-genetics-research.md`](../../research/cat-coat-genetics-research.md),
  section 12 (breeds) and the sections it cites, from which every
  genotype below is taken;
- [`docs/architecture.md`](../../architecture.md), section 6, which
  names `presets.json`, "named genotypes … read by the applications
  through the core's reader of genotypes", and section 14, the budget
  of the builder's download;
- the genotype editor, [`genotype-editor.md`](genotype-editor.md), whose
  genotype the menu sets, and the builder's screen,
  [`docs/specs/apps/builder/screen.md`](../apps/builder/screen.md),
  including its section 9 on the branch `chance-row`, approved on 2
  December 2026 and not yet merged.

`presets.json` is already one of the architecture's data files, and its
reader is a module of the core of the same kind as the reader of
`loci.json`. So the piece adds no kind of module and changes no
interface between layers, and by the test of the `designing` skill it
needs no design first.

The spec is a file of its own, and not an amendment of
`genotype-editor.md`: that spec is 740 lines on the editor's own
controls, and the menu is a separate component with its own data, which
sets the editor's genotype from outside, as that spec's section 6
foresaw for presets.

## Words used here

Of the web:
- a **native select** is the drop-down list the browser itself draws
  (the HTML element `<select>`), as opposed to one built from React
  Aria's components; on a phone it opens the phone's own picker. An
  **option group** is a heading inside its list that groups the
  options under it;
- **WCAG 2.2** is the W3C's accessibility standard, met at level AA; a
  criterion is named below by what it asks;
- a **screen reader** reads the page aloud; `aria-describedby` makes it
  read a chosen text after a control's name; the **status region** is
  the part of the page it reads aloud when it changes, without moving
  the focus (`screen.md`, section 5);
- a **scroll margin** is space the browser keeps above a control when it
  scrolls the control into view, so that a picture fixed at the top of
  the window does not cover it; `color-scheme` tells the browser to draw
  its own parts, the open list of a select among them, in the page's
  light or dark theme;
- the tests: Vitest runs the tests of the code, in Node or, for a
  component, in jsdom, a page simulated without a browser; Playwright
  drives real browsers, Chromium, Firefox and WebKit, through the built
  site, with axe, an automatic accessibility checker
  (`.claude/skills/coding/testing.md`).

Of the code:
- `reactionNorm` is the core's function that turns a genotype into what
  its genes give; `AlleleSymbol` is the one component that draws an
  allele in its notation, c<sup>s</sup>; `withComplement` changes a
  cat's sex chromosomes and keeps its alleles; a `Result` is a value
  that holds either what was read or what is wrong with it;
- **the spare X** is the second X of a female, which the page keeps
  while the user makes her XY, so that making her XX again gives her
  alleles back (`genotype-editor.md`, section 1);
- **the row of four other cats** (`screen.md`, section 9, branch
  `chance-row`) replaces the re-roll button: four small cats of the same
  genotype under the cat, each with a seed of its own, so the page holds
  **five seeds**; a change of the genotype keeps them;
- **invariant 3** of `docs/architecture.md` says that the page holds
  what the user chose once, and works out everything else from it on
  each change; **invariant 10** says that names and steps are made from
  what the core gives, never by a rule of genetics written in a screen;
- a locus is **masked** when another locus hides it: under a/a no
  stripes show, whatever T holds;
- in the texts, `<gene>` puts a gene in italics and `<en>` marks an
  English term inside Spanish, so that a screen reader says it in
  English (`.claude/skills/coding/i18n.md`); `{…}` is filled by the
  screen.

Of the research: **R87**, **R88** and the like are its references, which
`src/data/sources.json` holds; **12.2** and the like are its sections.

## 1. Decided by the owner, 2 December 2026

1. A drop-down at the bottom of the genotype editor; choosing an entry
   sets every locus and the sex chromosomes.
2. The varieties of a breed are separate entries, built from the
   research's base preset (section 12.10, column "Preset genotype") and
   its column "What varies in the breed", and grouped by breed.
3. A locus with no breed data carries the wild type, marked as an
   assumption, as the research marks it with an asterisk.
4. Breeds defined by traits the builder does not draw (research, 12.9)
   are not offered.
5. **The hidden T of four breeds is t<sup>b</sup>/t<sup>b</sup>.** The
   research gives it to the Himalayan, the Birman, the Abyssinian and
   the Somali. It comes from the frequency of W841X, one of the three
   t<sup>b</sup> variants, in those breeds: 0.77, 0.71 and 1.0, the
   Somali's taken from the Abyssinian (Kaelin et al. 2012, R13; research
   12.2, 12.5, 12.11). The research did not read how many cats each
   frequency rests on. So this is breed data too weak to rate, and the
   locus is assumed, by the research's rule for its asterisk; decision
   3, the wild type where there are no data, does not apply. The
   entries say "from an allele frequency; sample size not read", in a
   student's words (note `tabbyHidden`, section 5). T is hidden in all
   four, by a/a or by Ti<sup>A</sup>/Ti<sup>A</sup>, so the cat drawn is
   the same as with T<sup>M</sup>. A cross of two cats of one of these
   breeds keeps T hidden in every kitten: a/a × a/a gives only a/a, and
   Ti<sup>A</sup>/Ti<sup>A</sup> × Ti<sup>A</sup>/Ti<sup>A</sup> only
   Ti<sup>A</sup>/Ti<sup>A</sup>. The T allele shows only in a cross
   with an A/– cat, or with a cat without Ti<sup>A</sup>.

And four recommendations of the session, which the owner accepted by
default the same day:

6. **The browser's native select**, not React Aria's `Select`. React
   Aria's `Select`, with its list and its pop-up, was 21.2 KB gzipped of
   the builder's first load when it left the editor on 1 December 2026
   (199.74 KB before, 178.57 KB after, `docs/architecture.md`, section
   14), and the budget has 21.4 KB left. A native select costs no
   library code, and on a phone it opens the phone's own picker, which a
   student already knows how to use. The rule of
   `.claude/skills/coding/react.md` that every widget is React Aria's
   allows a native element "where it is the whole widget", which a
   select is; that file's table, which names `Select` for a preset,
   changes with this piece (section 10).
7. **Any change of an allele or of the sex chromosomes sets the menu
   back to "No breed"**, so that a breed shown in the menu always has
   the genotype shown in the editor.
8. **The Bengal is offered as "brown spotted"**, with a note that its
   rosettes are not drawn: no gene is known for them (Kaelin et al. 2024,
   R47; research 12.9).
9. **A short line under the menu says how sure that entry's genotype
   is**, in the research's words, each claim sourced (section 5).

And one decision the owner took later the same day, reviewing the
menu's widgets:

10. **No way back to the cat a breed replaced.** The button "Back to the
    cat before" / "Volver al gato de antes" goes, and so does the copy of
    the genotype the page kept for it. A choice in the menu replaces the
    genotype, and nothing on the screen brings the one before back. What
    a user does after a choice made by mistake is in section 4, "A breed
    chosen by mistake".

## 2. The entries

### Which breeds

The research covers 35 breeds and varieties (12.10, counting the
Sphynx, the Devon Rex and the Cornish Rex as three). Five are left out:

- **Sphynx, Devon Rex, Cornish Rex and Manx**, which the research rates
  "not a preset of the breed": what defines them, a hairless or curly
  coat and the lack of a tail, is outside the site's loci (12.8, 12.9).
- **Japanese Bobtail**, which the research rates an example (the mi-ke):
  the breed is named for its tail, which all 9 genotyped cats carried
  in two copies of the HES7 variant, outside the site's loci (12.7,
  12.9). By decision 4 it goes with the Manx. The mi-ke itself, a calico
  female, O/o with S, can still be made in the editor.

The other 30 are the menu's 30 breeds. The research's Russian Blue is
the menu's "Russian", which holds the blue and the black.

### Which varieties

For each breed, its base entry, the look the research calls typical,
and then, as varieties:
- **the colours of the series B × D** that the research names as
  allowed for the breed: black or its breed name, chocolate or cinnamon
  (b or b<sup>l</sup>), blue (d), and lilac or fawn, at most four
  entries with the base. These are the varieties every breed of the
  research's "varies" column shares, and the two-locus series a teacher
  uses for 9:3:3:1;
- **the breed's other looks that the research names as its whole
  standard at one locus**: the Tonkinese's three patterns at C (mink,
  solid, point); the Egyptian Mau's bronze (I) and smoke (A), its only
  colours besides silver; the Ragdoll's mitted and bicolour (KIT), which
  the research offers as variants labelled "model".

Left out, though the research names them for some breeds: the red,
cream, tortie and lynx (tabby point) forms of the pointed breeds, the
cinnamon and fawn of the Siamese group, the silvers of the Ocicat and the
Abyssinian, the Bengal's snow forms, the Siamese's white, and the
Javanese colours of the Balinese. They would at least double the list,
and each is one or two presses of a toggle away from an entry: a seal
point becomes a red point by O, a seal lynx point by A.

This gives **69 entries**: 3 established, 44 partly established, 11
set by the breed standard alone, 9 examples (the words of section 12,
opening, "How a preset is rated"), and 2 breeders' models, the Ragdoll
mitted and bicolour, which the research also calls examples and whose
KIT genotype it marks UNVERIFIED (12.2, 12.11).

### How a locus is marked

Every locus of an entry has one of three marks, as in the research:
- **measured**: rated "by data", a study of 30 or more cats of the
  breed found 90% or more of them with a genotype that gives this look;
  the entry stores the number of cats;
- **assumed**: the research's asterisk, a choice and not a finding: the
  wild type where nothing is known, one look where the breed allows
  several, an allele that another locus hides, or an allele taken from
  data too weak to rate (decision 5). Decision 3 calls all of them an
  assumption. The screen says "chosen by the builder, not measured";
- **from the standard**: every other locus, the research's "by
  registry"; O, I and Sp are from the standard whenever they are not
  assumed, since no study typed them in breeds (research 12.1).

The marks are the research's, with four changes, each a consequence of
its own definitions:
- **A locus a variety names is no longer assumed.** The research's
  seal point has B/B\* because the breed also allows chocolate; in the
  chocolate point entry, b/b follows from the name of the entry, and is
  from the standard. For the same reason the Tonkinese's
  c<sup>b</sup>/c<sup>s</sup>, assumed in the research's one preset "as a
  choice among the three allowed patterns", is from the standard in all
  three Tonkinese entries, since each pattern is its own entry and only
  c<sup>b</sup>/c<sup>s</sup> gives a mink; and the Oriental's havana
  b/b is from the standard too.
- **The Chartreux's KIT is from the standard, not measured.** The
  research rates it "established … at KIT for the absence of W and S;
  registry-defined at w<sup>g</sup>": none of 84 cats carried W or S,
  but 18 were w<sup>g</sup>/w<sup>g</sup>, and 66 of 84 is 79%, under
  the 90% that "measured" means.
- **The Turkish Van's KIT is from the standard, not measured**, for a
  like reason: the panel that typed the 40 cats cannot tell W from S, so
  what it measured is two copies of W or S, and S/S is its authors'
  reading of the van look (12.7, 12.11). The Van is partly established,
  at C and L. These two entries each have a note with the counts
  (section 5).
- **The Ocicat's A is measured, and not also assumed.** The research
  writes its A/A with an asterisk, because A/a would look the same, and
  also rates A by data, because 75 of 76 Ocicats carry A (12.6). Here
  each locus has one mark, and A's is measured. The research itself
  writes such a homozygote without an asterisk in other breeds: the
  Siamese's L/L, though L/l would look the same.

The rating of an entry follows from its marks: **established** when
every locus that is neither assumed nor O, I or Sp is measured;
**partly established** when some are; **set by the standard** when none
is; **example** and **breeders' model** where the research says so,
whatever the marks. The data test checks this (section 7).

### The base entries

The genotype is written with the allele ids of `src/core/loci.ts`, as
`presets.json` holds it, in the research's order O, A, B, C, D, I, T,
Ti, Sp, KIT, L; the O field carries the sex chromosomes, "o/Y" for an XY
male. Every entry is XY. An asterisk marks an assumed locus. The ids
that differ from the research's symbols: `cs`, `cb` for c<sup>s</sup>,
c<sup>b</sup>; `bl` for b<sup>l</sup>; `TM`, `tb` for T<sup>M</sup>,
t<sup>b</sup>; `TiA`, `Tiwt` for Ti<sup>A</sup>, Ti<sup>+</sup>; `sp`
for sp<sup>+</sup>; `wwt`, `wg` for w<sup>+</sup>, w<sup>g</sup>.
"Measured" lists the measured loci in the order of the editor's rows,
with the number of cats; the sources are those of the research's table,
12.10, and the section of the research for the breed.

| breed, base entry | genotype | measured (cats) | rating | sources |
|---|---|---|---|---|
| Siamese, seal point | `o/Y a/a B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | C, KIT (146) | partly | R87, R88, R89, R13; 12.2 |
| Balinese, seal point | `o/Y a/a B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l` | C (76) | partly | R87, R88; 12.2 |
| Colorpoint Shorthair, orange point | `O/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | — (2 cats) | standard | R87, R88; 12.2 |
| Himalayan, seal point | `o/Y a/a* B/B* cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wwt/wwt l/l` | — (16 cats) | standard | R87, R88, R13; 12.2 |
| Birman, seal point | `o/Y a/a* B/B* cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wg/wg l/l` | C, KIT, L (174) | established | R87, R88, R89, R13, R17; 12.2 |
| Ragdoll, seal colourpoint | `o/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l` | C (1,115) | partly | R87, R88, R89; 12.2 |
| Neva Masquerade, seal tabby point | `o/Y A/A* B/B cs/cs D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — (23 cats) | standard | R87, R89, R12; 12.2 |
| Burmese, sable | `o/Y a/a B/B* cb/cb D/D* i/i TM/TM* TiA/TiA* sp/sp wwt/wwt L/L` | A, KIT, L (113) | partly | R87, R14, R88, R89, R44, R4; 12.3 |
| Tonkinese, natural mink | `o/Y a/a B/B* cb/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | A, KIT (41) | partly | R87, R88, R90, R92; 12.3 |
| Singapura, sepia agouti | `o/Y A/A B/B cb/cb D/D i/i TM/TM* TiA/TiA sp/sp wwt/wwt L/L` | C, A, KIT, L (39) | partly | R87, R14, R88, R89; 12.3 |
| Bombay, black | `o/Y a/a B/B C/C D/D i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | — (4 cats) | standard | R87, R88, R90, R93; 12.3 |
| Chartreux, blue | `o/Y a/a B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | B, C, D, A (84) | partly | R87, R88, R89; 12.4 |
| Russian, blue | as the Chartreux | B, D, A, KIT, L (64) | partly | R87, R88, R89, R91; 12.4 |
| Korat, silver-tipped blue | as the Chartreux | B, C, D, A, KIT, L (51) | established | R87, R88, R89; 12.4 |
| Nebelung, blue | as the Chartreux, with `l/l` | — (1 cat) | standard | R87, R90; 12.4 |
| Havana, chocolate | `o/Y a/a b/b C/C D/D i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | B, A, KIT, L (30) | partly | R87, R88, R90; 12.4 |
| British Shorthair, blue | as the Chartreux | — (the 347 cats are of every colour) | standard | R87, R88, R89, R12; 12.4 |
| Abyssinian, ruddy | `o/Y A/A B/B* C/C D/D* i/i tb/tb* TiA/TiA sp/sp wwt/wwt L/L` | C, A, KIT, L (167); Ti (37) | established | R87, R14, R13, R88, R89; 12.5 |
| Somali, ruddy | as the Abyssinian, with `l/l` | C, A, KIT, L (47) | partly | R87, R15, R13, R88; 12.5 |
| Egyptian Mau, silver spotted | `o/Y A/A* B/B C/C D/D I/i TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L` | B, C, KIT, L (55) | partly | R87, R14, R16, R47, R88, R89; 12.6 |
| Ocicat, tawny spotted | `o/Y A/A B/B* C/C D/D* i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L` | A, L (76); KIT (75) | partly | R87, R14, R88, R89; 12.6 |
| Bengal, brown spotted | `o/Y A/A* B/B C/C* D/D* i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L` | — | example | R87, R14, R46, R47, R88, R89, R90; 12.6 |
| Turkish Van, orange van | `O/Y a/a* B/B C/C D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp S/S l/l` | C, L (40) | partly | R87, R88, R89; 12.7 |
| Turkish Angora, white | `o/Y* A/A* B/B C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* W/wwt l/l` | — | example | R87, R88, R89; 12.7 |
| Oriental Shorthair, ebony | `o/Y* a/a* B/B* C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* L/L` | — | example | R87, R88, R89, R14; 12.8 |
| Persian, black | `o/Y* a/a* B/B* C/C* D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — | example | R87, R88, R89; 12.8 |
| Exotic Shorthair, black | as the Persian, with `L/l*` | — | example | R87, R88; 12.8 |
| Maine Coon, brown classic tabby | `o/Y* A/A* B/B C/C D/D* i/i* tb/tb* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — | example | R87, R88, R89, R23, R63; 12.8 |
| Norwegian Forest Cat, brown mackerel tabby with white | `o/Y* A/A* B/B C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* S/wwt* l/l` | — | example | R87, R88, R89, R43; 12.8 |
| Siberian, brown mackerel tabby | `o/Y* A/A* B/B C/C* D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — | example | R87, R88, R89, R12; 12.8 |

The t<sup>b</sup>/t<sup>b</sup> of the Himalayan, Birman, Abyssinian and
Somali is decision 5. The Maine Coon's is the classic tabby the entry
is named for.

### The varieties

Each is its breed's base entry with the change shown; a locus the
change sets is from the standard (above), and the measured loci are the
base's.

| breed | entry | change | rating |
|---|---|---|---|
| Siamese, Balinese, Himalayan, Birman | chocolate point; blue point; lilac point | `b/b`; `d/d`; `b/b d/d` | as the base, but Birman partly (B, D from the standard) |
| Colorpoint Shorthair | light orange point | `d/d` | standard |
| Ragdoll | chocolate, blue and lilac colourpoint | `b/b`; `d/d`; `b/b d/d` | partly |
| Ragdoll | seal mitted; seal bicolour | KIT `S/wwt*`; `S/S*` (assumed: the breeders' model) | breeders' model |
| Neva Masquerade | blue tabby point | `d/d` | standard |
| Burmese | champagne; blue; platinum | `b/b`; `d/d`; `b/b d/d` | partly |
| Tonkinese | natural solid; natural point | `cb/cb`; `cs/cs` | partly |
| Russian | black (GCCF) | `D/D`; D no longer measured | partly |
| Havana | lilac (TICA) | `d/d` | partly |
| Abyssinian, Somali | sorrel; blue; fawn | `bl/bl`; `d/d`; `bl/bl d/d` | partly |
| Egyptian Mau | bronze spotted; smoke | `i/i`; `a/a` | partly |
| Ocicat | chocolate spotted; blue spotted; lavender spotted | `b/b`; `d/d`; `b/b d/d` | partly |
| Turkish Van | light orange van | `d/d` | partly |
| Oriental Shorthair | havana | `b/b` | example |

The names are those the research quotes from the standards: CFA's
sable, champagne, blue and platinum Burmese, natural mink, solid and
point Tonkinese, ruddy and sorrel Abyssinians, tawny and lavender
Ocicats; FIFe's cream (e) for the Van; GCCF's Russian Black; TICA's lilac
Havana. The Abyssinian's sorrel is genetically cinnamon (research,
section 3).

The red and cream varieties are named in everyday words, orange and
light orange, naranja and naranja claro: changed by the owner on 4
December 2026, everyday colour words for students. The standards call
them red point, cream point, red van and cream van, and FIFe's codes
keep their letters.

## 3. The data file, `src/data/presets.json`

One JSON object, a list of breeds in the order of the research's table;
each breed has its presets, the base first. The menu sorts the breeds
in the page's language (section 4), and keeps the order of each breed's
presets.

```json
{
  "breeds": [
    {
      "id": "siamese",
      "sources": ["R87", "R88", "R89", "R13", "research 12.2"],
      "presets": [
        {
          "id": "sealPoint",
          "genotype": {
            "O": "o/Y", "A": "a/a", "B": "B/B", "C": "cs/cs", "D": "D/D",
            "I": "i/i", "T": "TM/TM", "Ti": "Tiwt/Tiwt", "Sp": "sp/sp",
            "KIT": "wwt/wwt", "L": "L/L"
          },
          "assumed": ["B", "D", "T", "Ti"],
          "measured": { "C": 146, "KIT": 146 },
          "rating": "partly",
          "notes": []
        }
      ]
    }
  ]
}
```

- `id` of a breed and of a preset: camel case, unique; the preset's
  full id is `siamese.sealPoint`. The texts are keyed by them (section
  5). The full id is also what a link may carry later (section 11).
- `genotype`: every locus of `loci.ts`, no other key. Each value is two
  allele ids with a slash, in the order the editor will show them; O is
  "x/Y" for XY, "x/x" for XX, "x/x/Y" for XXY.
- `assumed`: the loci marked with an asterisk. `measured`: each measured
  locus with its number of cats. No locus is in both.
- `rating`: `"established"`, `"partly"`, `"standard"`, `"example"` or
  `"model"`.
- `notes`: the ids of the notes of section 5 that the line adds, in
  that order.

**The reader**, `src/core/presets.ts`, beside the reader of `loci.json`:

```ts
export type Rating = "established" | "partly" | "standard" | "example" | "model";

/** One entry of the breed menu: a breed's genotype, and how sure each locus is. */
export interface Preset {
  /** "siamese.sealPoint" */
  readonly id: string;
  readonly breed: string;
  readonly genotype: Genotype;
  readonly assumed: ReadonlySet<LocusId>;
  /** The measured loci, with the number of genotyped cats of each. */
  readonly measured: ReadonlyMap<LocusId, number>;
  readonly rating: Rating;
  readonly notes: readonly string[];
  /** The ids of `sources.json` that the breed's genotypes come from. */
  readonly sources: readonly string[];
}

/** The presets of `presets.json`, in the file's order, or what is wrong with it. */
export function readPresets(json: unknown): Result<readonly Preset[], PresetsError>;
```

It refuses, naming the preset and the locus: a missing or extra locus;
an allele the locus does not have; an O field that is not one of the
three forms; a locus both assumed and measured; a locus in `measured`
that is O, I or Sp, or with fewer than 30 cats; a rating that its marks
contradict (the rule of section 2), unless it is `example` or `model`;
a `model` entry whose KIT is not assumed; an entry with no assumed
locus, since the line names them; two presets with one id. The builder
reads it once when the page loads; a failure is a defect, shown by the
error bar every page has, and cannot reach a user, since the data test
of section 7 stops the build first (`docs/architecture.md`, section 6).

## 4. What the screen shows

Under the last block of the editor, Hair, in the genotype's column,
under its own heading, "A breed's cat" / "Un gato de raza", a heading of
the third level, as the editor's blocks have (after the review of 2
December 2026):

- **The menu, two native selects side by side, "Breed" then "Colour"**
  ("Raza", "Color"), each with its visible label; decided by the owner
  on 2 December 2026, in place of one select with an option group per
  breed. They sit side by side where they fit, and at 320 px Colour goes
  under Breed.
  - **Breed** lists "No breed" first, then the 30 breeds, sorted by
    their names in the page's language, so "Abyssinian" comes first in
    English and "Abisinio" in Spanish.
  - **Colour** lists the varieties of the chosen breed, the entries of
    that breed in the order of the file, each by its variety name, "seal
    point". With "No breed" it is disabled and holds one option, "Choose
    a breed first" / "Elige antes una raza" (after the review of 2
    December 2026). For a breed with
    one variety it is disabled and shows that variety, its text kept
    readable; a screen reader reads it as unavailable.
  - **Choosing a breed** sets its base entry, the first of the breed in
    the file, the research's typical look, and the cat changes at once;
    **choosing a colour** sets that entry. Each is one choice, as below.
  The entry chosen is the pair of the two; its full name, "Siamese, seal
  point", starts the line.
- **The line** under them: with "No breed", that a breed replaces every
  allele; with an entry, the entry's full name, then how sure its
  genotype is, then its notes (section 5). The full name comes first
  because the line is the one place where the breed and the colour are
  read together. With an entry, a disclosure closed by default, "What
  does this mean?" / "¿Qué significa?", follows the line and its notes,
  and holds once what the line's words mean, "measured", "chosen by the
  builder" and the loci the line does not name, which every line
  repeated before the review of 2 December 2026.

**What the page holds.** Beside the genotype, the spare X and the seeds,
the page holds the chosen entry's full id, or none, from which both
selects show their value, once (invariant 3). It keeps no copy of the
genotype a choice replaced (decision 10). The menu shows the entry. It is not
worked out from the genotype: that would be a rule of genetics written
in the screen (invariant 10), and it could not tell the Chartreux from
the Korat and the British Blue, which share one genotype.

**Choosing an entry** is one action of the user. It sets the genotype
to the entry's, the spare X to none, and the entry as chosen. A choice of a breed is the choice of its base entry. It keeps
the seed, or the five seeds once the row of four other cats is merged,
as any change of the genotype does there; the row then appears or goes
by the new genotype. It gives one new cat and one announcement. The
gene panel keeps the locus it showed, with the new genotype. The focus
stays on the menu.

**Any other change of the genotype**, a toggle of an allele or of the
sex chromosomes, sets the chosen entry to none, so Breed shows "No
breed" and Colour is disabled, with "Choose a breed first". Choosing the same entry again loads its genotype again, which
undoes those changes. Choosing "No breed" changes nothing but the
two selects and the line.

**A breed chosen by mistake.** A breed replaces a genotype the user may
have spent minutes building, and on Windows and Linux one stray arrow
key on the closed Breed select is enough (section 6). The builder keeps
no copy of that genotype (decision 10), so it is lost. Choosing "No
breed" afterwards does not bring it back: it changes only the two
selects and the line, the alleles and the sex chromosomes stay as the
breed set them, and the announcement says "No breed. The genotype is
unchanged.". To get their cat back, the user sets its alleles again
with the toggles of the editor. Before the first choice, the line under
the menu says that choosing a breed replaces every allele and the sex
chromosomes.

**Another cat of the same genotype.** A press of the button for another
cat of the same genotype changes only the seed: it keeps the chosen
entry (decided on 2 December 2026); with the row of four other cats
merged, so do a press of a small cat and "Four other cats", which change
only the seeds. When a choice in the menu makes the row appear, its
announcement ends with `builder.announce.othersShown`, as a toggle's
does (`screen.md`, section 9; added when the branches were merged, 2
December 2026).

### The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | Breed at "No breed", Colour disabled with "Choose a breed first", and the line "Choosing a breed replaces every allele and the sex chromosomes." | choose a breed |
| an entry chosen | Breed at the breed, Colour at the variety, disabled when the breed has one; the editor at the entry's genotype, every row; the cat; the line, starting with the entry's name, with its notes | change an allele; choose another breed or colour |
| an entry that leaves something to chance | the Ragdoll's mitted and bicolour, the Turkish Van and the Norwegian Forest Cat (S), the Turkish Angora (W, eyes not forced): the row of four other cats, or the active re-roll button before that branch is merged; the note on the grade of white | compare the cats: a Van with less white than a show Van, as its note says |
| masked | the loci chosen by the builder that another locus hides: T under a/a or Ti<sup>A</sup>/Ti<sup>A</sup>; every colour locus under the Angora's W. The line lists them among the chosen ones, and the notes on T and on the Angora say why they do not show | |
| after "No breed" | Breed at "No breed", Colour disabled, the first line; the editor and the cat as the breed left them | choose an entry; change an allele |
| after a change | "No breed" and the first line again; the announcement says the genotype is no longer the breed's | choose the entry again to go back to it |
| narrow, 320 px | Colour under Breed, each the width of the column, 44 px high, its text 16 px; the longest variety, "atigrado rayado marrón con blanco", fits or is cut at the edge of the closed select, and the line under them starts with the full name; the line wraps; nothing scrolls sideways | the phone's picker opens |
| the other language | the names in Spanish, sorted in Spanish | |
| loading (decided by the owner on 2 December 2026, section 8) | a breed chosen before the breed data has arrived: Breed and Colour show the choice; the line says "Loading the breed's genotype…"; the editor and the cat are unchanged until the data arrives, and then change as for any choice, with its one announcement. Meanwhile a screen reader hears only the select's own new value, as for any select. A change of an allele or of the sex chromosomes meanwhile drops the waiting choice: the data, when it arrives, does not overwrite the user's edit (amended on 2 December 2026 after the review of the cross screen) | wait; choose again, and the last choice is the one applied |
| the breed data could not be loaded | the download failed: the choice is not applied, Breed and Colour return to their values before, and the line says "The breed data could not be loaded. Reload the page to try again." / "No se pudieron cargar los datos de las razas. Vuelve a cargar la página para intentarlo de nuevo.", which the status region also says, once. It is not the bar of an error in the site's own code: the code is right, the network failed | reload; or use Breed again, whose next focus tries the download again |
| error | cannot happen: the data are checked before the build (section 3) | |

The menu offers only XY cats, since every entry is. A female of a breed
is one press of the sex chromosomes away, which gives an O/O or o/o
female with the same autosomes (`withComplement`, `genotype-editor.md`,
section 1).

## 5. Its words

The texts go in a new file, `src/data/i18n/breeds.json`, which only the
builder loads. An allele or a genotype in a placeholder is drawn by
`AlleleSymbol`. The Spanish uses "tú". The reader is a student who may
know no genetics beyond the rows of the editor, so the line names each
locus by the label of its row, "C (colour)", and says in plain words
whether it was measured, set by the breed's standard or chosen by the
builder.

**The breeders' terms in Spanish.** The colour and pattern names that
Spanish breeders take from English stay in English and are marked
`<en>` wherever the text is ordinary text, as the editor marks
"<en>ticked</en>" and "<en>mackerel</en>": seal point, chocolate point,
blue point, lilac point, tabby point, mitted,
sable, champagne, mink, natural point, ruddy, sorrel, fawn, smoke, tawny,
lavender, havana, sunshine, russet, mocha, charcoal and glitter.
"Colorpoint" and "bicolor" are Spanish, as the editor already treats
colorpoint (`genotype-editor.md`, section 4). An option of a select is
plain text and cannot carry the mark, so there the screen reader reads
these terms with its Spanish voice; WCAG 2.2 lets a page leave a trade's
terms unmarked (3.1.2, language of parts), and the line under the menu,
which starts with the same name, marks them.

**The menu and its line:**

| key | es | en |
|---|---|---|
| `breeds.breedLabel` | Raza | Breed |
| `breeds.colourLabel` | Color | Colour |
| `breeds.none` | Ninguna raza | No breed |
| `breeds.option` | {breed}, {variety} | {breed}, {variety} |
| `breeds.list.last` | {list} y {last} | {list} and {last} |
| `breeds.hint` | Si eliges una raza, cambian todos los alelos y los cromosomas sexuales. | Choosing a breed replaces every allele and the sex chromosomes. |
| `breeds.heading` | Un gato de raza | A breed's cat |
| `breeds.colourFirst` | Elige antes una raza | Choose a breed first |
| `breeds.meaning.summary` | ¿Qué significa? | What does this mean? |
| `breeds.meaning.text` | Medido: en el ADN de gatos de la raza, 9 de cada 10 o más llevan los alelos de este color. Elegido por el constructor: un alelo que el constructor escogió, no una medida. Los loci que la línea no nombra siguen el estándar de la raza, las reglas que los clubes felinos escriben para ella. | Measured: in the DNA of cats of the breed, 9 in 10 or more carry this look's alleles. Chosen by the builder: an allele the builder picked, not a measurement. The loci the line does not name follow the breed's standard, the rules cat clubs write for it. |
| `breeds.rating.established` | Establecido: se midió cada locus que fija la raza | Established: every locus the breed fixes was measured |
| `breeds.rating.partly` | Establecido en parte: se midieron algunos loci | Partly established: some loci were measured |
| `breeds.rating.standard` | Fijado solo por el estándar de la raza | Set by the breed's standard alone |
| `breeds.rating.example` | Un ejemplo | An example |
| `breeds.rating.model` | Un modelo de los criadores | A breeders' model |
| `breeds.line.measured` | {entry}. {rating}. Lo que se midió en el ADN de gatos de la raza: {groups}. Lo que eligió el constructor, sin medir: {chosen}. | {entry}. {rating}. Measured in the DNA of cats of the breed: {groups}. Chosen by the builder, not measured: {chosen}. |
| `breeds.line.model` | {entry}. {rating}. Lo que se midió en el ADN de gatos de la raza: {groups}. Lo que eligió el constructor, sin medir: {chosen}. KIT (blanco) sigue lo que creen los criadores. | {entry}. {rating}. Measured in the DNA of cats of the breed: {groups}. Chosen by the builder, not measured: {chosen}. KIT (white) follows what breeders believe. |
| `breeds.line.standard` | {entry}. {rating}: ningún estudio del ADN midió este color en gatos suficientes de la raza. Lo que eligió el constructor, sin medir: {chosen}. | {entry}. {rating}: no DNA study measured this look in enough cats of the breed. Chosen by the builder, not measured: {chosen}. |
| `breeds.line.example` | {entry}. {rating}: la raza admite muchos colores, y este es uno de ellos. Lo que eligió el constructor: {chosen}. | {entry}. {rating}: the breed allows many colours, and this is one of them. Chosen by the builder: {chosen}. |
| `breeds.line.group` | {loci}, en {n} gatos | {loci}, in {n} cats |
| `breeds.announce.chosen` | {entry}: genotipo cargado. {rating}. {cat} | {entry}: genotype loaded. {rating}. {cat} |
| `breeds.announce.left` | El genotipo ya no es el de la raza elegida. | The genotype is no longer the breed's. |
| `breeds.loading` | Cargando el genotipo de la raza… | Loading the breed's genotype… |
| `breeds.loadFailed` | No se pudieron cargar los datos de las razas. Vuelve a cargar la página para intentarlo de nuevo. | The breed data could not be loaded. Reload the page to try again. |
| `breeds.announce.none` | Ninguna raza. El genotipo no ha cambiado. | No breed. The genotype is unchanged. |

How the placeholders are filled:
- {entry} is the entry's full name, `breeds.option`, with its `<en>`
  marks in the line;
- `breeds.list.last` joins the last name of a list to the others;
- {loci} and {chosen} name loci by the labels of the editor's rows
  (`locus.<id>.label`, "C (colour)" / "C (color)"), in the order of the
  rows, joined by ", " and, before the last, " and " / " y ";
  `.line.model`'s {chosen} leaves out KIT, which its own sentence names;
- {groups} gives one group per number of cats, the largest number
  first, joined by "; ": "C (colour), A (agouti), KIT (white) and L (long
  hair), in 167 cats; Ti (ticked), in 37 cats";
- {n} is written as each language writes it: 1,115 in English, 1115 in
  Spanish;
- {cat} is "The cat changed." or "The cat looks the same.", as for a
  toggle. `.announce.left` is added to the announcement of the first
  change after an entry was chosen, after {cat}.

`.line.measured` serves the established and partly established entries,
`.line.model` the two breeders' models, `.line.standard` and
`.line.example` the others. The line's sources are the breed's. Three
lines in full, without their notes:

- **Siamese, seal point**: "Siamese, seal point. Partly established:
  some loci were measured. Measured in the DNA of cats of the breed: C
  (colour) and KIT (white), in 146 cats. Chosen by the builder, not
  measured: B (brown), D (dilute), T (tabby) and Ti (ticked)." /
  "Siamés, <en>seal point</en>. Establecido en parte: se midieron
  algunos loci. Lo que se midió en el ADN de gatos de la raza: C (color)
  y KIT (blanco), en 146 gatos. Lo que eligió el constructor, sin
  medir: B (marrón), D (diluido), T (atigrado) y Ti (<en>ticked</en>)."
- **Siamese, chocolate point**: the same, but for its name, and "Chosen
  by the builder, not measured: D (dilute), T (tabby) and Ti (ticked)." /
  "Lo que eligió el constructor, sin medir: D (diluido), T (atigrado) y
  Ti (<en>ticked</en>).": b/b at B is what the name of the variety asks,
  so B follows the standard.
- **Persian, black**: "Persian, black. An example: the breed allows many
  colours, and this is one of them. Chosen by the builder: O (orange),
  B (brown), C (colour), D (dilute), I (silver), A (agouti), T (tabby),
  Ti (ticked), Sp (spotted) and KIT (white)." / "Persa, negro. Un
  ejemplo: la raza admite muchos colores, y este es uno de ellos. Lo que
  eligió el constructor: O (naranja), B (marrón), C (color), D
  (diluido), I (plateado), A (agutí), T (atigrado), Ti
  (<en>ticked</en>), Sp (moteado) y KIT (blanco)."

The Spanish line writes "Lo que se midió…:" and "Lo que eligió el
constructor…:" rather than a bare participle before a list, and every
"N %" in Spanish has a no-break space before the sign (after the review
of 2 December 2026).

**The notes**, added after the line, a sentence or two each, with their
sources. The first six say what the research marks uncertain in the
entry's own genotype; the rest are what research 12.9 asks the help of
a preset to name, what the breed can show that the builder does not
draw.

| key | entries | es | en | sources |
|---|---|---|---|---|
| `breeds.note.tabbyHiddenByA` | Himalayan, Birman (4 each) | T (atigrado) no se ve en este gato, porque {aa} oculta las rayas. Su {tbtb}, atigrado clásico, sale de lo frecuente que es ese alelo en la raza; no hemos comprobado en cuántos gatos se basa esa cifra. | T (tabby) does not show in this cat, because {aa} hides the stripes. Its {tbtb}, classic tabby, comes from how common that allele is in the breed; we have not checked how many cats that figure rests on. | R13, research 11.3, 12.2, 12.11 |
| `breeds.note.tabbyHiddenByTi` | Abyssinian (4) | T (atigrado) no se ve en este gato, porque {TiATiA} oculta las rayas del cuerpo. Su {tbtb}, atigrado clásico, sale de lo frecuente que es ese alelo en la raza; no hemos comprobado en cuántos gatos se basa esa cifra. | T (tabby) does not show in this cat, because {TiATiA} hides the stripes of the body. Its {tbtb}, classic tabby, comes from how common that allele is in the breed; we have not checked how many cats that figure rests on. | R13, research 11.3, 12.5, 12.11 |
| `breeds.note.tabbyHiddenSomali` | Somali (4) | T (atigrado) no se ve en este gato, porque {TiATiA} oculta las rayas del cuerpo. Su {tbtb}, atigrado clásico, sale de lo frecuente que es ese alelo en el abisinio; no hemos comprobado en cuántos gatos se basa esa cifra. | T (tabby) does not show in this cat, because {TiATiA} hides the stripes of the body. Its {tbtb}, classic tabby, comes from how common that allele is in the Abyssinian; we have not checked how many cats that figure rests on. | R13, research 11.3, 12.5, 12.11 |
| `breeds.note.chartreux` | Chartreux | Ninguno de 84 cartujos analizados llevaba W ni S, los alelos de KIT que dan un gato blanco o con manchas blancas. Pero 18 llevaban dos copias de {wg}, que en el sagrado de Birmania da las patas blancas (guantes), y no tenían guantes. El constructor los dibujaría, así que este cartujo lleva {ww}. No se sabe por qué no los tienen. | None of 84 Chartreux tested carried W or S, the KIT alleles that make a cat white or white-spotted. But 18 carried two copies of {wg}, which gives white paws (gloves) in the Birman, and had no gloves. The builder would draw them, so this Chartreux carries {ww}. Why they have none is not known. | R87, research 12.4, 12.11 |
| `breeds.note.van` | Turkish Van (2) | Los 40 van turcos analizados llevaban dos copias de S o de W; la prueba no distingue una de otra, y que sean {SS} es lo que los investigadores deducen de su aspecto. Cuánto blanco tiene un gato depende también del azar y de genes que no modelamos, así que este puede tener menos que un van de exposición. | All 40 Turkish Vans tested carried two copies of S or W; the test cannot tell them apart, and that they are {SS} is what the researchers read from their look. How much white a cat has also depends on chance and on genes we don't model, so this one may have less than a show Van. | R87, research 12.7, 12.11, 4.5 |
| `breeds.note.ragdollModel` | Ragdoll mitted, bicolour | Que el <en>mitted</en> sea {Sw} y el bicolor {SS} es lo que creen los criadores, no una medida: el 83 % de 1115 ragdolls analizados llevan S o W en <gene>KIT</gene>, pero el estudio no los separa por dibujo. | That the mitted is {Sw} and the bicolour {SS} is what breeders believe, not a measurement: 83% of 1,115 Ragdolls tested carry S or W at <gene>KIT</gene>, but the study does not sort them by pattern. | R87, research 12.2, 12.11 |
| `breeds.note.burmese` | Burmese (4) | Ningún estándar fija Ti (<en>ticked</en>): el constructor pone {TiATiA}, lo que llevaban 11 de 13 burmeses analizados, el genotipo más probable, y en un pelaje liso el <en>ticked</en> no se ve en ningún caso. | No standard sets Ti (ticked): the builder puts {TiATiA}, what 11 of 13 Burmese tested carried, the likelier genotype, and on a solid coat ticking does not show either way. | R14, research 11.3, 12.3 |
| `breeds.note.spots` | Egyptian Mau silver and bronze spotted, Ocicat (4), Bengal | El constructor dibuja las motas con el locus Sp, cuyo gen no se conoce, así que cómo funciona aquí es una suposición. | The builder draws the spots with the Sp locus, whose gene is not known, so how it works here is an assumption. | research 10.10, 12.1 |
| `breeds.note.bengal` | Bengal | No se dibujan las rosetas ni el dibujo marmóreo: vienen de variación cuyo gen no se conoce, así que este bengalí parece un atigrado moteado. Tampoco el <en>charcoal</en>, de un alelo del agutí, A<sup>Pbe</sup>, que el constructor no ofrece, ni el brillo (<en>glitter</en>), ligado al gen <gene>FGFR2</gene>. | Rosettes and the marble pattern are not drawn: they come from variation whose gene is not known, so this Bengal looks like a spotted tabby. Nor are charcoal, from an allele of agouti, A<sup>Pbe</sup>, that the builder does not offer, and glitter, tied to the <gene>FGFR2</gene> gene. | R46, R47, research 12.6, 12.9 |
| `breeds.note.mauGlitter` | Egyptian Mau (3) | No se dibuja el brillo (<en>glitter</en>) descrito en esta raza, que se liga al gen <gene>FGFR2</gene>. | The glitter reported in this breed, tied to the <gene>FGFR2</gene> gene, is not drawn. | R47, research 12.9 |
| `breeds.note.silverTips` | Korat, Chartreux, Russian blue, Nebelung | No se dibujan las puntas plateadas del pelo azul de esta raza: ninguna fuente las liga al locus I ni a otro gen. | The silver tips of this breed's blue hairs are not drawn: no source ties them to the I locus or to any other gene. | research 12.4, 12.9, 12.11 |
| `breeds.note.burmeseLines` | Burmese (4) | Dos líneas de la raza tienen colores que el constructor no ofrece: el <en>russet</en> de Nueva Zelanda, de un alelo del gen <gene>MC1R</gene>, y el <en>mocha</en> de Tailandia, el alelo c<sup>m</sup> de <gene>TYR</gene>. | Two lines of the breed have colours the builder does not offer: the russet of New Zealand, from an allele of the <gene>MC1R</gene> gene, and the mocha of Thailand, the allele c<sup>m</sup> of <gene>TYR</gene>. | R44, R4, research 12.9 |
| `breeds.note.amber` | Norwegian Forest Cat | No se dibujan el ámbar, del alelo e del gen <gene>MC1R</gene>, ni el ámbar claro, su forma diluida; 4 de 120 gatos analizados llevaban el ámbar. | Amber, from the <gene>MC1R</gene> allele e, and light amber, its dilute form, are not drawn; 4 of 120 cats tested carried amber. | R43, R87, research 12.8, 12.9 |
| `breeds.note.sunshine` | Siberian, British Shorthair, Neva Masquerade (2) | No se dibujan los colores <en>sunshine</en>, entre ellos el dorado de la FIFe, de alelos del gen <gene>CORIN</gene> que el constructor no ofrece. | The sunshine colours, FIFe's golden among them, from alleles of the <gene>CORIN</gene> gene that the builder does not offer, are not drawn. | R48, R49, R50, R12, research 12.9 |
| `breeds.note.chinchilla` | Persian, Exotic Shorthair, British Shorthair | No se dibujan el chinchilla ni el sombreado dorado que puede tener esta raza: no se conocen sus genes. | The chinchilla and the golden shading this breed can have are not drawn: their genes are not known. | research 5, 12.9 |
| `breeds.note.maineCoon` | Maine Coon | La quinta variante de pelo largo de <gene>FGF5</gene>, M5, propia de la raza, se dibuja como {l}, igual que las demás; no se dibujan los dedos de más (polidactilia), de una variante en un intrón del gen <gene>LMBR1</gene> que controla otro gen, <gene>SHH</gene>. | The breed's own fifth long-hair variant of <gene>FGF5</gene>, M5, is drawn as {l}, like the others; extra toes (polydactyly), from a variant in an intron of the <gene>LMBR1</gene> gene that controls another gene, <gene>SHH</gene>, are not drawn. | R23, R63, research 5, 12.9 |
| `breeds.note.whiteDepth` | Birman (4), Ragdoll mitted | Hasta dónde llega el blanco de las patas varía de un gato a otro, por genes modificadores que no se conocen. | How far the white of the paws reaches varies from cat to cat, by modifier genes that are not known. | research 5, 12.9 |
| `breeds.note.angora` | Turkish Angora | {W} oculta el color que darían todos los demás loci; solo se ven la longitud del pelo y los ojos. | {W} hides the colour every other locus would give; only the length of the hair and the eyes show. | research 11.3, 12.7 |

`{aa}`, `{tbtb}`, `{TiATiA}`, `{wg}`, `{ww}`, `{Sw}`, `{SS}`, `{W}` and
`{l}` are a/a, t<sup>b</sup>/t<sup>b</sup>, Ti<sup>A</sup>/Ti<sup>A</sup>,
w<sup>g</sup>, w<sup>+</sup>/w<sup>+</sup>, S/w<sup>+</sup>, S/S, W and
l. c<sup>m</sup> and A<sup>Pbe</sup> are alleles the builder does not
offer, so `AlleleSymbol`, which draws only the alleles of `loci.ts`,
cannot draw them; they are written with `<sup>`. An entry with several
notes shows them in the order of this table: the Bengal's spots, then
its own note.

**The breeds** (`breeds.breed.<id>`) and **the varieties**
(`breeds.variety.<id>`), names only, which need no source; in Spanish,
the breeders' English terms and the breed names kept in English carry
`<en>`, and a variety keeps the English order of its words, as "seal
point" does (after the review of 2 December 2026):

| breeds, en / es |
|---|
| Abyssinian / Abisinio; Balinese / Balinés; Bengal / Bengalí; Birman / Sagrado de Birmania; Bombay / Bombay; British Shorthair / Británico de pelo corto; Burmese / Burmés; Chartreux / Cartujo; Colorpoint Shorthair / `<en>Colorpoint Shorthair</en>`; Egyptian Mau / Mau egipcio; Exotic Shorthair / Exótico de pelo corto; Havana / Havana; Himalayan / Himalayo; Korat / Korat; Maine Coon / `<en>Maine Coon</en>`; Nebelung / Nebelung; Neva Masquerade / `<en>Neva Masquerade</en>`; Norwegian Forest Cat / Bosque de Noruega; Ocicat / Ocicat; Oriental Shorthair / Oriental de pelo corto; Persian / Persa; Ragdoll / Ragdoll; Russian / Ruso; Siamese / Siamés; Siberian / Siberiano; Singapura / Singapura; Somali / Somalí; Tonkinese / Tonkinés; Turkish Angora / Angora turco; Turkish Van / Van turco |

| varieties, en / es |
|---|
| seal, chocolate, blue, lilac point / `<en>seal point</en>`, `<en>chocolate point</en>`, `<en>blue point</en>`, `<en>lilac point</en>`; orange, light orange point / colorpoint naranja, colorpoint naranja claro; seal, chocolate, blue, lilac colourpoint / `<en>seal</en>` colorpoint, `<en>chocolate</en>` colorpoint, `<en>blue</en>` colorpoint, `<en>lilac</en>` colorpoint; seal mitted / `<en>seal mitted</en>`; seal bicolour / `<en>seal</en>` bicolor; seal, blue tabby point / `<en>seal tabby point</en>`, `<en>blue tabby point</en>`; sable, champagne, blue, platinum / `<en>sable</en>`, `<en>champagne</en>`, azul, platino; natural mink, solid, point / `<en>natural mink</en>`, sólido natural, `<en>natural point</en>`; sepia agouti / sepia agutí; black / negro; blue / azul; black (GCCF) / negro (GCCF); silver-tipped blue / azul con puntas plateadas; chocolate / chocolate; lilac (TICA) / lila (TICA); blue (British Blue) / azul (`<en>British Blue</en>`); ruddy, sorrel, blue, fawn / `<en>ruddy</en>`, `<en>sorrel</en>`, azul, `<en>fawn</en>`; silver spotted, bronze spotted, smoke / plateado moteado, bronce moteado, `<en>smoke</en>`; tawny, chocolate, blue, lavender spotted / `<en>tawny</en>` moteado, chocolate moteado, azul moteado, `<en>lavender</en>` moteado; brown spotted / marrón moteado; orange, light orange van / van naranja, van naranja claro; white / blanco; ebony, havana / ébano, `<en>havana</en>`; brown classic tabby / atigrado clásico marrón; brown mackerel tabby with white (Norwegian Forest Cat), brown mackerel tabby (Siberian) / atigrado rayado marrón con blanco, atigrado rayado marrón |

## 6. Accessibility

- **Heading.** The menu's heading, "A breed's cat", is of the third
  level, under the genotype's, so a screen reader can move to it by
  headings. The disclosure "What does this mean?" is the browser's own,
  in the order of the Tab key after Colour, closed at first.
- **Names.** Each select is named by its visible label, joined to it in
  the HTML, and both are described by the line through
  `aria-describedby`, so a screen reader reads how sure the entry is
  when the focus reaches either. Colour, disabled with "No breed" or a
  breed of one variety, is read as unavailable, and its value stays
  readable on the screen.
- **Keyboard.** Breed comes after the info button of the L row, the
  last control of the editor, in the order of the page and of the Tab
  key, then Colour when it is enabled.
  The selects are the browser's: on Windows and Linux an arrow key on a
  closed select chooses the next breed, or the next colour, at once, so each press is one action, one new cat and one
  announcement, as a press of a toggle is; on macOS the arrows open the
  list, in Chromium too. A stray arrow key thus replaces the genotype
  the user had, which nothing brings back (decision 10; section 4, "A
  breed chosen by mistake"). Choosing moves no focus and
  opens no page, so it changes what the page shows without taking the
  user elsewhere, which WCAG 2.2 allows a control to do when it is used
  (3.2.2, on input).
- **Announcements**, in the status region: after a choice,
  `breeds.announce.chosen`, "Siamese, seal point: genotype loaded.
  Partly established: some loci were measured. The cat changed.", and,
  with the row of four other cats, its "There are now four other cats
  with this genotype." when the row appears. It is said half a second
  after the last choice, so that a run of arrow keys on a closed select
  is said once, for the entry it stopped at (decided by the session
  after the browser review, 2 December 2026); a toggle of the editor in
  that half second drops it and is said at once. After a choice of "No
  breed", once, after the same half second,
  `breeds.announce.none`, "No breed. The genotype is unchanged.", so
  that a user who arrows past it hears that nothing was loaded (added
  after the review of the tests, 2 December 2026). The line is not announced: the rating in the announcement
  says how sure the entry is, and the line is read with the menu.
- **Focus not covered** (WCAG 2.4.11: a control that takes the focus is
  not hidden by other content): on one column, where the small picture
  of the cat is kept in view at the top, the two selects and "What does this mean?" keep a
  scroll margin the height of the picture, as every other control under
  it does (`screen.md`, section 5).
- **Size of the targets** (WCAG 2.5.8: a control at least 24 × 24 CSS
  pixels): the two selects 24 CSS pixels high at least, and 44
  on a narrow or a touch screen, as the toggles.
- **Text size 16 CSS pixels at least** in the two selects: Safari on the iPhone
  zooms the page into a select whose text is smaller, and leaves it
  zoomed.
- **Themes**: a closed select takes the site's colours; its open list
  is the browser's, drawn in the page's theme by `color-scheme`
  (`.claude/skills/coding/css.md`).

**Left for the running application**: how the menu looks under the
editor, whether as a block of its own with the blocks' background, and
the spacing of the line.

## 7. How it is verified

**In Vitest, in node:**
- `readPresets` on `presets.json` gives 69 presets, and each one's
  genotype and assumed loci equal the rows of section 2, which the test
  holds as text in the notation of the base table, so that a change of
  the data is a change of a reviewed table. The base table's rows and
  the varieties' are written out in full there.
- The marks: every rating agrees with the rule of section 2; no locus is
  both assumed and measured; no measured locus is O, I or Sp, or has
  fewer than 30 cats; the Chartreux and the Turkish Van do not measure
  KIT, and the Ragdoll's models assume it; every entry has an assumed
  locus; ids are unique; the counts are 3 established, 44 partly, 11
  standard, 9 examples and 2 models.
- `readPresets` refuses a fixture of each fault of section 3, naming the
  preset and the locus: `ch` at C, an O field `O/o/o`, a missing L, A
  both assumed and measured, an "established" Siamese, a measured I.
- **The look of a few entries**, at `reactionNorm`: the Siamese seal
  point is pointed by TYR and solid (a/a); the Burmese sable sepia; the
  Tonkinese natural mink mink; the Birman gloved; the Abyssinian ruddy
  ticked, with its t<sup>b</sup> hidden; the Turkish Van S/S graded
  white; the Turkish Angora white by W; the Persian long-haired.
- **The line**, a pure function of the preset and the language: the
  three lines of section 5 exactly, in both languages; the Abyssinian
  ruddy's groups, "…, in 167 cats; Ti (ticked), in 37 cats"; the
  Ocicat's, "A (agouti) and L (long hair), in 76 cats; KIT (white), in
  75 cats", with A not among its chosen loci; the Ragdoll's "1,115" and
  "1115"; the Ragdoll seal mitted's `.line.model`, without KIT among its
  chosen loci; the Himalayan's `.line.standard`, then `tabbyHiddenByA`;
  the Bengal's notes, `spots` then `bengal`.
- **The texts**: every breed, variety and note of `presets.json` has its
  entry in `breeds.json`, in both languages; every note's sources exist
  in `sources.json`.
- **The page's choice**, a pure function: choosing an entry sets the
  genotype, no spare X and the entry, and keeps the seeds; every toggle
  of the editor sets the entry to none; "No breed" leaves the genotype;
  whenever an entry is chosen, its genotype equals the page's; "No
  breed" after an entry keeps that entry's genotype.

**In Vitest, under jsdom**, the menu: each label names its select; both
are described by the line; Breed's first option is "No breed", then the
30 breeds, "Abyssinian" first in English and "Abisinio" first in
Spanish; Colour is disabled with "Choose a breed first" alone with "No breed", lists the
Siamese's four varieties with the Siamese, and is disabled showing its
one variety with the Bombay; no button follows the selects. (Decided by the owner on 2
December 2026, with the two selects.)

**By the flows of Playwright**, on the built site, in both languages and
the three engines, with axe on each state:
- choosing the breed "Siamese" sets "seal point" in Colour and shows a/a at A,
  c<sup>s</sup>/c<sup>s</sup> at C, o and Y at O, the line of section 5,
  and announces `breeds.announce.chosen`;
- a press of B's first toggle sets the menu to "No breed", and the announcement ends with `breeds.announce.left`;
  choosing the Siamese again gives B/B back; choosing "chocolate point"
  in Colour gives b/b at B and the line of section 5;
- the Siamese, then "No breed": the editor keeps the Siamese's
  genotype, and `breeds.announce.none` is announced;
- the Tab key reaches Breed after the L row's info button, then Colour;
- an arrow key on the focused, closed Breed chooses the next breed: in
  Chromium and Firefox on Linux, which is what GitHub's runners are;
  the check is skipped on macOS, where the arrow opens the list in
  every engine, and in WebKit;
- the Turkish Van shows the row of four other cats, once that branch is
  in;
- at 320 px nothing scrolls sideways, Colour is under Breed, each is at
  least 44 px high, its computed text is at least 16 px, and with the
  editor scrolled the focus reaching Breed leaves it below the picture
  of the cat.

And it is seen in a running browser, as CLAUDE.md asks: a pointed, a
ticked, a white and an S entry, at 320 and 1200 px, in
both languages and both themes; the open list in Safari and on a
phone's picker, if a phone is at hand, or else WebKit at 375 px, which
shows the closed menu only.

## 8. The download

The builder's first load grows by `presets.json`, `breeds.json` and the
code of the two selects, its button and its line. The sizes below are
estimates, made before any file exists, from the files as this spec
describes them: `presets.json` holds 69 entries of about 330 characters,
about 23 KB, and `breeds.json` 30 breed names, about 45 variety names,
18 notes and the line's texts in two languages, about 16 KB. JSON that
repeats the same keys shrinks about tenfold under gzip, and prose about
threefold, so `presets.json` would be about 2 KB gzipped and
`breeds.json` 5 to 6 KB; the code, by comparison with the editor's
smaller parts, under 2 KB. About 9 KB gzipped in all, of the 21.4 KB
left in the budget of 200 KB (`docs/architecture.md`, section 14),
beside the under 1 KB of the row of four other cats. The build measures
them, by Vite's count, and the figure goes into section 14 of the
architecture. Over 11 KB, the notes move to a file loaded when the menu
is first used, and that comes back to the owner.

**Measured, and decided by the owner on 2 December 2026.** The menu
added 11.89 KB gzipped to the builder's first load, over the 11 KB
above. The owner chose to load part of it only when the menu is first
used:
- **In the first download** stay the names of the breeds and of their
  varieties, with the list of each breed's varieties, since a select
  needs its options; the labels, the ratings and the forms of the line.
  The list is `src/data/breedList.json`, a breed's id and its varieties'
  ids in the order of `presets.json`, which a data test holds equal to
  it.
- **Loaded later**, fetched as two files of the build when the code asks
  for them: `presets.json`, with the genotypes, and the notes and the
  text of "What does this mean?", in `src/data/i18n/breedNotes.json`.
  Fetched, not imported as a script: a browser keeps a failed dynamic
  import of a script and never tries it again, which the flow of a
  failed download showed in Chromium and WebKit on 2 December 2026. The
  files are read from `unknown` and checked on arrival.
- The import starts on the first focus or press of Breed, or of Colour,
  so that it has usually arrived by the time a breed is chosen.
- A failed download is not kept: the next focus or press tries again.

Measured on 2 December 2026, on a clean build: the builder's first load
is 190.10 KB gzipped, 9.43 KB more than before the menu; the two files
fetched later are 2.23 KB (`presets.json`) and 3.25 KB
(`breedNotes.json`) gzipped.

The figures measured go into section 14 of the architecture.

## 9. Open points

None. What the draft left open is decided: the hidden T of four breeds
(section 1, decision 5), and the name of c<sup>b</sup>, which the gene
pages change on their branch, merged before this one.

## 10. Other documents

Changed with the draft: [`docs/use-cases.md`](../../use-cases.md) gains
B8. When this spec is approved, these change with it, and none changes
a layer or an interface between layers:
- `docs/architecture.md`, section 11, invariant 3, whose list of what the
  page holds gains the chosen entry (and gained the cat before, which
  decision 10 took out again), as the row of
  four other cats makes its seed the five seeds; the invariant itself
  holds; section 6, the row of `presets.json`: "the breeds", read by its
  own reader in the core; section 14, the measured download;
- `genotype-editor.md`, section 6, "presets … a control beside the
  editor": a pointer to this spec;
- `screen.md`: the parts it is made of, the states, the keyboard order
  (the menu after the editor), section 5's controls that
  keep the picture's scroll margin, and section 8, where presets are
  "not in this spec";
- `.claude/skills/coding/react.md`, the table of widgets: a preset is a
  native select, for the reason of decision 6.

## 11. Not in this spec

- **The link of piece 3**: whether it carries the chosen entry, so that
  a teacher's link opens with "Siamese, seal point" shown, or only the
  genotype, which would open with "No breed". The full id of an entry
  is kept stable for it.
- **The cross**: whether each parent's editor gets a menu, and what a
  female parent does with the XY entries.
- **The teaching cases** of the domain spec, which `presets.json` may
  hold later beside the breeds.
- The varieties and breeds left out in section 2.
