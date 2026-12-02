# UI spec: the breed menu

The breed menu is a drop-down list under the genotype editor of the coat
builder. Choosing an entry, "Siamese, seal point", sets every locus and
the sex chromosomes to the genotype of that breed and variety, and a
line under the menu says how sure that genotype is. This spec decides
which breeds and varieties the menu offers, with the genotype, the
sources and the certainty of each; the format of the data file that
holds them, `src/data/presets.json`, and its reader in the core; what
the screen shows and says in Spanish and in English; and how it is
tested. It serves use case B8 of [`docs/use-cases.md`](../../use-cases.md),
added with this draft.

State: **draft**, 2 December 2026. Not yet revised by a spec-reviewer or
a first-reader. No code exists.

It reads:
- the research, [`docs/research/cat-coat-genetics-research.md`](../../research/cat-coat-genetics-research.md),
  section 12 (breeds) and the sections it cites, from which every
  genotype below is taken;
- [`docs/architecture.md`](../../architecture.md), section 6, which
  names `presets.json`, "named genotypes … read by the applications
  through the core's reader of genotypes", and section 14, the budget;
- the genotype editor, [`genotype-editor.md`](genotype-editor.md), whose
  `value` the menu sets, and the builder's screen,
  [`docs/specs/apps/builder/screen.md`](../apps/builder/screen.md),
  including its section 9 on the branch `chance-row`, the row of four
  other cats, approved on 2 December 2026 and not yet merged.

The piece fits the architecture as it is: `presets.json` is already one
of its data files, and its reader is a module of the core of the same
kind as the reader of `loci.json`. No design is needed.

A separate file and not an amendment of `genotype-editor.md`: that spec
is 740 lines on the editor's own controls, and the menu is a separate
component with its own data, which sets the editor's `value` from
outside, as that spec's section 6 already foresaw for presets.

Words of the web used here: a **native select** is the drop-down list
the browser itself draws (the HTML element `<select>`), as opposed to
one built from React Aria's components; on a phone it opens the phone's
own picker. An **option group** (`<optgroup>`) is a heading inside its
list that groups the options under it.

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

And four recommendations of the session, which the owner accepted by
default the same day:

5. **The browser's native select**, not React Aria's `Select`. React
   Aria's `Select`, with its list box and popover, was 21.2 KB gzipped of
   the builder's first load when it left the editor on 1 December 2026
   (199.74 KB before, 178.57 KB after, `docs/architecture.md`, section
   14), and the budget has 21.4 KB left. A native select costs no
   library code, and on a phone it opens the phone's own picker, which a
   student already knows how to use. The rule of
   `.claude/skills/coding/react.md` that every widget is React Aria's
   allows a native element "where it is the whole widget", which a
   select is; that file's table, which names `Select` for a preset,
   changes with this piece (section 10).
6. **Any change of an allele or of the sex chromosomes sets the menu
   back to "No breed"**, so that a breed shown in the menu always has
   the genotype shown in the editor.
7. **The Bengal is offered as "brown spotted"**, with a note that its
   rosettes are not drawn: no gene is known for them (Kaelin et al. 2024,
   R47; research 12.9).
8. **A short line under the menu says how sure that entry's genotype
   is**, in the research's words, each claim sourced (section 5).

## 2. The entries

### Which breeds

All 35 breeds and varieties of the research's section 12, but five:

- **Sphynx, Devon Rex, Cornish Rex and Manx**, which the research rates
  "not a preset of the breed": what defines them, a hairless or curly
  coat and the lack of a tail, is outside the site's loci (12.8, 12.9).
- **Japanese Bobtail**, which the research rates an example (the mi-ke):
  the breed is named for its tail, which all 9 genotyped cats carried
  in two copies of the HES7 variant, outside the site's loci (12.7,
  12.9). By decision 4 it goes with the Manx. The mi-ke itself, a calico
  female, O/o with S, can still be made in the editor.

So 30 breeds, counting the Russian once for its blue and its black.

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
and each is one or two presses of a toggle away from an entry: a seal point becomes a red point by O, a seal lynx point by A.

This gives **69 entries**: 3 established, 44 partly established, 11
set by the breed standard alone, and 11 examples (the words of section
12, opening, "How a preset is rated").

### How a locus is marked

Every locus of an entry is one of three kinds, as in the research:
- **measured**: rated "by data", a study of 30 or more cats of the
  breed found 90% or more of them with a genotype that gives this look;
  the entry stores the number of cats;
- **assumed**: the research's asterisk, a choice and not a finding: the
  wild type where nothing is known, one look where the breed allows
  several, or an allele that another locus hides. Decision 3 calls all
  three an assumption;
- **from the standard**: every other locus, the research's "by
  registry", O, I and Sp always among them (research 12.1).

The marks are the research's, with two changes, each a consequence of
its own definitions:
- **A locus a variety names is no longer assumed.** The research's
  seal point has B/B\* because the breed also allows chocolate; in the
  chocolate point entry, b/b follows from the name of the entry, and is
  from the standard. For the same reason the Tonkinese's
  c<sup>b</sup>/c<sup>s</sup>, assumed in the research's one preset "as a
  choice among the three allowed patterns", is from the standard in all
  three Tonkinese entries, since each pattern is its own entry and only
  c<sup>b</sup>/c<sup>s</sup> gives a mink.
- **The Chartreux's KIT is from the standard, not measured.** The
  research rates it "established … at KIT for the absence of W and S;
  registry-defined at w<sup>g</sup>": none of 84 cats carried W or S,
  but 18 were w<sup>g</sup>/w<sup>g</sup>, and 66 of 84 is 79%, under
  the 90% that "measured" means in the line the student reads. The note
  of the entry gives the counts (section 5).

The rating of an entry follows from its marks: **established** when
every locus outside the assumed ones and O, I and Sp is measured;
**partly established** when some are; **set by the standard** when none
is; and **example** where the research says so, whatever the marks.
The data test checks this (section 7).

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
| Colorpoint Shorthair, red point | `O/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | — (2 cats) | standard | R87, R88; 12.2 |
| Himalayan, seal point | `o/Y a/a* B/B* cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wwt/wwt l/l` | — (16 cats) | standard | R87, R88, R13; 12.2 |
| Birman, seal point | `o/Y a/a* B/B* cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wg/wg l/l` | C, KIT, L (174) | established | R87, R88, R89, R13, R17; 12.2 |
| Ragdoll, seal colourpoint | `o/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l` | C (1,115) | partly | R87, R88, R89; 12.2 |
| Neva Masquerade, seal tabby point | `o/Y A/A* B/B cs/cs D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — (23 cats) | standard | R87, R89; 12.2 |
| Burmese, sable | `o/Y a/a B/B* cb/cb D/D* i/i TM/TM* TiA/TiA sp/sp wwt/wwt L/L` | A, KIT, L (113) | partly | R87, R14, R88, R89; 12.3 |
| Tonkinese, natural mink | `o/Y a/a B/B* cb/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | A, KIT (41) | partly | R87, R88, R90, R92; 12.3 |
| Singapura, sepia agouti | `o/Y A/A B/B cb/cb D/D i/i TM/TM* TiA/TiA sp/sp wwt/wwt L/L` | C, A, KIT, L (39) | partly | R87, R14, R88, R89; 12.3 |
| Bombay, black | `o/Y a/a B/B C/C D/D i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | — (4 cats) | standard | R87, R88, R90, R93; 12.3 |
| Chartreux, blue | `o/Y a/a B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | B, C, D, A (84) | partly | R87, R88, R89; 12.4 |
| Russian, blue | as the Chartreux | B, D, A, KIT, L (64) | partly | R87, R88, R89, R91; 12.4 |
| Korat, silver-tipped blue | as the Chartreux | B, C, D, A, KIT, L (51) | established | R87, R88, R89; 12.4 |
| Nebelung, blue | as the Chartreux, with `l/l` | — (1 cat) | standard | R87, R90; 12.4 |
| Havana, chocolate | `o/Y a/a b/b C/C D/D i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L` | B, A, KIT, L (30) | partly | R87, R88, R90; 12.4 |
| British Shorthair, blue | as the Chartreux | — (the 347 cats are of every colour) | standard | R87, R88, R89; 12.4 |
| Abyssinian, ruddy | `o/Y A/A B/B* C/C D/D* i/i tb/tb* TiA/TiA sp/sp wwt/wwt L/L` | C, A, KIT, L (167); Ti (37) | established | R87, R14, R13, R88, R89; 12.5 |
| Somali, ruddy | as the Abyssinian, with `l/l` | C, A, KIT, L (47) | partly | R87, R15, R88; 12.5 |
| Egyptian Mau, silver spotted | `o/Y A/A* B/B C/C D/D I/i TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L` | B, C, KIT, L (55) | partly | R87, R14, R16, R88, R89; 12.6 |
| Ocicat, tawny spotted | `o/Y A/A* B/B* C/C D/D* i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L` | A, L (76); KIT (75) | partly | R87, R14, R88, R89; 12.6 |
| Bengal, brown spotted | `o/Y A/A* B/B C/C* D/D* i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L` | — | example | R87, R14, R46, R47, R88, R89, R90; 12.6 |
| Turkish Van, red van | `O/Y a/a* B/B C/C D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp S/S l/l` | C, KIT, L (40) | partly | R87, R88, R89; 12.7 |
| Turkish Angora, white | `o/Y* A/A* B/B C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* W/wwt l/l` | — | example | R87, R88, R89; 12.7 |
| Oriental Shorthair, ebony | `o/Y* a/a* B/B* C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* L/L` | — | example | R87, R88, R89, R14; 12.8 |
| Persian, black | `o/Y* a/a* B/B* C/C* D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — | example | R87, R88, R89; 12.8 |
| Exotic Shorthair, black | as the Persian, with `L/l*` | — | example | R87, R88; 12.8 |
| Maine Coon, brown classic tabby | `o/Y* A/A* B/B C/C D/D* i/i* tb/tb* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — | example | R87, R88, R89, R23; 12.8 |
| Norwegian Forest Cat, brown mackerel tabby with white | `o/Y* A/A* B/B C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* S/wwt* l/l` | — | example | R87, R88, R89, R21; 12.8 |
| Siberian, brown mackerel tabby | `o/Y* A/A* B/B C/C* D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l` | — | example | R87, R88, R89, R12; 12.8 |

The t<sup>b</sup>/t<sup>b</sup> of the Himalayan, Birman, Abyssinian and
Somali, where T is hidden, is the research's choice from the W841X
frequencies of Kaelin et al. 2012, whose sample sizes were not read
(**Open 1**).

### The varieties

Each is its breed's base entry with the change shown; a locus the
change sets is from the standard (above), and the measured loci are the
base's.

| breed | entry | change | rating |
|---|---|---|---|
| Siamese, Balinese, Himalayan, Birman | chocolate point; blue point; lilac point | `b/b`; `d/d`; `b/b d/d` | as the base, but Birman partly (B, D from the standard) |
| Colorpoint Shorthair | cream point | `d/d` | standard |
| Ragdoll | chocolate, blue and lilac colourpoint | `b/b`; `d/d`; `b/b d/d` | partly |
| Ragdoll | seal mitted; seal bicolour | KIT `S/wwt`; `S/S` | example: the breeders' model (research 12.2, Ragdoll) |
| Neva Masquerade | blue tabby point | `d/d` | standard |
| Burmese | champagne; blue; platinum | `b/b`; `d/d`; `b/b d/d` | partly |
| Tonkinese | natural solid; natural point | `cb/cb`; `cs/cs` | partly |
| Russian | black (GCCF) | `D/D`; D no longer measured | partly |
| Havana | lilac (TICA) | `d/d` | partly |
| Abyssinian, Somali | sorrel; blue; fawn | `bl/bl`; `d/d`; `bl/bl d/d` | partly |
| Egyptian Mau | bronze spotted; smoke | `i/i`; `a/a` | partly |
| Ocicat | chocolate spotted; blue spotted; lavender spotted | `b/b`; `d/d`; `b/b d/d` | partly |
| Turkish Van | cream van | `d/d` | partly |
| Oriental Shorthair | havana | `b/b*` | example |

The names are those the research quotes from the standards: CFA's
sable, champagne, blue and platinum Burmese, natural mink, solid and
point Tonkinese, ruddy and sorrel Abyssinians, tawny and lavender
Ocicats; FIFe's cream (e) for the Van; GCCF's Russian Black; TICA's lilac
Havana. The Abyssinian's sorrel is genetically cinnamon (research,
section 3).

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
  6). The full id is also what a link may carry later (section 11).
- `genotype`: every locus of `loci.ts`, no other key. Each value is two
  allele ids with a slash, in the order the editor will show them; O is
  "x/Y" for XY, "x/x" for XX, "x/x/Y" for XXY.
- `assumed`: the loci marked with an asterisk. `measured`: each measured
  locus with its number of cats. A locus may be in both: the Ocicat's
  A/A is assumed, since A/a looks the same, while 75 of 76 Ocicats carry
  A (research 12.6).
- `rating`: `"established"`, `"partly"`, `"standard"` or `"example"`.
- `notes`: the ids of the notes of section 5 that the line adds.

**The reader**, `src/core/presets.ts`, beside the reader of `loci.json`:

```ts
export type Rating = "established" | "partly" | "standard" | "example";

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
three forms; a locus in `measured` that is O, I or Sp, or with fewer
than 30 cats; a rating that its marks contradict (the rule of section
2), unless it is `example`; an entry with no assumed locus, since the
line names them; two presets with one id. The builder reads it once
when the page loads; a failure is a defect, shown by the error bar
every page has, and cannot reach a user, since the data test of section
7 stops the build first (`docs/architecture.md`, section 6).

## 4. What the screen shows

Under the last block of the editor, Hair, in the genotype's column:

- **The menu**, a native select with a visible label, "Genotype of a
  breed". Its first option is "No breed"; then one option group per
  breed, named by the breed, holding its entries in the order of the
  file. Each option says the breed and the variety, "Siamese, seal
  point", because a closed select shows only the chosen option, without
  its group. The breeds are sorted by their names in the page's
  language, so "Abyssinian" comes first in English and "Abisinio" in
  Spanish.
- **The line** under it: with "No breed", that a breed replaces every
  allele; with an entry, how sure its genotype is (section 5).

**What the page holds.** Beside the genotype, the spare X and the seeds,
the page holds the chosen entry's full id, or none
(`docs/architecture.md`, invariant 3). The menu shows it; it is not
worked out from the genotype, which would be a rule of genetics written
in the screen (invariant 10), and would not tell the Chartreux from the
Korat and the British Blue, which share one genotype.

**Choosing an entry** is one action of the user. It sets the genotype
to the entry's, the spare X to none, and the entry as chosen, and keeps
the seed: with the row of other cats of `screen.md`, section 9 (branch
`chance-row`), it keeps all five seeds, as any change of the genotype
does there, and the row appears or goes by the new genotype. It gives
one new cat and one announcement. The gene panel keeps the locus it
showed, with the new genotype. The focus stays on the menu.

**Any other change of the genotype**, a toggle of an allele or of the
sex chromosomes, sets the chosen entry to none, so the menu shows "No
breed". Choosing the same entry again loads its genotype again, which
undoes those changes. Choosing "No breed" changes nothing but the
menu and its line.

### The states

| state | what the user sees | what they can do |
|---|---|---|
| first open | "No breed", and the line "Choosing a breed replaces every allele and the sex chromosomes." | open the menu |
| an entry chosen | the editor at the entry's genotype, every row; the cat; the line of the entry, with its notes | change an allele; choose another entry |
| an entry that leaves something to chance | the Ragdoll's mitted and bicolour, the Turkish Van and the Norwegian Forest Cat (S), the Turkish Angora (W, eyes not forced): the row of other cats, or the active re-roll button before that branch is merged; the grade note | compare the cats: a Van with less white than a show Van, as its note says |
| masked | the assumed loci that another locus hides: T under a/a or Ti<sup>A</sup>/Ti<sup>A</sup>; every colour locus under the Angora's W. Nothing particular: the line names them as assumed | |
| after a change | "No breed" and the first line again; the announcement says the genotype is no longer the breed's | choose the entry again to go back |
| narrow, 320 px | the menu the width of the column, 44 px high, its text 16 px; a long option, "Colorpoint Shorthair, cream point", may be cut at the edge of the closed select; the line wraps; nothing scrolls sideways | the phone's picker opens |
| the other language | the names in Spanish, sorted in Spanish | |
| error | cannot happen: the data are checked before the build (section 3) | |

The menu offers only XY cats, since every entry is. A female of a breed
is one press of the sex chromosomes away, which gives an O/O or o/o
female with the same autosomes (`withComplement`, `genotype-editor.md`,
section 1).

## 5. Its words

The texts go in a new file, `src/data/i18n/breeds.json`, which only the
builder loads. `{…}` is filled by the screen; an allele or a genotype in
it is drawn by `AlleleSymbol`. The Spanish uses "tú".

**The menu and its line:**

| key | es | en |
|---|---|---|
| `breeds.label` | Genotipo de una raza | Genotype of a breed |
| `breeds.none` | Ninguna raza | No breed |
| `breeds.option` | {breed}, {variety} | {breed}, {variety} |
| `breeds.hint` | Si eliges una raza, cambian todos los alelos y los cromosomas sexuales. | Choosing a breed replaces every allele and the sex chromosomes. |
| `breeds.rating.established` | Establecido | Established |
| `breeds.rating.partly` | Establecido en parte | Partly established |
| `breeds.rating.standard` | Fijado por el estándar de la raza | Set by the breed standard |
| `breeds.rating.example` | Un ejemplo | An example |
| `breeds.line.measured` | {rating}: medido en {groups}, donde el 90 % o más de los gatos genotipados de la raza llevan lo que este aspecto necesita; supuesto en {assumed}; los demás loci siguen el estándar de la raza. | {rating}: measured at {groups}, where 90% or more of the genotyped cats of the breed carry what this look needs; assumed at {assumed}; the other loci follow the breed standard. |
| `breeds.line.group` | {loci} ({n} gatos) | {loci} ({n} cats) |
| `breeds.line.standard` | {rating}, sin medir; supuesto en {assumed}. | {rating}, not measured; assumed at {assumed}. |
| `breeds.line.example` | {rating}: la raza admite muchos colores, y este es uno de ellos; supuesto en {assumed}. | {rating}: the breed allows many colours, and this is one of them; assumed at {assumed}. |
| `breeds.announce.chosen` | {entry}: genotipo cargado. {rating}. {cat} | {entry}: genotype loaded. {rating}. {cat} |
| `breeds.announce.left` | El genotipo ya no es el de la raza elegida. | The genotype is no longer the breed's. |

`.line.measured` serves the established and partly established entries,
`.line.standard` and `.line.example` the others. {groups} joins the
measured loci by their number of cats, "C, A, KIT, L (167 cats) and Ti
(37 cats)"; loci are named by their letters, in the order of the
editor's rows, joined by ", "; groups by " and " / " y ". The number is
written as each language writes it: 1,115 in English, 1115 in Spanish.
{cat} is "The cat changed." or "The cat looks the same.", as for a
toggle. `.announce.left` is added to the announcement of the first
change after an entry was chosen, after {cat}.

So the Siamese, seal point reads: "Partly established: measured at C,
KIT (146 cats), where 90% or more of the genotyped cats of the breed
carry what this look needs; assumed at B, D, T, Ti; the other loci
follow the breed standard." / "Establecido en parte: medido en C, KIT
(146 gatos), donde el 90 % o más de los gatos genotipados de la raza
llevan lo que este aspecto necesita; supuesto en B, D, T, Ti; los demás
loci siguen el estándar de la raza." Its sources are the breed's.

**The notes**, added after the line, each with its sources:

| key | entries | es | en | sources |
|---|---|---|---|---|
| `breeds.note.spots` | Egyptian Mau, Ocicat, Bengal | Las motas las dibuja el locus Sp, cuyo gen no se conoce; el modelo que usa el constructor es una suposición. | The spots are drawn by the Sp locus, whose gene is not known; the builder's model of it is an assumption. | research 10.10, 12.1 |
| `breeds.note.bengal` | Bengal | No se dibujan las rosetas ni el dibujo marmóreo: vienen de variación cuyo gen no se conoce. Este bengalí parece un atigrado moteado. | Rosettes and the marble pattern are not drawn: they come from variation whose gene is not known. This Bengal looks like a spotted tabby. | R47, research 12.6, 12.9 |
| `breeds.note.korat` | Korat | No se dibujan las puntas plateadas del pelo azul del korat: ninguna fuente las liga al locus I ni a otro gen. | The silver tips of the Korat's blue hairs are not drawn: no source ties them to the I locus or to any other gene. | research 12.4, 12.9 |
| `breeds.note.chartreux` | Chartreux | Ninguno de 84 cartujos genotipados llevaba W ni S, pero 18 eran {wgwg} y no tenían guantes; el constructor los dibujaría, así que este cartujo lleva {ww}. No se sabe por qué no los tienen. | None of 84 genotyped Chartreux carried W or S, but 18 were {wgwg} and had no gloves; the builder would draw them, so this Chartreux carries {ww}. Why they have none is not known. | R87, research 12.4 |
| `breeds.note.burmese` | the four Burmese | En Ti el estándar no dice nada: {TiA} es el genotipo de 11 de 13 burmeses genotipados, el más probable, y un pelaje liso no muestra el <en>ticked</en> en ningún caso. | Ti is the exception: no standard sets it; {TiA} is the genotype of 11 of 13 genotyped Burmese, the likelier one, and a solid coat shows no ticking either way. | R14, research 12.3 |
| `breeds.note.ragdollModel` | Ragdoll mitted, bicolour | Que el <en>mitted</en> sea {Sw} y el bicolor {SS} es el modelo de los criadores, no una medida: el 83 % de 1115 ragdolls genotipados llevan S o W en <gene>KIT</gene>, pero el estudio no los separa por dibujo. | That the mitted is {Sw} and the bicolour {SS} is the breeders' model, not a measurement: 83% of 1,115 genotyped Ragdolls carry S or W at <gene>KIT</gene>, but the study does not split them by pattern. | R87, research 12.2 |
| `breeds.note.van` | the two Turkish Van | La prueba no distingue S de W: que estos gatos sean {SS} es lo que sus autores leen en su aspecto. La cantidad de blanco sale del azar y de genes que no modelamos, así que este gato puede tener menos blanco que un van de exposición. | The test cannot tell S from W: that these cats are {SS} is its authors' reading of their look. The amount of white comes from chance and genes we don't model, so this cat may have less white than a show Van. | R87, research 12.7, 4.5 |
| `breeds.note.angora` | Turkish Angora | {W} oculta el color que darían todos los demás loci; solo se ven la longitud del pelo y los ojos. | {W} hides the colour every other locus would give; only the length of the hair and the eyes show. | research 1.2 KIT, 12.7 |

`{wgwg}`, `{ww}`, `{TiA}`, `{Sw}`, `{SS}` and `{W}` are
w<sup>g</sup>/w<sup>g</sup>, w<sup>+</sup>/w<sup>+</sup>,
Ti<sup>A</sup>/Ti<sup>A</sup>, S/w<sup>+</sup>, S/S and W.

**The breeds** (`breeds.breed.<id>`) and **the varieties**
(`breeds.variety.<id>`), names only, which need no source:

| breeds, en / es |
|---|
| Abyssinian / Abisinio; Balinese / Balinés; Bengal / Bengalí; Birman / Sagrado de Birmania; Bombay / Bombay; British Shorthair / Británico de pelo corto; Burmese / Burmés; Chartreux / Cartujo; Colorpoint Shorthair / Colorpoint Shorthair; Egyptian Mau / Mau egipcio; Exotic Shorthair / Exótico de pelo corto; Havana / Havana; Himalayan / Himalayo; Korat / Korat; Maine Coon / Maine Coon; Nebelung / Nebelung; Neva Masquerade / Neva Masquerade; Norwegian Forest Cat / Bosque de Noruega; Ocicat / Ocicat; Oriental Shorthair / Oriental de pelo corto; Persian / Persa; Ragdoll / Ragdoll; Russian / Ruso; Siamese / Siamés; Siberian / Siberiano; Singapura / Singapura; Somali / Somalí; Tonkinese / Tonkinés; Turkish Angora / Angora turco; Turkish Van / Van turco |

| varieties, en / es |
|---|
| seal, chocolate, blue, lilac point / seal point, chocolate point, blue point, lilac point; red, cream point / red point, cream point; seal, chocolate, blue, lilac colourpoint / seal, chocolate, blue, lilac colorpoint; seal mitted / seal mitted; seal bicolour / seal bicolor; seal, blue tabby point / seal tabby point, blue tabby point; sable, champagne, blue, platinum / sable, champagne, azul, platino; natural mink, solid, point / natural mink, natural sólido, natural point; sepia agouti / sepia agutí; black / negro; blue / azul; black (GCCF) / negro (GCCF); silver-tipped blue / azul con puntas plateadas; chocolate / chocolate; lilac (TICA) / lila (TICA); blue (British Blue) / azul (British Blue); ruddy, sorrel, blue, fawn / ruddy, sorrel, azul, fawn; silver, bronze spotted, smoke / plateado moteado, bronce moteado, smoke; tawny, chocolate, blue, lavender spotted / tawny, chocolate, azul, lavender moteado; brown spotted / marrón moteado; red, cream van / van rojo, van crema; white / blanco; ebony, havana / ébano, havana; brown classic tabby / atigrado clásico marrón; brown mackerel tabby (with white) / atigrado rayado marrón (con blanco) |

The breeders' English words kept in Spanish, "seal point", "sable",
"ruddy", "mitted", are those Spanish breeders use. Inside an option
they cannot be marked `<en>` as the rest of the site does: an option
holds plain text only, so a Spanish screen reader reads them with its
Spanish voice. WCAG 3.1.2 exempts such terms of a trade, and the line
under the menu, which is ordinary text, does mark them.

"Burmés" is the breed here, while the editor names c<sup>b</sup>
"sepia (birmano)" (`genotype-editor.md`, section 4), and "Sagrado de
Birmania" is the Birman: a student may read "birmano" as the Birman
(**Open 2**).

## 6. Accessibility

- **Names.** The select is named by its visible label, joined with
  `<label for>`, and described by the line (`aria-describedby`), so a
  screen reader reads how sure the entry is when the focus reaches the
  menu. Each option says its breed, so nothing depends on a screen
  reader reading the option group.
- **Keyboard.** The menu comes after the info button of the L row, the
  last control of the editor, in the order of the page and of the Tab
  key. It is the browser's: on Windows and Linux an arrow key on the
  closed select chooses the next entry at once, so each press is one
  action, one new cat and one announcement, as a press of a toggle is;
  on macOS the arrows open the list. Choosing moves no focus and opens
  no page, so it is a change of content and not of context (WCAG 3.2.2).
- **Announcement**, in the page's status region: `breeds.announce.chosen`,
  "Siamese, seal point: genotype loaded. Partly established. The cat
  changed.", and, with the row of other cats, its "There are now four
  other cats with this genotype." when the row appears. The line is not
  announced; the rating in the announcement says where it stands, and
  the line is read with the menu.
- **Target size** (WCAG 2.5.8): 24 CSS pixels high at least, and 44 on
  a narrow or a touch screen, as the toggles.
- **Text size 16 CSS pixels at least**: Safari on the iPhone zooms the
  page into a select whose text is smaller, and leaves it zoomed.
- **Themes**: the closed select takes the site's colours; its open list
  is the browser's, drawn in the page's theme by `color-scheme`
  (`.claude/skills/coding/css.md`).
- **Colour** carries nothing here.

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
- The marks: every rating agrees with the rule of section 2; no measured
  locus is O, I or Sp, or has fewer than 30 cats; every entry has an
  assumed locus; ids are unique.
- `readPresets` refuses a fixture of each fault of section 3, naming the
  preset and the locus: `ch` at C, an O field `O/o/o`, a missing L, an
  "established" Siamese, a measured I.
- **The look of a few entries**, at `reactionNorm`: the Siamese seal
  point is pointed by TYR and solid (a/a); the Burmese sable sepia; the
  Tonkinese natural mink mink; the Birman gloved; the Abyssinian ruddy
  ticked, with its t<sup>b</sup> hidden; the Turkish Van S/S graded
  white; the Turkish Angora white by W; the Persian long-haired.
- **The line**, a pure function of the preset and the language: the
  Siamese seal point gives the two texts of section 5 exactly; the
  Abyssinian ruddy gives the two groups, "C, A, KIT, L (167 cats) and
  Ti (37 cats)"; the Ragdoll gives "1,115" and "1115"; the Himalayan
  gives `.line.standard`; the Persian `.line.example`; the Burmese sable
  ends with its note.
- **The texts**: every breed, variety and note of `presets.json` has its
  entry in `breeds.json`, in both languages; every note's sources exist
  in `sources.json`.
- **The page's choice**, a pure function: choosing an entry sets the
  genotype, no spare X and the entry, and keeps the seeds; every toggle
  of the editor sets the entry to none; "No breed" leaves the genotype;
  whenever an entry is chosen, its genotype equals the page's.

**In Vitest, under jsdom**, the menu: its label names it; it is
described by the line; the first option is "No breed"; one option group
per breed, each named by the breed; "Abyssinian" first in English and
"Abisinio" first in Spanish.

**By the flows of Playwright**, on the built site, in both languages and
the three engines, with axe:
- choosing "Siamese, seal point" (by `selectOption`) shows a/a at A,
  c<sup>s</sup>/c<sup>s</sup> at C, o and Y at O, the line of section 5,
  and announces `breeds.announce.chosen`;
- a press of B's first toggle sets the menu to "No breed" and the
  announcement ends with `breeds.announce.left`; choosing the Siamese
  again gives B/B back;
- the Tab key reaches the menu after the L row's info button; in
  Chromium and Firefox an arrow key on the focused menu chooses the next
  entry;
- the Turkish Van shows the row of other cats, once that branch is in;
- at 320 px nothing scrolls sideways, the menu is at least 44 px high,
  and its computed text is at least 16 px.

And it is seen in a running browser, as CLAUDE.md asks: a pointed, a
ticked, a white and an S entry, at 320 and 1200 px, in both languages
and both themes; the open list in Safari and on a phone's picker, if a
phone is at hand, or else WebKit at 375 px, which shows the closed menu
only.

## 8. The download

The builder's first load grows by `presets.json`, `breeds.json` and the
code of the menu and its line. Estimated, not measured: `presets.json`
about 23 KB raw, very repetitive, so about 2 KB gzipped; `breeds.json`
about 10 KB raw, 3 to 4 KB gzipped; the code under 1.5 KB. About 7 KB
gzipped in all, of the 21.4 KB left in the budget of 200 KB
(`docs/architecture.md`, section 14), beside the under 1 KB of the row
of other cats. It is measured when built, by Vite's count, and goes into
section 14. Over 9 KB, the notes and the line's texts move to a file
loaded when the menu is first used, and that comes back to the owner.

## 9. Open points

1. **The hidden T of four breeds.** The owner's decision 3 gives a
   locus with no breed data the wild type, T<sup>M</sup>/T<sup>M</sup>.
   The research instead gives t<sup>b</sup>/t<sup>b</sup>, marked as a
   choice, to the Himalayan, the Birman, the Abyssinian and the Somali,
   from the frequency of one t<sup>b</sup> variant in those breeds, 0.77,
   0.71 and 1.0 (the Somali's taken from the Abyssinian), whose sample
   sizes were not read (research 12.2, 12.5, 12.11). T is hidden in all
   four, by a/a or by Ti<sup>A</sup>/Ti<sup>A</sup>, so the cat drawn is
   the same either way; what changes is what a cross of two such cats
   would give, and that the Abyssinian is "a blotched tabby hidden by
   Ticked", which the research calls a good teaching case.
   Decided by the owner on 2 December 2026: the research's t<sup>b</sup>/t<sup>b</sup>, marked
   "from an allele frequency; sample size not read". The Maine Coon's t<sup>b</sup> is not in
   question: it is the classic tabby the entry is named for.
2. **"Birmano" in the editor.** The C locus's c<sup>b</sup> is named
   "sepia (birmano)", and this menu calls the Burmese "Burmés" and the
   Birman "Sagrado de Birmania". Recommended: rename the allele "sepia
   (burmés)", one text of `genetics.json`, so that one breed has one
   name on the page. Settled: the gene pages, approved by the owner on
   2 December 2026, make that change on their branch, which is merged
   before this one.

## 10. Other documents

Changed in this draft: [`docs/use-cases.md`](../../use-cases.md) gains
B8. When this spec is approved, these change with it, and none changes
a layer, an interface between layers or an invariant:
- `genotype-editor.md`, section 6, "presets … a control beside the
  editor": a pointer to this spec;
- `screen.md`: the parts it is made of, the states, the keyboard order
  (the menu after the editor), and section 8, where presets are "not in
  this spec";
- `.claude/skills/coding/react.md`, the table of widgets: a preset is a
  native select, for the reason of decision 5;
- `docs/architecture.md`, section 6, the row of `presets.json`: "the
  breeds", read by its own reader in the core; section 14, the measured
  download.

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
