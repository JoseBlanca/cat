# Cat Coat Genetics — Spec for an Interactive JS App

Dec 1, 2026 · Jose

## Purpose and scope

The app lets a user pick alleles at about ten classical cat coat loci, see the resulting cat drawn live, and cross two parents to see offspring ratios. It is a static, client-side JS app for genetics outreach and teaching; there is no backend.

Design principles:

- **Deterministic genetics, stochastic drawing.** Genotype → phenotype is a pure function. Only patch placement (tortie, white) uses a seeded RNG, with a re-roll button.
- **Epistasis is explicit.** The phenotype is resolved by an ordered chain of rules (section 4). Show that chain in the UI: it is the main teaching payload.
- **Honest about knowledge gaps.** Each locus carries a status badge: gene + variant known, gene known, or mapped only / unknown.
- **Mendelian core only.** Polygenic modifiers are either excluded or shown as clearly labelled sliders, never as single genes.
- **Stylised, not realistic.** A flat-illustration cat recolours cleanly and reads better than a realistic one.

In scope for v1: O, A, B, C, D, I, T (Mc), Ti, Sp-modifier (simplified), W, S, L, and sex. Out of scope: breed-specific loci (amber, russet, charcoal), coat texture (rex, hairless), structure (fold, Manx, polydactyly). These can be added later using the same data model.

## Biological background

Every cat colour is a mix of two pigments, eumelanin (black/brown) and phaeomelanin (red/yellow), plus where and how densely they are deposited. The app's data model mirrors this: one dark-pigment colour, one light-pigment colour, and masks that decide where each appears.

- **Pigment switch.** Melanocytes make eumelanin when MC1R is signalling and phaeomelanin when it is not. Agouti signalling protein (ASIP) blocks MC1R, so it pushes cells toward phaeomelanin.
- **Banded hairs.** In an agouti (A/-) cat, ASIP is switched on briefly during hair growth. Each hair gets a yellow band between dark tip and base. This is the "ticked" ground colour of a wild-type tabby.
- **Tabby pattern.** Pattern genes (Tabby, Ticked) set up, before birth, which skin regions make solid dark hairs (the stripes) and which make banded hairs (the background). Kaelin et al. showed this pre-pattern exists in fetal skin before hair follicles form.
- **Non-agouti (a/a).** ASIP is broken, so every hair is fully dark. The tabby pattern is still encoded but invisible, apart from faint "ghost stripes" in some kittens.
- **Orange.** The O allele forces phaeomelanin regardless of ASIP or MC1R, by acting downstream of MC1R. That is why orange cats always show tabby markings: the pattern difference survives as darker vs lighter red.
- **Modifiers of the pigment itself.** B changes eumelanin chemistry (black → chocolate → cinnamon), D clumps pigment granules (dilution), C lowers tyrosinase activity (colourpoint, albino), I removes phaeomelanin from the hair (silver).
- **No pigment cells.** W and S act earlier: KIT mutations stop melanocytes from reaching some or all of the skin. No melanocytes means white, whatever the other loci say.

## Locus reference

All v1 loci have well-established Mendelian behaviour; all but Inhibitor and the spotting modifier also have a known gene. Alleles are listed in dominance order; "+" marks wild type.

| Locus | Alleles (dominance) | Inheritance | Gene | Causal variant | Phenotypic effect | Status |
| --- | --- | --- | --- | --- | --- | --- |
| O (Orange) | O, o+ | X-linked; O/o females mosaic | ARHGAP36 | 5.1 kb deletion in intron 1, raises expression in melanocytes | Phaeomelanin only (red/cream); tortie in O/o females | Gene + variant (2025) |
| A (Agouti) | A+ > a | Autosomal recessive (a) | ASIP | a: c.122_123delCA (frameshift) | a/a: solid, tabby hidden except on orange | Gene + variant |
| B (Brown) | B+ > b > b^l | Allelic series, recessive | TYRP1 | b: c.1261+5G>A splice (+ linked c.8C>G); b^l: c.298C>T (R100*) | Black → chocolate → cinnamon (eumelanin only) | Gene + variant |
| C (Colour) | C+ > c^b = c^s > c | Allelic series; c^b/c^s codominant | TYR | c^b: G227W; c^s: G301R; c: c.975delC | Burmese (sepia), mink, Siamese point, albino; temperature-sensitive | Gene + variant |
| D (Dilute) | D+ > d | Autosomal recessive | MLPH | c.83delT | Black → blue, chocolate → lilac, cinnamon → fawn, red → cream | Gene + variant |
| I (Inhibitor) | I > i+ | Autosomal dominant | Unknown (mapped to chr D2, 3.3 Mb) | Not published; a commercial test exists | Removes phaeomelanin from hair: silver tabby, smoke | Mapped only |
| T (Tabby) | T^M+ > t^b | Autosomal recessive (t^b) | LVRN (Taqpep) | Several loss-of-function alleles | Mackerel stripes vs blotched (classic) | Gene + variants |
| Ti (Ticked) | Ti^A > Ti+ | Semidominant; epistatic to T | DKK4 | Loss-of-function missense alleles | Ti^A/Ti^A: no body markings; Ti^A/+: faint residual bars | Gene + variants |
| Sp (Spotted) | Sp > sp+ (assumed) | Modifier of mackerel, unclear | Unknown | — | Breaks mackerel stripes into spots | Mapped only, possibly polygenic |
| W (Dominant white) | W > w+ | Autosomal dominant, epistatic to all | KIT | 617 bp FERV1 LTR insertion, intron 1 | All white; incomplete penetrance for blue eyes and deafness | Gene + variant |
| S (White spotting) | S > s+ | Incomplete dominance, variable expressivity | KIT (allelic to W) | Full-length 7,125 bp FERV1 insertion, intron 1 | S/s: ~0–50% white (bicolour); S/S: ~50–100% (van, harlequin) | Gene + variant |
| L (Long hair) | L+ > l | Autosomal recessive | FGF5 | Four loss-of-function alleles, all recessive and interchangeable | Long coat | Gene + variants |

Modelling notes:

- **W and S are alleles of one KIT locus** (W > S > w+). For the UI, treat them as one locus with three alleles. Keep the classical two-locus view in the help text, since most breeder material uses it.
- **Gloving** (Birman white feet, KIT c.1035_1036delinsCA) is a third KIT allele. Leave it out of v1 or add it as a fourth allele at the same locus.
- **The Burmese breed is fixed for Ti^A.** Useful for a "breed presets" feature.

## Genotype-to-phenotype resolution

The phenotype is a pure function `resolve(genotype, sex) → phenotype`, evaluated as an ordered chain. Each step either ends the chain (full masking) or adds a property. Expose the chain in the UI as "why does my cat look like this?".

1. **KIT (W/S/w+).** Any W allele → all-white cat; stop. Draw eye colour from a small random draw (blue, odd-eyed, gold) and add a deafness note.
2. **C = c/c (albino).** White coat, pale blue eyes; stop.
3. **Orange (needs sex).** Males: one allele, either all-orange or no orange. Females: O/O all orange, o/o none, O/o tortoiseshell (two pigment fields, see section 7).
4. **Pigment colours.** B and D choose the eumelanin colour; D alone chooses the phaeomelanin colour (red or cream). Look up hex values in section 5.
5. **Agouti.** A/- → eumelanin areas show the tabby pattern; a/a → eumelanin areas are solid. Orange areas always show the pattern, at lower contrast when a/a.
6. **Pattern.** Ti^A/Ti^A → ticked; Ti^A/+ → ticked with residual leg, tail and face bars; otherwise T decides mackerel vs blotched, and Sp converts mackerel to spotted.
7. **Inhibitor.** I/- with A/- → silver (pattern dark on near-white ground). I/- with a/a → smoke (white hair base, dark tips). I/- on orange → cameo.
8. **Colourpoint (C).** c^s/c^s → Siamese point; c^b/c^b → sepia; c^b/c^s → mink. Applied as a temperature gradient over everything above; eye colour blue (point), aqua (mink), gold (sepia).
9. **White spotting (S).** S/s+ → low-to-medium white; S/S → high white. Applied last as an overlay.
10. **Hair length (L).** l/l → long-hair outline and texture.

```js
function resolve(g, sex) {
  const p = { steps: [] };
  if (g.KIT.includes('W')) return white(p, 'dominant white (KIT)');
  if (both(g.C, 'c'))      return white(p, 'albino (TYR)');

  p.orange = orangeState(g.O, sex);          // 'none' | 'full' | 'tortie'
  p.eu     = EUMELANIN[bKey(g.B)][dil(g.D)]; // section 5
  p.phaeo  = PHAEOMELANIN[dil(g.D)];
  p.agouti = g.A.includes('A');
  p.pattern = patternOf(g.Ti, g.T, g.Sp);    // ticked | mackerel | blotched | spotted
  p.silver = g.I.includes('I');
  p.point  = pointOf(g.C);                   // full | sepia | mink | point
  p.white  = whiteGrade(g.KIT);              // 0 | 'low' | 'high' (stochastic extent)
  p.longhair = both(g.L, 'l');
  return p;
}
```

Keep `resolve` free of drawing code. Unit-test it against the naming table in section 9: every genotype should produce exactly one registry-style name.

## Colour palette

Six eumelanin colours and two phaeomelanin colours cover every non-white cat; everything else is derived by mixing. The hex values below are illustrative starting points chosen for a flat style, not measured fur colours. Tune them by eye against reference photos.

| Genotype | Eumelanin (dense) | Eumelanin (dilute, d/d) |
| --- | --- | --- |
| B/- | Black `#1F1B1A` | Blue `#6F7A86` |
| b/b or b/b^l | Chocolate `#4B2E22` | Lilac `#A8999C` |
| b^l/b^l | Cinnamon `#8A5630` | Fawn `#C7AA92` |

| Genotype | Phaeomelanin |
| --- | --- |
| D/- | Red `#D9822B` |
| d/d | Cream `#EFCF9E` |

Derived colours:

- **Tabby ground (agouti, non-silver).** Banded hairs average to a warm mid-tone. Use a mix of about 35% eumelanin + 65% a warm tan (`#C9A06A`), e.g. brown tabby ground ≈ `#9A7A55`.
- **Orange tabby.** Pattern = red darkened ~25%; ground = red lightened ~15%. For a/a orange, halve the contrast.
- **Silver ground.** Replace the warm tan with near-white `#E4E4E1`; the pattern keeps the full eumelanin colour.
- **Smoke.** Body = eumelanin; undercoat (visible only at the parting, in long hair, or as a lighter base gradient) = white.
- **Cameo (silver on orange).** Ground near-white, pattern = cream-to-red.
- **Colourpoint body.** Mix the base colour toward ivory `#F1E6D3` by k = 0.85 (point), 0.55 (mink), 0.25 (sepia). Points stay at the base colour.
- **Seal.** Under c^s or c^b, black shows as dark brown ("seal", ≈ `#3A2920`) because the TYR enzyme is less active even in cool extremities. Apply this shift to all eumelanin colours under C restriction.
- **Eyes.** Copper/gold (`#C9962E`) default; blue (`#6FA8DC`) for point and some whites; aqua (`#6FB7A8`) for mink; green (`#7FA65A`) is common in silvers. Eye colour is largely polygenic, so present it as a cosmetic choice except where a locus forces it (point, mink, dominant white).

## Rendering

Draw the cat as a stack of SVG layers, each clipped to one body silhouette path, so every locus maps to exactly one layer. Bottom to top:

1. **Silhouette** (`<clipPath>`): one closed path for the body; a second, fluffier path for long hair. Keep the same internal landmarks (ears, legs, tail, face) in both so masks align.
2. **Base fill**: tabby ground colour (agouti), or solid eumelanin (a/a), or phaeomelanin (orange).
3. **Pattern layer**: one SVG per pattern (mackerel, blotched, spotted, ticked-residual), drawn in a single colour and recoloured via `fill` or `currentColor`. Hidden on eumelanin areas when a/a, shown at reduced opacity on orange a/a.
4. **Tortie mask**: a seeded set of blobs; inside them, swap layers 2–3 to the orange version. Two complete sub-stacks clipped by the mask is simpler than per-pixel logic.
5. **Silver/smoke**: silver changes the ground colour (no extra layer); smoke adds a pale radial gradient from the body centre.
6. **Colourpoint gradient**: a mask that is opaque on ears, face mask, paws and tail and fades over the body. Composite the body-mixed colour (section 5) through it. One gradient per point type (strength k).
7. **White spotting**: a seeded mask grown from the belly, chest, paws and muzzle upward (section 7). Painted pure white on top.
8. **Details**: eyes (iris colour from phenotype), nose leather and paw pads, whiskers, outline stroke.

Implementation tips:

- Author the cat and pattern artwork once in Inkscape or Figma, export as SVG with named groups (`#pattern-mackerel`, `#mask-point`), and load them as inline SVG so CSS variables can recolour them.
- Drive all colours through CSS custom properties set from the phenotype object (`--eu`, `--phaeo`, `--ground`, `--eye`). Re-rendering is then just updating variables.
- Nose leather and pads follow pigment: black cats pink-grey to black, orange cats pink, blue cats slate. A small lookup table keyed on the eumelanin colour is enough.
- Export to PNG via `canvas.drawImage` of a serialised SVG, for teachers who want images in slides.

## Stochastic traits

Two traits differ between cats with identical genotypes: tortie patch layout and the amount and placement of white. Both should be drawn from a seeded RNG (e.g. mulberry32), with the seed shown and a re-roll button. The same seed must always give the same cat.

**Tortoiseshell (O/o females).**

- Each patch is a clone of melanocytes whose active X carries either O or o. Patch size depends on how early X-inactivation happened relative to melanoblast proliferation and migration.
- Model it as random blobs (Voronoi cells or noise thresholded at 50%) covering about half the body. Use the seed for both blob positions and the threshold.
- **Calico effect.** With white spotting, the remaining coloured patches are larger and more sharply separated than in a plain tortie. Fewer melanoblasts colonise each region, so each patch comes from fewer clones. In the app: when S is present, lower the blob frequency (bigger patches).

**White spotting (S).**

- Breeders grade white on a 1–10 scale, from a few white hairs (1) to almost all white (10). Heterozygotes S/s+ usually fall at the low end (roughly grades 1–5, under half white: "bicolour" or "mitted"). Homozygotes S/S fall at the high end (roughly 5–10: van, harlequin).
- White starts from the regions melanoblasts reach last: belly, chest, paws, chin, muzzle, then legs and flanks. The head top and tail are last to go white, which is why a van cat keeps colour only there.
- Model: a fixed "whiteness priority" map over the silhouette (a grayscale image, low values on belly/paws, high on head top/tail). Draw a grade from the genotype's range, convert it to a threshold, and paint white where the map is below it. Add low-amplitude noise from the seed for irregular edges.
- The ranges overlap and grades depend on other genes too. Show a short note that the grade is not exactly predictable from genotype.

## Polygenic and unresolved traits

These traits are real and visible but are not single classical loci, or their genetics is only partly solved. Recommendation per trait:

| Trait | What is known | Recommendation for v1 |
| --- | --- | --- |
| Wide band (shaded, chinchilla, golden) | Width of the yellow band on agouti hairs. Classically treated as polygenic ("Wb"). Recessive CORIN alleles now explain golden in some breeds: Siberian sunshine (c.2383C>T) and extreme sunshine (c.839G>A), British copper (c.2425C>T). Persian chinchilla/shaded remains unexplained. | Optional slider "band width (polygenic)". Optionally a breed-specific CORIN allele later. Chinchilla = silver + wide band; golden = wide band without silver. |
| Spotted tabby | At least one modifier locus breaks mackerel into spots; gene unknown, may be several loci. | Keep as a simple Sp toggle, flagged "mapped/unknown". |
| Rufism | Warmth of orange and tabby ground tones. Polygenic, no gene. | Leave out, or a cosmetic "warmth" slider. |
| Amount of white within a genotype | Grade varies widely within S/s and S/S (section 7). | Handled by the stochastic grade. |
| Eye colour (non-point) | Copper to green continuum, polygenic. | Cosmetic selector. |
| Dilute modifier (caramel, apricot) | Proposed dominant modifier of dilutes; no confirmed gene, evidence weak. | Leave out. |
| Tarnish in silvers | Residual yellow in silver cats; polygenic. | Leave out. |

Also out of scope, but worth a "more genes" panel later: amber and russet (MC1R), charcoal (Bengal, an ASIP allele from the Asian leopard cat), gloving (KIT), and the coat-structure genes (rex, hairless, fold).

## Phenotype naming

Generate a registry-style name from the phenotype object by concatenating parts in a fixed order: **colour · silver/smoke · pattern · point · white**. Registries differ in detail, so show the generated name plus a plain-language gloss ("black with stripes and white paws").

Name parts:

- **Colour.** black, chocolate, cinnamon, blue, lilac, fawn; red, cream. Tabby convention: black agouti is called "brown" (brown tabby), blue agouti stays "blue".
- **Tortie.** "[eu-colour] tortoiseshell"; dilute black tortie is usually "blue-cream". Tortie + agouti = "torbie" (tortie tabby).
- **Silver.** "silver" before the pattern for agouti; "smoke" for a/a; "cameo" for silver on red/cream.
- **Pattern.** mackerel tabby, classic (blotched) tabby, spotted tabby, ticked tabby; nothing for solids.
- **Point.** Siamese: seal point, chocolate point, blue point, lilac point, red (flame) point, cream point, tortie point; tabby points are "lynx point". Mink and sepia: prefix "mink"/"sepia" instead of "point".
- **White.** Low grades "and white" (bicolour); high grades "van" or "harlequin". Tortie + white is "calico" (or "tortoiseshell and white"); dilute calico for blue-cream + white.

| Genotype (sex) | Generated name |
| --- | --- |
| A/a B/B D/d T^M/t^b o (♂) | brown mackerel tabby |
| a/a B/b d/d O/o (♀) | blue-cream |
| a/a B/B D/D O/o S/s (♀) | calico |
| A/A b/b D/d I/i t^b/t^b o (♂) | chocolate silver classic tabby |
| a/a B/B I/i o (♂) | black smoke |
| A/a B/B d/d c^s/c^s o (♂) | blue lynx point |
| a/a B/B c^b/c^s o (♂) | mink (natural/seal mink) |
| O (♂), D/D, A/- or a/a | red tabby (pattern always visible) |
| W/- anything | white |

Keep the naming tables in a JSON file, separate from code, so registry variants (FIFe, TICA, CFA, GCCF) can be swapped in.

## Cross mode

The user picks a father and a mother (genotypes, or a phenotype preset plus "carrier of…" options). The app shows exact expected offspring ratios, split by sex, and a litter of 4–6 randomly drawn kittens rendered with the normal pipeline.

Inheritance rules:

- **Autosomal loci.** Each parent passes one allele at random; loci assort independently. Exact per-locus offspring distribution = 2 × 2 Punnett square.
- **Orange (X-linked).** Sons receive only the mother's X: a son is O or o with the mother's probabilities. Daughters receive the father's X plus one of the mother's. So a red father and a black mother give tortie daughters and black sons. That is the single most useful demonstration in the app.
- **Sex.** 1:1, drawn independently for each kitten.
- **Linkage.** KIT (W/S) and DKK4 (Ti) both lie on chromosome B1. No recombination distance between them is established for teaching purposes; treat them as independent and note this in the help text.

Computing ratios:

1. Compute the offspring genotype distribution at each locus separately (with sex for O).
2. Only loci where the result is not fixed need combining. Most crosses segregate at 2–4 loci, so the full product is small.
3. If the product exceeds ~10⁵ genotype classes, switch to Monte Carlo (10⁵ draws). Report "approximate" in the UI.
4. Map each genotype class through `resolve` and the naming function, then group by name and sex. Stochastic traits (white grade, tortie layout) do not change the name class.
5. Display as a sorted bar chart with fractions (e.g. 3/16) and percentages. Fractions are what students check against their own Punnett squares.

Teaching presets worth shipping: monohybrid recessive (black × black carriers of blue → 3:1), dihybrid (B/b D/d × B/b D/d → 9:3:3:1, black/chocolate/blue/lilac), X-linked (red ♂ × black ♀), allelic series and codominance (Burmese × Siamese → all mink), epistasis (W/w × w/w → 1:1 white, with the hidden colour revealed among the non-white kittens).

## Edge cases and teaching notes

Each of these is both a correctness trap for the code and a good "did you know?" card for the UI.

- **Tortoiseshell males.** Normally impossible, but they exist: XXY (Klinefelter-like) males, chimeras, or somatic mosaics. Offer an optional "XXY" sex choice that resolves like a female for O and is sterile in cross mode.
- **Ghost stripes.** a/a kittens sometimes show faint tabby markings that fade with age. The pattern genes are still there; only ASIP is broken.
- **Red cats always look tabby.** Orange bypasses ASIP, so a/a cannot hide the pattern. A "solid red" show cat is usually a low-contrast ticked tabby.
- **Siamese points are thermometers.** The c^s enzyme works only below body temperature. Kittens are born almost white and darken with age; a shaved patch can regrow darker. Cats living in colder climates are darker overall. Consider a "temperature" slider that shifts the point gradient.
- **Seal is black.** "Seal point" cats are genetically black (B/-); the brown shade comes from C restriction, not B.
- **Dominant white hides everything.** A white cat can carry any colour. Cross mode reveals it in the non-white kittens.
- **White + blue eyes + deafness.** Linked to W through missing melanocytes in the inner ear (stria vascularis). Penetrance is incomplete: not every blue-eyed white cat is deaf. Phrase it carefully.
- **Albino vs dominant white.** Same white coat, different genes (TYR vs KIT) and different mechanisms (pigment cells present but no enzyme, vs no pigment cells).
- **Calico patches are bigger than tortie patches.** White spotting reduces the number of melanoblast clones per region (section 7).
- **Orange is a regulatory mutation.** The ARHGAP36 protein is unchanged; a non-coding deletion switches it on in melanocytes. A clean contrast with dilute (a frameshift in MLPH).
- **Classical genetics without molecules.** Inhibitor has been tested commercially, and bred for, for decades without a published gene. It shows that Mendelian analysis works independently of molecular knowledge.
- **Locus naming.** Old literature uses Ta for ticked as an allele of Tabby. Modern work shows Ti is a separate gene (DKK4) epistatic to Tabby (LVRN). Note the history in the help text, since students will meet both.

## References

Primary papers and databases used for the locus table. OMIA entries are the best place to check variant coordinates before using them in the app.

- Toh et al. 2025. [A deletion at the X-linked ARHGAP36 gene locus is associated with the orange coloration of tortoiseshell and calico cats](https://pubmed.ncbi.nlm.nih.gov/40378840/). Current Biology 35:2816–2825.
- Kaelin et al. 2025, Current Biology (independent orange study): [Stanford Medicine summary](https://med.stanford.edu/news/all-news/2025/05/orange-cats.html).
- Kaelin, McGowan & Barsh 2021. [Developmental genetics of color pattern establishment in cats](https://pmc.ncbi.nlm.nih.gov/articles/PMC8423757). Nature Communications 12:5127 (DKK4, Ticked).
- Eizirik et al. 2010. [Defining and mapping mammalian coat pattern genes](https://pmc.ncbi.nlm.nih.gov/articles/PMC2815922). Genetics 184:267–275 (Tabby, Ticked, spotting modifiers).
- David et al. 2014. [Endogenous retrovirus insertion in the KIT oncogene determines White and White spotting in domestic cats](https://pmc.ncbi.nlm.nih.gov/articles/PMC4199695). G3 4:1881–1891.
- Lyons et al. 2005. [Chocolate coated cats: TYRP1 mutations for brown color](https://pubmed.ncbi.nlm.nih.gov/16104383/). Mammalian Genome 16:356–366.
- Schmidt-Küntzel et al. 2005. [TYR and TYRP1 alleles specify the albino and brown loci](https://nsuworks.nova.edu/cnso_bio_facarticles/535). Journal of Heredity 96:289–301.
- Menotti-Raymond et al. 2009. [Mapping of the domestic cat SILVER coat color locus](https://ncifrederick.cancer.gov/ScientificLibrary/Publication/Approved.aspx?Id=8590). Journal of Heredity 100:S8–S13.
- Beauvois et al. 2021 and Abitbol et al. 2022, CORIN wideband alleles: [OMIA golden entry](https://omia.org/OMIA002159/9685/), [British copper paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC9544971).
- Lyons 2015. [DNA mutations of the cat: the good, the bad and the ugly](https://pmc.ncbi.nlm.nih.gov/articles/PMC11148888). J Feline Med Surg (review of tested variants).
- [UC Davis VGL – Feline coat color](https://vgl.ucdavis.edu/resources/cat-coat-color) (phenotype charts, useful as visual references).
- [University of Missouri – Silver (Inhibitor) test FAQ](https://cvm.missouri.edu/research/feline-genetics-and-comparative-medicine-laboratory/silver-inhibitor-genetic-testing-in-domestic-cat-breeds).
- [OMIA – Online Mendelian Inheritance in Animals](https://omia.org/2853) (dominant white entry; browse from there to every cat locus).
