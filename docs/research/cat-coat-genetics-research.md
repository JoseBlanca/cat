# Cat Coat Genetics: Research Notes Verifying the Spec

Dec 1, 2026 · research pass on `docs/specs/cat-coat-genetics-spec.md` (spec not edited)

Conventions in this document:

- **Confirmed** means the spec statement matches the primary literature or OMIA. **Corrected** means the spec is wrong or incomplete and a fix is given. **Uncertain** means the evidence is weak or conflicting.
- **UNVERIFIED** marks a claim I could not check against a primary source. Treat it as provisional.
- Coordinates are on the current NCBI/Ensembl cat reference **F.catus_Fca126_mat1.0** (GCF_018350175.1) unless they are labelled felCat9 (Felis_catus_9.0). OMIA has lifted all cat variants to Fca126. Variant names follow OMIA's current HGVS form, with the originally published form given where it differs.
- Reference numbers in square brackets, e.g. [R12], point to the reference list at the end.

---

## Executive summary: changes needed to the spec

Each bullet gives what the spec says → what it should say, with the source.

**Locus table**

1. **O (ARHGAP36).** "5.1 kb deletion in intron 1, raises expression in melanocytes" → **Confirmed, with detail to add.** The deletion is 5,076 bp (felCat9 chrX:110,432,079–110,437,154). It removes an ultra-conserved non-coding element in the first intron, between alternative transcription start sites of *ARHGAP36*. It switches on *Arhgap36* in melanocytes, where the gene is normally silent; whole-skin RNA was about 13× higher in orange cats. ARHGAP36 lowers the level of the PKA catalytic subunit, so the defect sits downstream of MC1R and cAMP. It was perfectly concordant in 188 cats, and the data point to a single origin. The 2009 claim of "multiple origins" is superseded. [R1, R2, OMIA 001201-9685]
2. **A (ASIP).** "c.122_123delCA" → keep it as the published name, but add the current HGVS name **c.123_124del, p.(M42Efs\*59)** (OMIA variant 493). [R3, OMIA 000201-9685]
3. **C (TYR), alleles.** "C+ > c^b = c^s > c" with four alleles → **Corrected. Add two alleles:**
   - **c^m (mocha)**: a tandem duplication of TYR exon 2 that gives the in-frame transcript c.820_936delinsAATCTC, p.(I274_L312delinsNL). It is recessive to C, appears codominant with c^b, and appears temperature-sensitive. [R4]
   - **c^2**: a second albino allele, c.1204C>T, p.(R402\*). [R5]
   - Published series: **C > c^b ≥ c^s > c, c^2**, with c^m recessive to C (Imes 2006; Yu 2019). Imes et al. wrote c^b "≥" c^s, not "=".
   - Fix the variant names. c^s is **p.G302R** (c.940G>A as published by Lyons 2005; OMIA now gives c.904G>A); Schmidt-Küntzel 2005 called it G301R. The albino allele c was published as **c.975delC** and is now listed in OMIA as c.939del, p.(S314Pfs\*9). c^b c.679G>T p.(G227W) is confirmed. [R6, R7, R8, OMIA 000202-9685]
   - The classical symbol **c^a ("blue-eyed albino")** has no confirmed molecular counterpart. Both molecular albino alleles are reported from blue-eyed cats, or the eye colour is unreported. Do not invent a c^a ↔ c^2 equivalence (UNVERIFIED).
4. **B (TYRP1).** **Confirmed.** b is c.1261+5G>A (splice), in cis with c.8C>G p.(A3G). b^l is c.298C>T p.(R100\*). The order B > b > b^l matches the palette table (b/b^l = chocolate). [R9, R7, OMIA 001249-9685]
5. **D (MLPH).** **Confirmed:** c.83del, p.(L28Rfs\*12). [R10, OMIA 000031-9685]
6. **I (Inhibitor).** "Unknown (mapped to chr D2, 3.3 Mb)" → **Confirmed as still unpublished** as of the February 2026 review. Add: the mapped interval was 95.87–99.21 Mb on D2 in the old 1.9× assembly, peak LOD 10.5. A Chinese laboratory (Petgeno) announced silver-associated non-coding variants and a commercial test in May 2023, but there is **no peer-reviewed publication**. The University of Missouri reports that some phenotypically silver cats carry neither variant. Keep the badge "mapped only". [R11, R12]
7. **T (Tabby, LVRN).** "Several loss-of-function alleles" → **Confirmed; list them.** The blotched (t^b) alleles are p.(S59\*), p.(D228N) and p.(W841\*). A fourth variant, p.(T139N), is linked to an incompletely penetrant "atypical swirl". OMIA's locus symbol is **Ta** (Ta^b1, Ta^b2, Ta^b3). [R13, OMIA 001429-9685]
8. **Ti (Ticked, DKK4).** "Ti^A > Ti+, semidominant; Burmese fixed for Ti^A" → **Corrected.**
   - There are **two** derived alleles: **p.(C63Y)** c.188G>A, which OMIA calls Ti^A, and **p.(A18V)** c.53C>T, which OMIA calls Ti^CK. Compound heterozygotes are ticked.
   - **The Burmese breed is not fixed.** Of 13 Burmese, 11 were A18V homozygotes, 1 was heterozygous and 1 was homozygous wild type.
   - Ti^A/+ "obscures tabby markings except on the legs and the tail".
   - Mechanistically, Ticked does not mask the pattern. It makes the fetal *Dkk4* pre-pattern domains smaller and more numerous (servaline spotting in Savannahs). [R14, R15, OMIA 001484-9685]
9. **Sp (spotted).** **Confirmed as unknown.** Eizirik 2010 says "one or more additional loci act as modifiers and create a spotted coat by altering mackerel stripes". No gene had been published by 2026. [R16]
10. **W (KIT).** "617 bp FERV1 LTR insertion" → the paper says a **623 bp** insertion; OMIA lists it as insN[617] at NC_058371.1:g.161388687_161388688. Quote "≈620 bp solo LTR (623 bp in David et al. 2014)". The reason for the 6 bp difference (target-site duplication?) is UNVERIFIED. [R17, OMIA 000209-9685]
11. **S (KIT).** 7,125 bp full-length FERV1 in intron 1 → **Confirmed.** The order **W > S > w+** is stated by David et al. 2014. **Corrected:** the grade ranges ("S/s 0–50%, S/S 50–100%") are breeder hypothesis, not data. Pedigree data from about 45,000 Siberians show wide overlap between the presumed genotypes (section 4). Show the ranges as overlapping distributions. [R17, R18]
12. **KIT allelic series.** Add **w^sal ("salmiak")**, a recessive allele: a ≈95 kb deletion about 65 kb downstream of KIT (Finland, 2024). Gloving **w^g** is recessive, c.1035_1036delinsCA, p.(E345_H346delinsDN). For the UI: W > S > w+ > w^g; w^sal recessive to w+. The relation of S to w^g and w^sal has not been formally tested (UNVERIFIED; S is presumably dominant to both). [R19, R20, OMIA 001580-9685, OMIA 001737-9685]
13. **L (FGF5).** "Four loss-of-function alleles" → **Corrected: five.**
    - M1 c.356_357insT (Ragdoll)
    - M2 c.406C>T p.(R136\*) (Norwegian Forest)
    - M3 c.474del
    - M4 c.475A>C p.(T159P); M3 and M4 often occur together on one haplotype
    - **M5 c.577G>A p.(A193T)** (Maine Coon, 2021)

    All are recessive and interchangeable in compound heterozygotes. [R21, R22, R23, OMIA 000439-9685]

**Linkage (cross mode)**

14. "KIT and DKK4 both on B1 … treat as independent" → **Corrected.**
    - DKK4 (B1: 40.4 Mb) and KIT (B1: 161.3 Mb) are about 121 Mb apart, roughly 180 cM. They are effectively unlinked.
    - The real v1 linkage is **KIT–FGF5** (FGF5 at B1: 139.6 Mb; about 22 Mb, about 33 cM, recombination fraction r ≈ 0.24–0.29). W/S and long hair can show coupling or repulsion effects in crosses.
    - For the extended panel, **KIT–CORIN** is about 3.5 Mb apart (about 5 cM), and **HR–DKK4** about 4.5 Mb (about 7 cM). See section 6. [NCBI Gene; R24]

**Resolution chain**

15. **Step 1 (W) "eye colour from a random draw".** → Eye colour is not independent of genotype.
    - W/W cats had 77× the odds of blue irises of other genotypes; W/w+ cats had an odds ratio of 4.7 [R17].
    - **W plus c^s/c^s always gives blue eyes.** This is the basis of the "Foreign White" variety (registry detail UNVERIFIED in current GCCF and FIFe standards).
    - W plus c/c gives albino eyes.
    - Resolve TYR-driven eye colour before the KIT stop.
16. **Step 7 (Inhibitor on orange = "cameo").** → Depends on ASIP. O + I + A/- is a red silver tabby (cameo tabby). O + I + a/a is a red smoke. They look alike, but registries name them differently. Torties with I are "smoke tortie" or "silver torbie".
17. **Step 8 (colourpoint).** → Needs a full TYR genotype table, including c^b/c, c^s/c and c^m (section 2). The "seal" shift is real, but under c^b black is named **sable** (CFA) or **brown** (FIFe, GCCF), and under c^b/c^s it is **natural** mink.
18. **Edge-case cards.**
    - "Solid red show cats are usually ticked" is UNVERIFIED; replace it with "solid reds are a/a cats selected for low-contrast markings".
    - "a/a reds have lower contrast" is breeder lore; no primary data found.
    - "Calico patches are bigger because of fewer clones" is a plausible, widely repeated explanation; no primary quantitative study found (UNVERIFIED).
    - Tortoiseshell males are **not always sterile**: XX/XY chimeras can be fertile. Only XXY males are expected to be sterile. [R25, R26, R27]
    - The deafness card can cite quantitative data (section 4).

**Naming**

19. **Phenotype names.**
    - "brown tabby" is CFA, TICA and GCCF usage; FIFe EMS writes black tabby (`n 2x`).
    - "lynx point" is CFA's term in the **Colorpoint Shorthair** breed; FIFe, GCCF and most others say "tabby point". CFA does not register red, cream, tortie or lynx points as Siamese.
    - "flame point" is Himalayan/Persian and Birman usage, "red point" elsewhere.
    - Burmese colours in CFA are sable, champagne, blue and platinum, versus brown, chocolate, blue and lilac in FIFe and GCCF.
    - The Abyssinian "sorrel" (FIFe `o`), formerly "red" in CFA and now listed as cinnamon in CFA, is genetically **cinnamon (b^l/b^l)**, not orange.
    - Add FIFe EMS codes as a second, systematic naming output (section 3).

**Extended loci and newer discoveries (since 2020)**

20. Add to the "more genes" list (section 5):
    - copal (MC1R, Kurilian Bobtail, 2019)
    - glitter (FGFR2 LTR insertion, Bengal, 2024)
    - salmiak (KIT region, 2024)
    - dominant blue eyes (PAX3, several alleles 2024–2026, pleiotropic with deafness and white spotting)
    - Lykoi roan/hypotrichia (HR, 2020)
    - Ural Rex (LIPH, 2020)
    - Japanese Bobtail (HES7)
    - The 2025 FIFe recognition of the corin ("u") code.

---

## 1. Locus-by-locus verification

### 1.1 Summary table (corrected)

| Locus | Alleles (dominance) | Gene (chr: Mb, Fca126) | Causal variant(s), current HGVS (published name) | Status | Verdict | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| O | O, o+ (X-linked; O/o mosaic) | ARHGAP36 (X: 107.7) | 5,076 bp intronic deletion (felCat9 chrX:110,432,079–110,437,154); Toh: "5.1 kb"; Kaelin: "5 kb" | Gene + variant (2025) | Confirmed + detail | 001201-9685 |
| A | A+ > a | ASIP (A3: 24.8–25.0) | a: c.123_124del, p.(M42Efs\*59) (pub. c.122_123delCA) | Gene + variant | Confirmed, renumbered | 000201-9685 |
| B | B+ > b > b^l | TYRP1 (D4: 38.1) | b: c.1261+5G>A (+ cis c.8C>G p.A3G); b^l: c.298C>T p.(R100\*) | Gene + variant | Confirmed | 001249-9685 |
| C | C+ > c^b ≥ c^s > c, c^2; c^m recessive to C, ≈ codominant with c^b | TYR (D1: 43.9–44.0) | c^b c.679G>T p.(G227W); c^s c.940G>A p.(G302R) (OMIA c.904G>A; also called G301R); c^m exon-2 dup → c.820_936delinsAATCTC; c c.975delC (OMIA c.939del); c^2 c.1204C>T p.(R402\*) | Gene + variants | **Corrected (2 alleles added)** | 000202-9685 |
| D | D+ > d | MLPH (C1: 218.2) | c.83del, p.(L28Rfs\*12) | Gene + variant | Confirmed | 000031-9685 |
| I | I > i+ | unknown; D2 interval (95.87–99.21 Mb, old assembly) | Unpublished; commercial test (Petgeno 2023) incomplete | Mapped only | Confirmed (no change) | none |
| T (Ta) | T^M+ > t^b | LVRN/Taqpep (A1: 94.5) | t^b: p.(S59\*), p.(D228N), p.(W841\*); T139N "atypical swirl" | Gene + variants | Confirmed, alleles named | 001429-9685 |
| Ti | Ti^A ≈ Ti^CK > Ti+ (semidominant) | DKK4 (B1: 40.4) | p.(C63Y) c.188G>A (OMIA Ti^A); p.(A18V) c.53C>T (OMIA Ti^CK) | Gene + variants | **Corrected (two alleles; Burmese not fixed)** | 001484-9685 |
| Sp | unknown | unknown | none | Mapped/unknown | Confirmed | none |
| KIT | W > S > w+ > w^g; w^sal recessive | KIT (B1: 161.3) | W: ≈620 bp FERV1 LTR, intron 1 (623 bp in paper; OMIA insN[617]); S: 7,125 bp FERV1, same site; w^g: c.1035_1036delinsCA; w^sal: ≈95 kb deletion ≈65 kb downstream | Gene + variants | **Corrected (size, w^sal)** | 000209, 001737, 001580 |
| L | L+ > l (5 alleles) | FGF5 (B1: 139.6) | M1 c.356_357insT; M2 c.406C>T p.(R136\*); M3 c.474del; M4 c.475A>C p.(T159P); M5 c.577G>A p.(A193T) | Gene + variants | **Corrected (5, not 4)** | 000439-9685 |

### 1.2 Notes per locus

**O (Orange), ARHGAP36.** Two independent papers appeared in the same issue of *Current Biology* (23 June 2025).

- Toh et al. [R1] report "a 5.1-kilobase (kb) deletion within an intron of the X-linked ARHGAP36 gene". It is "closely and exclusively associated with orange coloration" and removes "a highly conserved putative regulatory element". They found the gene subject to X-inactivation, with CpG-island methylation consistent with random XCI in female cats. The deletion "seems widespread … suggesting a single origin". OMIA places it "within the first intron" and gives Toh's coordinates on the AnAms1.0 assembly.
- Kaelin et al. [R2] report a 5,076 bp deletion between alternative transcription start sites, spanning an ultra-conserved mammalian element. It was perfectly concordant in 188 additional cats (145 orange: del/Y or del/del; 6 tortie/calico: +/del; 37 non-orange: +/Y or +/+). It causes ectopic, melanocyte-specific *Arhgap36* expression (skin RNA about 13× higher). ARHGAP36 lowers PKA catalytic subunit levels; MC1R and cAMP are intact. Orange is therefore downstream of Mc1r and epistatic to ASIP and MC1R. Other findings:
  - Single origin estimated at more than 900 years ago.
  - The deletion sits in a 7.9 Mb recombination desert on the X.
  - Orange cats show lentigo (black freckles on lips and nose).
  - Tabby markings survive in orange cats. The authors propose that Edn3 signalling raises melanogenic activity through PKC, independently of PKA.
- Nothing newer than these two papers was found up to December 2026, apart from OMIA curation. The bioRxiv preprint of Kaelin et al. (November 2024) is superseded.
- Teaching note: the 2009 linkage paper [R28] suggested "multiple origins" of orange. The 2025 haplotype data point to a single origin. This is a good example of science revising itself.

**A (Agouti), ASIP.** The a allele is a 2 bp deletion causing a frameshift [R3]. Charcoal (Bengal) is a leopard-cat ASIP haplotype (section 5).

**B (Brown), TYRP1.** Lyons et al. 2005 [R9] and Schmidt-Küntzel et al. 2005 [R7] identified the variants independently. b is a splice-donor variant (c.1261+5G>A); Schmidt-Küntzel showed that it causes a 51–54 nt insertion in the transcript. It travels with c.8C>G. b^l (cinnamon) is a nonsense variant, R100\*. The dominance B > b > b^l is classical and consistent with the molecular data: b is hypomorphic, b^l a null. So b/b^l looks chocolate. **Confirmed.**

**C (Colour), TYR.**

- Imes et al. 2006 [R8] give the series "C > c^b ≥ c^s > c". The albino cats in their pedigree had blue eyes and a reddish tapetal reflex; they suggest the classical "red-eyed albino" report may be a misreading.
- Yu, Grahn & Lyons 2019 [R4] describe **mocha** in Thai-line Burmese. It is a 163 bp duplication in exon 2 / intron 2 that yields an in-frame 111 bp (37 amino acid) deletion. Their updated series is "C > c^b = c^s > c, c^2", with c^m recessive to C. c^b/c^m kittens were lighter, "suggesting that the allele is temperature-sensitive and co-dominant with the Burmese (c^b) allele". Mocha cats have aqua eyes and pink nose leather (from the abstract and OMIA). The exact genotype → phenotype table for c^m/c^s and c^m/c^m is not fully described in the abstract (partly UNVERIFIED).
- Abitbol et al. 2017 [R5] report the second albino allele, c^2, p.(R402\*), in a domestic shorthair. The eye colour of that cat is not stated in the sources I could read (UNVERIFIED).
- Recommendation: the app's C locus should offer C, c^b, c^s, c^m (optional) and c. Treat c^2 as an alias of c (both null).

**D (Dilute), MLPH.** Ishida et al. 2006 [R10]. **Confirmed.**

**I (Inhibitor/silver).**

- Menotti-Raymond et al. 2009 [R11] mapped it to a 3.3 Mb region on D2 (95.87–99.21 Mb in the 2009 assembly; peak LOD 10.5 at θ = 0). The region is syntenic to human chr10:118.58–121.85 Mb. *SILV/PMEL* was excluded.
- They note a greater effect on phaeomelanin than on eumelanin. This fits silver ground (the yellow band is removed) and the very pale cameo.
- The 2026 Siberian review [R12] states: "In May 2023, the Chinese laboratory Petgeno reported the identification of mutations associated with silver and developed a test … However, a subset of phenotypically silver cats did not carry the identified mutations." No peer-reviewed paper was found in PubMed (searched December 2026).
- The review also says that an I/I versus I/i dosage effect "has not been substantiated".
- Status: **mapped only**, unchanged.

**T (Tabby), LVRN (Taqpep).** Kaelin et al. 2012 [R13] (*Science*) report:

- Three blotched alleles: S59\*, D228N and W841\*.
- T139N, linked to an atypical swirled pattern with incomplete penetrance.
- Edn3 expression in dark-marking regions (the pigment-type "readout" of the pre-pattern).
- The king cheetah pattern is a *Taqpep* frameshift in cheetahs, a nice cross-species teaching example.

Classical work (Robinson) treated Abyssinian (T^a), Spotted (T^s), Mackerel (T^M) and Blotched (t^b) as one allelic series. Eizirik 2010 [R16] split them into Tabby (A1), Ticked (B1) and at least one spotting modifier. **Confirmed.**

**Ti (Ticked), DKK4.**

- Lyons et al. 2021 [R15] found the two DKK4 variants independently in 99 Lives data: C63Y (common) and A18V (less common).
- Kaelin et al. 2021 [R14] showed that both are loss-of-function. C63Y reduces secretion by about 60%; A18V affects signal-peptide cleavage. Key findings:
  - Burmese: "Among 13 Burmese cats, 11 were homozygous for the Dkk4 p.Ala18Val variant, one was heterozygous, and one was homozygous for the ancestral allele."
  - Abyssinian and Singapura: all carried at least one derived allele, mostly as homozygotes or compound heterozygotes.
  - Ticked is "a semidominant derivative allele, Ti^A, which obscures tabby markings except on the legs and the tail when heterozygous, and eliminates tabby markings when homozygous."
  - "The effect of Ticked is not to mask dark tabby markings … but to affect pattern establishment such that the regions that express Dkk4 … become smaller and more numerous" (servaline Savannahs).
- The spec's Ti^A/+ description ("faint residual bars on legs, tail and face") is acceptable. The source says legs and tail; necklace and face markings are breeder description (UNVERIFIED in primary literature).
- Rename the alleles in the app as "Ti^A (either DKK4 allele)" for simplicity, with C63Y and A18V in the help text.

**Sp (spotted).** Eizirik 2010 [R16] is the only mapping paper. Spotting acts by "altering mackerel stripes", via one or more modifier loci; no gene is known. Breeders also describe spots derived from blotched patterns (larger, irregular spots). No primary data was found (UNVERIFIED). Keep Sp as a simplified toggle labelled "unknown gene, possibly several".

**KIT (W, S, w^g, w^sal).**

- David et al. 2014 [R17], 270 cats from 30 breeds:
  - W: all 33 dominant-white cats carried W (6 W/W, 27 W/w+).
  - S: 93 of 94 white-spotted cats carried the full FERV1 (40 S/S, 53 S/w+, 1 w+/w+).
  - Order: "W > ws > w+".
- The amount of white is influenced by S dosage, but no graded white-extent scores by genotype are given. Variation among siblings is attributed to modifiers.
- Frischknecht et al. 2015 [R29] confirmed the W insertion by whole-genome sequencing.
- **Gloving:** recessive; Birman is fixed for it. Variant first listed by Lyons 2010 [R20]; Montague et al. 2014 [R30] describe it as "two adjacent missense mutations". David et al. found no Birman carrying S.
- **Salmiak (w^sal):** Anderson et al. 2024 [R19]. A ≈95 kb deletion about 65 kb downstream of KIT, recessive, found in Finnish random-bred cats. The phenotype is a distinctive white-hair pattern (white-tipped/roan-like trunk with white extremities). The visual description comes from secondary summaries (partly UNVERIFIED).
- Zhang et al. 2024 [R31] edited *KIT* exon 17 in cloned cats and got altered coat colour. This is not a natural allele and is not relevant to the app.

**L (Long hair), FGF5.**

- Kehler et al. 2007 [R21] reported four alleles (M1–M4). Drögemüller et al. 2007 [R22] independently reported c.474del and c.475A>C.
- Shaffer et al. 2021 [R23] added M5 (A193T) in Maine Coons.
- OMIA notes that c.474del and c.475A>C can occur on the same haplotype.
- All are recessive. Any two l alleles in combination give long hair.

---

## 2. The genotype → phenotype resolution chain

### 2.1 Issues found

| # | Spec rule | Problem | Proposed rule |
| --- | --- | --- | --- |
| 1 | Step 1: any W → white; eye colour random | Eye colour depends on genotype. W/W gives far more blue eyes than W/w+ [R17]. TYR still sets eye pigment under W: W + c^s/c^s gives blue eyes; W + c^b/c^s gives aqua; W + c/c gives pale albino eyes. Deafness risk tracks blue eyes. | Resolve **eye colour** from TYR first. If TYR forces an eye colour, use it. Otherwise draw from a genotype-weighted distribution (W/W: mostly blue or odd; W/w+: mostly gold/green, sometimes blue). Then stop the coat chain. |
| 2 | Step 2: c/c → white, pale blue eyes | Correct. But c/c and W/- both give white, so order matters only for the explanation text, not the coat. | Keep. Explanation for W + c/c: "white for two reasons: no pigment cells (KIT) *and* no enzyme (TYR)". Show both reasons in the UI chain. |
| 3 | Step 3: Orange | Correct. Missing: XXY or chimera "males" (spec covers this as an option). | Keep; tie the XXY sex option here. |
| 4 | Step 5: "Orange areas always show the pattern, at lower contrast when a/a" | "Always visible" is supported: O is epistatic to ASIP [R2, R28]. "Lower contrast when a/a" is breeder lore; no primary data found. | Keep orange always patterned. Make the a/a contrast reduction a cosmetic choice and label it "breeder observation". |
| 5 | Step 6: Ti^A/Ti^A → ticked; Ti^A/+ → residual bars; else T, then Sp | Broadly right. Ti is epistatic to T (Kaelin 2021; OMIA). Ti on orange gives a ticked red (FIFe ABY `d`). Ti on a/a is hidden, like any pattern. | Keep, but compute pattern independently of a/a. Visibility depends on agouti and orange (see rule 6). |
| 6 | a/a hides pattern | Correct for eumelanin areas. Ghost markings in kittens are fine as a note. Under silver, a/a gives smoke, where the pattern can show faintly ("ghost tabby" in smokes, breeder observation, UNVERIFIED). | Keep. |
| 7 | Step 7: I/- on orange → cameo | Oversimplified. O + I + A/- is cameo (red silver) tabby. O + I + a/a is red smoke (often also called cameo smoke). Tortie + I + a/a is smoke tortie; tortie + I + A/- is silver torbie. Silver also acts more strongly on phaeomelanin [R11], so the red parts become very pale. | Make I's effect conditional on ASIP in all areas, including orange ones. Name accordingly (section 3). |
| 8 | Step 8: c^s/c^s point; c^b/c^b sepia; c^b/c^s mink | Incomplete genotype table. | Use the table in 2.2. Include c^b/c, c^s/c and c^m. The seal shift applies under every restricted genotype. |
| 9 | Step 8: colourpoint "applied over everything above" | Order is fine for drawing. Biologically, TYR restriction reduces both eumelanin and phaeomelanin, so red points (flame) are pale on the body with red points. Tabby markings stay visible on the points (lynx/tabby point). Silver + point gives "silver tabby point" or "smoke point" (the latter hard to see). | Keep as a final gradient, applied to both pigment channels. |
| 10 | Step 9: S applied last | Correct as a mask. Note that colourpoint + S is the Ragdoll bicolour/mitted, the Snowshoe and the Birman (w^g). | Keep. Add w^g as a paw-only mask if the gloving allele is added. |
| 11 | Seal colour note ("apply to all eumelanin under C restriction") | Reasonable as a rendering heuristic. Under c^b the dense black is "sable" or "brown", not "seal". Points are always darker than the body. Restriction strength: c^s > c^b/c^s > c^b. Mocha is between c^b and c^s (UNVERIFIED exact placement). | Keep the shift. Make the per-genotype name map registry-dependent. |
| 12 | Temperature slider | Supported conceptually (section 4.4). | Keep, with honest text. |
| 13 | Edge case: "A 'solid red' show cat is usually a low-contrast ticked tabby" | No primary source found. Solid-red Persians and British are generally a/a with polygenic selection against marking contrast. | Rephrase: "There is no such thing as a markings-free red. 'Solid' reds are selected to minimise the visible markings." |
| 14 | Edge case: tortie males are sterile | XXY males are usually sterile, but XX/XY chimeras can be fertile [R26, R27]. | "XXY: sterile in cross mode. Chimera: may be fertile; offspring depend on which cell line forms the germline." |

### 2.2 TYR genotype → restriction class (proposed)

| Genotype | Class | Body/point contrast | Eye colour | Dense black is called |
| --- | --- | --- | --- | --- |
| C/- | full colour | none | polygenic (gold, green, copper) | black |
| c^b/c^b, c^b/c | sepia (Burmese) | slight | gold/yellow (FIFe 65) | sable (CFA), brown (FIFe, GCCF) |
| c^b/c^s | mink (Tonkinese) | medium | aqua (FIFe 66) | natural (mink) |
| c^s/c^s, c^s/c | point (Siamese) | strong | blue (FIFe 61/67) | seal |
| c^m/c^m | mocha | lighter than sepia (UNVERIFIED degree) | aqua [R4] | (no standard name) |
| c^b/c^m | lighter sepia, temperature-sensitive [R4] | UNVERIFIED | UNVERIFIED | none |
| c^s/c^m | UNVERIFIED (no data found) | | | |
| c/c, c/c^2 | albino | white | pale blue, reddish reflex | n/a |

Notes on the table:

- c^b/c and c^s/c behave like c^b/c^b and c^s/c^s. The classical expectation is that they are slightly lighter, but no published data were found (UNVERIFIED).
- In v1 the app can keep c^m out, or mark it "rare (Thai Burmese)".

### 2.3 Suggested order of evaluation

1. Sex and orange state, including XXY and chimera. Only the patch layout is stochastic.
2. TYR class (table 2.2) → restriction strength and *forced* eye colour.
3. KIT: W → white coat. Eye colour comes from step 2 if forced, else from a genotype-weighted draw. Attach the deafness note. Stop the coat chain.
4. TYR c/c → white coat; stop.
5. Pigment colours from B and D (eumelanin) and D (phaeomelanin).
6. Pattern genotype (Ti over T over Sp). Always computed.
7. Visibility. Eumelanin areas: pattern shown if A/-, hidden if a/a. Orange areas: always shown.
8. Silver: per area, silver if A/- (or orange A/-), smoke if a/a (including red smoke).
9. Colourpoint gradient with the seal/sable shift, on both pigments.
10. White spotting (S grade; w^g paws if added).
11. Hair length.

The UI chain then reads: "Coat white because KIT … but eyes blue because TYR c^s/c^s".

---

## 3. Naming conventions

### 3.1 Registry differences relevant to the generator

| Concept | CFA | TICA | FIFe (EMS) | GCCF | Notes |
| --- | --- | --- | --- | --- | --- |
| Black agouti tabby | brown tabby | brown tabby | black tabby (`n 22/23/24/25`) | brown tabby | The spec's "brown" is correct for CFA, TICA and GCCF |
| Dilute black tortie | blue-cream | blue-cream | blue tortie (`g`) | blue-cream | |
| Tortie + white | calico; dilute calico | calico | black tortie with white (`f 03` / `f 09`) | tortoiseshell and white | |
| Red Siamese-type point | not a Siamese; **Colorpoint Shorthair** "red point" | red point | red point (`d 33`) | red point (Siamese) | "Flame point" is Himalayan/Persian (CFA) and Birman (some registries) usage |
| Tabby point | **lynx point** (Colorpoint Shorthair) | lynx point | tabby point (`n 21 33`) | tabby point | |
| c^b, black | sable (Burmese) | sable | brown (`n` in BUR) | brown | |
| c^b, chocolate / blue / lilac | champagne / blue / platinum | champagne / blue / platinum | chocolate / blue / lilac | chocolate / blue / lilac | |
| c^b/c^s | natural mink, champagne mink, blue mink, platinum mink (Tonkinese) | mink | Tonkinese pointed (`32`) | brown/chocolate/blue/lilac Tonkinese | |
| b^l/b^l in Abyssinian | cinnamon (historically "red") | cinnamon/sorrel | sorrel (`o` in ABY/SOM) | sorrel | Genetically cinnamon, **not orange**. A good misconception card. |
| A/- black in Abyssinian | ruddy | ruddy | `n` (ruddy) | usual (ruddy) | |
| Red silver | cameo, shaded cameo, red smoke | cameo | red silver (`ds`) | cameo | |
| Oriental colour names | ebony, chestnut (chocolate), lavender (lilac), cinnamon, fawn | similar | standard EMS letters | havana (chocolate), lilac | |

Caveat: registry-specific colour names were taken from the FIFe EMS page, the CFA standards and the 2026 Siberian registry review [R12, R32, R33]. Individual rows (especially GCCF and TICA wording) were not each checked against the current standard (**UNVERIFIED per row**). Keep the names in the swappable JSON as the spec proposes.

### 3.2 FIFe EMS (Easy Mind System), short summary

EMS is a compact code: **breed code + colour letter(s) + numeric codes in ascending order**, separated by spaces, e.g. `SIB ns 22 03 64`. Codes are the same across breeds. A breed restricted to a single value of a trait omits that code (e.g. Siamese need not write 33). The system is a **descriptive phenotype code, not a genetic one**, but it maps almost one-to-one onto the app's loci. That makes it useful for teaching. [R32]

- **Colour letters:**
  - n black (also seal/brown/ruddy), a blue, b chocolate, c lilac, o cinnamon, p fawn
  - d red, e cream
  - f black tortie, g blue tortie, h chocolate tortie, j lilac tortie, q cinnamon tortie, r fawn tortie
  - w white
  - t amber (NFO only)
  - Modifiers: **s** silver/smoke, **y** golden, **u** corin (fully recognised in BLH/BSH and SIB/NEM from 1 July 2026)
  - m dilute modifier (caramel/apricot: am, cm, em, pm)
- **White:** 01 van, 02 harlequin, 03 bicolour, 04 mitted (Ragdoll), 05 snowshoe, 09 other white.
- **Agouti pattern:** 11 shaded, 12 shell (chinchilla), 14 charcoal (Bengal), 21 unspecified tabby, 22 blotched, 23 mackerel, 24 spotted, 25 ticked.
- **Points:** 31 Burmese (sepia), 32 Tonkinese (mink), 33 Siamese (point).
- **Tail:** 51 rumpy, 52 rumpy riser, 53 stumpy, 54 longie (Manx/Cymric).
- **Eyes:** 61 blue, 62 copper/orange, 63 odd-eyed, 64 green, 65 Burmese gold, 66 Tonkinese aqua, 67 Siamese blue.
- **Ears and coat:** 71/72 straight/curled ears (American Curl); 81–84 coat structure (selected breeds).
- **Examples matching the spec's table:**
  - brown mackerel tabby = `n 23`
  - blue-cream = `g`
  - calico = `f 03` (or `f 09`)
  - chocolate silver classic tabby = `bs 22`
  - black smoke = `ns`
  - blue lynx point = `a 21 33`
  - mink = `n 32`
  - red tabby = `d 2x`
  - white = `w` + eye code

Recommendation: generate the EMS code alongside the plain name. It is unambiguous, compact and registry-neutral. Silver versus smoke is disambiguated by the presence or absence of a pattern code (`ns` = smoke, `ns 22` = silver blotched).

---

## 4. Quantitative facts for UI text

### 4.1 Deafness in white cats

| Source | Population | Result |
| --- | --- | --- |
| Bergsma & Brown 1971 [R34]; Mair 1973 (via Strain, LSU [R35]) | Mixed-breed white cats (pooled n = 256 in Strain's summary) | Deaf: 64.9% / 85% with two blue eyes; 39.1% / 40% with one blue eye; 22% / 16.7% with no blue eyes. Overall about 50% (37.9% bilateral, 12.1% unilateral). |
| Cvejic et al. 2009 [R36] | 84 client-owned purebred white cats, 10 breeds, BAER-tested | 20.2% deaf (10.7% bilateral, 9.5% unilateral); associated with iris colour (P = 0.04) |
| Mari et al. 2019 [R37] | 132 solid-white purebred kittens + 61 coloured littermates, UK, BAER-tested | 30.3% of white kittens deaf (15.9% bilateral, 14.4% unilateral); 0% of coloured littermates. 22.2% with no blue iris, 44.4% with one, 50% with two. Breed range: Turkish Van 46.7%, Maine Coon 44%, Norwegian Forest 43.9% … Persian 8.3%, Russian 4.8% |
| David et al. 2014 [R17] | Research pedigree with W segregating | W/W: 73% deaf, 27% partial hearing (none normal). W/w+: 20.8% deaf, 16.7% partial, 58% normal. W/S: 2 deaf, 2 partial, 2 normal (n = 6). |
| Geigy et al. 2007 [R38] | Experimental colony | 67% deaf, 29% partial; supports a pleiotropic major gene for deafness and blue iris, plus polygenic effects (h² 0.55 / 0.75) |

Suggested UI text: *"White cats carrying W are often deaf: roughly 20–30% of tested purebred white cats, and up to 65–85% of white cats with two blue eyes in older studies. Many blue-eyed white cats hear normally. W/W cats are at higher risk than W/w+."*

The mechanism is the absence of melanocytes (intermediate cells) in the stria vascularis, followed by cochleo-saccular degeneration in the first weeks of life (from the Strain review; detail UNVERIFIED against a primary histology paper here).

Also relevant: PAX3 "dominant blue eye" alleles (section 5) cause blue eyes and white spotting, sometimes with deafness, **without** W.

### 4.2 Tortoiseshell males

- **Frequency.** Leaman et al. 1999 [R25] surveyed UK veterinary practices: 20 of 4,598 males (0.43%) were recorded as tortoiseshell. Recording errors are likely in a questionnaire. The often-quoted "1 in 3,000" has no primary source I could find (**UNVERIFIED**).
- **Causes** (karyotypes of 11 tortie males in Leaman et al.): six 38,XX/38,XY chimeras or mosaics, two 39,XXY, two 38,XX, one 38,XY. Classic reviews by Centerwall & Benirschke 1973 and 1975 [R39] list XXY, mosaics, chimeras and polyploid forms. Chu et al. 1964 described the first triploid-diploid chimera.
- **Fertility.** XXY males are usually sterile. XX/XY chimeras can be **fertile**: a fertile 38,XY/38,XY chimera [R27], and a 2026 fertile Maine Coon XX/XY chimera with a literature review [R26]. XX/XY chimerism is now considered the most common cause.
- Suggested UI text: *"Tortoiseshell needs two different X chromosomes. A tortie tom usually has an extra X (XXY, typically sterile) or is a chimera made of two fused embryos (sometimes fertile)."*

### 4.3 Fraction of orange cats that are male

No large published census was found. The expected value can be **derived** from the allele frequency, which is a good classroom exercise:

- Let q be the frequency of O. Under Hardy-Weinberg, males are orange with frequency q and females with frequency q².
- With an equal sex ratio, the fraction of orange cats that are male = q / (q + q²) = 1 / (1 + q).
- With q = 0.197 (UK estimate from Leaman et al. 1999 [R25]) → **about 84% of orange cats are male**. With q = 0.1 → 91%; with q = 0.3 → 77%.
- The popular "about 80%" figure is consistent with this. A primary census source for it is UNVERIFIED.

O frequencies vary widely between populations: high in parts of Asia and Turkey, lower in northern Europe. A classic population-genetics literature exists, e.g. Todd's work; it was not checked in detail here (UNVERIFIED).

### 4.4 Temperature sensitivity of c^s

- No published activity-versus-temperature curve was found for **purified feline** c^s tyrosinase. Recent cell work (bioRxiv 2020; later journal version, not peer-review-verified here) reports that feline G302R tyrosinase aggregates in the ER and is degraded faster at non-permissive temperature [R40]. This points to protein instability rather than a catalytic switch (partly UNVERIFIED).
- The best quantitative analogue is human temperature-sensitive OCA1 (TYR R422Q). Hair-bulb tyrosinase activity was lost "above 35–37 °C", with white hair on the scalp and axilla and darker hair on the cooler extremities [R41, R42]. Both papers explicitly compare it to the Siamese cat and the Himalayan mouse.
- Suggested UI text: *"The Siamese tyrosinase works in skin cooler than about 35 °C and fails at core body temperature (figure from the human equivalent mutation). Kittens are born pale (warm womb) and darken on the cooler ears, face, paws and tail. Shaved or bandaged skin can regrow darker."* The shaved-patch regrowth is classic but its primary source was not checked here (UNVERIFIED).

### 4.5 Amount of white versus S genotype

Górska et al. 2022 [R18] used about 45,000 pedigreed Siberians (PawPeds, Felis Polonia). They grouped cats as 01/02 = assumed S/S (van/harlequin, ≥50% white), 03 = bicolour (25–50%), 09 = <25% (03 and 09 assumed S/s) and ww = no white. Offspring distributions departed strongly from expectation:

- 03 × 03 (PawPeds): 9.6% van/harlequin, 49.4% bicolour, 23.7% "09", 17.3% no white (25% expected).
- 02 × no white: 13.2% van/harlequin offspring, where 0% is expected if harlequins are S/S.
- 09 × 09: 36.8% no white (25% expected).

Conclusion: grade is a **noisy, overlapping** function of genotype, and other loci or alleles (e.g. undetected KIT alleles, PAX3, modifiers) contribute. These are pedigree data without DNA genotypes, so some "SS" or "Ss" labels are wrong by construction.

Recommendation: draw the grade from overlapping distributions, e.g. S/w+ mode at grade 2–4 with a long tail to 7; S/S mode at 6–9 with a tail down to 3. Say "illustrative" in the UI.

---

## 5. Extended loci for a future "more genes" panel

| Trait | Gene / chr | Variant (OMIA allele) | Inheritance | Effect | Source |
| --- | --- | --- | --- | --- | --- |
| Amber | MC1R / E2 | c.250G>A p.(D84N) (e) | Recessive (E > e) | Norwegian Forest. Eumelanin replaced by phaeomelanin in the coat as the cat matures; points and nose may stay dark. Kittens born dark, then lighten. | Peterschmitt 2009 [R43]; OMIA 001199 |
| Russet | MC1R / E2 | c.440_442del p.(F147del) (published c.439_441del, F146del) (e^r) | Recessive | NZ-line Burmese; reddish colour that changes with age. E > e, e^r; interaction of e with e^r unknown. | Gustafson 2017 [R44] |
| Copal | MC1R / E2 | c.640_669del p.(A214_R223del) (e^c) | Recessive (presumed) | Kurilian Bobtail; amber-like | Abitbol & Gache 2019 [R45] |
| Charcoal | ASIP / A3 | Leopard-cat ASIP haplotype A^Pbe (incl. c.142T>C p.S48P, c.41G>C p.C14S) | Charcoal = A^Pbe/a compound heterozygote (56/64 charcoal cats) | Bengal; darker "mask and cape", near-melanistic but still patterned. Leopard-cat ASIP expressed weakly in a domestic background. | Gershony 2014 [R46]; Kaelin 2024 [R47]; OMIA 002549 |
| Golden / sunshine / copper | CORIN / B1 | Siberian sunshine c.2383C>T p.(R795C) (wb^SIB); extreme sunshine c.839G>A p.(C280Y) (wb^eSIB); British copper c.2425C>T p.(R809\*) (wb^BSH) | Recessive. Review gives Wb+ > wb^eSIB > wb^SIB (direction as stated, not independently verified). | Wide yellow band on agouti hairs; only visible on A/-; can combine with silver ("silver sunshine", "bimetallic"). Persian golden/chinchilla still unexplained. FIFe code u (2025–2026). | Beauvois 2021 [R48]; Abitbol 2022a,b [R49, R50]; Górska 2026 [R12] |
| Gloving | KIT / B1 | c.1035_1036delinsCA p.(E345_H346delinsDN) (w^g) | Recessive | Birman white feet ("gloves", "laces"). Expressivity varies; polygenic modifiers likely. | Lyons 2010 [R20]; Montague 2014 [R30]; OMIA 001580 |
| Salmiak | KIT region / B1 | ≈95 kb deletion ≈65 kb downstream of KIT (w^sal) | Recessive | Finnish random-bred; distinctive white-hair pattern | Anderson 2024 [R19] |
| Dominant blue eyes (DBE) | PAX3 / C1 | DBE^RE c.937C>T p.(Q313\*); DBE^AGO c.160del; DBE^CEL 395 bp insertion; DBE^ALT 433 bp insertion; DBE^MARU p.(R262\*); DBE^NAD complex rearrangement | Dominant; DBE^RE homozygotes probably lethal | Blue eyes on coloured coats, variable white spotting; DBE^RE linked to hearing loss (Waardenburg-like). Strong pleiotropy example. | Rudd Garces 2024 [R51]; Abitbol 2024–2026 [R52–R54]; review [R55] |
| Glitter | FGFR2 / D2 | 585 bp ERV LTR insertion (reduced FGFR2 expression) | Recessive (presumed; UNVERIFIED) | Bengal, Egyptian Mau, Toyger hair sheen | Kaelin 2024 [R47]; OMIA 001313 |
| Cornish Rex (also German Rex) | LPAR6 / A1 | c.250_253delTTTG p.(F84Efs\*9) (r) | Recessive | Curly coat without guard hairs | Gandolfi 2013 [R56] |
| Devon Rex | KRT71 / B4 | Complex splice-altering indel haplotype (re) | Recessive | Curly, sparse coat; curly whiskers | Gandolfi 2010 [R57] |
| Sphynx hairless | KRT71 / B4 | c.816+1G>A (hr; OMIA Re^HR) | Recessive; series KRT71+ > hr > re (hr/re compound = Sphynx-like) | Near-hairless | Gandolfi 2010 [R57] |
| Selkirk Rex | KRT71 / B4 | c.445-1G>C splice (Re^S) | Autosomal dominant (incomplete; homozygotes curlier) | Curly coat | Gandolfi 2013 [R58] |
| Lykoi | HR / B1 | Several alleles (hr^TN dup, hr^TX splice, hr^NC p.R747\*, hr^Ca p.Q865\*, hr^VA ins) | Recessive | Patchy hypotrichia with roaning ("werewolf") | Buckley 2020 [R59] |
| Ural Rex | LIPH / C2 | c.477_483delinsC p.(S160_G161del) | Recessive | Curly coat | Manakhov 2020 [R60] |
| Scottish Fold | TRPV4 / D3 | c.1024G>T p.(V342F) (Fd) | Dominant for folding; **disease in all carriers** (osteochondrodysplasia), severe in homozygotes | Folded ears + skeletal disease (welfare caveat) | Gandolfi 2016 [R61]; OMIA 000319 |
| Manx / taillessness | TBXT / B2 | Four frameshift alleles (MX1–MX4), e.g. c.995del (pub. c.998delT) | Dominant, **homozygous embryonic lethal**; variable expressivity (rumpy → longie) | Tail reduction; spina bifida/"Manx syndrome" risk | Buckingham 2013 [R62]; OMIA 000975 |
| Japanese Bobtail | HES7 / E1 | c.5A>G p.(V2A) (JBT) | Recessive (OMIA; UNVERIFIED in primary) | Short kinked tail | OMIA 001987 (PMID 27030474) |
| Polydactyly | LMBR1 intron (SHH ZRS enhancer) / A2 | Hw (Maine Coon/Hemingway) and UK1, UK2 ZRS point variants | Dominant, variable expressivity | Extra preaxial toes; a regulatory long-range enhancer mutation | Lettice 2008 [R63]; OMIA 000810 |

Other loci found in OMIA that are not in the spec: HPS5-related albinism (OMIA 002116), FOXN1 hypotrichosis with thymic aplasia, and DSG4 hair-shaft dysplasia. These are mostly disease loci and not suited to a coat simulator.

---

## 6. Linkage and chromosome positions

Positions are from NCBI Gene and Ensembl, both on **F.catus_Fca126_mat1.0**. OMIA gives felCat9 positions where needed. The cM estimates use the sex-averaged per-chromosome recombination rates of Li et al. 2016 [R24]: B1 = 305 cM over 198 Mb ≈ 1.5 cM/Mb; genome average ≈ 1.9 cM/Mb. Local rates vary, so treat every cM value as **±50%, illustrative only**.

| Locus | Gene | Chr | Position (Mb, Fca126) |
| --- | --- | --- | --- |
| O | ARHGAP36 | X | 107.73–107.77 (in a recombination desert) |
| A | ASIP | A3 | 24.83–24.99 |
| T | LVRN | A1 | 94.48–94.55 |
| C | TYR | D1 | 43.92–44.02 |
| B | TYRP1 | D4 | 38.13–38.15 |
| D | MLPH | C1 | 218.19–218.24 |
| I | unknown | D2 | ≈96–99 on the 2009 assembly; not lifted over (UNVERIFIED on Fca126) |
| Ti | DKK4 | B1 | 40.42–40.43 |
| L | FGF5 | B1 | 139.63–139.66 |
| W/S/w^g | KIT | B1 | 161.30–161.39 |
| (ext.) CORIN | CORIN | B1 | 164.90–165.15 |
| (ext.) HR | HR | B1 | 35.87–35.89 |
| (ext.) MC1R | MC1R | E2 | 61.57 |
| (ext.) PAX3 | PAX3 | C1 | 205.77–205.86 |
| (ext.) LPAR6 | LPAR6 | A1 | 22.86 |
| (ext.) KRT71 | KRT71 | B4 | 78.94 |
| (ext.) TRPV4 | TRPV4 | D3 | 18.71–18.75 |
| (ext.) TBXT | TBXT | B2 | 148.71 |
| (ext.) LMBR1/ZRS | LMBR1 | A2 | 167.44–167.59 |
| (ext.) FGFR2 | FGFR2 | D2 | 77.4–77.5 |

Pairs on the same chromosome:

| Pair | Distance | Approx. cM | Approx. r | Matters? |
| --- | --- | --- | --- | --- |
| **KIT–FGF5** (v1) | 21.7 Mb | ≈33 | ≈0.24–0.29 (Haldane/Kosambi; 32.55 cM gives 0.24 by Haldane, 0.29 by Kosambi; corrected on 2026-12-02 from 0.25) | **Yes, mildly.** A W/S × longhair cross deviates from independent assortment. Model as linked with r ≈ 0.27 or note it in help. |
| KIT–DKK4 (v1) | 121 Mb | ≈180 | ≈0.5 | No; effectively independent. The spec's note should move to KIT–FGF5. |
| FGF5–DKK4 (v1) | 99 Mb | ≈150 | ≈0.5 | No |
| KIT–CORIN (ext.) | 3.5 Mb | ≈5 | ≈0.05 | **Yes**, for white × golden crosses (British, Siberian) |
| HR–DKK4 (ext.) | 4.5 Mb | ≈7 | ≈0.07 | Yes, for Lykoi × ticked (niche) |
| MLPH–PAX3 (ext.) | 12.4 Mb | ≈23 (C1 ≈1.9 cM/Mb) | ≈0.2 | Yes, mildly (dilute × DBE) |
| LVRN–LPAR6 (ext.) | 71.6 Mb | ≈120 | ≈0.5 | No |
| Silver–FGFR2 (ext.) | unknown | unknown | unknown | Possibly. The silver interval is syntenic to human chr10:118.6–121.9 Mb, close to human *FGFR2* (≈121–123 Mb, build-dependent). UNVERIFIED. |

Implementation suggestion: support an optional linkage map `{chr, cM}` per locus. For linked pairs, generate gametes by a two-locus recombination model. Exact ratios remain fractions only when r is rational, so show "approx." for linked crosses. Default the teaching mode to "independent assortment" with a toggle ("include linkage (KIT–FGF5)").

---

## 7. Teaching value: classroom problems and demonstrations

| # | Problem / demonstration | Concept | Common misconceptions to address |
| --- | --- | --- | --- |
| 1 | Two black cats produce a blue kitten. What are the parents' genotypes, and what fraction of further kittens are blue? (D/d × D/d → 1/4 d/d) | Simple recessive, carriers, 3:1 | "Dilute is a different pigment" (it is pigment clumping); "recessive = rare" |
| 2 | B/b D/d × B/b D/d → black : chocolate : blue : lilac = 9:3:3:1 | Dihybrid cross, independent assortment | Students assume all genes on different chromosomes assort independently (contrast with KIT–FGF5) |
| 3 | Chocolate × cinnamon cats; Burmese × Siamese → all mink | Allelic series; codominance or incomplete dominance (c^b/c^s) | "Only two alleles exist per gene"; "dominance is a property of the gene, not of the allele pair" |
| 4 | Red tom × black queen → tortie daughters, black sons; reciprocal cross → red daughters? (no: O/o tortie daughters, red sons) | X-linkage, reciprocal crosses | "Orange cats are always male"; "calico is a breed" |
| 5 | Tortie patchwork; calico versus tortie patch size; tortie males (XXY, chimera) | X-inactivation, somatic mosaicism, aneuploidy, chimerism | "Torties are a mix of two pigments in each hair"; "male torties are always sterile" |
| 6 | White cat × black cat → 1/2 white, 1/2 coloured, revealing hidden colours | Dominant epistasis; hidden genotypes | "A white cat is albino"; "white is the absence of genes" |
| 7 | a/a hides tabby but orange shows it; Ti over T | Recessive epistasis; gene order in a pathway | "Black cats have no tabby genes"; "solid red cats exist" |
| 8 | Siamese points darken in the cold; shaved patch regrows dark; kittens born pale | Temperature-sensitive allele; genotype × environment | "Genotype fixes the phenotype"; "Siamese is one gene for 'Siamese breed'" |
| 9 | Blue-eyed white cats and deafness; W/W versus W/w+; PAX3 blue eyes | Pleiotropy; incomplete penetrance; variable expressivity | "All blue-eyed white cats are deaf"; "blue eyes cause deafness" (shared cause: no melanocytes) |
| 10 | Orange (non-coding deletion switching a gene on) versus dilute (frameshift) versus polydactyly (distant enhancer) | Regulatory versus coding mutations; gain versus loss of function | "Mutations are always in protein-coding sequence"; "mutation = broken gene" |
| 11 | Manx × Manx → 2 Manx : 1 tailed (plus a quarter lost in utero) | Dominant allele with recessive lethality; 2:1 ratio | Students expect 3:1; "lethal alleles cannot persist" |
| 12 | S/w+ cats show 0–50% white, but with overlap; grading in pedigree data | Variable expressivity, modifiers, polygenic and threshold traits; eye colour and rufism are polygenic | "One genotype gives one phenotype"; "breeder grades equal genotypes" |
| 13 | Orange frequency: from the fraction of males that are orange, predict the fraction of females that are orange (q versus q²) | Hardy-Weinberg for X-linked loci | "80% of orange cats male" seen as a biological rule, not a frequency consequence |
| 14 | Inhibitor tested and bred for decades without a known gene | Mendelian analysis is independent of molecular knowledge; mapping versus identification | "A trait is not genetic until the gene is found" |

For chi-square exercises with crossed or sampled kittens: the χ² approximation is considered unreliable when expected counts are small, commonly when any expected count is under 5. That threshold is the usual simplification of Cochran's recommendations [R94]; the paper itself was not read, so its exact wording (which also speaks of expected counts under 1 and of the share of classes under 5, as commonly cited) is UNVERIFIED here. Added on 2026-12-02 for the cross simulator.

---

## 8. Visual references and existing tools

### 8.1 Openly licensed image sources

Check the licence of **each file** before use. Licences below are what the host states.

| Source | What | Licence |
| --- | --- | --- |
| PhyloPic (phylopic.org), e.g. *Felis silvestris catus* by Margot Michaud | Cat silhouettes (SVG) | Mostly CC0; some images CC-BY (per image) |
| FreeSVG.org | Cat silhouettes and illustrations (SVG) | CC0 (per page; some items mirrored from other sources) |
| Openverse (openverse.org) | Search engine across CC-licensed images (Flickr, Wikimedia) with licence filter | Per image (CC0/CC-BY/CC-BY-SA) |
| Wikimedia Commons | Photos of cats by coat colour and breed (useful for colour reference) | Per file; many CC-BY-SA (share-alike matters if you ship derived assets) |
| Twemoji (cat emoji) | Flat cat glyphs | CC-BY 4.0 (graphics) |
| OpenMoji | Flat cat glyphs | CC BY-SA 4.0 |
| Google Noto Emoji | Cat glyphs | Apache 2.0 |
| Microsoft Fluent Emoji | Flat/3D cat glyphs | MIT |
| Wikipedia "Cat coat genetics" article | Text and diagrams | Text CC BY-SA 4.0; images per file |
| UC Davis VGL coat colour pages | Charts of phenotypes | **Not openly licensed.** Link only, do not copy. |
| Messybeast.com (Sarah Hartwell) | Extensive phenotype descriptions | Copyright; link only |

Recommendation: draw the flat cat in-house (the spec's approach) and use CC0 silhouettes only as proportion references. This avoids share-alike obligations.

### 8.2 Existing calculators and tools

| Tool | Type | Notes |
| --- | --- | --- |
| CAGE (Cat Appearance Genetics Emulator), github.com/ls-1N/cage | Open source, **GPL-3.0** | "Put existing simple exercises in genetics into interactive format." Closest analogue; check overlap. GPL code cannot be copied into a permissive project. |
| Cat Genetic Checker, ambrosia04.github.io/Cat-Genetic-Checker | Web tool, no licence on repo | Plausibility checker plus offspring calculator |
| rust-cat-lab (GitHub, Kirina) | Rust program, no licence | Educational inheritance model |
| ClanGen genemod (Chinch-Bug/clangen-genemod) | Game mod with inheritable cat genetics | Fan game; extensive sprites |
| Paw Print Genetics coat colour calculator | Commercial lab tool | Tied to their tests |
| CalculateQuick Maine Coon colour calculator | Web | Outputs EMS codes plus probabilities |
| Everycalculators, Punnett-square-calculators (netlify) and similar | Web | Simplified (O/B/D, agouti, spotting); several look auto-generated; accuracy unknown |
| UC Davis VGL, CFA "Basic Feline Genetics" | Reference pages | Not calculators |

How this app can differ:

- An explicit, visible epistasis chain with a "why" for every pixel.
- Status badges for gene, variant or mapped-only.
- Exact fractional ratios, split by sex.
- A live illustration for every genotype.
- Honest stochastic white and tortie patches.
- XXY and chimera options.
- Optional linkage (KIT–FGF5).
- EMS code output.
- A modern TYR series (c^m) and the 2025 orange gene.

I found no tool that combines rendering, epistasis explanation and molecular status.

---

## 9. The hair shaft: banding and pigment by genotype

Added 1 December 2026. This section answers how the pigment along one hair follows from the genotype and from the place of the hair in the coat pattern, so that the app can draw "a hair" beside the cat. Each answer says whether it rests on cat data or on another species (mouse, dog, human), and what could not be sourced is marked UNVERIFIED. Hobbyist sites were not used as sources.

Two facts of hair growth make everything below follow. A hair is built from its base: the melanocytes of the follicle bulb put pigment into the shaft while it grows (the growth phase, **anagen**), so the tip is the part made first and the base the part made last. The colour at a point of the shaft therefore records what the melanocytes were making at that moment of anagen. The signals that set the pigment type and amount come from the **dermal papilla**, the small group of mesenchymal cells at the base of the follicle: ASIP (agouti protein) in mouse, from a hair-cycle promoter separate from the ventral one [R64, R65, R66], Edn3 in cat [R13].

Terms used below:

- **Guard hairs** are the long, stiff hairs of the outer coat; **down hairs** are the short, fine hairs of the undercoat. Cat papers mostly use these two classes (or "outer coat" and "undercoat").
- Mouse papers split the coat into four hair types: **guard** (longest, straight, few), **awl** and **auchene** (intermediate, straight or with one bend), and **zigzag** (the short undercoat hairs with several bends, the most numerous).
- **p0, p1, … p7** are postnatal days 0 to 7 in mouse, during the first hair cycle.
- **A^y** ("lethal yellow") mice express ASIP everywhere and all the time, so all their hairs are yellow (phaeomelanin).
- **PKA** (protein kinase A) is the enzyme that MC1R signalling activates through cAMP; PKA activity is what switches a melanocyte from phaeomelanin to eumelanin. ASIP works by lowering this signal; ARHGAP36 in orange cats lowers the amount of PKA itself (section 1.2).
- The silver and golden names (**shaded**, **chinchilla**, **cameo**, **bimetallic**) and **lynx point** (a tabby colourpoint) are explained where they appear below, and the registry names in section 3.

### 9.1 Agouti (banded) hair, A/-

- **Mechanism (mouse).** The hair-cycle *Agouti* promoter is "active at the midpoint of the hair cycle", and its transcripts are confined to the dermal papilla [R64]. Measured in mouse back skin after birth (first hair cycle), agouti mRNA is "extremely low at p0", rises "rapidly from p1 to p3" and is back to baseline by p7 [R66]. ASIP blocks MC1R, so melanocytes switch to phaeomelanin while it is present and back to eumelanin when it stops. In mouse this gives one **subapical yellow band**: black tip, yellow band, black lower shaft. Measured on mouse zigzag hairs (the undercoat type), the yellow band covers less than half of the terminal segment in wild type, and virtually all wild-type hairs have a black tip [R66].
- **Hair types (mouse).** In mouse, guard hairs are "completely black" and their follicles show no agouti expression; awl and auchene hairs are banded or black [R66]. This is a mouse fact and does not carry over to cats (next point).
- **Cat: banding and the dark tip.** The Siberian golden study describes "the short subapical [yellow band] usually observed in agouti hair" of cats [R48]. "Subapical" means just below the tip; from it I infer that the tip itself is dark, as in mouse, though the abstract does not say so in words. The CFA standard's "extreme outer tip to be the darkest" [R74] agrees. Kaelin et al. [R13] draw one band per hair in their diagram but add that "in reality cat hairs frequently exhibit multiple pheomelanic bands". The guard hairs of tabby domestic cats are banded: Lehmann & Stefen [R73] compared the banding patterns of guard hairs of wildcats and tabby domestic cats and found "several banding patterns ... some shared between both cat forms, but with different frequencies" (the counts per pattern are in the paper, which I could not read beyond the abstract; UNVERIFIED here). From the abstract alone, then, the guard hairs of tabby domestic cats carry bands, unlike mouse guard hairs; how many and how wide is not known to me.
- **How many bands.** No primary count of bands per hair in cats was found. The CFA Abyssinian standard asks for a coat "long enough to accommodate two or three dark bands of ticking", with "the extreme outer tip to be the darkest" [R74]. That is a show ideal, not a measurement, but it gives a plausible range for drawing: one to three phaeomelanic bands, dark tip. The Górska review [R12] attributes multiple bands to "cyclical on–off expression of ASIP during the hair growth cycle"; I found no cat expression data showing several ASIP pulses in one anagen (mechanism UNVERIFIED in cats).
- **Base of the hair.** In mouse the base is black (ASIP is off again late in anagen) [R66]. In cats the base colour varies: the CFA standard asks for "undercoat color clear and bright to the skin" and disqualifies a "grey undercoat close to the skin" [R74], which shows that a grey (eumelanic) base occurs and is selected against in the breed. No primary data on the base of cat agouti hairs was found (UNVERIFIED).
- **Undercoat versus guard hairs in cats.** No primary description of banding in cat down hairs was found (UNVERIFIED). The CFA wording ("orange-brown undercoat" in ruddy Abyssinians) suggests that the down hairs are mostly phaeomelanic, but that is a standard, not a measurement.

### 9.2 Tabby pattern at the hair level

- **Cat.** Kaelin et al. 2012 [R13]: tabby markings are "a light background component in which individual hairs have extensive light bands, and ... a superimposed darker component in which hairs have little or no banding". At 7 weeks of gestation "melanocytes are present in both dark and light areas but produce more" melanin in the dark ones: the difference is in pigment activity, not in cell type.
- **Mechanism (cat, with a mouse test).** In neonatal domestic cat skin, *Edn3* mRNA was about twofold higher in dark than in light areas (qRT-PCR, 4 paired samples) and in situ hybridisation placed it in the dermal papilla [R13]. In *A^y* mice (defined above), an *Edn3* transgene turned yellow hair dark [R13]. The model: the dermal papilla of a follicle in a dark marking keeps producing Edn3 through successive hair cycles, which overrides the ASIP pulse and makes the hair eumelanic along its length. Kaelin 2021 [R14] adds that fetal *Dkk4*-expressing skin gives rise to follicles "that later produce dark pigment throughout successive hair cycles".
- **For drawing:** a hair from a stripe is dark from tip to base, or has only a narrow, dull band; a hair from the background is banded as in 9.1. A ticked cat (Ti^A/Ti^A) has background-type banded hairs over the body [R14].

### 9.3 Non-agouti, a/a

- **Cat.** With ASIP lost, melanocytes stay "in a state of eumelanin production throughout the hair cycle" and hairs lack banding [R12]; the Burmese hair is "not banded due to a loss-of-function Agouti allele" [R14]. Prieur & Collier [R67] found that black cat hair "contains numerous small dark brown to black melanin granules uniformly distributed throughout all portions" (light microscopy of hair).
- **Ghost markings.** Kaelin 2012 [R13]: a/a gives a "ghost pattern" in which stripes are "difficult or impossible to visualize, because eumelanogenic genes ... are already up-regulated". At the hair level, a stripe hair and a background hair are both solid eumelanin; any visible difference would be in pigment amount or sheen. No measurement of that difference in cat hairs was found (UNVERIFIED). Ghost markings that fade with age in kittens are described in the review [R12] from breeder sources (UNVERIFIED).

### 9.4 Orange, O

- **Cat.** *Arhgap36* is expressed in the hair-follicle melanocytes of orange cats, at the boundary between the hair matrix and the dermal papilla, and orange melanoblasts make less *Tyrp1* and *Dct*, the enzymes of eumelanin [R2]. So an orange hair is phaeomelanin along its whole length, whatever the ASIP genotype.
- **Darker and lighter red.** In an orange cat the "tabby markings are a dark orange" [R2]. Kaelin et al. 2025 explain this with a proposal, not a measurement on hairs. Edn3 does two things to a melanocyte. It switches the pigment type to eumelanin, and that step needs PKA. It also raises the overall amount of pigment made, through a second enzyme, protein kinase C, that does not need PKA. In an orange cat ARHGAP36 has lowered PKA, so the first effect fails and the hair stays phaeomelanic, but the second still works. A follicle in a marking, with more Edn3, therefore makes more of the same red pigment, and its hair is a deeper red. The Górska review [R12] states that phaeomelanin "has a lower contrast in hair shaft banding than eumelanin", which implies faint bands in red agouti hairs. Whether an orange A/- hair shows a lighter band where the ASIP pulse falls, and why, was not found in primary data (UNVERIFIED; one possibility is that ASIP also lowers melanogenic activity, which would act even without PKA).

### 9.5 Silver, I

- **Cat.** Menotti-Raymond et al. [R11]: silver mutations "suppress the development of pigment in the hair", with "an apparently greater influence on the production of pheomelanin than eumelanin". Prieur & Collier [R67] examined smoke hair (a/a with I) by light microscopy; their abstract reports "a paucity of melanin granules in the basal portions of the hair", and the review [R12] adds, from the same paper, that the granules are otherwise of normal size and distribution. I read only the abstract and the review's summary, not the full paper. So a smoke hair is dark at the tip and pale at the base; how far down the dark part reaches is not given.
- **Silver agouti hair.** The phaeomelanic band becomes white or near-white and the base is pale; pigment stays at the tip and in the dark bands [R12]. The Górska review [R12] gives the share of the hair that is pigmented in the three named grades: about one-half in **silver tabby**; about one-third in **shaded silver** (pattern softened, still seen on head, legs and tail); the distal one-eighth to one-tenth in **shell** or **chinchilla** (a nearly white coat with a veil of colour). **Cameo** is the same on an orange cat: pale red tips on a near-white hair [R12].
- **Hairs of the dark markings of a silver tabby.** No source describes them separately. Whether their base is pale like the smoke hair's, or dark, is UNVERIFIED. These figures come from breeder literature cited by the review, not from measurements (UNVERIFIED as numbers).
- **Conflict to keep in view.** The same review says that the suppression of eumelanin is "typically more visually pronounced", which contradicts Menotti-Raymond's "greater influence on the production of pheomelanin" [R11]. The primary source is Menotti-Raymond; the app should follow it (the yellow band goes white, the dark tip stays dark).

### 9.6 Wide band, CORIN

- **Mouse.** *Corin* is expressed only in the dermal papilla and acts downstream of agouti expression as a suppressor of the agouti pathway [R66]. Agouti mRNA timing is unchanged in *Corin* mutants, yet the yellow band widens toward both ends: zigzag hairs with a long basal extension of the band rose from 33% to 85%, 70% of mutant zigzags lost the black tip, and in extreme hairs the band ran the whole terminal segment. Guard hairs stayed black [R66].
- **Cat.** Siberian sunshine hairs "showed a large yellow band instead of the short subapical one" [R48]; British copper hairs "showed a wideband modification", with eumelanin restricted to the tail tip [R50]. Both are recessive *CORIN* alleles. No band widths were measured in cat hairs (UNVERIFIED as numbers).
- **Tipping.** Wide band plus silver is the classical explanation of shaded and chinchilla (white base and band, short dark tip); this remains a hypothesis for Persians, whose golden and chinchilla are still unexplained molecularly [R12]. Silver plus a *CORIN* allele in Siberians gives "silver sunshine", also called **bimetallic**: a silver coat with golden-brown areas [R12].

### 9.7 Dilute, D (MLPH)

- **Cat.** Prieur & Collier [R67]: blue cat hair has "a larger basic melanin granule, some very large but relatively regularly shaped granules, and a non-uniform distribution of granules", resembling the hair of dilute mice. Chédiak–Higashi cats (a different, lysosomal defect, in a line of blue smoke Persians) have still larger, irregular granules [R67, R68].
- **Mechanism (mouse).** *Mlph* (the mouse *leaden* gene) is part of the complex that carries melanosomes to the tips of the melanocyte's dendrites, from where they pass into the growing hair [R69]. Without it, pigment reaches the shaft in fewer, larger clumps.
- **Why paler.** The same pigment in fewer, larger clumps with gaps between them absorbs less of the light crossing the hair, so the hair looks grey-blue rather than black, and cream rather than red. This optical explanation is the usual one but I found no measurement of it in cat hair (UNVERIFIED as a measured effect). For drawing: the bands stay where they are, and both pigments are lighter.

### 9.8 Brown and cinnamon, B (TYRP1)

- Brown and cinnamon change eumelanin only [R7, R9]; the phaeomelanic band of an agouti hair is unchanged. No study of melanosome shape or colour in the hair of chocolate or cinnamon cats was found (UNVERIFIED). For drawing: same banding, dark parts brown or light reddish-brown.

### 9.9 Colourpoint, C (TYR)

- **Analogy from human.** In temperature-sensitive human OCA1, hair-bulb tyrosinase activity was lost above 35–37 °C, giving white scalp hair and darker hair on the cooler extremities [R41, R42] (section 4.4).
- **For the hair, by analogy with the human data, not measured in cats:** pigment is laid down in the bulb during anagen, so a hair should record the skin temperature of its follicle while it grew. On that reasoning, a body hair of a c^s/c^s cat would be pale cream along its whole length and a point hair dark; in an agouti colourpoint (**lynx point**, a tabby colourpoint) the bands would be kept on the point hairs and faint on the body hairs; and a hair that grows through a cold spell could be dark along part of its length. None of this was found measured on cat hairs (UNVERIFIED).

### 9.10 White, KIT (W, S)

- **Cat.** The KIT white spotting allele "negatively affects the ability of developing melanocytes to survive as they migrate away from the neural crest" [R2]. Where no melanocytes reach the skin, the follicles have no pigment cells and the hair has no melanin from tip to base. No histology of the follicles of white cats was found for this section (UNVERIFIED as direct observation). The white hair is the same structure, unpigmented.

### 9.11 Numbers for drawing a plausible hair

- **Length (cat).** Ryder [R70], four cats in Australia, 20 months: outer coat about 25 mm and undercoat about 12 mm in summer, 30 mm and 15 mm in winter. Lehmann & Stefen [R73]: guard hairs longer than 50 mm can be attributed to wildcats, and tabby domestic cat hairs are shorter. A ratio of about 2:1 between guard and down hair length is a usable default for a shorthair, resting on Ryder's four cats only. Long-haired (FGF5) coat lengths were not found in primary data (UNVERIFIED).
- **Growth and moult (cat).** Hair growth on the mid-side follows the seasons, from 289 µg/cm²/day in summer to 62 in winter (39 short-haired cats, New Zealand, 416 days) [R71]. Cats replace hair "in a mosaic pattern" rather than in waves [R71, citing R72], and in summer no more than 70% of outer-coat and 50% of undercoat follicles were active [R70]. So neighbouring hairs are of different ages, and a coat is never made of identical hairs.
- **Band proportions.** No measured band widths in cat hairs were found. The figures available are the silver shares of [R12] (breeder-derived) and the mouse zigzag measurements of [R66]. Any proportions the app draws are illustrative.

### 9.12 Implications for drawing a hair in the app

The drawing is a vertical strip from base to tip: a tip, the middle of the shaft with its bands, and a base. Colours are named as phenotype terms, and the app maps them to its palette. In the table:

- **dark** is the eumelanin colour of the genotype: black, chocolate, cinnamon, blue, lilac or fawn;
- **light** is the phaeomelanin colour of the genotype: yellowish red, or cream under d/d;
- **red** and **deeper red** are the phaeomelanin of an orange cat, the second with more pigment;
- **white** means no pigment, and **pale** means much less pigment than normal, of the colour named in the cell.

Proportions are illustrative. The last column says what each row rests on, on this scale: **cat data** (a primary study of cats), **cat, abstract only** (a primary study of cats read only in its abstract or through a review), **other species** (mouse or human, by analogy), **proposal** (a mechanism put forward by the authors, not measured on hairs), **breeder source** (a registry standard, or breeder literature reported by a review), and **UNVERIFIED** (no source found).

| Genotype or phenotype | Tip | Middle of the shaft | Base | Basis |
| --- | --- | --- | --- | --- |
| A/-, background of a tabby (or ticked) | dark, short | one to three light bands separated by dark | dark or greyish (varies) | Bands: cat data [R13, R48]; count: breeder source [R74]; dark tip: inferred from [R48]; base: UNVERIFIED |
| A/-, hair from a dark marking | dark | dark, at most a narrow dull light band | dark | Cat data [R13] |
| a/a (any pattern) | dark | dark | dark | Cat data [R12, R67] |
| O, background | red | red, with faint lighter band(s) | red | Red: cat data [R2]; faint bands: UNVERIFIED (review statement [R12]) |
| O, hair from a marking | deeper red | deeper red | deeper red | Proposal [R2] |
| A/- I/- (silver tabby), background | dark | white band(s) | white | Effect on the yellow band: cat data [R11]; proportions: breeder source [R12] |
| A/- I/-, hair from a dark marking | dark | dark | dark or pale | UNVERIFIED (no source describes these hairs) |
| a/a I/- (smoke) | dark | dark, fading downward | white | Cat, abstract only [R67]; how far the dark reaches: UNVERIFIED |
| O A/- I/- (cameo) | pale red | white | white | Cat data [R11]; description: breeder source [R12] |
| Shaded / chinchilla (silver with a short tip) | dark, about one-third / one-eighth to one-tenth of the hair | white | white | Breeder source [R12] |
| CORIN wide band (sunshine, copper) | dark, short or absent | one wide light band | light, reaching toward the base | Cat data [R48, R50]; proportions: other species (mouse) [R66] |
| d/d (dilute) | layout as without d/d | same | same | Granules: cat, abstract only [R67]; paler look: UNVERIFIED as a measured effect |
| b/b, b^l/b^l | layout unchanged | light band unchanged | unchanged | Cat data [R7, R9] (dark parts brown or cinnamon); hair microscopy: UNVERIFIED |
| c^s/c^s, body hair | pale | pale, bands faint | pale | Other species (human) [R41]; UNVERIFIED in cats |
| c^s/c^s, point hair | dark (seal) | as for C/- | as for C/- | Other species (human) [R41]; UNVERIFIED in cats |
| W/-, or a white area of S | white | white | white | Cat data [R2] (no melanocytes reach the skin); follicle histology: UNVERIFIED |
| Hair length, shorthair | guard about 25–30 mm, down about 12–15 mm (about 2:1) | | | Cat data, but four cats in Australia only [R70] |

What is uncertain and should be said in the app's text:

- The number of bands (one to three) and their widths are illustrative; no cat measurement was found.
- The base colour of agouti hairs varies in cats (grey to light); the app can draw it dark and say so.
- The faint banding of orange agouti hairs, and its cause, are not established.
- Silver, shaded and chinchilla proportions come from breeder literature through a review.
- The down hairs (undercoat) of cats are not described in primary data; drawing one guard hair is safer than drawing a guard and a down hair with different bands.
- Colourpoint hairs have not been measured in cats; the body and point hairs of the table come from the human analogy.
- The paler look of dilute hair is not measured in cats either: the clumped granules are observed [R67], the optical effect is the usual explanation.
- The deeper red of orange markings is a proposal [R2], not a measurement.

Ideas only, not sources: hobbyist pages (for example messybeast.com and sparrows-garden.com) describe and photograph banded, smoke and shaded hairs in detail. They can suggest what to look for but are not cited here.

---

## 10. Molecular data per locus, for the gene pages

Added 1 December 2026. This section gathers, for each v1 locus, what a gene page of the site needs in order to show two things side by side: the **molecular gene**, a DNA sequence at one place on one chromosome that can be described in a single cat, with the protein it encodes and what that protein does; and the **Mendelian gene**, the variation at that place that segregates between cats, with each allele's molecular change and the phenotype it gives. Every accession, coordinate and variant name below was read on 1 December 2026 from NCBI Gene and RefSeq (E-utilities), Ensembl (REST API, release 116), UniProt (REST API) and the OMIA phene pages [R75–R78]. Where a variant name is written on a reference sequence, I also fetched that sequence and checked that the reference base and amino acid are the ones the name claims; those checks are reported as "checked on the sequence". The frameshift consequences were recomputed by translating the RefSeq coding sequence with the variant applied; where that disagrees with or adds to OMIA, it says "computed here".

Terms used below:

- **Fca126** is the reference assembly F.catus_Fca126_mat1.0 (GCF_018350175.1), the one NCBI annotation release 105 and Ensembl release 116 both use. It is built from one haplotype of one cat, so at some loci it carries a derived allele, not the wild type; this happens at four loci below.
- **felCat9** is the previous assembly, Felis_catus_9.0 (GCF_000181335.3). It appears below only where a source gives a position on it and no Fca126 position exists: the orange deletion, which Kaelin et al. and OMIA give only on felCat9. The same base has different numbers on the two assemblies.
- An **isoform** is one of several proteins made from one gene by different transcripts (different first exons, or different exons spliced in). NCBI numbers its predicted ones **X1, X2, …**; the numbers are labels, not a ranking.
- A **RefSeq** accession is NCBI's curated reference sequence: **NM_/NP_** are an mRNA and its protein that are based on cat cDNA and are marked PROVISIONAL (not yet reviewed by NCBI staff); **XM_/XP_** are mRNA and protein models predicted from the genome by NCBI's annotation pipeline; **NC_** is a chromosome of the assembly. Only five of the nine genes have an NM_ record. For the other four, OMIA names the variants on an XM_ model, and so does this section.
- **HGVS** names a variant on a reference sequence: **c.** positions count from the A of the start codon of the mRNA, **g.** positions count along the chromosome, **p.** gives the effect on the protein (with parentheses when it is predicted, not measured). "fs\*12" means a frameshift whose new stop codon is the twelfth codon counting the first changed one. **delins** is a deletion and insertion at the same place, bases replaced by other bases (c.1035_1036delinsCA: the two bases at 1035–1036 replaced by CA). **insN[617]** is an insertion of 617 bases whose sequence the name does not spell out. **dup** is a duplication; **=** means the reference already has that base.
- **In cis** means on the same chromosome copy, so the two changes are inherited together as one haplotype.
- **FERV1** is a feline endogenous retrovirus: the DNA copy of an old retrovirus, inherited in the cat genome. A full copy is flanked by two identical **long terminal repeats (LTRs)**, a few hundred bases each; a **solo LTR** is a single LTR left when the rest of the copy was lost by recombination between the two.
- A **phene page** of OMIA is its entry for one trait in one species (for example OMIA 000201-9685, agouti in the cat); a **variant ID** is OMIA's number for one variant in the table of that page.
- Coordinates are 1-based and inclusive, as OMIA and the NCBI web pages show them; (+) and (−) give the strand the gene is read from.

### 10.1 The two meanings of "gene": text for the site

This is the teaching paragraph, in English, in the frame the spec owner gave on 1 December 2026. The Spanish text will be written natively by the site with the same content, not translated from this paragraph.

> We can talk about two things when we say "gene". The **molecular gene** is a stretch of DNA at one place on one chromosome, a sequence we can read and describe in a single cat: the *ASIP* gene, for example, lies on chromosome A3 and encodes the agouti signalling protein. The **Mendelian gene** is what Mendel called a factor. It exists only as variation between individuals: we see it because some cats differ from others, and because the difference is passed on in predictable proportions. An **allele** is one of those variants. The familiar ratios among the kittens, 3:1, 1:2:1, 9:3:3:1, come from the segregation of that variation, one allele from each parent into each kitten, and not from the gene as a sequence. Two consequences follow. A Mendelian gene can be studied, and its ratios predicted, before anyone knows its molecular gene: the silver (Inhibitor) factor has been bred and predicted for decades, and its DNA is still unknown. And one Mendelian allele can stand for several different changes in the DNA: five different changes in *FGF5* have been found in long-haired cats, and the breeding data treat them all as the single long-hair allele l.

Each locus below has the same two halves. **Molecular gene**: name, chromosome and position, the reference sequences, what the protein does in pigment or hair cells. **Mendelian gene**: the alleles the app offers (and those the research lists but v1 does not offer, marked "not in v1"), each with its DNA change, its effect on the protein, its mode of action and its phenotype; where several molecular variants form one Mendelian allele; and the genotype classes a gene page can draw.

The genotype classes are for drawings in which only that locus varies. The other loci of the drawn cats should be held at one fixed genotype, called the **background** below, for example short-haired, black (B/B, D/D, C/C), mackerel tabby (A/A, T^M/T^M), no white (w+/w+), no silver (i/i); a locus that needs a different background says so.

### 10.2 O (Orange): ARHGAP36

**Molecular gene.** *ARHGAP36*, Rho GTPase activating protein 36. NCBI Gene ID 101083752 (https://www.ncbi.nlm.nih.gov/gene/101083752). Chromosome X, NC_058386.1:107,727,779–107,765,740 (+), 14 exons in the NCBI model; Ensembl ENSFCTG00005002776 spans X:107,674,967–107,765,737, so Ensembl's model starts about 53 kb further upstream than NCBI's. RefSeq has no NM_ for the cat: four predicted transcripts, of which isoform X1 is XM_006944007.5 / XP_006944069.1 (547 amino acids), the same length as the human protein (UniProt Q6ZRI8, 547 aa). No transcript is used for the variant name, because the variant is non-coding.

**What the protein does.** UniProt (human Q6ZRI8) describes ARHGAP36 as a "GTPase activator for the Rho-type GTPases". In the cat, Kaelin et al. 2025 [R2] showed that its expression in melanocytes "leads to reduced levels of the PKA catalytic subunit". PKA is the enzyme that MC1R signalling activates (through cAMP) to switch a melanocyte from red-yellow phaeomelanin to black-brown eumelanin. So when *ARHGAP36* is switched on in melanocytes, they make phaeomelanin whatever MC1R and ASIP say. The gene is normally silent in melanocytes [R2].

**Mendelian gene.** Two alleles, X-linked.

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| o (wild type) | yes | none | normal; not expressed in melanocytes | | no orange | |
| O | yes | 5,076 bp deletion in the first intron, between alternative transcription start sites, removing an ultra-conserved non-coding element; felCat9 chrX:110,432,079–110,437,154 [R2]. OMIA lists NC_018741.3:g.110432079_110437152del (felCat9) | non-coding / regulatory: protein unchanged; the gene is switched on in melanocytes (skin RNA about 13× higher in orange cats [R2]) | gain of expression (regulatory) | orange (phaeomelanin only); tortoiseshell in O/o females | variant 1752 (phene 001201) |

Notes, checked on 1 December 2026:

- OMIA gives the O variant only on felCat9, with the note that "the cat sequenced for F.catus_Fca126_mat1.0 is orange", so the Fca126 reference itself carries the deletion, with the breakpoint at NC_058386.1:107,721,951_107,721,952. That point lies about 5.8 kb upstream of the start of the NCBI gene model and inside the Ensembl model. On Fca126 the O allele therefore cannot be written as a deletion; the wild-type allele is the one that carries extra sequence. That the Fca126 cat is orange is OMIA's statement; I did not check it on the sequence (UNVERIFIED here).
- The two coordinate sets disagree by 2 bp at the right end: Kaelin et al. give 110,437,154 and a length of 5,076 bp, while OMIA's g.110432079_110437152del is 5,074 bp long. The reason is UNVERIFIED. The research quotes Kaelin's figure (section 1.1), which this section keeps.
- OMIA's variant row says "Published by Toh et al. (2024)" but cites PubMed 39605675, which is the bioRxiv preprint of Kaelin et al. (22 November 2024), not Toh et al. [R1].
- The convention line at the head of this document says that "OMIA has lifted all cat variants to Fca126". The O deletion is the exception: OMIA gives it only on felCat9, for the reason in the first note.

One molecular variant, one Mendelian allele: both 2025 papers found the same deletion in all orange cats they typed, a single origin [R1, R2].

Genotype classes to draw (the locus is X-linked, so males have one allele):

| Genotype | Typical cat |
| --- | --- |
| O/Y (male) | red (orange) tabby; markings visible as deeper red (the markings are observed; their cause is a proposal of [R2], section 9.4) |
| o/Y (male) | non-orange: black tabby on the background above |
| O/O (female) | red tabby, as O/Y |
| O/o (female) | tortoiseshell: patches of red and of black (torbie on an A/- background) |
| o/o (female) | non-orange, as o/Y |

The O page can add the rare tortoiseshell male (XXY or XX/XY chimera, section 4.2).

### 10.3 A (Agouti): ASIP

**Molecular gene.** *ASIP*, agouti signaling protein. NCBI Gene ID 492297 (https://www.ncbi.nlm.nih.gov/gene/492297). Chromosome A3, NC_058370.1:24,826,711–24,990,144 (−); Ensembl ENSFCTG00005028338. Reference for the variant name: NM_001009190.1 (https://www.ncbi.nlm.nih.gov/nuccore/NM_001009190.1), a 408 nt record that holds the coding sequence only (3 exons), and protein NP_001009190.1, 135 amino acids (UniProt Q865F0). The NCBI span of 164 kb includes predicted transcripts with extra upstream exons (13 exons in the gene model).

**What the protein does.** ASIP is a small protein secreted by the dermal papilla of the hair follicle. UniProt (cat Q865F0, by similarity): "The binding of ASP to MC1R precludes alpha-MSH initiated signaling and thus blocks production of cAMP, leading to a down-regulation of eumelanogenesis (brown/black pigment) and thus increasing synthesis of pheomelanin (yellow/red pigment)." A pulse of ASIP during hair growth gives the yellow band of an agouti hair (section 9.1).

**Mendelian gene.**

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| A (wild type) | yes | none | normal | | banded (agouti) hairs; tabby pattern visible | |
| a | yes | NM_001009190.1:c.123_124del (published c.122_123delCA [R3]); NC_058370.1:g.24831083_24831084del | p.(M42Efs\*59): frameshift; the C-terminal domain is lost | loss of function | a/a: solid colour, tabby hidden ("ghost" markings at most) | variant 493 (phene 000201) |
| A^Pbe (charcoal) | not in v1 | leopard-cat ASIP haplotype (section 5) | | | Bengal charcoal | phene 002549 |

Checked on the sequence: c.123 and c.124 of NM_001009190.1 are C and A, the codon 42 is M, and the translated mutant gives p.(M42Efs\*59) as OMIA states. The published name c.122_123delCA points at a C and a C; the deleted CA is at c.123_124. The genome positions g.24831083–24831084 read TG on the + strand, which is CA on the gene's strand.

Genotype classes to draw:

| Genotype | Typical cat |
| --- | --- |
| A/A | black (brown) mackerel tabby |
| A/a | the same: A is dominant |
| a/a | solid black |

A second row on an orange background (O/Y with A/A and with a/a) shows that the red cat keeps its markings in both: orange is epistatic to the agouti locus [R2, R28]. Whether ASIP still has a faint effect in orange agouti hairs is UNVERIFIED (section 9.4).

### 10.4 B (Brown): TYRP1

**Molecular gene.** *TYRP1*, tyrosinase related protein 1. NCBI Gene ID 554339 (https://www.ncbi.nlm.nih.gov/gene/554339). Chromosome D4, NC_058380.1:38,129,829–38,148,710 (+), 7 exons; Ensembl ENSFCTG00005011241. Reference: NM_001042560.2 (https://www.ncbi.nlm.nih.gov/nuccore/NM_001042560.2) / NP_001036025.2, 537 amino acids (UniProt Q2VPW6).

**What the protein does.** TYRP1 is an enzyme of the melanosome, the organelle in which the melanocyte makes pigment. UniProt (cat Q2VPW6, by similarity) says it "catalyzes the oxidation of 5,6-dihydroxyindole-2-carboxylic acid (DHICA)" and "may regulate or influence the type of melanin synthesized". It works on the eumelanin branch only, so its loss turns black pigment brown and leaves phaeomelanin unchanged [R7, R9].

**Mendelian gene.**

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| B (wild type) | yes | none | normal | | black eumelanin | |
| b | yes | NM_001042560.2:c.1261+5G>A, in cis with c.8C>G | splice: 51–54 nt inserted in the mRNA, p.(A420_D421insX[17^18]) per OMIA after Schmidt-Küntzel [R7]; plus p.(A3G) | reduced function (hypomorph) | chocolate (brown) | variant 379 (phene 001249) |
| b^l | yes | NM_001042560.2:c.298C>T; NC_058380.1:g.38130163C>T | p.(R100\*): stop codon | loss of function (null) | cinnamon (light brown); b/b^l is chocolate | variant 306 (phene 001249) |

Checked on the sequence: c.298 is C in codon 100 (R), and c.8 is C in codon 3 (A), on NM_001042560.2. **The Fca126 reference carries the b haplotype.** The genome reads A at NC_058380.1:38,142,265 (c.1261+5) and G at 38,129,873 (c.8), both the b bases; OMIA's note says the same for the splice site ("F.catus_Fca126_mat1.0 and NM_001042560.2 represent the A allele"). So OMIA's g. name "NC_058380.1:38142265G>A" is written from wild type to b, although the reference already has the A. The c. names on NM_001042560.2 are unaffected, because that mRNA is from cDNA and carries C at c.8. Conversely, OMIA notes that the older felCat9 reference carried the b^l T at c.298.

Genotype classes to draw (on a solid a/a background, where the eumelanin colour is clearest; a tabby row can follow):

| Genotype | Typical cat |
| --- | --- |
| B/B, B/b, B/b^l | black |
| b/b, b/b^l | chocolate |
| b^l/b^l | cinnamon |

### 10.5 C (Colour): TYR

**Molecular gene.** *TYR*, tyrosinase. NCBI Gene ID 751100 (https://www.ncbi.nlm.nih.gov/gene/751100). Chromosome D1, NC_058377.1:43,917,548–44,023,716 (−); Ensembl ENSFCTG00005016519. RefSeq has no NM_ for cat *TYR*. OMIA names the variants on the predicted transcript XM_045038634.1 (https://www.ncbi.nlm.nih.gov/nuccore/XM_045038634.1, isoform X2) / XP_044894569.1, 507 amino acids. The other model, XM_003992642.5 / XP_003992691.3, is 530 aa, and the reviewed UniProt entry P55033 is 529 aa. I aligned the three proteins: X1 and X2 are identical up to residue 455 and differ only in the C-terminal part, so every variant below, all before residue 456, has the same number on both transcripts.

**What the protein does.** Tyrosinase is the copper enzyme that starts melanin synthesis in the melanosome. UniProt (cat P55033, by similarity): it "catalyzes the initial and rate limiting step in the cascade of reactions leading to melanin production from tyrosine", hydroxylating tyrosine to DOPA and oxidising DOPA to DOPA-quinone. Both eumelanin and phaeomelanin need it, so less tyrosinase activity pales both pigments (section 2.1), and none gives an albino.

**Mendelian gene.**

| Allele | In v1 | DNA change (XM_045038634.1) | Protein (XP_044894569.1) | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| C (wild type) | yes | none | normal | | full colour | |
| c^b | yes | c.679G>T; NC_058377.1:g.44022819C>A | p.(G227W) | reduced activity | sepia (Burmese) | variant 121 (phene 000202) |
| c^s | yes | c.904G>A (published c.940G>A [R6]); g.44013031C>T | p.(G302R) (also published G301R [R7]) | temperature-sensitive loss of activity | Siamese point | variant 122 |
| c | yes | c.939del (published "c.975delC" [R8]); g.44012999del | p.(S314Pfs\*9) | loss of function (null) | albino | variant 494 |
| c^2 | not in v1 | c.1204C>T; g.43927287G>A | p.(R402\*) | loss of function (null) | albino | variant 349 |
| c^m | not in v1 | NC_058377.1:g.44012836_44012998dup, a 163 bp duplication in exon 2 and intron 2, which gives the transcript c.820_936delinsAATCTC | p.(I274_L312delinsNL): 39 residues replaced by 2, in frame | reduced activity, apparently temperature-sensitive [R4] | mocha | variant 1024 |

Checked on the sequence: c.679 is G in codon 227 (G); c.904 is G in codon 302 (G); c.939 is the last C of a CCC run in codon 313–314; c.1204 is C in codon 402 (R); codon 274 is I and codon 312 is L. **The published c.940G>A for c^s cannot be right on either RefSeq transcript:** c.940 is a T, in codon 314 (S), on both XM_045038634.1 and XM_003992642.5. The published c. numbers for c^s (c.940) and c (c.975) are both 36 nt higher than OMIA's, while the published c^b number (c.679) is not; the cause of the offset is UNVERIFIED. The research already uses OMIA's numbers (section 1.1); the sequence check confirms them. The mutant translation of c.939del gives p.(S314Pfs\*9), as OMIA states. The Fca126 reference carries the wild-type base at c^b, c^s and c^2.

Several molecular variants, one Mendelian allele: c and c^2 are two different null mutations with the same phenotype; the research recommends treating c^2 as c (section 1.2), and v1 does so by offering only c.

Genotype classes to draw (on a solid black background, a/a; the dominance is C > c^b ≥ c^s > c, with c^m recessive to C):

| Genotype | Typical cat |
| --- | --- |
| C/- | full colour, black; eyes gold, green or copper |
| c^b/c^b, c^b/c | sepia: dark brown body, slightly darker points; gold eyes ("sable" in CFA, "brown" in FIFe). c^b/c drawn as c^b/c^b: UNVERIFIED (section 2.2) |
| c^b/c^s | mink: medium contrast between body and points; aqua eyes |
| c^s/c^s, c^s/c | point: pale body, dark (seal) points on ears, face, paws and tail; blue eyes. c^s/c drawn as c^s/c^s: UNVERIFIED (section 2.2) |
| c/c | albino: white coat, pale blue eyes |

The table follows section 2.2, which marks the c^b/c and c^s/c classes and all c^m classes as partly UNVERIFIED. A c^m row (not in v1) would draw c^m/c^m as lighter than sepia with aqua eyes [R4]; its exact shade is UNVERIFIED.

### 10.6 D (Dilute): MLPH

**Molecular gene.** *MLPH*, melanophilin. NCBI Gene ID 780791 (https://www.ncbi.nlm.nih.gov/gene/780791). Chromosome C1, NC_058375.1:218,193,106–218,236,641 (+); Ensembl ENSFCTG00005008966. Reference: NM_001079655.1 (https://www.ncbi.nlm.nih.gov/nuccore/NM_001079655.1) / NP_001073123.1, 569 amino acids.

**What the protein does.** UniProt (human Q9BV36; the unreviewed cat entry M3WHG5 has the same text): melanophilin is a "Rab effector protein involved in melanosome transport", which "serves as link between melanosome-bound RAB27A and the motor protein MYO5A". The complex carries pigment granules out to the tips of the melanocyte's dendrites, from where they pass into the growing hair [R69]. Without it, pigment reaches the hair in fewer, larger clumps, and the coat looks paler (section 9.7).

**Mendelian gene.**

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| D (wild type) | yes | none | normal | | dense colour | |
| d | yes | NM_001079655.1:c.83del (published "c.83delT" [R10]); NC_058375.1:g.218197448del | p.(L28Rfs\*12): frameshift, protein of 38 residues instead of 569 | loss of function | dilute: black → blue, chocolate → lilac, cinnamon → fawn, red → cream | variant 495 (phene 000031) |

Checked on the sequence: c.83 is T, codon 28 is L, and the translated mutant gives p.(L28Rfs\*12).

Genotype classes to draw (on a solid background, then on red):

| Genotype | Typical cat |
| --- | --- |
| D/D, D/d | black (or red) |
| d/d | blue (or cream) |

### 10.7 I (Inhibitor, silver): no molecular gene

**Molecular gene: none known, so the page has no gene to show.** What is known:

- **Mapping.** Menotti-Raymond et al. 2009 [R11] mapped silver by linkage to a 3.3 Mb interval on chromosome D2, 95.87–99.21 Mb on the 2009 assembly, peak LOD 10.5. The interval is syntenic with human chr10:118.58–121.85 Mb. *SILV* (*PMEL*) was excluded. The interval has not been lifted over to Fca126 (section 6).
- **OMIA.** Silver is phene 001438-9685 [R79], "Key variant known: no", citing only [R11] (page last updated 1 December 2026). OMIA's link to OMIM 155550 is the human *PMEL* gene, which [R11] excluded in the cat. A second phene, 001584-9685 "melanin inhibitor", records the dominant factor described by Turner & Robinson 1980 [R80], also with no known variant [R79].
- **Commercial tests.** The University of Missouri feline genetics laboratory offers a test for "the DNA variant causing the silver coat coloration" and states that "the gene that is disrupted is not yet determined" and that "the DNA variant acts dominantly" (page read 1 December 2026; it names no variant and cites no paper). The 2026 Siberian review reports that Petgeno announced silver-associated variants and a test in May 2023, and that some silver cats did not carry them [R12]. No peer-reviewed paper describing either test's variant was found (searched 1 December 2026). Candidate genes: none published.

**Mendelian gene.** I > i, autosomal dominant. Dominance is the classical breeding description (OMIA 001584 cites Turner & Robinson 1980 [R80], not read), and the only current statement found is the Missouri laboratory's page, which cites no paper. Its effect: phaeomelanin is removed from the hair more than eumelanin [R11].

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| i (wild type) | yes | unknown | unknown | | normal ground colour | |
| I | yes | unknown (unpublished variant used by commercial tests) | unknown | unknown | silver tabby (A/-), smoke (a/a), cameo (orange) | phene 001438, no variant |

Genotype classes to draw (on an A/- tabby background, then on a/a, then on orange):

| Genotype | Typical cat |
| --- | --- |
| I/I, I/i | silver tabby: black markings on a near-white ground (on a/a: smoke, a solid cat with white hair bases; on orange: cameo) |
| i/i | brown (black) tabby with a warm ground |

Whether I/I differs from I/i is not established [R12]; draw them alike.

### 10.8 T (Tabby): LVRN (Taqpep)

**Molecular gene.** *LVRN*, laeverin, also called *Taqpep* (transmembrane aminopeptidase Q) and *AQPEP*. NCBI Gene ID 101101437 (https://www.ncbi.nlm.nih.gov/gene/101101437). Chromosome A1, NC_058368.1:94,476,921–94,551,700 (+), 21 exons; Ensembl ENSFCTG00005023510. RefSeq has no NM_ for the cat: OMIA uses two predicted transcripts, XM_045057763.1 / XP_044913698.1 (isoform X1, 992 aa, the same length as UniProt M3XFH7) for T139N and W841\*, and XM_045057766.1 / XP_044913701.1 (isoform X2, 936 aa) for S59\* and D228N.

**What the protein does.** A membrane-bound metalloprotease, an aminopeptidase that removes the first amino acid of peptides (UniProt human Q6Q4G3). In the cat, UniProt M3XFH7 adds from Kaelin et al. 2012 [R13]: "During skin development, may be required to establish the periodicity of tabby markings, initiating a pre-pattern at or before hair follicle development." In the coat it helps set which regions of fetal skin will later make dark hairs, which they do through Edn3 from the dermal papilla (section 9.2).

**Mendelian gene.** OMIA writes the locus Ta.

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| T^M (wild type) | yes | none | normal | | mackerel: narrow, parallel stripes | |
| t^b (Ta^b2) | yes, as t^b | XM_045057766.1:c.176C>A; NC_058368.1:g.94477275C>A | p.(S59\*) | loss of function | blotched (classic) | variant 307 (phene 001429) |
| t^b (Ta^b1) | yes, as t^b | XM_045057766.1:c.682G>A; g.94477781G>A | p.(D228N) | loss of function | blotched | variant 124 |
| t^b (Ta^b3) | yes, as t^b | XM_045057763.1:c.2522G>A; g.94536796G>A | p.(W841\*) | loss of function | blotched | variant 308 |
| Ta^as | not in v1 | XM_045057763.1:c.416A>C as listed by OMIA; see the note | p.(T139N) as published | unknown; incompletely penetrant | "atypical swirl" | variant 1429 |

Checked on the sequence: c.176 is C in codon 59 (S), c.682 is G in codon 228 (D), c.2522 is G in codon 841 (W). The two transcripts number the first 228 codons identically (I checked codons 59 and 228 on both), so all four variants can be named on the one transcript XM_045057763.1 with the same c. and p. numbers. For a data file, one transcript is simpler than OMIA's two.

**The T139N row is inconsistent in OMIA.** In one line: the Fca126 reference carries A at c.416 (codon AAC, asparagine N139), which is the amino acid of the published variant name T139N; so on the reference the variant allele is already present, and the threonine allele is written c.416A>C p.(N139T). OMIA's row pairs c.416A>C with p.(T139N), which cannot both hold, and its note says the reference "represents the C allele", which the sequence contradicts. That N139 is the derived allele follows only from Kaelin et al.'s naming T139N [R13] and is not checked further here.

Several molecular variants, one Mendelian allele: each of the three loss-of-function variants is associated with blotched [R13], and the site assumes they behave as the one allele t^b. That every combination of two of them gives blotched is what loss of function predicts; I did not find it tested in the sources read here (UNVERIFIED, an assumption of the site).

Genotype classes to draw (A/- background, Ti+/Ti+, sp/sp):

| Genotype | Typical cat |
| --- | --- |
| T^M/T^M, T^M/t^b | mackerel tabby |
| t^b/t^b | blotched (classic) tabby: broad swirls and a "bullseye" on the flank |

### 10.9 Ti (Ticked): DKK4

**Molecular gene.** *DKK4*, dickkopf WNT signaling pathway inhibitor 4. NCBI Gene ID 101099547 (https://www.ncbi.nlm.nih.gov/gene/101099547). Chromosome B1, NC_058371.1:40,428,737–40,431,634 (+), 4 exons; Ensembl ENSFCTG00005021777 (whose model starts 13 kb further upstream, at 40,415,766). RefSeq has no NM_: XM_023252567.2 / XP_023108335.2, 221 amino acids (human DKK4, UniProt Q9UBT3, is 224 aa).

**What the protein does.** DKK4 is a secreted inhibitor of WNT signalling. UniProt (human Q9UBT3): it "antagonizes canonical Wnt signaling by inhibiting LRP5/6 interaction with Wnt". In fetal cat skin, *Dkk4* is expressed in the regions that will become dark markings, and those regions later make dark hair through successive hair cycles [R14]. Like LVRN, it acts on the pattern laid down in fetal skin, before any pigment is made.

**Mendelian gene.**

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| Ti+ (wild type) | yes | none | normal | | tabby pattern set by T | |
| Ti^A (OMIA Ti^A) | yes, as Ti^A | XM_023252567.2:c.188G>A; NC_058371.1:g.40429492G>A | p.(C63Y); secretion reduced by about 60% [R14] | loss of function | ticked | variant 1307 (phene 001484) |
| Ti^A (OMIA Ti^CK) | yes, as Ti^A | XM_023252567.2:c.53C>T; g.40428846C>T | p.(A18V), in the signal peptide; affects its cleavage [R14] | loss of function | ticked | variant 1308 |

Checked on the sequence: c.53 is C in codon 18 (A), c.188 is G in codon 63 (C). The Fca126 reference carries the wild type at both.

Several molecular variants, one Mendelian allele: the app's Ti^A stands for either DKK4 variant. Compound heterozygotes C63Y/A18V are ticked, so the two behave as one semidominant allele [R14, R15].

Genotype classes to draw (A/- background, T^M/T^M):

| Genotype | Typical cat |
| --- | --- |
| Ti^A/Ti^A | ticked: body without stripes, every hair banded |
| Ti^A/Ti+ | ticked body with residual bars on the legs and the tail [R14] |
| Ti+/Ti+ | mackerel tabby (or blotched, by T) |

### 10.10 Sp (Spotted): no molecular gene

**Molecular gene: none known, so the page has no gene to show.** Eizirik et al. 2010 [R16] showed by pedigree mapping that at least three loci set the tabby pattern, and that "one or more additional loci act as modifiers and create a spotted coat by altering mackerel stripes". They mapped Ticked and Tabby but not the spotting modifier, and gave no interval for it. Kaelin et al. 2024 [R47], with genomes of Bengal cats, found that the leopard-cat segments of the Bengal genome "were not necessary for expression of rosette color patterns", so the spots and rosettes of that breed come from domestic-cat variation; no gene was named. No OMIA phene, no candidate gene and no commercial test for spotting were found (searched 1 December 2026).

**Mendelian gene.** The spec models Sp > sp+ as a dominant modifier of mackerel, and marks that as an assumption; the research found no data on its inheritance and calls it "possibly several" loci (section 1.2).

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| sp+ | yes | unknown | unknown | | stripes stay stripes | none |
| Sp | yes | unknown | unknown | unknown | mackerel stripes broken into spots | none |

Genotype classes to draw (A/- background, T^M/T^M, Ti+/Ti+); the page should say that the single-locus model is a simplification:

| Genotype | Typical cat |
| --- | --- |
| Sp/Sp, Sp/sp+ | spotted tabby |
| sp+/sp+ | mackerel tabby |

### 10.11 KIT (W, S, w+, w^g): KIT

**Molecular gene.** *KIT*, KIT proto-oncogene, receptor tyrosine kinase. NCBI Gene ID 493766 (https://www.ncbi.nlm.nih.gov/gene/493766). Chromosome B1, NC_058371.1:161,303,938–161,389,917 (−), 21 exons; Ensembl ENSFCTG00005001932, whose canonical transcript has exon 1 at 161,389,782–161,390,172 and exon 2 at 161,348,758–161,349,039. Reference: NM_001009837.3 (https://www.ncbi.nlm.nih.gov/nuccore/NM_001009837.3) / NP_001009837.3, 978 amino acids (UniProt Q28889).

**What the protein does.** KIT is a receptor on the cell surface: when its ligand, stem cell factor (KITLG), binds, its kinase domain switches on signals for survival and proliferation. UniProt (cat Q28889) lists among its roles "cell survival and proliferation, hematopoiesis, stem cell maintenance, gametogenesis, mast cell development ... and in melanogenesis". For the coat, the role that matters is in melanoblasts, the precursors of pigment cells: they need KIT signalling to survive while they migrate from the neural crest to the skin; where they do not arrive, the hair is white [R2, section 9.10].

**Mendelian gene.**

| Allele | In v1 | DNA change | Protein | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| W | yes | NC_058371.1:g.161388687_161388688insN[617]: solo FERV1 LTR in intron 1 (623 bp in David et al. [R17]) | non-coding / regulatory: protein unchanged; the insertion is thought to alter KIT expression in melanoblasts (mechanism UNVERIFIED) | dominant; regulatory | all white; blue eyes and deafness more frequent (section 4.1) | variant 994 (phene 000209) |
| S | yes | g.161388687_161388688insN[7125]: a full-length FERV1 at the same site in intron 1 | non-coding / regulatory | incompletely dominant; regulatory | white spotting: bicolour in S/w+, van or harlequin in S/S, with wide overlap (section 4.5) | variant 732 (phene 001737) |
| w+ (wild type) | yes | none | normal | | no white | |
| w^g | yes | NM_001009837.3:c.1035_1036delinsCA; NC_058371.1:g.161337385_161337386delinsTG | p.(E345_H346delinsDN): two adjacent amino acids changed, in frame | recessive; presumed partial loss of function (UNVERIFIED) | white paws (Birman gloving) | variant 620 (phene 001580) |
| w^sal | not in v1 | NC_058371.1:g.161142880_161237957del: a deletion about 65 kb downstream of KIT | non-coding / regulatory | recessive | salmiak: white-tipped, roan-like hair | variant 1695 (phene 001737) |

Checked on the sequence and the gene model: the W/S insertion site, g.161,388,687, lies 1.1 kb inside intron 1 (between exon 1, which ends at 161,389,782 on this minus-strand gene, and exon 2), as OMIA and [R17] say. c.1035_1036 of NM_001009837.3 read GC, codons 345 and 346 are E and H, and CA in their place gives D and N; on the genome's + strand the same change is TG, which OMIA writes "deinsTG", a typo for delinsTG. OMIA writes the gloving allele as "g", where the research writes w^g. The salmiak coordinates span 95,078 bp, while OMIA's own description says "a 94 991 bp deletion" and the paper's title says 95 kb [R19]; the 87 bp difference is UNVERIFIED (an insertion at the junction would explain it). The 617 versus 623 bp size of W is discussed in the executive summary (item 10).

Two molecular variants of one locus at one site: W and S are two insertions of the same retrovirus, FERV1, at the same place in intron 1. S is the whole element, 7,125 bp, with an LTR at each end; W is a single LTR alone, about 620 bp. So the S insertion contains a sequence like W's, twice, plus the viral genes between them. That W arose from S by loss of the internal part is a plausible reading, not a finding of [R17] (UNVERIFIED). The two give two different Mendelian alleles. This is the reverse of FGF5: there, different DNA changes give one allele; here, two changes at one site give two alleles with different phenotypes.

Genotype classes to draw (on any coloured background; the dominance is W > S > w+ > w^g):

| Genotype | Typical cat |
| --- | --- |
| W/- | all white; eyes blue, odd or gold (genotype-weighted, section 2.1) |
| S/S | high white: van or harlequin (illustrative; overlaps with S/w+) |
| S/w+, S/w^g | bicolour: white belly, chest, legs and often face. S/w^g drawn as S/w+ is untested: S has not been crossed with w^g in a published study (UNVERIFIED, executive summary item 12) |
| w+/w+, w+/w^g | no white |
| w^g/w^g | white paws only (gloves) |

### 10.12 L (Long hair): FGF5

**Molecular gene.** *FGF5*, fibroblast growth factor 5. NCBI Gene ID 100136904 (https://www.ncbi.nlm.nih.gov/gene/100136904). Chromosome B1, NC_058371.1:139,633,522–139,655,222 (−); Ensembl has a protein-coding gene at this position, ENSFCTG00005026072 (B1:139,632,201–139,657,472), with no gene symbol attached, so a search of Ensembl for "FGF5" in cat returns nothing. Reference: NM_001114546.1 (https://www.ncbi.nlm.nih.gov/nuccore/NM_001114546.1) / NP_001108018.1, 270 amino acids (UniProt M3X9S6), 3 exons.

**What the protein does.** FGF5 is a secreted growth factor that controls the hair cycle. UniProt (cat M3X9S6, by similarity): it "functions as an inhibitor of hair elongation by promoting progression from anagen, the growth phase of the hair follicle, into catagen". A hair grows for as long as anagen lasts; without FGF5, anagen lasts longer and the hair grows longer. It acts on the hair follicle, not on pigment cells.

**Mendelian gene.** All five l variants are recessive and associated with long hair [R21, R22, R23]. What is shown and what is assumed differ by variant. M1 and M3 are frameshifts and M2 a stop codon, so their loss of function is expected from the sequence. M4 and M5 each change one amino acid; that they abolish FGF5 function is inferred from their association with long hair, not measured. The research states that the five are interchangeable in compound heterozygotes (executive summary item 13); I did not read the compound-heterozygote data in the papers here, so the site's single allele l is partly an assumption (UNVERIFIED for combinations other than M3 with M4, which occur together on one haplotype).

| Allele | In v1 | DNA change (NM_001114546.1) | Protein (NP_001108018.1) | Mode | Phenotype | OMIA |
| --- | --- | --- | --- | --- | --- | --- |
| L (wild type) | yes | none | normal | | short hair | |
| l, M1 (l^Rag) | yes, as l | c.356_357insT (published c.ins356T); g.139653676_139653677insA | p.(M119Ifs\*43) computed here; OMIA writes p.(M119Ifs) without the stop | loss of function | long hair | variant 595 (phene 000439) |
| l, M2 (l^NFC) | yes, as l | c.406C>T; g.139645946G>A | p.(R136\*) | loss of function | long hair | variant 311 |
| l, M3 (l^MCC1) | yes, as l | c.474del (published c.474delT); g.139634261del | p.(F158Lfs\*104) computed here; OMIA gives none, since on the same haplotype as M4 the effect differs (next note) | loss of function | long hair | variant 498 |
| l, M4 | yes, as l | c.475A>C; g.139634260= on Fca126 (see note) | p.(T159P) | missense; loss of function inferred | long hair | variant 130 |
| l, M5 (l^MCC2) | yes, as l | c.577G>A; g.139634158C>T | p.(A193T) | missense; loss of function inferred | long hair | variant 1368 |

Checked on the sequence: c.356–357 lie in codon 119 (M); c.406 is C in codon 136 (R); c.474 is the last T of codon 158 (TTT, F); c.475 is A in codon 159 (T); c.577 is G in codon 193 (A). Translating M1 and M3 with the variant applied gives the frameshifts in the table. M3 and M4 together on one haplotype, c.[474del;475A>C], translate to p.(T159Pfs\*103) (computed here). **The Fca126 reference carries M4:** the genome reads G at NC_058371.1:139,634,260, which is C at c.475 on this minus-strand gene, as OMIA's note says (OMIA corrected its g. name to "g.139634260=" on 31 August 2026). The NM_ record, from cDNA, carries the wild-type A.

Several molecular variants, one Mendelian allele: five different DNA changes in *FGF5* are found in long-haired cats, three of them clearly breaking the protein, and the site treats any two of them together as l/l, a long-haired cat. This is the clearest example in v1 of the difference between the molecular and the Mendelian gene; a teacher can show the five on the gene's diagram and then one l in the Punnett square.

Genotype classes to draw:

| Genotype | Typical cat |
| --- | --- |
| L/L, L/l | short hair |
| l/l (any two of M1–M5) | long hair |

Because *FGF5* and *KIT* lie 22 Mb apart on B1, the two loci are loosely linked (section 6); a gene page that shows a cross with both should say so.

### 10.13 Summary tables for the data file

Per locus. Positions are on Fca126, 1-based. "RefSeq used" is the transcript on which the per-allele table below writes the variant names.

| Locus | Gene | Full name | NCBI Gene ID | Chr | RefSeq chromosome | Start–end (strand) | RefSeq used (mRNA / protein, aa) | RefSeq status | Ensembl gene | UniProt | OMIA phene(s) | Several variants as one allele | Molecular gene known |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| O | ARHGAP36 | Rho GTPase activating protein 36 | 101083752 | X | NC_058386.1 | 107,727,779–107,765,740 (+) | none for the variant (non-coding); isoform X1 XM_006944007.5 / XP_006944069.1, 547 | predicted | ENSFCTG00005002776 | Q6ZRI8 (human) | 001201-9685 | no | yes |
| A | ASIP | agouti signaling protein | 492297 | A3 | NC_058370.1 | 24,826,711–24,990,144 (−) | NM_001009190.1 / NP_001009190.1, 135 | provisional | ENSFCTG00005028338 | Q865F0 | 000201-9685 | no | yes |
| B | TYRP1 | tyrosinase related protein 1 | 554339 | D4 | NC_058380.1 | 38,129,829–38,148,710 (+) | NM_001042560.2 / NP_001036025.2, 537 | provisional | ENSFCTG00005011241 | Q2VPW6 | 001249-9685 | no | yes |
| C | TYR | tyrosinase | 751100 | D1 | NC_058377.1 | 43,917,548–44,023,716 (−) | XM_045038634.1 / XP_044894569.1, 507 | predicted | ENSFCTG00005016519 | P55033 | 000202-9685 | yes: c and c^2 (v1 offers c) | yes |
| D | MLPH | melanophilin | 780791 | C1 | NC_058375.1 | 218,193,106–218,236,641 (+) | NM_001079655.1 / NP_001073123.1, 569 | provisional | ENSFCTG00005008966 | M3WHG5 (unreviewed) | 000031-9685 | no | yes |
| I | unknown | | | D2 (old assembly) | | 95.87–99.21 Mb on the 2009 assembly; not lifted to Fca126 | none | | | | 001438-9685; 001584-9685 | | no |
| T | LVRN | laeverin (Taqpep) | 101101437 | A1 | NC_058368.1 | 94,476,921–94,551,700 (+) | XM_045057763.1 / XP_044913698.1, 992 (OMIA also uses XM_045057766.1 / XP_044913701.1) | predicted | ENSFCTG00005023510 | M3XFH7 | 001429-9685 | yes: three variants as t^b | yes |
| Ti | DKK4 | dickkopf WNT signaling pathway inhibitor 4 | 101099547 | B1 | NC_058371.1 | 40,428,737–40,431,634 (+) | XM_023252567.2 / XP_023108335.2, 221 | predicted | ENSFCTG00005021777 | Q9UBT3 (human) | 001484-9685 | yes: two variants as Ti^A | yes |
| Sp | unknown | | | unknown | | not mapped | none | | | | none | | no |
| KIT | KIT | KIT proto-oncogene, receptor tyrosine kinase | 493766 | B1 | NC_058371.1 | 161,303,938–161,389,917 (−) | NM_001009837.3 / NP_001009837.3, 978 | provisional | ENSFCTG00005001932 | Q28889 | 000209-9685; 001737-9685; 001580-9685 | no (the reverse: two insertions at one site are two alleles) | yes |
| L | FGF5 | fibroblast growth factor 5 | 100136904 | B1 | NC_058371.1 | 139,633,522–139,655,222 (−) | NM_001114546.1 / NP_001108018.1, 270 | provisional | ENSFCTG00005026072 (no symbol in Ensembl) | M3X9S6 | 000439-9685 | yes: five variants as l | yes |

URLs follow one pattern: NCBI Gene `https://www.ncbi.nlm.nih.gov/gene/<Gene ID>`, RefSeq `https://www.ncbi.nlm.nih.gov/nuccore/<accession>` (and `/protein/<accession>`), Ensembl `https://www.ensembl.org/Felis_catus/Gene/Summary?g=<Ensembl ID>`, UniProt `https://www.uniprot.org/uniprotkb/<accession>`, OMIA `https://omia.org/OMIA<phene>/9685/`.

Per allele. "App allele" is the identifier the site's data file `src/data/loci.json` uses for that allele (for example `bl` for b^l, `wwt` for w+).

| Locus | App allele | Molecular variant | DNA change (HGVS) | Genomic (Fca126) | Protein | Kind | Mode | Phenotype | OMIA variant | Reference carries it |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| O | O | 5 kb intronic deletion | felCat9 NC_018741.3:g.110432079_110437152del (OMIA); chrX:110,432,079–110,437,154, 5,076 bp [R2] | not given; breakpoint NC_058386.1:107721951_107721952 | none (regulatory) | non-coding / regulatory | gain of expression | orange | 1752 | yes (per OMIA) |
| A | a | a | NM_001009190.1:c.123_124del | NC_058370.1:g.24831083_24831084del | p.(M42Efs\*59) | frameshift | loss of function | solid (non-agouti) | 493 | no |
| B | b | b | NM_001042560.2:c.[8C>G;1261+5G>A] | NC_058380.1:g.38129873 and g.38142265 | p.(A3G) + splice defect | splice | hypomorph | chocolate | 379 | yes (both bases) |
| B | bl | b^l | NM_001042560.2:c.298C>T | NC_058380.1:g.38130163C>T | p.(R100\*) | nonsense | loss of function | cinnamon | 306 | no |
| C | cb | c^b | XM_045038634.1:c.679G>T | NC_058377.1:g.44022819C>A | p.(G227W) | missense | reduced activity | sepia | 121 | no |
| C | cs | c^s | XM_045038634.1:c.904G>A | NC_058377.1:g.44013031C>T | p.(G302R) | missense | temperature-sensitive | point | 122 | no |
| C | c | c | XM_045038634.1:c.939del | NC_058377.1:g.44012999del | p.(S314Pfs\*9) | frameshift | loss of function | albino | 494 | no |
| C | (c; not in v1) | c^2 | XM_045038634.1:c.1204C>T | NC_058377.1:g.43927287G>A | p.(R402\*) | nonsense | loss of function | albino | 349 | no |
| C | (not in v1) | c^m | XM_045038634.1:c.820_936delinsAATCTC | NC_058377.1:g.44012836_44012998dup | p.(I274_L312delinsNL) | duplication, in-frame | reduced | mocha | 1024 | UNVERIFIED |
| D | d | d | NM_001079655.1:c.83del | NC_058375.1:g.218197448del | p.(L28Rfs\*12) | frameshift | loss of function | dilute | 495 | no |
| I | I | unknown | | | | | | silver | none | |
| T | tb | Ta^b2 | XM_045057763.1:c.176C>A (OMIA: on XM_045057766.1, same number) | NC_058368.1:g.94477275C>A | p.(S59\*) | nonsense | loss of function | blotched | 307 | no |
| T | tb | Ta^b1 | XM_045057763.1:c.682G>A (OMIA: on XM_045057766.1, same number) | NC_058368.1:g.94477781G>A | p.(D228N) | missense | loss of function | blotched | 124 | no |
| T | tb | Ta^b3 | XM_045057763.1:c.2522G>A | NC_058368.1:g.94536796G>A | p.(W841\*) | nonsense | loss of function | blotched | 308 | no |
| T | (not in v1) | Ta^as | relative to the reference: XM_045057763.1:c.416A>C p.(N139T) gives the ancestral T (OMIA row inconsistent) | NC_058368.1:g.94477515 | T139N as published | missense | unknown | atypical swirl | 1429 | yes (N139), by the sequence |
| Ti | TiA | Ti^A (C63Y) | XM_023252567.2:c.188G>A | NC_058371.1:g.40429492G>A | p.(C63Y) | missense | loss of function | ticked | 1307 | no |
| Ti | TiA | Ti^CK (A18V) | XM_023252567.2:c.53C>T | NC_058371.1:g.40428846C>T | p.(A18V) | missense | loss of function | ticked | 1308 | no |
| Sp | Sp | unknown | | | | | | spotted | none | |
| KIT | W | W | | NC_058371.1:g.161388687_161388688insN[617] | none (regulatory) | FERV1 LTR insertion, intron 1 | dominant, regulatory | white | 994 | no |
| KIT | S | S | | NC_058371.1:g.161388687_161388688insN[7125] | none (regulatory) | full FERV1 insertion, intron 1 | regulatory | white spotting | 732 | no |
| KIT | wg | w^g | NM_001009837.3:c.1035_1036delinsCA | NC_058371.1:g.161337385_161337386delinsTG | p.(E345_H346delinsDN) | in-frame delins | recessive | gloving | 620 | no |
| KIT | (not in v1) | w^sal | | NC_058371.1:g.161142880_161237957del | none (regulatory) | ≈95 kb deletion, ≈65 kb downstream | recessive | salmiak | 1695 | no |
| L | l | M1 | NM_001114546.1:c.356_357insT | NC_058371.1:g.139653676_139653677insA | p.(M119Ifs\*43) (computed here) | frameshift | loss of function | long hair | 595 | no |
| L | l | M2 | NM_001114546.1:c.406C>T | NC_058371.1:g.139645946G>A | p.(R136\*) | nonsense | loss of function | long hair | 311 | no |
| L | l | M3 | NM_001114546.1:c.474del | NC_058371.1:g.139634261del | p.(F158Lfs\*104) alone (computed here) | frameshift | loss of function | long hair | 498 | no |
| L | l | M4 | NM_001114546.1:c.475A>C | NC_058371.1:g.139634260= | p.(T159P) | missense | loss of function inferred | long hair | 130 | yes |
| L | l | M5 | NM_001114546.1:c.577G>A | NC_058371.1:g.139634158C>T | p.(A193T) | missense | loss of function inferred | long hair | 1368 | no |

"Reference carries it" was checked by reading the Fca126 base at each SNV position; for the insertions and deletions it rests on the OMIA notation, which writes them as changes from the reference.

### 10.14 What remained UNVERIFIED

- That the Fca126 reference cat is orange and carries the O deletion: OMIA's statement, not checked on the sequence.
- The 2 bp difference between Kaelin's and OMIA's felCat9 end coordinate of the O deletion (110,437,154 versus 110,437,152).
- The cause of the 36 nt offset between the published c. numbers of c^s (c.940) and c (c.975) and the RefSeq numbers (c.904, c.939).
- The phenotypes of c^m/c^m, c^b/c^m and c^s/c^m, and those of c^b/c and c^s/c as distinct from c^b/c^b and c^s/c^s (from section 2.2).
- That the three LVRN blotched variants give blotched in every compound heterozygote.
- Whether N139 in LVRN is the derived allele: inferred from Kaelin et al.'s name T139N and the reference sequence, not from a population study read here.
- The mechanism by which W and S, both in intron 1, alter KIT in melanoblasts; and the mode of action of w^g (presumed partial loss of function).
- The phenotype of S/w^g and the relation of S to w^g and w^sal (from section 1.2).
- The 87 bp difference between OMIA's coordinates (95,078 bp) and its stated size (94,991 bp) of the salmiak deletion.
- The frameshift consequences of FGF5 M1 and M3 (p.(M119Ifs\*43), p.(F158Lfs\*104), and p.(T159Pfs\*103) for the M3–M4 haplotype): computed here from NM_001114546.1, not published in this form.
- That Ensembl's unnamed gene ENSFCTG00005026072 is *FGF5*: inferred from its position only.
- For I: the variant of the commercial tests and the gene; whether I/I differs from I/i; a current published source for its dominance.
- That FGF5 M4 and M5 abolish function, and that all combinations of the five l variants give long hair.
- That W arose from S by loss of the internal part of FERV1.
- For Sp: any mapping, gene, mode of inheritance, or the number of loci involved; the dominant single-locus model of the spec is an assumption.

---

## 11. Why an allele is dominant or recessive, and how each gene interacts with the others

Added 1 December 2026. This section answers two questions for each gene page. First, for each pair of alleles of a v1 locus, what in the molecular gene makes one allele dominant, recessive or intermediate to the other, and how far that is shown in cats. Second, how the genotype at each locus changes or hides the visible effect of the others, with a pair of genotypes the page can draw side by side to show it. It builds on section 10: dominance is a relation between Mendelian alleles, seen by comparing the phenotypes of cats that differ at one locus; its explanation lies in what the molecular gene's product does, and how much of it each allele makes.

Each mechanism below carries one of four labels:

- **shown in cats**: a cat study measured it (expression, protein, or a count of cats by genotype and phenotype), with the number of cats where it is small;
- **cat, from a review**: a cat statement taken from a review or from the authors' description, not from a measurement read here;
- **cat, inferred**: the cat data are compatible with it and nothing else is proposed, but nobody measured the mechanism in cats;
- **general principle**: it is the usual explanation of that kind of allele, from the reviews of dominance [R81, R82, R83] or from another species, applied to the cat by analogy. The analogy is closest for enzymes, the case Kacser and Burns analysed, and looser for secreted signals and transport adaptors, which this section says where it applies;
- **UNVERIFIED**: no source was found for it.

Sources: the full texts of Kaelin et al. 2021 [R14], Kaelin et al. 2025 [R2], David et al. 2014 [R17] and the Górska 2026 review [R12] were read through Europe PMC and PubMed Central on 1 December 2026; Kaelin et al. 2012 [R13] was read through PubMed Central. For every other paper cited here, including the three reviews [R81, R82, R83] and the mouse papers [R84, R85, R86], only the abstract was read; the text marks these "abstract only" where it leans on them.

Terms used below:

- **Genotype notation.** A genotype is two alleles with a slash, A/a. An X-linked locus in a male has one allele and a Y, O/Y. A dash stands for any allele, so A/- is A/A or A/a.
- The **background** is the fixed genotype of all the loci not being compared in a drawing, as defined in section 10 (after 10.1): short-haired, black (B/B, D/D, C/C), mackerel tabby (A/A, T^M/T^M), no white (w+/w+), no silver (i/i), with Ti+/Ti+, sp+/sp+ and o/Y added here.
- A **compound heterozygote** carries two different variants of one gene, one on each copy, for example the two blotched variants S59\* and W841\* of *LVRN*. Two variants **fail to complement** when such a compound heterozygote shows the mutant phenotype: neither copy supplies the missing function, so they behave as one Mendelian allele.
- **Penetrance** is the share of cats with a genotype that show its phenotype at all; it is incomplete when some carriers look wild type.
- For two alleles x and y of one locus, x is **dominant** to y when x/y looks like x/x; y is then **recessive**. The relation is **semidominant** (also called incomplete dominance) when x/y is intermediate between x/x and y/y. It is **codominant** when x/y shows the product of both alleles side by side. Yu et al. call c^m "co-dominant" with c^b for an intermediate phenotype [R4], and the mink c^b/c^s is often described the same way; this section writes "intermediate" for both.
- Dominance belongs to a pair of alleles and to the phenotype being scored, not to one allele. The same W allele is fully dominant for a white coat and semidominant for blue eyes and deafness (below).
- A **loss-of-function** allele makes less of a working product than the wild type. It is **null** when it makes none, and **hypomorphic** when it makes some. A **gain-of-function** allele makes a product in a new place or time, or one with a new or stronger activity. **Ectopic expression** is a gene switched on in a cell type where it is normally silent.
- A gene is **haplosufficient** when one working copy, about half the normal amount of product, gives the normal phenotype; it is **haploinsufficient** when half the product gives a visible change. A **dominant-negative** product is a faulty protein that also stops the normal one from working, for example by joining it in a complex.
- **Epistasis**: the genotype at one locus hides or changes the visible effect of another locus. The locus whose effect is hidden is **hypostatic**. In a pathway, a gene that acts later usually hides the genes that act earlier.
- The **pre-pattern** is the map of future dark and light regions laid down in fetal skin before any hair or pigment is made; in the cat it is visible as regions that express *Dkk4* [R14].
- A **reaction–diffusion** system is a pair of signals made by the same cells, a short-range activator and a long-range inhibitor that spreads further. Starting from uniform tissue, their interplay produces regularly spaced spots or stripes, whose spacing depends on how much of each signal there is.

### 11.1 The general principle

**Kacser and Burns 1981 [R81].** Most genes known in 1981 encoded enzymes. An enzyme acts in a chain of reactions, and the output of the chain, its **flux**, depends on all the enzymes of the chain together. The share of control that one enzyme has over the flux is usually small, because the shares of all the enzymes of the chain add up to one. "A reduction to 50% activity in the heterozygote, a common feature for many mutants, is therefore not expected to be detectable in the phenotype. The mutant would therefore be described as 'recessive'." So recessiveness of loss-of-function alleles follows from the kinetics of enzyme chains, without any selection for it. Abstract read; general principle.

**Wilkie 1994 [R82].** "Studies of mutagenesis in many organisms indicate that the majority (over 90%) of mutations are recessive to wild type." The review sorts the minority, the dominant or semidominant mutations, into eight molecular classes: (1) reduced gene dosage or activity (haploinsufficiency); (2) increased gene dosage; (3) ectopic or temporally altered expression; (4) increased or constitutive protein activity; (5) dominant-negative effects; (6) altered structural proteins; (7) toxic protein alterations; (8) new protein functions. Abstract read; general principle.

**Zschocke, Byers and Wilkie 2023 [R83]** restate the point for medical genetics: whether an allele shows in a heterozygote depends on the "quantitative and/or qualitative effects of individual variants" and on "allelic and non-allelic interactions". Abstract read; general principle.

What follows for the site. The phenotype rises with the amount of working product and then levels off. This curve is my illustration of Kacser and Burns' argument, not a figure taken from their paper (I read only its abstract), and no such curve has been measured for any cat gene. An allele pair whose products both fall on the level part looks alike in every combination (C/C and C/c are both full colour). Where the amounts fall on the rising part, the heterozygote is intermediate (c^b/c^s, mink). The argument was made for enzymes in a chain. For a secreted signal (ASIP, FGF5, DKK4) or a transport adaptor (MLPH), "half the product is enough" is the same idea used more loosely: whether half is enough depends on how the receiving cells respond, which Kacser and Burns did not analyse. Recessive loss of function is the expected case; a dominant allele needs a reason from Wilkie's eight classes, and the gene page should give it or say it is unknown.

### 11.2 Part A: the mechanism of dominance, locus by locus

#### O (ARHGAP36), O and o, X-linked

- **O/Y versus o/Y, and O/O versus o/o.** O is a gain of expression. The 5 kb deletion "leads to ectopic and melanocyte-specific expression" of *Arhgap36*, which is silent in normal melanocytes. Orange skin had 13 times more *Arhgap36* RNA than non-orange skin (qRT-PCR, 4 cats per group), and single-cell RNA showed no *Arhgap36* transcripts in melanoblasts with the normal allele [R2]. This is Wilkie's class (3), ectopic expression [R82]. **Shown in cats.** How the deletion switches the gene on is a proposal: the authors think "the deletion generates ectopic enhancer function", and also consider that it removes a repressor [R2]. **Proposal, not shown.**
- **O/o females.** No allele is dominant here. In each melanocyte clone one X chromosome is silenced at random early in the embryo, so each clone expresses either O or o, never both. In the single-cell data of a calico fetus, *Arhgap36* was expressed in one of the two melanoblast populations, and the authors infer that the populations differ in which X was silenced [R2]. The tortoiseshell is a mosaic of the two homozygous-like phenotypes, clone by clone. **Shown in cats, in one fetus**: the single-cell evidence comes from one calico fetus; that tortoiseshell patches are X-inactivation clones is the classical explanation [R2]. For the site: "codominance", the textbook label often given to the tortoiseshell, is the wrong term. Mosaicism by X inactivation is the right one. (A hypothetical autosomal O would be expected to be dominant, because the normal allele cannot cancel expression switched on from the other copy. That is a general principle; no such allele exists.)
- Whether O/O females differ from O/Y males in the depth of red is not reported (UNVERIFIED; the site draws them alike).

#### A (ASIP), A and a

- **A/a looks like A/A.** The a allele is a frameshift that loses the C-terminal domain of the protein (section 10.3) [R3]. One A copy is enough for the agouti band: haplosufficiency of a secreted signal. **General principle, by the looser analogy** [R81, R82]: ASIP is a signal that blocks a receptor, not an enzyme in a chain. The amount of ASIP in A/a cats has not been measured (UNVERIFIED).
- **A side note that a gene page can use (cat, inferred).** The Bengal charcoal is a compound heterozygote of the leopard-cat ASIP haplotype A^Pbe with the domestic a (56 of 64 charcoal cats), which gives "a darker, yet not completely melanistic coat" [R46]. The authors' explanation is that the leopard-cat allele works less well in a domestic background. On that reading, one weak ASIP copy is below the level part of the curve, while one A copy is on it. This allele is not in v1.

#### B (TYRP1), B, b and b^l

- **B/b and B/b^l look like B/B.** b^l is a stop codon at residue 100 of 537, a null on the sequence [R9, R7]. One B copy gives black: haplosufficiency of the enzyme, the case of Kacser and Burns. **General principle** [R81]; TYRP1 activity in B/b^l cats was not measured (UNVERIFIED).
- **b/b^l looks like b/b (chocolate), and b^l/b^l is lighter (cinnamon).** The b allele is a splice-site change that adds 17 or 18 amino acids inside the protein, in frame [R7], so b is expected to keep some activity. b is therefore a hypomorph, and one b copy gives as much brown as two. The order B > b > b^l was confirmed by segregation in a 60-cat pedigree, and Lyons et al. write that b/b and b/b^l are "supposedly" chocolate [R9]. **Cat, inferred.** No one measured the TYRP1 activity of the b protein, or whether some b transcripts are spliced normally (UNVERIFIED). That b/b^l is exactly as dark as b/b is the classical description, not a measurement (UNVERIFIED).

#### C (TYR), C, c^b, c^s, c (and c^m, c^2, not in v1)

- **C is dominant to every other allele.** One working tyrosinase copy gives full colour. The albino alleles are nulls (c is a frameshift, c^2, not in v1, a stop) [R8, R5]. Haplosufficiency of an enzyme. **General principle** [R81, R82]; no measurement of TYR activity in C/c cats was found (UNVERIFIED).
- **c^b and c^s are recessive to C,** and both carry one amino-acid change: G227W and G302R [R6, R7]. Both are partial losses of activity whose strength depends on temperature: Burmese is "less temperature-sensitive" than Siamese [R6]. How the change acts on the protein is not measured for the cat enzyme. A cell study (not checked for peer review, [R40]) reports that the G302R protein aggregates and is broken down faster at non-permissive temperature. The mouse Himalayan allele (H420R) [R84] and the human temperature-sensitive OCA1 allele (R422Q) [R41, R42] are the closest analogues. **Other species; UNVERIFIED in cats.**
- **c^b/c^s (mink) is intermediate between c^b/c^b (sepia) and c^s/c^s (point).** The usual explanation is that each allele makes its own partly active enzyme, and the activities add up: at body temperature c^b/c^s has more than c^s/c^s and less than c^b/c^b. Both lie on the rising part of the curve of 11.1, so the heterozygote is intermediate. **General principle; UNVERIFIED in cats**: no activity of either cat enzyme has been measured. Imes et al. wrote c^b ≥ c^s [R8] and Yu et al. c^b = c^s [R4]; the mink phenotype fits "=" (neither dominant), and the site should draw it intermediate, as section 2.2 does.
- **c^s/c and c^b/c.** The same reasoning predicts that one c^s copy gives less enzyme than two, so c^s/c should be lighter than c^s/c^s. This is the classical expectation, not a measurement (section 2.2; UNVERIFIED).
- **c^m (not in v1)** is an in-frame loss of 37 amino acids, recessive to C, and c^b/c^m kittens were lighter than c^b/c^b, "suggesting that the allele is temperature-sensitive and co-dominant" with c^b [R4]. The authors add that its "interactions with the c^b and c^s alleles are unclear due to the temperature-sensitivity of the alleles" [R4]. **Cat, partly shown.**

#### D (MLPH), D and d

- **D/d looks like D/D.** d is a frameshift that leaves 38 of 569 residues, a null on the sequence [R10]. Dilute is "a fully penetrant, autosomal recessive trait" [R10]. One copy of melanophilin is enough to move the pigment granules to the tips of the melanocyte: haplosufficiency of a transport adaptor. **General principle, by the looser analogy**: melanophilin links two other proteins rather than catalysing a step; not measured in cats (UNVERIFIED).

#### I (Inhibitor), I and i

- **I/i looks like I/I (as far as is known).** No gene and no variant are published (section 10.7), so the mechanism is unknown. Classical breeding data call I dominant [R80, through OMIA], and the review states that an I/I versus I/i dosage effect "has not been substantiated" [R12]. A dominant allele with no gene cannot be placed in any of Wilkie's classes. **UNVERIFIED**: mechanism, and whether I is fully dominant.

#### T (LVRN, Taqpep), T^M and t^b

- **T^M/t^b looks like T^M/T^M (mackerel).** Two of the three t^b alleles are stop codons, S59\* and W841\* [R13]. Of feral cats, "homozygosity or compound heterozygosity for the Ta^b S59X or W841X alleles" was found in 58 of 58 blotched cats, "with no phenotypic distinction among the different genotypic classes", against 51 of 51 mackerel cats with 0 or 1 Ta^b allele [R13]. So the recessiveness of t^b, and the equivalence of these two t^b variants in compound heterozygotes, are **shown in cats** (this partly answers the item on compound heterozygotes in 10.14; D228N was not part of that count). That one copy of *Taqpep* is enough is haplosufficiency, a **general principle**; LVRN activity was not measured.

#### Ti (DKK4), Ti^A and Ti+

- **Ti^A/Ti+ is intermediate.** Ti^A "obscures tabby markings except on the legs and the tail when heterozygous, and eliminates tabby markings when homozygous" [R14]. Both Ti^A variants are loss of function: in cultured cells "almost none of the p.Ala18Val variants is secreted, and secretion of the p.Cys63Tyr variant is reduced ~60%" [R14]. A loss-of-function allele that shows in the heterozygote means that *DKK4* is haploinsufficient: half the DKK4 changes the pattern. That is Wilkie's class (1) [R82]. **Cat, inferred.** One fetus heterozygous for A18V had a *Dkk4* expression pattern (the pre-pattern) in fetal skin that resembled the servaline (smaller, more numerous spots) of A18V Savannah cats [R14]. That shows that one copy of the allele already changes the pre-pattern; it is one embryo. **Shown in cats, n = 1.**
- **Why dosage matters for an inhibitor.** Kaelin et al. propose a reaction–diffusion model (defined at the start of this section) in which WNT proteins are short-range activators and DKK4 is a secreted long-range inhibitor [R14]. In such a model the spacing of the marks depends on how much inhibitor there is, which would explain why halving DKK4 changes the pattern. The link between the model and the semidominance is my inference; the paper does not state it (UNVERIFIED).
- **Ti^A (C63Y) with Ti^A (A18V).** Compound heterozygotes are ticked (7 in a Singapura pedigree) [R14], so the two variants behave as one Mendelian allele. **Shown in cats.** Whether C63Y/Ti+ and A18V/Ti+ differ, given their different secretion, is not reported (UNVERIFIED).

#### Sp (spotting), Sp and sp+

- **Sp/sp+ looks like Sp/Sp** in the spec's model. No locus has been mapped, and Eizirik et al. found only that "one or more additional loci act as modifiers" [R16]. The dominance comes from the classical single-locus series, in which the order of dominance was Abyssinian (ticked), Spotted, Mackerel, Blotched [R16], read into a separate locus. **UNVERIFIED (an assumption of the spec)**: inheritance, number of loci, mechanism.

#### KIT (KIT), W, S, w+ and w^g

- **W and S are regulatory.** Both are FERV1 insertions in intron 1 that interrupt "a DNAase I hypersensitive site in KIT intron 1 that is highly conserved across mammals". In the mouse, that site is needed "for high-level expression of Kit" in hematopoietic, germ and melanocytic cells [R17]. The authors "suggest that disruption of this regulatory region in the cat impacts melanocyte survival and/or migration" [R17]. KIT expression was not measured in the cat. **Proposed, not shown.**
- **W is fully dominant for the coat.** All 33 W carriers were white: 6 W/W and 27 W/w+ [R17]. A regulatory insertion acts only on its own copy, and in the mouse a *Kit* allele that makes no working receptor has only "a weak phenotype" in heterozygotes, while some kinase-domain missense alleles have "dominant characteristics" [R85, abstract only]. So if W only lowered KIT expression from its own copy, W/w+ should look like a mouse null heterozygote, with some white, not an all-white coat. The cat's W must do more than remove its own copy's output, for example change KIT expression in a way that interferes with the other copy, but nothing of this has been tested. **Mechanism UNVERIFIED**; the reasoning that a cis loss alone cannot explain W/w+ is mine.
- **W is semidominant for eyes and hearing.** In the survey of 270 cats, a W/W cat had odds of blue irises 77.25 times "the odds of having blue irises of a genotype other than W/W", and a W/w+ cat 4.667 times those of "a genotype other than W/w+" [R17]. Each comparison group is all the other cats of the survey, coloured ones included, so the two numbers do not compare W/W with W/w+ directly. The pedigree does: W/W 73% deaf, none with normal hearing; W/w+ 20.8% deaf, 58% normal [R17] (section 4.1). **Shown in cats** for hearing; for the eyes, **suggested by the data**, since the survey's odds ratios do not compare the two genotypes (6 W/W and 27 W/w+ in the survey; marked so by the owner on 2 December 2026). The page can use this as the example of "dominance depends on the phenotype scored".
- **S is incompletely dominant.** S/S cats generally carry more white than S/w+, with wide overlap (section 4.5) [R17, R18]. Of 42 S/S cats in the survey, 2 had no white, and 1 of 54 S/w+ had none [R17]. These counts show only that S is incompletely penetrant in both genotypes; they are too few to say whether penetrance differs between S/S and S/w+, and no test was made. A dose effect of KIT in migrating melanoblasts fits: with less KIT, fewer melanoblasts survive, and two S copies leave fewer than one. In the mouse, heterozygotes for *Kit* alleles have visible phenotypes, so the gene is dosage-sensitive [R85, abstract only]. **General principle; UNVERIFIED in cats.**
- **W > S > w+.** S is recessive to W and dominant to w+ [R17]. **Shown in cats** (pedigrees and the 270-cat survey). w^g is recessive to w+ (section 1.2); S has never been tested against w^g (UNVERIFIED).
- **w^g recessive.** Two adjacent amino acids changed in the extracellular part of KIT (section 10.11); a partial loss of function whose one copy is enough. **General principle; mechanism UNVERIFIED** (section 10.14).

#### L (FGF5), L and l

- **L/l looks like L/L (short hair).** The l variants include two frameshifts and a stop codon (section 10.12). Kehler et al. found that "different combinations of paired mutant FGF5 alleles segregated with the long-haired phenotype in an autosomal recessive manner" [R21] (this partly answers the item on combinations in 10.14; which combinations were seen is in the full text, not read). In the mouse, *Fgf5* null homozygotes have long hair; the null and the spontaneous *angora* allele "fail to complement one another" [R86, abstract only]. One copy of the secreted FGF5 is enough to end anagen on time: haplosufficiency of a secreted signal. **General principle, by the looser analogy**, with **cat data** for recessiveness and for compound heterozygotes [R21].

### 11.3 Part B: how each gene interacts with the others

Each item gives the interaction, its source and certainty, one sentence a page can show, and a pair of genotypes to draw side by side. Unless stated, the pair differs only at the two loci named and the rest is the background of section 10 (short hair, B/B, D/D, C/C, A/A, T^M/T^M, Ti+/Ti+, sp+/sp+, w+/w+, i/i, o/Y).

The order of action in the cat fits these interactions: KIT acts first (do melanoblasts reach the skin at all), then the pattern genes LVRN, DKK4 and the spotting factor (which regions of fetal skin will make dark hair) [R14], then the pigment-type switch (ASIP on MC1R, and ARHGAP36 below them on PKA) [R2], then the pigment enzymes TYR and TYRP1, then the transport of pigment (MLPH). The Inhibitor gene is not placed. FGF5 acts on the hair follicle, not on pigment cells.

#### O

- **O is epistatic to A.** Orange acts below MC1R and ASIP, on PKA, so the agouti genotype does not change the colour of an orange area. Epistasis of orange over non-agouti was "demonstrated at the genetic level" [R28]. The biochemical reason was found in 2025: "disruption of PKA signaling by Arhgap36 in orange cats is biochemically downstream of Asip and Mc1r" [R2]. **Shown in cats.** Teaching line: "Orange acts after the agouti signal, so a red cat shows its tabby stripes even when it is a/a." Pair: **O/Y a/a** (red tabby) beside **o/Y a/a** (solid black).
- **O hides B in orange areas.** TYRP1 works only on the eumelanin branch [R7, R9], and orange melanoblasts make less *Tyrp1* [R2]. **Cat, inferred**; no study read here compared red b/b with red B/B cats. Teaching line: "A red cat can carry chocolate without showing it; its tortoiseshell sisters would show it." Pair: **O/Y B/B** beside **O/Y b/b** (both red), with **O/o b/b a/a** (chocolate tortoiseshell) as a third.
- **D acts on orange.** d/d turns red to cream [R10]. **Shown in cats.** Pair: **O/Y D/D** (red) beside **O/Y d/d** (cream).
- **S enlarges the patches of O/o.** In a calico, the white spotting allele lets fewer melanocyte clones survive, and those that do fill "a larger body region", so the red and black patches are bigger [R2]. **Explanation given by [R2]**; the executive summary (item 18) found no quantitative study of patch size, and none was found here (UNVERIFIED as a measurement). Pair: **O/o a/a w+/w+** (tortoiseshell, small patches) beside **O/o a/a S/w+** (calico, larger patches).
- **I on orange gives cameo,** and the silver effect on red is strong (below, under I). Pair: **O/Y A/A i/i** beside **O/Y A/A I/i**.
- **TYR restriction acts on orange,** giving the red point (below, under C). Pair: **O/Y C/C** beside **O/Y c^s/c^s**.

#### A

- **a/a hides the tabby pattern in eumelanin areas.** With ASIP lost, "eumelanogenic genes such as Tyr, Tyrp1, Dct, and Pmel are already up-regulated", so stripes are "difficult or impossible to visualize" (a "ghost pattern") [R13]. **Shown in cats** for the ghost pattern itself; the explanation by up-regulated genes is the authors' model [R13]. This hides T, Ti and Sp alike. Teaching line: "A black cat still has a tabby genotype; the stripes are there but black on black." Pair: **A/A T^M/T^M** (mackerel tabby) beside **a/a T^M/T^M** (solid black); and **a/a T^M/T^M** beside **a/a t^b/t^b** (identical solid black: the hidden genotype shows only in the kittens).
- **a/a does not hide the pattern in orange areas** (see O). Pair: **O/o A/A** (torbie: striped black and striped red) beside **O/o a/a** (tortoiseshell: solid black patches, striped red patches).
- **A decides what I looks like.** I on A/- gives silver tabby; I on a/a gives smoke, a solid cat with pale hair bases [R12]. **Cat, from a review** [R12], with light microscopy of smoke hairs [R67, abstract only]. Teaching line: "Silver and smoke are the same Inhibitor allele, on a banded and on an unbanded hair." Pair: **A/A I/i** (silver tabby) beside **a/a I/i** (black smoke).
- **(Extended loci, not in v1.)** The ghost pattern "becomes apparent, however, in animals that are doubly mutant for Agouti and Mc1r" [R13]; and the CORIN wide band shows only on A/- (section 5).

#### B

- **B acts on eumelanin only** [R7, R9]: the yellow band of an agouti hair, and orange areas, are unchanged. **Shown in cats.** Teaching line: "Chocolate and cinnamon change black pigment only; the red-yellow pigment stays as it was." Pair: **B/B A/A** (black tabby) beside **b^l/b^l A/A** (cinnamon tabby): the dark parts change, the light bands do not.
- **B is hidden** by O in orange areas (above), by W and by c/c (below), and **combines with D** (b/b d/d is lilac, b^l/b^l d/d fawn; section 10.6). Pair: **b/b D/D a/a** (chocolate) beside **b/b d/d a/a** (lilac).
- **B shows on the points** of a colourpoint. Pair: **B/B c^s/c^s** (seal point) beside **b/b c^s/c^s** (chocolate point). Registry names in section 3; the drawing of point colours is section 2.2.

#### C

- **c/c hides the coat colour of every other locus.** Tyrosinase starts both eumelanin and phaeomelanin (section 10.5), so with none the coat is white whatever O, A, B, D, I and the pattern loci carry; the eyes are pale blue [R8]. **Shown in cats** for the albino phenotype; that c/c masks O in particular follows from the biochemistry (**cat, inferred**). Teaching line: "An albino cat has a colour genotype like any other; it cannot make any pigment to show it." Pair: **O/Y c/c** beside **o/Y a/a c/c** (both white with pale eyes; in a cross with a coloured cat their kittens differ).
- **Restriction acts on both pigments.** Partial TYR activity lowers eumelanin and phaeomelanin alike, so red point exists (section 3) and the body of a red point is pale. **Cat, inferred** from the enzyme's role and the registry phenotypes; not measured.
- **Restriction keeps the pattern on the points.** A/- c^s/c^s is the tabby (lynx) point (section 3). Pair: **A/A c^s/c^s** (tabby point) beside **a/a c^s/c^s** (seal point).
- **TYR sets the eyes under W.** "Individuals that appear phenotypically white but exhibit blue eyes most commonly represent colourpoint cats (c^s/c^s) whose coat colour is masked by the dominant white allele" [R12] (section 2.1). **Cat, from a review.** Teaching line: "The coat is white because of KIT; the eyes are blue because of TYR." Pair: **W/w+ C/C** (white, eyes gold, green or blue) beside **W/w+ c^s/c^s** (white, blue eyes).

#### D

- **D acts on both pigments.** "The dilute phenotype in domestic cats affects both eumelanin and phaeomelanin pigment pathways" [R10]. **Shown in cats.** Teaching line: "Dilute packs the same pigment into fewer, larger clumps, black and red alike." Pair: **O/o a/a D/D** (black and red tortoiseshell) beside **O/o a/a d/d** (blue-cream).
- **D is hidden** by W and c/c, like every pigment locus.

#### I

- **I acts on both pigments, more on phaeomelanin.** Silver mutations "suppress the development of pigment in the hair", with "an apparently greater influence on the production of pheomelanin than eumelanin" [R11]. The review states the opposite for the visual effect [R12] (section 9.5); the site follows the primary source. **Shown in cats** (direction from [R11]; no quantities).
- **I depends on A** (silver versus smoke, above) **and on O** (cameo). Pair: **O/Y A/A I/i** (cameo: very pale red) beside **o/Y A/A I/i** (black silver tabby).
- **I is hidden** by W and c/c.

#### T

- **T is hypostatic to Ti.** "Dkk4 is epistatic to Taqpep, such that the distinction between a Blotched and Mackerel phenotype can only be visualized in a non-Ticked background" [R14]. **Cat, stated by [R14]** from breed data and pedigrees; no cross was counted for it there. Teaching line: "A ticked cat still carries a tabby genotype; it shows only in its non-ticked kittens." Pair: **Ti^A/Ti^A T^M/T^M** beside **Ti^A/Ti^A t^b/t^b** (both ticked, alike), then **Ti+/Ti+ T^M/T^M** beside **Ti+/Ti+ t^b/t^b** (mackerel against blotched).
- **T is hidden in eumelanin areas by a/a** (above) and shows in orange areas. Kaelin et al. note that blotched alleles are frequent in Abyssinian, Birman and Himalayan cats, "because tabby markings in these breeds are masked by epistatic interactions" [R13].
- **Sp acts on T^M** (below, under Sp).

#### Ti

- **Ti is epistatic to T** (above). **Cat, stated by [R14].**
- **Ti^A/Ti+ keeps bars on the legs and tail** [R14]. Pair: **Ti+/Ti+**, **Ti^A/Ti+** and **Ti^A/Ti^A** on **A/A T^M/T^M**: mackerel, ticked with barred legs and tail, fully ticked.
- **Ti on a/a.** In Burmese cats, which are a/a, "Ticked has been selected for its ability to suppress tabby markings" [R14]: on a solid cat it removes the faint ghost markings. **Cat, from the authors' description**, not measured. The site's solid black does not draw ghost markings, so **Ti^A/Ti^A a/a** beside **Ti+/Ti+ a/a** look alike in v1, and that likeness is what the pair shows: a/a hides ticking as it hides stripes. Put it next to the same two Ti genotypes on **A/A**, where they differ (ticked against mackerel).
- **Ti on orange** gives a ticked red (FIFe ABY `d`, section 2.1, rule 5). Pair: **O/Y Ti^A/Ti^A** beside **O/Y Ti+/Ti+** (ticked red against red mackerel tabby).
- **Ti hides Sp.** In the classical single-locus order Abyssinian (ticked) was dominant to spotted [R16], which is what epistasis of Ti over the spotting factor would look like. **Classical; not tested with mapped loci (UNVERIFIED).**

#### Sp

- **Sp acts on mackerel.** Eizirik et al.: one or more loci "create a spotted coat by altering mackerel stripes" [R16]. Whether Sp breaks blotched swirls into larger spots is a breeder description (section 1.2, UNVERIFIED). Teaching line: "Spots are mackerel stripes broken into pieces by another gene." Pair: **Sp/sp+ T^M/T^M** (spotted) beside **sp+/sp+ T^M/T^M** (mackerel).
- **Sp is hidden** by Ti^A/Ti^A (above), and in eumelanin areas by a/a.

#### KIT

- **W hides every coat colour locus.** W "exhibit[s] complete penetrance for absence of coat pigmentation" [R17], and "W/- cats possess an underlying genetic colour and pattern that remain masked by the dominant white gene" [R12]. **Shown in cats** (33 of 33 W carriers white in the survey). W does not hide TYR's effect on the eyes (under C). Teaching line: "A white cat has a full colour genotype; no pigment cells reach its skin to show it." Pair: **W/w+ O/o** (white) beside **w+/w+ O/o** (tortoiseshell); the classroom version is a cross of a W/w+ white cat with a black cat (section 7, problem 6).
- **S hides the colour only where it is white,** and enlarges tortoiseshell patches (under O). Pair: **S/w+ a/a** (black and white bicolour) beside **w+/w+ a/a** (solid black).
- **w^g with TYR** is the Birman: c^s/c^s w^g/w^g, a colourpoint with white paws (section 1.2). Pair (if w^g is drawn): **c^s/c^s w+/w+** beside **c^s/c^s w^g/w^g**.
- **KIT and FGF5 are linked** on chromosome B1, about 22 Mb apart (section 6). That is linkage, not epistasis: it changes the proportions of kittens in a cross, not the look of any one cat.

#### L

- **No epistasis with the colour loci.** FGF5 acts on the length of the hair growth phase in the follicle [R86], not on pigment cells, so no colour genotype changes hair length and hair length changes no colour genotype's pigment. **General principle with mouse data**; no cat study tested it. That long hair makes stripes look softer is a breeder observation (UNVERIFIED). Teaching line: "Hair length is set by a different gene in a different cell; a long-haired cat can carry any colour." Pair: **L/L** beside **l/l** on the same mackerel tabby.
- **Linked to KIT** (above). Pair for a cross page: **S/w+ L/l** in coupling and in repulsion, crossed with **w+/w+ l/l**.

### 11.4 Summary table for the data file

"Certainty" uses the four labels defined at the start of this section. "Interactions" lists the loci that hide (masked by) or change (changed by) this locus's visible effect, and those whose effect it hides or changes.

| Locus | Allele pairs and relation | Mechanism of dominance | Certainty | Interactions |
| --- | --- | --- | --- | --- |
| O | O, o; X-linked; O/o is a mosaic | Gain of expression: ectopic *ARHGAP36* in melanocytes (Wilkie class 3); X inactivation gives clonal patches | expression: shown in cats; mosaic: shown in one fetus; enhancer mechanism: proposal | hides A in orange areas (shown); hides B in orange areas (cat, inferred); changed by D (cream), I (cameo), C (red point); patches enlarged by S (explanation in [R2], not measured); hidden by W, c/c (c/c on O inferred) |
| A | A > a | a is a frameshift; one A copy suffices (haplosufficiency of a secreted signal) | general principle, looser analogy | a/a hides T, Ti, Sp in eumelanin areas, not in orange; decides silver versus smoke with I; hidden by O (orange areas), W, c/c |
| B | B > b > b^l | b^l null; b hypomorph (in-frame insertion); one copy of the better allele suffices | B over b, b^l: general principle; b hypomorph: cat, inferred | acts on eumelanin only; changed by D; seen on points under C; hidden by O (orange areas), W, c/c |
| C | C > c^b, c^s, c; c^b/c^s intermediate; c^s/c, c^b/c drawn as homozygotes | C over all: haplosufficiency; c null; c^b, c^s partial, temperature-sensitive activities that add in c^b/c^s | C over all: general principle; c^b/c^s additivity: general principle, UNVERIFIED in cats; temperature sensitivity: other species | c/c hides all coat loci; restriction acts on both pigments, keeps pattern on points; sets eye colour under W; hidden by W (coat only) |
| D | D > d | d null (frameshift); haplosufficiency of melanophilin | general principle, looser analogy | acts on both pigments (blue, cream); combines with B (lilac, fawn); hidden by W, c/c |
| I | I > i (I/I = I/i not substantiated) | unknown; no gene | UNVERIFIED | effect depends on A (silver, smoke) and O (cameo); more on phaeomelanin; hidden by W, c/c |
| T | T^M > t^b | t^b loss of function; haplosufficiency | recessiveness and compound heterozygotes S59\*/W841\*: shown in cats; mechanism: general principle | hidden by Ti^A/Ti^A (cat, stated by [R14]) and by a/a in eumelanin areas; Sp acts on T^M (UNVERIFIED whether only on T^M); visible in orange areas |
| Ti | Ti^A, Ti+ semidominant | Ti^A loss of function (less DKK4 secreted); haploinsufficiency of an inhibitor of a reaction–diffusion system | loss of function: shown in cats; haploinsufficiency: cat, inferred; reaction–diffusion link: UNVERIFIED | hides T (cat, stated by [R14]); hides Sp (classical, UNVERIFIED); hidden by a/a in eumelanin areas except for ghost markings (authors' description); visible on orange |
| Sp | Sp > sp+ (spec's model) | unknown; no locus | UNVERIFIED | acts on T^M (cat, [R16]); on T^M only: UNVERIFIED; hidden by Ti^A/Ti^A (UNVERIFIED) and by a/a in eumelanin areas |
| KIT | W > S > w+ > w^g; S semidominant; W semidominant for eyes and hearing | W, S: FERV1 insertions in a conserved intron-1 regulatory element; KIT dosage in melanoblasts (proposed); w^g partial loss of function | W > S > w+: shown in cats; w^g recessive to w+: cat data (section 1.2); S against w^g: untested; mechanism: proposed, UNVERIFIED | W hides all coat loci, not TYR's effect on eyes; S hides locally and enlarges O/o patches; w^g with c^s/c^s is the Birman; linked to L |
| L | L > l (five variants) | l loss of function; haplosufficiency of a secreted growth factor | recessiveness and compound heterozygotes: shown in cats; mechanism: general principle, looser analogy (mouse, abstract only) | no epistasis with colour loci; linked to KIT |

### 11.5 What remained UNVERIFIED

- That O/O females are as red as O/Y males; how the O deletion switches *ARHGAP36* on (an ectopic enhancer is a proposal [R2]).
- The amount of product in heterozygotes at any v1 locus: ASIP in A/a, TYRP1 in B/b^l, TYR in C/c, MLPH in D/d, LVRN in T^M/t^b, FGF5 in L/l. Their dominance rests on the phenotype; haplosufficiency is the general explanation, not a cat measurement.
- The activity of the b protein (TYRP1 with 17 or 18 extra residues) and whether some b transcripts splice normally; whether b/b^l is exactly as dark as b/b.
- Any measured activity of the cat c^b and c^s enzymes, their temperature curves, and the additive model of the mink phenotype; whether c^s/c and c^b/c are lighter than the homozygotes.
- The mechanism and the full dominance of I.
- That *DKK4* haploinsufficiency explains the semidominance of Ti^A through the reaction–diffusion model; whether C63Y/Ti+ and A18V/Ti+ differ.
- Everything about Sp: mapping, inheritance, dominance, and whether it acts on blotched.
- That Ti hides Sp, beyond the classical single-locus order.
- How W and S change KIT expression; why W/w+ is completely white when a cis loss of one copy would be expected to give only partial white; the mode of action of w^g.
- That S enlarges tortoiseshell patches, as a measurement in cats (it is a developmental explanation [R2]).
- That O hides b and b^l in orange areas, as a cat comparison (it follows from TYRP1 acting on eumelanin only).
- That c/c hides O, as an observation (it follows from the role of tyrosinase).
- That long hair makes the pattern look softer.
- Whether the three LVRN t^b variants all behave alike in compound heterozygotes with D228N (S59\* with W841\* is shown [R13]); which pairs of FGF5 variants were seen in Kehler et al.'s compound heterozygotes (abstract read only).

---

## 12. Breeds: their genotypes at the site's loci, for presets

Added 1 December 2026. This section says, for 35 breeds and varieties, which genotype at the site's loci a breed preset of the coat builder can show, and how sure each part of that genotype is. The **coat builder** is the site's page where a user sets a genotype and sees the cat drawn; a **preset** is a named genotype stored in `presets.json` (`docs/architecture.md`), which the builder loads in one click. A preset holds alleles and the sex chromosomes only. It cannot hold a grade of white: the builder draws the amount of white of an S cat from the cat's random seed, from the overlapping distributions of section 4.5, so two cats loaded from one S/S preset can show different amounts of white.

The site's loci are O, A, B, C, D, I, T, Ti, Sp, KIT and L, with the alleles of section 10 (C without c^m and c^2, KIT with W, S, w+ and w^g) and the sex chromosomes XX, XY or XXY. At Ti the site offers a single derived allele, Ti^A, which stands for either of the two DKK4 variants, C63Y and A18V (section 10.9); every Ti count below counts either variant as Ti^A.

Two findings decide most of what follows. First, breed genotype data exist for A, B, C, D, KIT and L in many breeds, for Ti in seven breeds and for one T variant in three, and for O, I and Sp in none. Second, a breed has one genotype at a locus only where its registries allow one colour or one pattern there; where they allow several, a preset chooses one, and this section says where it chose.

Terms used below:

- A locus is **fixed** in a breed when every genotyped cat of the breed is homozygous for one allele, and **nearly fixed** when at least 95% are. Both are statements about the sample, given with its size.
- The **derived allele** of a variant is the one that is not the wild type: a, b, b^l, c^b, c^s, d, w^g, the KIT insertion (W or S), each l variant of FGF5, Ti^A, t^b.
- The **counts** of a variant in a breed are written x/y/z after the name of the derived allele: the number of genotyped cats with 0, 1 and 2 copies of it, with n, the number of cats with a result, where it differs from the breed's total. "a 3/27/116" means 3 cats A/A, 27 A/a and 116 a/a; "c^s 23/82/1009" means 23 cats without c^s, 82 with one copy and 1,009 c^s/c^s; "KIT insertion 136/10/0" means 136 cats with no insertion and 10 with one.
- A **registry** is an organisation that keeps a stud book and a written **standard** for each breed, which lists the colours a cat of the breed may have and those that disqualify it from showing. Four are used here: the Cat Fanciers' Association (CFA, United States), the Fédération Internationale Féline (FIFe, Europe), The International Cat Association (TICA) and the Governing Council of the Cat Fancy (GCCF, United Kingdom). A fifth, the World Cat Federation (WCF), appears only as one of the registries of the cats in [R87]. The same breed name can allow different colours in different registries. **AOV** ("any other variety") is CFA's class for a colour that a breed may be registered in but that its standard does not list among its show colours.
- FIFe names a breed with a three-letter code (SIA Siamese, BAL Balinese, OSH and OLH Oriental Shorthair and Longhair, SBI Birman, PER Persian, BSH British Shorthair, NEM Neva Masquerade, TUV Turkish Van, and so on) and a colour with an **EMS code** (Easy Mind System): colour letters and pattern numbers, such as `n 24` for black spotted tabby and `33` for colourpoint. Section 3.2 lists the codes.
- A **typical preset** is the genotype of the look a standard describes as the breed's own (a seal point Siamese, a ruddy Abyssinian), not the commonest genotype in the data, which no source counts by colour.

**How a preset is rated.** A locus is **constrained** by a breed when its standards, for the preset's look, allow only one phenotype there: a Siamese must be pointed (C), short-haired (L) and, in CFA, solid-pointed (A) and without white (KIT). Each constrained locus is rated in one of two ways:

- **by data**, when a study of the breed with 30 or more genotyped cats, whose per-breed sample size is known, found 90% or more of them with a genotype that gives the preset's phenotype;
- **by registry**, when the genotype follows from the standard but the data are absent, from fewer than 30 cats, below 90%, or from a study whose per-breed sample size was not read.

O, I and Sp are rated by registry in every breed, since no study typed them in breeds (12.1); this is said here once and not repeated per breed. A preset is then labelled:

- **established** when every other constrained locus is rated by data;
- **established at X; registry-defined at Y** when some are rated by data and some by registry, naming the loci;
- **registry-defined** when none is rated by data;
- **example** when the breed allows many colours or patterns at most loci, so that the preset shows one cat of the breed and not the breed's genotype; and **not a preset of the breed** when what defines the breed (a coat or a tail) lies outside the site's loci.

A **good preset** is one labelled established, partly established or registry-defined.

**The asterisk.** In the presets below and in the table, an asterisk marks a locus where the preset's genotype is a **choice**, not a finding, and that locus is not rated. A choice is made for one of three reasons: the breed allows several genotypes there and the preset picks one look (the Himalayan division of the Persian allows solid points, a/a, and lynx points, A/-, so the seal point preset's a/a is a choice of the solid seal point, not a statement that Himalayans are a/a); the breed allows anything there and no data exist, so the preset takes the wild type of section 10 (o, A, B, C, D, i, T^M, Ti+, sp+, w+, L); or the locus is hidden by another (T under Ti^A/Ti^A, everything under W) and its allele changes nothing the site draws.

### 12.1 The sources, and what each can say

**Anderson et al. 2022 [R87]** genotyped 11,036 cats, 10,419 of them pedigreed, from 90 breeds and breed types, between 2016 and 2021. The samples came from the cat tests of Wisdom Panel, a commercial genetic testing company (its tests MyCatDNA and Optimal Selection Feline), read on a custom Illumina genotyping array. "The breed of a cat was reported by its owner with accompanying registration information confirming the cat was registered with" TICA, FIFe, CFA or WCF. The per-breed counts below were read from the paper's supplementary table 4 (S4 Table, the spreadsheet `pgen.1009804.s004`, downloaded and read on 1 December 2026); the breed sizes are from its supplementary table 1 (S1 Table). What this source can and cannot say:

- It tests the site's alleles a (ASIP), c^b, c^s and c (TYR), b and b^l (TYRP1), d (MLPH), w^g, and "Partial and Full White" (KIT), and four of the five l variants of FGF5 (M1 to M4; M5, the Maine Coon variant [R23], is not on the panel). It does not test O, I, T, Ti or Sp. The albino c was not found in any cat.
- **The KIT test does not tell W from S.** "We had a genotyping assay that detected if either one of the variants was present requiring combination of genotype with the cat's phenotype for result interpretation" [R87]. So a count under KIT below is a count of copies of a FERV1 insertion, W or S, and which one it is comes from the cat's look.
- **The l counts are per variant, and per-cat combinations are not given.** S4 Table gives, for each FGF5 variant, how many cats carry 0, 1 or 2 copies; it does not say which variants one cat carries together. M3 and M4 often lie on one haplotype (section 10.12), so a cat with one M3 and one M4 copy may be L/l. So L is rated by data only where one variant is homozygous in 90% or more of the cats, or where 90% or more carry no l variant at all.
- The cats are a commercial sample of owners who chose to test, not a random sample of each breed, and they include registered cats of colours that a standard does not allow on the show bench.
- The assay cannot see an allele it does not test: a Burmese with no c^b copy may carry c^m (mocha [R4]), which is not on the panel.

**Kaelin et al. 2021 [R14], Table 1**, typed DKK4 in breeds, as Ti+/Ti+, Ti+/Ti^A and Ti^A/Ti^A: Abyssinian 0/1/36 (n = 37), Singapura 0/2/24 (n = 26), Burmese 1/1/11 (n = 13); Egyptian Mau 8/0/0, Ocicat 13/0/0, Bengal 10/0/0; Oriental Shorthair and Longhair together, 25 ticked cats all carrying Ti^A and 21 non-ticked cats all Ti+/Ti+. "All breed cats in which Ticked is required (Abyssinian, Singapura) carried" a derived allele, and "in breeds in which tabby markings are required (Egyptian Mau, Ocicat, Bengal), none carried" one. Lyons et al. 2021 [R15] add that ticked "is fixed in the Abyssinian and Singapura cat breeds". Only the Abyssinian count reaches 30 cats.

**Kaelin et al. 2012 [R13]** typed one of the three t^b variants, W841X, in "351 cats from 24 breeds" and report its allele frequency as 1.0 in the Abyssinian, 0.71 in the Birman and 0.77 in the Himalayan, and that W841X "is polymorphic in most breeds of Western origin, but rare or absent in Eastern breeds". The per-breed table (their table S2) was not read here, so the sample size behind each frequency and the list of "Eastern" breeds are not known. Because only one of the three t^b variants was typed, these frequencies are lower bounds for t^b. T is rated by registry or left as a choice in every breed for this reason.

**The registry standards** were read on 1 December 2026: the CFA standard of each breed [R88], the FIFe standards [R89], TICA's "All Breed Standards" of May 2025 [R90] and three GCCF documents [R91–R93]. A standard is cited for what it allows, not as a count of cats.

**No breed data exist for O, I and Sp.** O was not on the 2022 panel (its variant was published in 2025 [R1, R2]); I and Sp have no known variant (sections 10.7 and 10.10). At these three loci a preset's genotype comes from the standard alone: a breed allowed only non-red colours is o/o or o/Y; a breed allowed only silver is I/-; a spotted breed carries Sp in the site's model, which section 10.10 marks as an assumption. Since I/I and I/i look alike and Sp/Sp and Sp/sp+ look alike in the site's model, a preset writes the heterozygote (I/i, Sp/sp+) unless the breed allows only that one phenotype and nothing suggests the other allele is present; the choice changes the kittens of a cross, not the cat drawn.

### 12.2 Pointed breeds (TYR c^s)

**Siamese** (n = 146). c^s/c^s in 145 (c^s 0/1/145), no c^b; a/a in 116 (a 3/27/116); no KIT insertion in 136 (136/10/0). Varies: b 48/70/28 and b^l 119/16/11 (chocolate and cinnamon points), d 39/75/32 (blue, lilac). Registries differ: CFA allows only "seal point, chocolate point, blue point and lilac point", disqualifies white toes and long hair, and has no AOV class [R88]; FIFe SIA allows points in all colour letters, tabby points (21), points with white, and the white Siamese (w 67) [R89]. **L.** The breed is short-haired by standard, and the preset is L/L. The data do not show that: 42 of 146 Siamese carry M4 (M4 104/40/2) and 3 carry M3, so the breed carries long hair, as expected of the breed whose long-haired form is the Balinese; an L/l cat looks the same. 2 Siamese were M4/M4, which the site would draw long-haired; whether they were is not reported. Typical preset: seal point, o/Y, a/a, B/B\*, c^s/c^s, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. T and Ti are hidden by a/a; W841X is "rare or absent in Eastern breeds" [R13], and no Ti count exists for the Siamese. Rating: **established at C, KIT; registry-defined at A (116 of 146, 79%), L (no l copy in at most 104 of 146, 71%)**.

**Balinese** (n = 76). c^s/c^s in 76. Every Balinese carries M4 (M4 0/12/64), and 10 carry M3, so the long hair is consistent with l/l, but only 64 of 76 (84%) are homozygous for one variant. a/a in 60 (79%). No KIT insertion in 68 (89%). CFA splits the breed into a Balinese division, the four Siamese solid points, and a **Javanese division**, the colours CFA's Siamese does not allow (red, cream, cinnamon and fawn points, lynx points and tortie points) [R88]; there is no separate Javanese breed in CFA. Typical preset: seal point Balinese, the Siamese preset with l/l. Rating: **established at C; registry-defined at A, KIT, L**.

**Colorpoint Shorthair (CFA).** A CFA breed for the Siamese body in the colours CFA's Siamese does not allow: red and cream points, lynx points and tortie points; the four Siamese colours are only AOV in it [R88]. Data: 2 cats, both c^s/c^s. Typical preset: red point, O/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. A is a choice: a red shows its stripes whatever A says (section 11.3). In FIFe and GCCF the same cat is a Siamese (section 3). Rating: **registry-defined**.

**Himalayan, colourpoint Persian** (n = 16). In CFA the Himalayan is a division of the Persian; the 16 cats registered as "Himalayan" were all c^s/c^s, 15 were M4/M4 and the 16th M3/M3, with no b [R87]. CFA Himalayan colours: seal, chocolate, blue, lilac, flame (red) and cream points, tortie and lynx points; "white toes, eye color other than blue" disqualify [R88]. FIFe has the same cats as PER 33 [R89]. Typical preset: seal point, o/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, t^b/t^b\*, Ti+/Ti+\*, sp+/sp+, w+/w+, l/l; XY. a/a is the choice explained under "The asterisk": solid seal point rather than seal lynx point. t^b/t^b is chosen from the W841X frequency of 0.77 [R13], whose sample size was not read; it is hidden by a/a. Rating: **registry-defined** (16 cats).

**Birman** (n = 174). c^s/c^s in 172 (0/2/172), w^g/w^g in 159 (w^g 3/12/159, 91%), M4/M4 in 173 [R87]. Anderson et al. give the w^g allele frequency as 95.6%; the counts in S4 Table give (12 + 2 × 159) / (2 × 174) = 330 / 348 = 94.8%. The difference may come from the Birman breed types, which the paper counts separately and S4 Table may pool (UNVERIFIED). They call the gloves "breed-defining"; David et al. found no Birman carrying S [R17], and one Birman of 174 here carried two insertion copies. Varies: a 7/50/117 (seal point and seal tabby point), b 38/87/49, d 21/71/82. Standards: CFA allows six solid point colours, four tortie points and their tabby points, and disqualifies "lack of white gloves on any paw" and eye colour other than blue [R88]; FIFe SBI allows the same plus smoke and silver, without cinnamon or fawn [R89]. Typical preset: seal point Birman, o/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, t^b/t^b\*, Ti+/Ti+\*, sp+/sp+, w^g/w^g, l/l; XY. t^b/t^b is chosen from W841X at 0.71 [R13] (sample not read). Rating: **established** (C, KIT, L). The depth of the gloves varies and has modifiers (section 5), and w^g/w^g gave no gloves in other breeds (below, Chartreux).

**Ragdoll** (n = 1,115). c^s/c^s in 1,009 (c^s 23/82/1009, 90.5%). c^b occurs (1029/67/19): the 19 c^b/c^b and the c^b/c^s cats are sepia and mink Ragdolls, which neither CFA nor FIFe recognises (CFA disqualifies "body and point color other than those listed") [R87, R88]. a/a in 897 (80%); lynx points are allowed, so A is a choice. Patterns: CFA allows colorpoint, mitted, bi-colour and van; FIFe colourpoint, mitted (04) and bicolour (03); in seal, blue, chocolate, lilac, red, cream, tortie and lynx [R88, R89].

- **KIT.** 922 of 1,115 Ragdolls (83%) carry a KIT insertion (193/408/514), so most are mitted, bicolour or van, and the colourpoint is the minority pattern. The data are not split by pattern. The preset is the colourpoint, w+/w+, because it is the one pattern whose KIT genotype follows from its standard (CFA disqualifies "any locket or white spot" in the colorpoint); for the mitted (S/w+) and the bicolour (S/S) the genotype is the breeders' model, not a finding (UNVERIFIED). That 514 cats (46%) carry two copies fits a breed in which the bicolour, if it is S/S, is the commonest pattern; the site may prefer to ship the bicolour as the main preset, labelled "model".
- **L.** All Ragdolls are long-haired by standard, but only 339 (30%) are homozygous for one variant: M1 698/376/41, M3 636/387/84 (n = 1,107), M4 241/535/339. Counted together, the three variants give 458 + 555 + 1,213 = 2,226 copies in 1,115 cats, 2.0 per cat, which is what l/l in nearly every cat would give if no cat carried two variants on one chromosome; M3 and M4 do often share one (section 10.12), so this is consistent with l/l, not a proof. The preset is l/l on the standard.

Typical preset: seal colourpoint, o/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, l/l; XY; variants seal mitted (S/w+) and seal bicolour (S/S), marked "model". Rating: **established at C; registry-defined at KIT, L**; the mitted and bicolour are **examples**.

**Neva Masquerade (FIFe NEM; the colourpoint Siberian)** (n = 23). c^s/c^s in 23 [R87]. FIFe NEM allows colourpoint in seal, blue, red, cream and tortie, with smoke, tabby, silver, golden and corin forms and with white, and excludes chocolate, lilac, cinnamon and fawn [R89]; CFA has no separate breed, and its Siberian standard allows the same colourpoints [R88]. Long hair: M4 1/5/17, M1 20/2/1, M2 20/3/0. Typical preset: seal tabby point, o/Y, A/A\*, B/B, c^s/c^s, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY. The tabby point is chosen because 21 of 23 carried A (a 9/12/2). Rating: **registry-defined** (23 cats).

### 12.3 Sepia and mink breeds (TYR c^b)

**Burmese** (n = 113). a/a in 109 (a 3/1/109, 96%); c^b/c^b in 99 (c^b 8/6/99, 88%); no KIT insertion in 113; no M4 in 109 [R87]. **Ti is not fixed**: "Among 13 Burmese cats, 11 were homozygous for the Dkk4 p.Ala18Val variant, one was heterozygous, and one was homozygous for the ancestral allele" [R14]. On a solid a/a cat, Ti changes nothing the site draws, since a/a hides ticking as it hides stripes (section 11.3). Of the 14 Burmese without two c^b copies, 3 carried c^s (2 heterozygous, 1 homozygous); the others may carry c^m, which the panel does not test (UNVERIFIED). Varies: b 21/36/56 and d 29/53/31, so the four CFA colours all occur: sable (B/-, D/-), champagne (b/b), blue (d/d) and platinum (b/b d/d). Registries differ: CFA allows only these four, disqualifying "distinct barring on the torso" [R88]; FIFe BUR (the "European" Burmese) also allows red, cream and the torties, without cinnamon, fawn, tabby or white [R89]. Typical preset: sable (CFA) or brown (FIFe), o/Y, a/a, B/B\*, c^b/c^b, D/D\*, i/i, T^M/T^M\*, Ti^A/Ti^A, sp+/sp+, w+/w+, L/L; XY. Ti^A/Ti^A is the genotype of 11 of 13 cats, the likelier one, not a fixed one. Rating: **established at A, KIT, L; registry-defined at C (99 of 113, 88%), Ti (11 of 13)**.

**Tonkinese** (n = 41). a/a in 41; no KIT insertion in 41 [R87]. TYR segregates by design: c^b 11/26/4 and c^s 4/26/11, consistent with 26 c^b/c^s (mink), 4 c^b/c^b (sepia) and 11 c^s/c^s (point). The three patterns are allowed by CFA (mink with aqua eyes, solid, pointed) [R88], TICA (sepia, mink, pointed) [R90] and GCCF (31, 32, 33) [R92]; CFA disqualifies "yellow eyes in mink colors". L: M4 23/16/2, so 18 of 41 carry an l variant. Ti is not typed. Typical preset: natural mink (CFA) or brown Tonkinese (GCCF), o/Y, a/a, B/B\*, c^b/c^s\*, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. c^b/c^s is a choice among the three allowed patterns. A cross of two minks gives 1 sepia : 2 mink : 1 point, which the site can show (section 7, problem 3). Rating: **established at A, KIT; registry-defined at L**; Ti is not rated, since the breed is a/a and its standards say nothing that Ti would change.

**Singapura** (n = 39). c^b/c^b in 38 (0/1/38), A/A in 38 (a 38/1/0), no KIT insertion and no l variant in 39 [R87]; Ti^A in all 26 typed, 24 homozygous [R14]. Carried but not allowed: b 30/9/0 (77% B/B) and d 33/6/0 (85% D/D). Standard: CFA "SEPIA AGOUTI only", disqualifying "barring on tail" and blue eyes [R88]; FIFe SIN "seal sepia ticked only" [R89]. Preset: o/Y, A/A, B/B, c^b/c^b, D/D, i/i, T^M/T^M\*, Ti^A/Ti^A, sp+/sp+, w+/w+, L/L; XY. T is hidden by Ti and not typed. Rating: **established at A, C, KIT, L; registry-defined at B, D, Ti (26 cats)**.

**Bombay** (n = 4). All a/a; 2 carried c^b and 2 carried b [R87]. Standard: CFA black only, "black to the roots", gold to copper eyes [R88]; TICA black only [R90]; in GCCF the Bombay is the black Asian Self, not a separate breed [R93]. Preset: o/Y, a/a, B/B, C/C, D/D, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. The breed was made from Burmese and American Shorthair crosses (breed history, not checked here), so c^b carriers are expected; a c^b/c^b Bombay would be sepia, not black to the roots. Rating: **registry-defined**.

### 12.4 Breeds of one solid colour

**Chartreux** (n = 84). a/a and d/d in 84; B/B in 84; no KIT insertion in 84 [R87]. Standard: blue only in CFA (green eyes and a white locket disqualify) and FIFe [R88, R89]. **w^g.** 18 of 84 Chartreux were w^g/w^g and 33 heterozygous (w^g 33/33/18), and the w^g/w^g cats "were not associated with Gloving based on photographic evidence and owner reports" [R87]. The preset keeps w+/w+ because the site draws white paws for w^g/w^g, which a Chartreux does not have; why w^g/w^g gives no gloves on this background is UNVERIFIED. L: M4 56/28/0, so 28 carry an l variant. Preset: blue, o/Y, a/a, B/B, C/C, d/d, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. C/C in 80 of 84 (95%). Rating: **established at A, B, C, D, and at KIT for the absence of W and S; registry-defined at w^g, L**.

**Russian Blue** (n = 64). a/a and d/d in 63; B/B, no KIT insertion in 64; w+/w+ in 62; no M4 in 62 [R87]. c^s is carried (53/10/1, 83% C/C), and one cat was c^s/c^s, which would be a pointed cat; the paper does not discuss it. Registries differ: CFA disqualifies "any color other than blue" [R88], FIFe allows blue only [R89], GCCF also recognises the Russian Black (RUS n) and the Russian White (RUS w 64) [R91]. Preset: Russian Blue, o/Y, a/a, B/B, C/C, d/d, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. Rating: **established at A, B, D, KIT, L; registry-defined at C**.

**Korat** (n = 51). a/a and d/d in 51; no c^s or c^b; no KIT insertion; no l variant; B/B in 48 (94%) [R87]. Standard: "silver-tipped blue" only in CFA and FIFe [R88, R89]. Preset: as the Russian Blue. The silver tipping is not the I locus as far as any source says, so the preset is i/i (12.9). Rating: **established**.

**Nebelung (TICA)** (n = 1). a/a, d/d and M4/M4 [R87]. Standard: TICA blue only [R90]; not a CFA breed [R88]. Preset: blue longhair, o/Y, a/a, B/B, C/C, d/d, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, l/l; XY. Rating: **registry-defined**.

**Havana Brown (CFA) / Havana (TICA)** (n = 30). a/a in 30, b/b in 29 (b 0/1/29), no KIT insertion in 30, no M4 in 29 [R87]. Carried: d 24/4/2 (80% D/D; lilac is allowed in TICA, not CFA), c^s 17/12/1 (57% C/C), w^g 15/14/1. Standard: CFA brown only, "chocolate-bb" [R88]; TICA chocolate and lilac [R90]. Preset: o/Y, a/a, b/b, C/C, D/D, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. Rating: **established at A, B, KIT, L; registry-defined at C, D, w^g**. The Oriental Shorthair of the same colour is called Havana in FIFe (OSH b) [R89].

**British Shorthair, as the British Blue** (n = 347). The breed is not of one colour: CFA, FIFe and GCCF allow nearly every colour [R88, R89]. The blue is the breed's best-known variety, and that is what a preset can show. Data: d/d 157 (d 60/130/157), a/a 195 (a 103/49/195), c^s/c^s 35 (c^s 239/73/35; colourpoint British are allowed by FIFe as BSH 33 and disqualified by CFA, "evidence of hybridization resulting in the Himalayan pattern"), b/b 45, b^l/b^l 14, KIT insertion 310/29/8, M4/M4 5 and M2 carried by 18 [R87]. The counts are of the breed, not of its blue cats. Preset: British Blue, o/Y, a/a, B/B, C/C, d/d, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY. Rating: **registry-defined**, as a variety.

### 12.5 Ticked breeds

**Abyssinian** (n = 167). A/A in 167 (a 167/0/0); Ti^A in 37 of 37 typed, 36 homozygous [R14]; no KIT insertion; C/C in 165; no M4 in 157 (94%) [R87]. Varies: b^l 45/77/45 (sorrel, genetically cinnamon, section 3) and d 53/74/40 (blue, fawn). Standard: CFA ruddy, cinnamon, blue and fawn only, disqualifying "white anywhere other than nostril, chin, and upper throat area" [R88, R74]; FIFe ABY also allows the four in silver [R89]. Preset: ruddy, o/Y, A/A, B/B\*, C/C, D/D\*, i/i, t^b/t^b\*, Ti^A/Ti^A, sp+/sp+, w+/w+, L/L; XY. **T.** Kaelin et al. report the W841X allele frequency in the Abyssinian as 1.0 [R13], which would make every Abyssinian t^b/t^b, a blotched tabby hidden by Ticked (section 11.3), and a good teaching case. Their per-breed sample size was not read, so t^b/t^b is a choice informed by that frequency, not a rated finding. Rating: **established** (A, C, Ti, KIT, L).

**Somali** (n = 47). As the Abyssinian, with M4/M4 in 47 (l/l by data); A/A in 46; C/C and no KIT insertion in 47; b^l 7/21/19; d 14/22/11 [R87]. Ti is not typed in the Somali; Lyons et al. call it "the hallmark breed with a Ticked phenotype" and bred two obligate heterozygotes from a Somali [R15]. Preset: ruddy Somali, the Abyssinian preset with l/l; Ti^A/Ti^A follows the standard (a ticked coat), and t^b/t^b\* is taken from the Abyssinian. Rating: **established at A, C, KIT, L; registry-defined at Ti**.

### 12.6 Spotted breeds

**Egyptian Mau** (n = 55). Ti+/Ti+ in 8 of 8 [R14]; B/B, C/C (54 of 55), no KIT insertion and no l variant in 55 [R87]. A: 45 of 54 carry A (a 21/24/9); the 9 a/a cats are the smoke. d 48/7/0 (87% D/D). Standard: silver, bronze and smoke, spotted, in CFA (blue eyes disqualify) and FIFe (MAU n 24, ns 24, ns) [R88, R89]. Preset: silver spotted, o/Y, A/A\*, B/B, C/C, D/D, I/i, T^M/T^M\*, Ti+/Ti+, Sp/sp+, w+/w+, L/L; XY. A/A is a choice (A/a looks the same). I/i rather than I/I because the breed also has bronze (i/i) cats, so i is present in the breed; I/I and I/i look alike (section 10.7). Sp/sp+ by the rule of 12.1; the pattern rests on the site's Sp model (section 10.10), and T^M is chosen because spots are thought to come from mackerel stripes [R16]. Rating: **established at B, C, KIT, L; registry-defined at D, Ti (8 cats)**.

**Ocicat** (n = 76). Ti+/Ti+ in 13 of 13 [R14]; A/- in 75 (a 49/26/1); no KIT insertion in 75 (n = 75); no M4 in 74 [R87]. C/C in 67 (88%). Varies: b 22/34/20, b^l 40/26/10, d 29/42/5. Standard: CFA spotted agouti in tawny, chocolate, cinnamon, blue, lavender and fawn and their silvers, with "no reds, creams, or torbies" and no blue eyes [R88]; FIFe the same colours [R89]. Preset: tawny spotted (tawny is black agouti), o/Y, A/A\*, B/B\*, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+, Sp/sp+, w+/w+, L/L; XY. Rating: **established at A, KIT, L; registry-defined at C, Ti (13 cats)**.

**Bengal** (n = 1,703). Mostly A/A (a 1386/289/18), Ti+/Ti+ in 10 of 10 [R14], no KIT insertion (1700/1/0) [R87]. Varies: TYR c^b 1409/268/26 and c^s 821/651/226, which give the "snow" Bengals (seal sepia c^b/c^b, seal mink c^b/c^s, seal lynx point c^s/c^s); the charcoal ASIP haplotype 1368/290/45 [R46, R87]. Standards: CFA brown, black silver, blue and blue silver tabby, snow, and charcoal, in rosetted, spotted or marble pattern [R88]; FIFe BEN brown, seal sepia, seal mink, snow and silver, marbled (22) or spotted (24), with charcoal preliminary since 1 October 2025 [R89]; TICA the same colours, no blue [R90]. Preset: brown spotted, o/Y, A/A\*, B/B, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+, Sp/sp+, w+/w+, L/L; XY; snow variants by C. Rating: **example**: what makes a Bengal look like a Bengal is outside the site's loci (12.9), and a spotted Bengal drawn by the site will look like a spotted tabby.

### 12.7 Breeds defined by white

**Turkish Van** (n = 40). All 40 cats carried two copies of the KIT insertion. The panel cannot tell W from S, and the authors write that "all the cats had two copies of the White Spotting based on the phenotypic observations" [R87]: S/S is their reading of the van look, not a result of the assay. M4/M4 in 38 (95%); C/C in 36 (90%). Varies: a 0/5/35, d 28/11/1; no b^l. Standard: van pattern only; CFA disqualifies coloured areas covering more than 15% of the body, head and tail excluded ("Color in excess of 15% of the entire body"), and allows solid, tabby and tortie with white, excluding the Himalayan pattern, chocolate and lilac; FIFe TUV allows n, a, d (called auburn), e and the torties, solid or tabby [R88, R89]. The classic colour is red (auburn) and white (breed history, not checked; CFA lists it among others). Preset: red van, O/Y, a/a\*, B/B, C/C, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, S/S, l/l; XY. The amount of white is drawn from the seed (opening of this section), so the builder may show an S/S cat with less white than a show Van. Rating: **established at C, L, and at KIT for two insertion copies; registry-defined at KIT for S rather than W**.

**Japanese Bobtail, mi-ke** (n = 9). All 9 HES7 homozygous (the bobtail, outside the site), all with one (5) or two (4) KIT insertion copies [R87]. Standard: CFA allows every colour, "no color or pattern is preferred", and lists the **mi-ke** (Japanese for "three fur", the tri-colour: red, black and white, which English calls calico) among the bi-colours [R88]; FIFe JBS allows all colours except shaded, golden, ticked and points [R89]. The mi-ke is the look the breed is known for: a female O/o with white. Preset: mi-ke, O/o, a/a\*, B/B\*, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, S/w+\*, L/L\*; XX. S/w+ rather than S/S is a choice; the 9 cats do not say which the mi-ke is. Rating: **example**.

**Turkish Angora** (n = 110). CFA lists white first and allows "all colors … equal value" except chocolate, lilac and points; FIFe TUA allows all colours except pointed, chocolate, lilac, cinnamon and fawn [R88, R89]. Data: KIT insertion 36/62/12, which mixes W and S [R87]; M4/M4 in 95 of 110. The white cat is the best-known variety (breed history, not counted). Preset: white, o/Y\*, A/A\*, B/B, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, W/w+, l/l; XY. W hides every coat-colour locus, so the alleles from O to Sp change nothing the site draws; only KIT and the hair length (L) show. Rating: **example**.

### 12.8 Breeds that allow many colours

These breeds have no colour of their own. A preset shows one cat of the breed, and its genotype should be labelled "one of many". What the data constrain:

- **Oriental (Shorthair and Longhair; FIFe OSH and OLH).** The Siamese body in non-pointed colours. OSH (n = 178): a 23/75/80, b 46/83/49, b^l 120/50/8, d 49/82/47, c^s 55/118/5: two in three Orientals carry c^s, a mark of the breed's Siamese origin. CFA allows solid, shaded, smoke, tabby, parti-colour, bicolour and pointed in non-Siamese colours, eyes green [R88]; FIFe OSH allows no pointed colours [R89]. Some are ticked: Kaelin et al. found the ticked and non-ticked Orientals matching the DKK4 alleles (12.1) [R14]. OLH (n = 51): M4/M4 in 48. Example preset: ebony (black) Oriental Shorthair, o/Y\*, a/a\*, B/B\*, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, L/L; XY; havana (b/b) as a variant.
- **Persian and Exotic.** Persian (n = 120): M4/M4 in 101, with M2 and M3; c^s/c^s in 13 (CFA's Himalayans are Persians), KIT insertion 65/34/19, a 27/33/60, d 36/57/27. Exotic (n = 68): 52 carry one M4 copy; a long-haired Exotic is shown as a Persian in CFA [R87, R88]. CFA divisions: solid, silver and golden, shaded and smoke, tabby, parti-colour, calico and bi-colour, Himalayan [R88]. Example preset: black Persian, o/Y\*, a/a\*, B/B\*, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY; the Exotic with L/l.
- **Maine Coon** (n = 1,971). a 361/933/677, d 674/947/350, KIT insertion 1292/579/100; c^s and b rare (10 and 6 carriers). Long hair from M3 (793/910/267) and M4 (309/903/759), plus M5, which the panel does not test [R23]. CFA and FIFe exclude chocolate, lilac, cinnamon, fawn and points [R88, R89]. Example preset: brown classic tabby, o/Y\*, A/A\*, B/B, C/C, D/D\*, i/i\*, t^b/t^b\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY (t^b is a choice; the breed's T frequency is not reported).
- **Norwegian Forest Cat** (n = 121). Long hair from M2: M2/M2 in 75, M2 carried by 110 [R87]; M2 was first found in the breed [R21]. No b, no b^l. Amber (MC1R e) carried by 4 of 120. Chocolate, lilac, cinnamon, fawn and points excluded [R88, R89]. Example preset: brown mackerel tabby with white, o/Y\*, A/A\*, B/B, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, S/w+\*, l/l; XY.
- **Siberian** (n = 559). No b; c^s/c^s in 84 (pointed Siberians, registered as Siberian where the Neva Masquerade is not a separate breed; FIFe registers them as NEM [R89]); long hair from M4, M1 and M2 together; a 272/214/73 [R87]. Example preset: brown mackerel tabby, o/Y\*, A/A\*, B/B, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY.
- **Sphynx, Devon Rex, Cornish Rex.** All colours in CFA and FIFe [R88, R89]. The breed-defining coat is outside the site (12.9). The site cannot draw a hairless or curly coat, so a preset shows the colour only, on a normal coat. **Not a preset of the breed**; if the site wants one, any colour, with a note that the coat is drawn as short hair.
- **Manx.** All colours except "chocolate/lavender/pointed" in CFA; all in FIFe [R88, R89]. The tail is outside the site (12.9). **Not a preset of the breed**.

### 12.9 What a preset cannot show

These breeds are defined, wholly or in part, by alleles outside the site's loci. A preset of the breed shows its colour at the site's loci and nothing of these; the help text of a preset should name them.

| Breed | What the preset cannot show | Gene, allele | Source |
| --- | --- | --- | --- |
| Burmese | russet (New Zealand line); mocha (Thai line) | MC1R e^r; TYR c^m | R44; R4 |
| Norwegian Forest Cat | amber, light amber (FIFe nt, at; newly listed by CFA) | MC1R e | R43, R88, R89 |
| Kurilian Bobtail (not covered here) | copal | MC1R e^c | R45 |
| Siberian, British Shorthair, Neva Masquerade | sunshine, extreme sunshine, copper/golden (FIFe u) | CORIN wb alleles | R48–R50, R12 |
| Persian, Exotic, British | chinchilla and golden shading (the Persian golden is unexplained) | unknown | section 5 |
| Bengal | rosettes and the marble pattern; charcoal; glitter | unmapped domestic variation; ASIP A^Pbe; FGFR2 | R47; R46; R47 |
| Egyptian Mau | glitter (reported) | FGFR2 | R47 |
| Korat, Russian Blue, Chartreux, Nebelung | the silver tipping of the blue coat | unknown; no source ties it to I | not found |
| Maine Coon | the fifth long-hair variant M5 (drawn as l like the others, but not on the panel of [R87]); polydactyly | FGF5 M5; ZRS of LMBR1 | R23; R63 |
| Sphynx | hairless coat | KRT71 hr (hr/hr in 303 of 547; 32 cats with no copy, of which "hairlessness could only explain the presence of some of these phenotypes") | R57, R87 |
| Devon Rex | curly coat | KRT71 re (re/re in 95 of 97 typed) | R57, R87 |
| Cornish Rex | curly coat | LPAR6 r (r/r in 106 of 106) | R56, R87 |
| Selkirk Rex, Lykoi, Ural Rex (not covered here) | curly coat; roan hypotrichia | KRT71 Re^S; HR; LIPH | R58, R59, R60 |
| Manx | taillessness (dominant, homozygous lethal; the panel tests one of four alleles, carried by 7 of 29) | TBXT | R62, R87 |
| Japanese Bobtail | the bobtail (9 of 9 homozygous) | HES7 | OMIA 001987, R87 |
| Scottish Fold (not covered here) | folded ears, with skeletal disease | TRPV4 | R61 |
| Birman, Ragdoll | the exact depth of gloves and mitts (modifiers) | unknown | section 5 |

### 12.10 Summary table

"Preset genotype" lists O, A, B, C, D, I, T, Ti, Sp, KIT, L and the sex chromosomes, in that order. An asterisk marks a choice, not rated (see "The asterisk" above). O, I and Sp are always rated by registry and are not repeated in the "Rating" column. "Data" gives the breed sample of Anderson et al. [R87] and, for Ti, of Kaelin et al. [R14].

| Breed | Preset (look) | Preset genotype | What varies in the breed | Rating | Data | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| Siamese | seal point | o/Y, a/a, B/B\*, c^s/c^s, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY | B, D (four points in CFA; all colours, tabby and white in FIFe) | established at C, KIT; registry-defined at A, L | n = 146 | R87, R88, R89, R13 |
| Balinese | seal point | as Siamese, l/l | B, D; Javanese division colours | established at C; registry-defined at A, KIT, L | n = 76 | R87, R88 |
| Colorpoint Shorthair | red point | O/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY | O, A, D (red, cream, lynx, tortie points) | registry-defined | n = 2 | R87, R88 |
| Himalayan | seal point | o/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, t^b/t^b\*, Ti+/Ti+\*, sp+/sp+, w+/w+, l/l; XY | A (lynx), B, D, O | registry-defined | n = 16 | R87, R88, R13 |
| Birman | seal point | o/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, t^b/t^b\*, Ti+/Ti+\*, sp+/sp+, w^g/w^g, l/l; XY | A (tabby point), B, D, O | established | n = 174 | R87, R88, R89, R13, R17 |
| Ragdoll | seal colourpoint | o/Y, a/a\*, B/B\*, c^s/c^s, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, l/l; XY | KIT (83% carry an insertion; mitted S/w+, bicolour S/S: model), A (lynx), B, D, O | established at C; registry-defined at KIT, L | n = 1,115 | R87, R88, R89 |
| Neva Masquerade | seal tabby point | o/Y, A/A\*, B/B, c^s/c^s, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY | A, D, O, I, KIT | registry-defined | n = 23 | R87, R89 |
| Burmese | sable / brown | o/Y, a/a, B/B\*, c^b/c^b, D/D\*, i/i, T^M/T^M\*, Ti^A/Ti^A\*, sp+/sp+, w+/w+, L/L; XY | B, D (four colours CFA), O (FIFe); Ti | established at A, KIT, L; registry-defined at C; Ti assumed, from 11 of 13 typed Ti^A/Ti^A, since no standard sets it (corrected by the owner on 2 December 2026; the row said registry-defined at Ti) | n = 113; Ti n = 13 | R87, R14, R88, R89 |
| Tonkinese | natural mink | o/Y, a/a, B/B\*, c^b/c^s\*, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY | C (sepia, mink, point), B, D | established at A, KIT; registry-defined at L | n = 41 | R87, R88, R90, R92 |
| Singapura | sepia agouti | o/Y, A/A, B/B, c^b/c^b, D/D, i/i, T^M/T^M\*, Ti^A/Ti^A, sp+/sp+, w+/w+, L/L; XY | none allowed | established at A, C, KIT, L; registry-defined at B, D, Ti | n = 39; Ti n = 26 | R87, R14, R88, R89 |
| Bombay | black | o/Y, a/a, B/B, C/C, D/D, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY | none allowed (c^b, b carried) | registry-defined | n = 4 | R87, R88, R90, R93 |
| Chartreux | blue | o/Y, a/a, B/B, C/C, d/d, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY | none allowed (w^g carried, no gloves) | established at A, B, C, D, KIT (W, S); registry-defined at w^g, L | n = 84 | R87, R88, R89 |
| Russian Blue | blue | as Chartreux | black and white in GCCF only | established at A, B, D, KIT, L; registry-defined at C | n = 64 | R87, R88, R89, R91 |
| Korat | silver-tipped blue | as Chartreux | none allowed | established | n = 51 | R87, R88, R89 |
| Nebelung | blue longhair | as Chartreux, l/l | none allowed | registry-defined | n = 1 | R87, R90 |
| Havana Brown | chocolate | o/Y, a/a, b/b, C/C, D/D, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY | D (lilac, TICA only) | established at A, B, KIT, L; registry-defined at C, D, w^g | n = 30 | R87, R88, R90 |
| British Shorthair | British Blue | o/Y, a/a, B/B, C/C, d/d, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, w+/w+, L/L; XY | every locus; c^s/c^s in FIFe only | registry-defined (a variety) | n = 347 | R87, R88, R89 |
| Abyssinian | ruddy | o/Y, A/A, B/B\*, C/C, D/D\*, i/i, t^b/t^b\*, Ti^A/Ti^A, sp+/sp+, w+/w+, L/L; XY | B (b^l sorrel), D (blue, fawn); I (silver, FIFe) | established | n = 167; Ti n = 37 | R87, R14, R13, R88, R89 |
| Somali | ruddy | as Abyssinian, l/l | as Abyssinian | established at A, C, KIT, L; registry-defined at Ti | n = 47 | R87, R15, R88 |
| Egyptian Mau | silver spotted | o/Y, A/A\*, B/B, C/C, D/D, I/i, T^M/T^M\*, Ti+/Ti+, Sp/sp+, w+/w+, L/L; XY | A (smoke), I (bronze) | established at B, C, KIT, L; registry-defined at D, Ti | n = 55; Ti n = 8 | R87, R14, R88, R89 |
| Ocicat | tawny spotted | o/Y, A/A\*, B/B\*, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+, Sp/sp+, w+/w+, L/L; XY | B, D, I (12 colours) | established at A, KIT, L; registry-defined at C, Ti | n = 76; Ti n = 13 | R87, R14, R88, R89 |
| Bengal | brown spotted | o/Y, A/A\*, B/B, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+, Sp/sp+, w+/w+, L/L; XY | C (snow), I (silver), D (blue); charcoal, rosettes, marble (outside) | example | n = 1,703; Ti n = 10 | R87, R14, R88, R89, R90, R46, R47 |
| Turkish Van | red van | O/Y, a/a\*, B/B, C/C, D/D\*, i/i, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, S/S, l/l; XY | O, A, D | established at C, L, KIT (two insertions); registry-defined at KIT (S, not W) | n = 40 | R87, R88, R89 |
| Japanese Bobtail | mi-ke | O/o, a/a\*, B/B\*, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+, S/w+\*, L/L\*; XX | every locus | example | n = 9 | R87, R88, R89 |
| Turkish Angora | white | o/Y\*, A/A\*, B/B, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, W/w+, l/l; XY | every locus except B, C | example | n = 110 | R87, R88, R89 |
| Oriental Shorthair | ebony | o/Y\*, a/a\*, B/B\*, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, L/L; XY | every locus; c^s carried by two in three | example | n = 178 | R87, R88, R89, R14 |
| Persian | black | o/Y\*, a/a\*, B/B\*, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY | every locus | example | n = 120 | R87, R88, R89 |
| Exotic | black | as Persian, L/l\* | every locus | example | n = 68 | R87, R88 |
| Maine Coon | brown classic tabby | o/Y\*, A/A\*, B/B, C/C, D/D\*, i/i\*, t^b/t^b\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY | O, A, D, I, T, KIT | example | n = 1,971 | R87, R88, R89 |
| Norwegian Forest Cat | brown mackerel tabby with white | o/Y\*, A/A\*, B/B, C/C, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, S/w+\*, l/l; XY | O, A, D, I, T, KIT; amber (outside) | example | n = 121 | R87, R88, R89, R43 |
| Siberian | brown mackerel tabby | o/Y\*, A/A\*, B/B, C/C\*, D/D\*, i/i\*, T^M/T^M\*, Ti+/Ti+\*, sp+/sp+\*, w+/w+\*, l/l; XY | O, A, C (points), D, I, T, KIT; CORIN (outside) | example | n = 559 | R87, R88, R89, R12 |
| Sphynx, Devon Rex, Cornish Rex | any colour; coat outside the site | any | every locus | not a preset of the breed | n = 547, 447, 106 | R87, R56, R57, R88, R89 |
| Manx | any colour; tail outside the site | any | every locus | not a preset of the breed | n = 30 | R87, R62, R88, R89 |

**Count.** Of the 35 breeds and varieties (Sphynx, Devon Rex and Cornish Rex counted as three), 22 make good presets: 3 established at every rated locus (Birman, Korat, Abyssinian); 13 established at some loci and registry-defined at others (Siamese, Balinese, Ragdoll as a colourpoint, Burmese, Tonkinese, Singapura, Chartreux, Russian Blue, Havana Brown, Somali, Egyptian Mau, Ocicat, Turkish Van); and 6 registry-defined (Colorpoint Shorthair, Himalayan, Neva Masquerade, Bombay, Nebelung, British Blue). 9 are examples (Bengal, Japanese Bobtail, Turkish Angora, Oriental, Persian, Exotic, Maine Coon, Norwegian Forest Cat, Siberian), and 4 are not presets of the breed (Sphynx, Devon Rex, Cornish Rex, Manx).

### 12.11 What remained UNVERIFIED

- **O, I and Sp in any breed**: no breed genotype data exist; the presets follow the standards. The choice of Sp/sp+ against Sp/Sp, and of I/i against I/I, in the spotted and silver presets is a convention of 12.1, not a finding; the site draws both alike.
- **Ti**: no count for the Siamese, the Somali, the Tonkinese or any breed outside the seven of 12.1. The Ti+/Ti+ of the Egyptian Mau, Ocicat and Bengal rests on 8, 13 and 10 cats, and the Ti^A/Ti^A of the Singapura and Burmese on 26 and 13.
- **T**: the W841X frequencies of 1.0 (Abyssinian), 0.71 (Birman) and 0.77 (Himalayan) were read without their sample sizes (table S2 of [R13], not read), and the two other t^b variants were not typed in breeds. Every T allele in the presets is a choice.
- **KIT**: the Turkish Van's S/S is the authors' reading of the look; the panel cannot tell it from W/W or W/S. Which KIT genotype gives the Ragdoll's mitted and bicolour patterns, and the Japanese Bobtail's mi-ke, is not measured.
- **L**: the per-cat combinations of the FGF5 variants are not given, so l/l in the Ragdoll, Balinese and other long-haired breeds is read from the standard; whether the 2 M4/M4 Siamese, the M4/M4 Burmese and the M4/M4 Oriental Shorthair were long-haired is not reported.
- The Birman w^g allele frequency: 94.8% from the counts against 95.6% in the paper.
- Why 18 w^g/w^g Chartreux have no gloves; what the Burmese without c^b carry (c^m is a guess); the Russian Blue that was c^s/c^s.
- That the silver tipping of the blue breeds is not I.
- The registry rows for TICA were read from a May 2025 copy [R90], which may be older than TICA's current standards; GCCF was read only for the Russian, Tonkinese and Asian (Bombay) standards.
- The "typical" look of the many-colour breeds (Maine Coon brown classic tabby, Persian black, Turkish Angora white, Norwegian Forest brown tabby with white) is a choice for the site, not a count.
- Breed histories cited in passing (the Bombay from Burmese crosses, the red-and-white Turkish Van as the classic colour) were not checked against a source here.

---

## Open questions for the spec owner

1. **Ti naming.** Use one "Ti^A" allele, or the two molecular alleles (C63Y / A18V) with OMIA's Ti^A / Ti^CK names? This also affects the Burmese preset.
2. **Linkage.** Model KIT–FGF5 linkage (r ≈ 0.27) in v1 cross mode, or show a note only? Exact fractions become "approx."
3. **TYR.** Include mocha (c^m) in v1? Its compound-heterozygote phenotypes are poorly documented.
4. **KIT.** Add w^g (gloving) and w^sal in v1, as the spec already contemplates for gloving?
5. **Eye colour under W.** Accept genotype-weighted eye colour and TYR-forced eyes (blue under W + c^s/c^s) in place of a free random draw?
6. **Naming default.** Which registry for the primary name (CFA-style English, or FIFe-style plus EMS)? A European classroom may prefer FIFe/EMS.
7. **White grade distributions.** The numbers in 4.5 are illustrative. Is an "illustrative" label acceptable to you?
8. **Welfare framing.** Fold, Manx, DBE^RE and Sphynx carry welfare issues. Include them in the extended panel with welfare notes, or exclude them?

---

## References

Primary literature (PubMed IDs and DOIs verified via NCBI E-utilities on 2026-12-01):

- [R1] Toh H, Au Yeung WK, Unoki M, et al. 2025. A deletion at the X-linked ARHGAP36 gene locus is associated with the orange coloration of tortoiseshell and calico cats. *Curr Biol* 35:2816–2825.e3. doi:10.1016/j.cub.2025.03.075. PMID 40378840. https://pubmed.ncbi.nlm.nih.gov/40378840/ (OMIA 001201-9685)
- [R2] Kaelin CB, McGowan KA, Trotman JC, Koroma DC, David VA, Menotti-Raymond M, Graff EC, Schmidt-Küntzel A, Oancea E, Barsh GS. 2025. Molecular and genetic characterization of sex-linked orange coat color in the domestic cat. *Curr Biol* 35:2826–2836.e5. doi:10.1016/j.cub.2025.04.055. PMID 40378841, PMC12187551. https://pmc.ncbi.nlm.nih.gov/articles/PMC12187551/
- [R3] Eizirik E, Yuhki N, Johnson WE, et al. 2003. Molecular genetics and evolution of melanism in the cat family. *Curr Biol* 13:448–453. doi:10.1016/s0960-9822(03)00128-3. PMID 12620197. (OMIA 000201-9685)
- [R4] Yu Y, Grahn RA, Lyons LA. 2019. Mocha tyrosinase variant: a new flavour of cat coat coloration. *Anim Genet* 50:182–186. doi:10.1111/age.12765. PMID 30716167, PMC6590430.
- [R5] Abitbol M, Bossé P, Grimard B, Martignat L, Tiret L. 2017. Allelic heterogeneity of albinism in the domestic cat. *Anim Genet* 48:127–128. doi:10.1111/age.12503. PMID 27634063.
- [R6] Lyons LA, Imes DL, Rah HC, Grahn RA. 2005. Tyrosinase mutations associated with Siamese and Burmese patterns in the domestic cat (*Felis catus*). *Anim Genet* 36:119–126. doi:10.1111/j.1365-2052.2005.01253.x. PMID 15771720.
- [R7] Schmidt-Küntzel A, Eizirik E, O'Brien SJ, Menotti-Raymond M. 2005. Tyrosinase and tyrosinase related protein 1 alleles specify domestic cat coat color phenotypes of the albino and brown loci. *J Hered* 96:289–301. doi:10.1093/jhered/esi066. PMID 15858157.
- [R8] Imes DL, Geary LA, Grahn RA, Lyons LA. 2006. Albinism in the domestic cat (*Felis catus*) is associated with a tyrosinase (TYR) mutation. *Anim Genet* 37:175–178. doi:10.1111/j.1365-2052.2005.01409.x. PMID 16573534, PMC1464423. (OMIA 000202-9685)
- [R9] Lyons LA, Foe IT, Rah HC, Grahn RA. 2005. Chocolate coated cats: TYRP1 mutations for brown color in domestic cats. *Mamm Genome* 16:356–366. doi:10.1007/s00335-004-2455-4. PMID 16104383. (OMIA 001249-9685)
- [R10] Ishida Y, David VA, Eizirik E, et al. 2006. A homozygous single-base deletion in MLPH causes the dilute coat color phenotype in the domestic cat. *Genomics* 88:698–705. doi:10.1016/j.ygeno.2006.06.006. PMID 16860533. (OMIA 000031-9685)
- [R11] Menotti-Raymond M, David VA, Eizirik E, Roelke ME, et al. 2009. Mapping of the domestic cat "SILVER" coat color locus identifies a unique genomic location for silver in mammals. *J Hered* 100(Suppl 1):S8–S13. doi:10.1093/jhered/esp018. PMID 19398491, PMC3307065.
- [R12] Górska A, Zieniuk B, Wojciechowska M, et al. 2026. Colour variants in Siberian cats: a comprehensive review of phenotype, genetics, and breed registry standards. *Genes (Basel)* 17:208. doi:10.3390/genes17020208. PMID 41751592, PMC12941195.
- [R13] Kaelin CB, Xu X, Hong LZ, et al. 2012. Specifying and sustaining pigmentation patterns in domestic and wild cats. *Science* 337:1536–1541. doi:10.1126/science.1220893. PMID 22997338, PMC3709578. (OMIA 001429-9685)
- [R14] Kaelin CB, McGowan KA, Barsh GS. 2021. Developmental genetics of color pattern establishment in cats. *Nat Commun* 12:5127. doi:10.1038/s41467-021-25348-2. PMID 34493721, PMC8423757.
- [R15] Lyons LA, Buckley RM, Harvey RJ; 99 Lives Cat Genome Consortium. 2021. Mining the 99 Lives Cat Genome Sequencing Consortium database implicates genes and variants for the Ticked locus in domestic cats (*Felis catus*). *Anim Genet* 52:321–332. doi:10.1111/age.13059. PMID 33780570, PMC8252059. (OMIA 001484-9685)
- [R16] Eizirik E, David VA, Buckley-Beason V, et al. 2010. Defining and mapping mammalian coat pattern genes: multiple genomic regions implicated in domestic cat stripes and spots. *Genetics* 184:267–275. doi:10.1534/genetics.109.109629. PMID 19858284, PMC2815922.
- [R17] David VA, Menotti-Raymond M, Wallace AC, et al. 2014. Endogenous retrovirus insertion in the KIT oncogene determines white and white spotting in domestic cats. *G3* 4:1881–1891. doi:10.1534/g3.114.013425. PMID 25085922, PMC4199695. (OMIA 000209-9685, 001737-9685)
- [R18] Górska A, Drobik-Czwarno W, Górska A, Bryś J. 2022. Genetic determination of the amount of white spotting: a case study in Siberian cats. *Genes (Basel)* 13:1006. doi:10.3390/genes13061006. PMID 35741768, PMC9223243.
- [R19] Anderson H, Salonen M, Toivola S, Blades M, Lyons LA, Forman OP, Hytönen MK, Lohi H. 2024. A new Finnish flavor of feline coat coloration, "salmiak," is associated with a 95-kb deletion downstream of the KIT gene. *Anim Genet* 55:676–680. doi:10.1111/age.13438. PMID 38721753.
- [R20] Lyons LA. 2010. Feline genetics: clinical applications and genetic testing. *Top Companion Anim Med* 25:203–212. doi:10.1053/j.tcam.2010.09.002. PMID 21147473, PMC3073564. (OMIA 001580-9685)
- [R21] Kehler JS, David VA, Schäffer AA, et al. 2007. Four independent mutations in the feline fibroblast growth factor 5 gene determine the long-haired phenotype in domestic cats. *J Hered* 98:555–566. doi:10.1093/jhered/esm072. PMID 17767004, PMC3756544.
- [R22] Drögemüller C, Rüfenacht S, Wichert B, Leeb T. 2007. Mutations within the FGF5 gene are associated with hair length in cats. *Anim Genet* 38:218–221. doi:10.1111/j.1365-2052.2007.01590.x. PMID 17433015.
- [R23] Shaffer GD, Ballif BC, Meurs K, et al. 2021. Identification of a novel missense mutation in the fibroblast growth factor 5 gene associated with longhair in the Maine Coon Cat. *Hum Genet* 140:1517–1523. doi:10.1007/s00439-021-02373-1. PMID 34599367. (OMIA 000439-9685)
- [R24] Li G, Hillier LW, Grahn RA, Zimin AV, et al. 2016. A high-resolution SNP array-based linkage map anchors a new domestic cat draft genome assembly and provides detailed patterns of recombination. *G3* 6:1607–1616. doi:10.1534/g3.116.028746. PMID 27172201, PMC4889657.
- [R25] Leaman T, Rowland R, Long SE. 1999. Male tortoiseshell cats in the United Kingdom. *Vet Rec* 144:9–12. doi:10.1136/vr.144.1.9. PMID 10028567.
- [R26] Szczerbal I, Nowacka-Woszuk J, Switonski M. 2026. XX/XY chimerism in tortoiseshell tomcats: a new case and review of the literature. *Sex Dev* 20:68–74. doi:10.1159/000551472. PMID 41818390, PMC13160499.
- [R27] Bugno-Poniewierska M, Kij B, Witarski W, Wojtaszek M, et al. 2020. Fertile male tortoiseshell cat with true chimerism 38,XY/38,XY. *Reprod Domest Anim* 55:1139–1144. doi:10.1111/rda.13752. PMID 32574385.
- [R28] Schmidt-Küntzel A, Nelson G, David VA, Schäffer AA, et al. 2009. A domestic cat X chromosome linkage map and the sex-linked orange locus: mapping of orange, multiple origins and epistasis over nonagouti. *Genetics* 181:1415–1425. doi:10.1534/genetics.108.095240. PMID 19189955, PMC2666509.
- [R29] Frischknecht M, Jagannathan V, Leeb T. 2015. Whole genome sequencing confirms KIT insertions in a white cat. *Anim Genet* 46:98. doi:10.1111/age.12246. PMID 25515300.
- [R30] Montague MJ, Li G, Gandolfi B, Khan R, et al. 2014. Comparative analysis of the domestic cat genome reveals genetic signatures underlying feline biology and domestication. *PNAS* 111:17230–17235. doi:10.1073/pnas.1410083111. PMID 25385592, PMC4260561.
- [R31] Zhang C, Xu M, Yang M, Liao A, et al. 2024. Efficient generation of cloned cats with altered coat colour by editing of the KIT gene. *Theriogenology* 222:54–65. doi:10.1016/j.theriogenology.2024.04.001. PMID 38621344.
- [R34] Bergsma DR, Brown KS. 1971. White fur, blue eyes, and deafness in the domestic cat. *J Hered* 62:171–185. doi:10.1093/jhered/62.3.171. PMID 5137350.
- [R36] Cvejic D, Steinberg TA, Kent MS, Fischer A. 2009. Unilateral and bilateral congenital sensorineural deafness in client-owned pure-breed white cats. *J Vet Intern Med* 23:392–395. doi:10.1111/j.1939-1676.2008.0262.x. PMID 19192155.
- [R37] Mari L, Freeman J, Van Dijk J, De Risio L. 2019. Prevalence of congenital sensorineural deafness in a population of client-owned purebred kittens in the United Kingdom. *J Vet Intern Med* 33:1707–1713. doi:10.1111/jvim.15515. PMID 31144374, PMC6639530.
- [R38] Geigy CA, Heid S, Steffen F, Danielson K, Jaggy A, Gaillard C. 2007. Does a pleiotropic gene explain deafness and blue irises in white cats? *Vet J* 173:548–553. doi:10.1016/j.tvjl.2006.07.021. PMID 16956778.
- [R39] Centerwall WR, Benirschke K. 1973. Male tortoiseshell and calico (T-C) cats: animal models of sex chromosome mosaics, aneuploids, polyploids, and chimerics. *J Hered* 64:272–278. PMID 4798734. Also: Centerwall & Benirschke 1975, *Am J Vet Res* 36:1275–1280, PMID 1163864; Pyle et al. 1971, *J Hered* 62:220–222 (XXY Himalayan), PMID 5137354.
- [R40] "Siamese cat tyrosinase has enhanced proteasome degradation and increased cellular aggregation." bioRxiv 2020, doi:10.1101/2020.06.03.132613. A later version is listed on graphyonline.com (IJPBA-184, 2022), and a related 2025 paper in *BIOCELL* 49(12) reports ER aggregation and rapid degradation at non-permissive temperature. Authors, peer-review status and exact citations were not checked (UNVERIFIED).
- [R41] King RA, Townsend D, Oetting W, et al. 1991. Temperature-sensitive tyrosinase associated with peripheral pigmentation in oculocutaneous albinism. *J Clin Invest* 87:1046–1053. doi:10.1172/JCI115064. PMID 1900307, PMC329899.
- [R42] Giebel LB, Tripathi RK, King RA, Spritz RA. 1991. A tyrosinase gene missense mutation in temperature-sensitive type I oculocutaneous albinism: a human homologue to the Siamese cat and the Himalayan mouse. *J Clin Invest* 87:1119–1122. doi:10.1172/JCI115075. PMID 1900309.
- [R43] Peterschmitt M, Grain F, Arnaud B, Deléage G, Lambert V. 2009. Mutation in the melanocortin 1 receptor is associated with amber colour in the Norwegian Forest Cat. *Anim Genet* 40:547–552. doi:10.1111/j.1365-2052.2009.01864.x. PMID 19422360. (OMIA 001199-9685)
- [R44] Gustafson NA, Gandolfi B, Lyons LA. 2017. Not another type of potato: MC1R and the russet coloration of Burmese cats. *Anim Genet* 48:116–120. doi:10.1111/age.12505. PMID 27671997.
- [R45] Abitbol M, Gache V. 2019. Copal, a new MC1R allele in the domestic cat. *Anim Genet* 50:553–554. doi:10.1111/age.12829. PMID 31361350.
- [R46] Gershony LC, Penedo MC, Davis BW, Murphy WJ, Helps CR, Lyons LA. 2014. Who's behind that mask and cape? The Asian leopard cat's Agouti (ASIP) allele likely affects coat colour phenotype in the Bengal cat breed. *Anim Genet* 45:893–897. doi:10.1111/age.12206. PMID 25143047, PMC4211939. (OMIA 002549-9685)
- [R47] Kaelin CB, McGowan KA, Hutcherson AD, et al. 2024. Ancestry dynamics and trait selection in a designer cat breed. *Curr Biol* 34:1506–1518.e7. doi:10.1016/j.cub.2024.02.075. PMID 38531359, PMC11162505. (OMIA 001313-9685)
- [R48] Beauvois H, Dufaure de Citres C, Gache V, et al. 2021. Siberian cats help in solving part of the mystery surrounding golden cats. *Anim Genet* 52:482–491. doi:10.1111/age.13076. PMID 33970502. (OMIA 002159-9685)
- [R49] Abitbol M, Dargar T, Gache V. 2022. Golden cats: the story goes on. *Anim Genet* 53:543–545. doi:10.1111/age.13215. PMID 35574714.
- [R50] Abitbol M, Dargar T, Gache V. 2022. Golden cats: a never-ending story! *Anim Genet* 53:715–718. doi:10.1111/age.13228. PMID 35703390, PMC9544971.
- [R51] Rudd Garces G, Farke D, Schmidt MJ, et al. 2024. PAX3 haploinsufficiency in Maine Coon cats with dominant blue eyes and hearing loss resembling the human Waardenburg syndrome. *G3* 14:jkae131. doi:10.1093/g3journal/jkae131. PMID 38869246, PMC11373664.
- [R52] Abitbol M, Couronné A, Dufaure de Citres C, Gache V. 2024. A PAX3 insertion in the Celestial breed and certain feline breeding lines with dominant blue eyes. *Anim Genet* 55:670–675. doi:10.1111/age.13433. PMID 38644700.
- [R53] Abitbol M, Dufaure de Citres C, Rudd Garces G, Lühken G. 2024. Different founding effects underlie dominant blue eyes (DBE) in the domestic cat. *Animals* 14:1845. doi:10.3390/ani14131845. PMID 38997957, PMC11240321. Also: Abitbol M, Cloquell A, Kaczmarska A, Holmes K. 2025. *Anim Genet* 56:e70020, PMID 40459211.
- [R54] Abitbol M, Eiselé T, Lipovenko E, et al. 2026. Additional PAX3 variants for dominant blue eyes in cats. *Anim Genet* 57:e70199. doi:10.1002/age.70199. PMID 42728793, PMC13569942. (OMIA 001688-9685)
- [R55] Shatokhina O, Curtis E, Foster VS. 2026. Blue eyes in *Felis catus*: genetics and health impacts. *Companion Anim Health Genet* 13. doi:10.1186/s40575-026-00159-0. PMID 42919426, PMC13688735.
- [R56] Gandolfi B, Alhaddad H, Affolter VK, et al. 2013. To the root of the curl: a signature of a recent selective sweep identifies a mutation that defines the Cornish Rex cat breed. *PLoS One* 8:e67105. doi:10.1371/journal.pone.0067105. PMID 23826204. (OMIA 001684-9685)
- [R57] Gandolfi B, Outerbridge CA, Beresford LG, et al. 2010. The naked truth: Sphynx and Devon Rex cat breed mutations in KRT71. *Mamm Genome* 21:509–515. doi:10.1007/s00335-010-9290-6. PMID 20953787, PMC2974189. (OMIA 001581, 001583)
- [R58] Gandolfi B, Alhaddad H, Joslin SE, et al. 2013. A splice variant in KRT71 is associated with curly coat phenotype of Selkirk Rex cats. *Sci Rep* 3:2000. doi:10.1038/srep02000. PMID 23770706. (OMIA 001712-9685)
- [R59] Buckley RM, Gandolfi B, Creighton EK, Pyne CA, et al. 2020. Werewolf, there wolf: variants in Hairless associated with hypotrichia and roaning in the Lykoi cat breed. *Genes (Basel)* 11:682. doi:10.3390/genes11060682. PMID 32580512, PMC7348984. (OMIA 002229-9685)
- [R60] Manakhov AD, Andreeva TV, Rogaev EI. 2020. The curly coat phenotype of the Ural Rex feline breed is associated with a mutation in the lipase H gene. *Anim Genet* 51:584–589. doi:10.1111/age.12958. PMID 32463158. (OMIA 002273-9685)
- [R61] Gandolfi B, Alamri S, Darby WG, et al. 2016. A dominant TRPV4 variant underlies osteochondrodysplasia in Scottish fold cats. *Osteoarthritis Cartilage* 24:1441–1450. doi:10.1016/j.joca.2016.03.019. PMID 27063440. (OMIA 000319-9685)
- [R62] Buckingham KJ, McMillin MJ, Brassil MM, et al. 2013. Multiple mutant T alleles cause haploinsufficiency of Brachyury and short tails in Manx cats. *Mamm Genome* 24:400–408. doi:10.1007/s00335-013-9471-1. PMID 23949773, PMC3848309. (OMIA 000975-9685)
- [R63] Lettice LA, Hill AE, Devenney PS, Hill RE. 2008. Point mutations in a distant sonic hedgehog cis-regulator generate a variable regulatory output responsible for preaxial polydactyly. *Hum Mol Genet* 17:978–985. doi:10.1093/hmg/ddm370. PMID 18156157. (OMIA 000810-9685)
- [R64] Millar SE, Miller MW, Stevens ME, Barsh GS. 1995. Expression and transgenic studies of the mouse agouti gene provide insight into the mechanisms by which mammalian coat color patterns are generated. *Development* 121:3223–3232. doi:10.1242/dev.121.10.3223. PMID 7588057. (mouse)
- [R65] Vrieling H, Duhl DM, Millar SE, Miller KA, Barsh GS. 1994. Differences in dorsal and ventral pigmentation result from regional expression of the mouse agouti gene. *PNAS* 91:5667–5671. doi:10.1073/pnas.91.12.5667. PMID 8202545, PMC44057. (mouse; hair-cycle and ventral promoters)
- [R66] Enshell-Seijffers D, Lindon C, Morgan BA. 2008. The serine protease Corin is a novel modifier of the Agouti pathway. *Development* 135:217–225. doi:10.1242/dev.011031. PMID 18057101, PMC2186067. (mouse; hair-type band measurements and agouti timing)
- [R67] Prieur DJ, Collier LL. 1981. Morphologic basis of inherited coat-color dilutions of cats. *J Hered* 72:178–182. doi:10.1093/oxfordjournals.jhered.a109468. PMID 7276525. (cat; abstract read, full text not)
- [R68] Kramer JW, Davis WC, Prieur DJ. 1977. The Chediak-Higashi syndrome of cats. *Lab Invest* 36:554–562. PMID 865082. (cat)
- [R69] Matesic LE, Yip R, Reuss AE, et al. 2001. Mutations in Mlph, encoding a member of the Rab effector family, cause the melanosome transport defects observed in leaden mice. *PNAS* 98:10238–10243. doi:10.1073/pnas.181336698. PMID 11504925, PMC56945. (mouse)
- [R70] Ryder ML. 1976. Seasonal changes in the coat of the cat. *Res Vet Sci* 21:280–283. PMID 1025634. (cat, 4 animals)
- [R71] Hendriks WH, Tarttelin MF, Moughan PJ. 1997. Seasonal hair growth in the adult domestic cat (*Felis catus*). *Comp Biochem Physiol A* 116:29–35. doi:10.1016/s0300-9629(96)00113-2. Not indexed in PubMed. (cat)
- [R72] Baker KP. 1974. Hair growth and replacement in the cat. *Br Vet J* 130:327–335. doi:10.1016/s0007-1935(17)35835-9. PMID 4425940. Cited through R71; not read.
- [R73] Lehmann L, Stefen C. 2020 (issued 2021). Hairs of wild *Felis silvestris silvestris* and domestic *Felis catus* – are they distinctive after all? (Carnivora: Felidae). *Lynx, n.s.* (Praha) 51:65–79. doi:10.37520/lynx.2020.006. Abstract read; the PDF body could not be extracted.
- Additional: Menotti-Raymond M, et al. 2009. An autosomal genetic linkage map of the domestic cat. *Genomics* 93:305–313. PMID 19059333. Cooper MP, et al. 2006. White spotting in the domestic cat maps near KIT on feline chromosome B1. *Anim Genet* 37:163–165. PMID 16573531. Lyons LA. 2015. DNA mutations of the cat: the good, the bad and the ugly. *J Feline Med Surg* 17:203–219. PMID 25701860, PMC11148888. Chu EH, Thuline HC, Norby DE. 1964. Triploid-diploid chimerism in a male tortoiseshell cat. *Cytogenetics* 3:1–18. PMID 14154339.

Databases, registries and secondary sources:

- [R32] FIFe EMS system and code list: https://fifeweb.org/cats/ems-system/ and https://fifeweb.org/?p=1125 (accessed 2026-12-01); full EMS document via https://fifeweb.org/library/rules-and-forms/
- [R33] CFA breed standards (Colorpoint Shorthair, Abyssinian): https://cfa.org/breed/colorpoint-shorthair/, https://cfa.org/wp-content/uploads/2024/03/24-25standards.pdf
- [R74] CFA Abyssinian breed standard: https://cfa.org/breed/abyssinian/ and https://cfa.org/wp-content/uploads/2024/02/abyssinian-standard.pdf (accessed 2026-12-01). A show standard, cited for the ideal it describes, not as a measurement.
- [R35] Strain GM, LSU deafness pages (summary of Bergsma & Brown 1971 and Mair 1973): https://lsu.edu/vetmed/deafness/catbreeds.php
- OMIA (Online Mendelian Inheritance in Animals): https://omia.org/. Cat phene pages used: 000031, 000201, 000202, 000209, 000319, 000439, 000810, 000975, 001199, 001201, 001249, 001313, 001429, 001484, 001580, 001581, 001583, 001684, 001688, 001712, 001737, 001987, 002159, 002229, 002273, 002549 (all suffix -9685).
- NCBI Gene and Ensembl gene coordinates (F.catus_Fca126_mat1.0, GCF_018350175.1), queried 2026-12-01.
- University of Missouri silver test FAQ: https://cvm.missouri.edu/research/feline-genetics-and-comparative-medicine-laboratory/silver-inhibitor-genetic-testing-in-domestic-cat-breeds
- Stanford Medicine news on Kaelin et al. 2025: https://med.stanford.edu/news/all-news/2025/05/orange-cats.html
- Tools: https://github.com/ls-1N/cage (GPL-3.0); https://ambrosia04.github.io/Cat-Genetic-Checker/; https://github.com/Chinch-Bug/clangen-genemod; https://www.pawprintgenetics.com/products/traits/calculator; https://calculatequick.com/animal/maine-coon-color-calculator/
- Images: https://www.phylopic.org/ ; https://freesvg.org/ ; https://openverse.org/ ; https://commons.wikimedia.org/

References added with section 10 (all read on 2026-12-01):

- [R75] NCBI Gene and RefSeq records for *Felis catus*, F.catus_Fca126_mat1.0 (GCF_018350175.1), Annotation Release 105, read through E-utilities (esummary, elink, efetch). Gene IDs 101083752, 492297, 554339, 751100, 780791, 101101437, 101099547, 493766, 100136904; transcripts and proteins as listed in section 10.13; reference bases fetched from the NC_ chromosome records. https://www.ncbi.nlm.nih.gov/gene/ and https://www.ncbi.nlm.nih.gov/nuccore/
- [R76] Ensembl release 116, *Felis catus* (assembly F.catus_Fca126_mat1.0, GCA_018350175.1), REST API lookup by symbol and by region. https://rest.ensembl.org/ ; https://www.ensembl.org/Felis_catus/
- [R77] UniProtKB entries, function comments: cat Q865F0 (ASIP), Q2VPW6 (TYRP1), P55033 (TYR), M3WHG5 (MLPH, unreviewed), M3XFH7 (LVRN), Q28889 (KIT), M3X9S6 (FGF5); human Q6ZRI8 (ARHGAP36), Q9BV36 (MLPH), Q6Q4G3 (LVRN), Q9UBT3 (DKK4). https://www.uniprot.org/
- [R78] OMIA variant tables of the cat phene pages 001201, 000201, 001249, 000202, 000031, 001429, 001484, 000209, 001737, 001580 and 000439 (suffix -9685), page versions "last updated 01 Dec 2026". https://omia.org/
- [R79] OMIA 001438-9685, Coat colour, silver (https://omia.org/OMIA001438/9685/), and OMIA 001584-9685, Coat colour, melanin inhibitor (https://omia.org/OMIA001584/9685/); both "Key variant known: no".
- [R80] Turner P, Robinson R. 1980. Melanin inhibitor: a dominant gene in the domestic cat. *J Hered* 71:427. PMID 7217657. Cited through OMIA 001584; not read.
- [R81] Kacser H, Burns JA. 1981. The molecular basis of dominance. *Genetics* 97:639–666. doi:10.1093/genetics/97.3-4.639. PMID 7297851, PMC1214416. (general principle; abstract read)
- [R82] Wilkie AO. 1994. The molecular basis of genetic dominance. *J Med Genet* 31:89–98. doi:10.1136/jmg.31.2.89. PMID 8182727, PMC1049666. (general principle; abstract read)
- [R83] Zschocke J, Byers PH, Wilkie AOM. 2023. Mendelian inheritance revisited: dominance and recessiveness in medical genetics. *Nat Rev Genet* 24:442–463. doi:10.1038/s41576-023-00574-0. PMID 36806206. (general principle; abstract read)
- [R84] Kwon BS, Halaban R, Chintamaneni C. 1989. Molecular basis of mouse Himalayan mutation. *Biochem Biophys Res Commun* 161:252–260. doi:10.1016/0006-291x(89)91588-x. PMID 2567165. (mouse; abstract read)
- [R85] Nocka K, Tan JC, Chiu E, Chu TY, Ray P, Traktman P, Besmer P. 1990. Molecular bases of dominant negative and loss of function mutations at the murine c-kit/white spotting locus: W37, Wv, W41 and W. *EMBO J* 9:1805–1813. doi:10.1002/j.1460-2075.1990.tb08305.x. PMID 1693331, PMC551885. (mouse; abstract read)
- [R86] Hébert JM, Rosenquist T, Götz J, Martin GR. 1994. FGF5 as a regulator of the hair growth cycle: evidence from targeted and spontaneous mutations. *Cell* 78:1017–1025. doi:10.1016/0092-8674(94)90276-3. PMID 7923352. (mouse; abstract read)

References added with section 12 (all read on 2026-12-01):

- [R87] Anderson H, Davison S, Lytle KM, Honkanen L, Freyer J, Mathlin J, Kyöstilä K, Inman L, Louviere A, Chodroff Foran R, Forman OP, Lohi H, Donner J. 2022. Genetic epidemiology of blood type, disease and trait variants, and genome-wide genetic diversity in over 11,000 domestic cats. *PLoS Genet* 18:e1009804. doi:10.1371/journal.pgen.1009804. PMID 35709088, PMC9202916. Per-breed counts read from S4 Table (https://journals.plos.org/plosgenetics/article/file?type=supplementary&id=10.1371/journal.pgen.1009804.s004) and breed sizes from S1 Table (same URL ending s001); methods read from the full text.
- [R88] CFA breed standards, one PDF per breed, linked from https://cfa.org/breed/<breed>/ and served at https://cfa.org/wp-content/uploads/2024/03/<breed>-standard.pdf (the Abyssinian under /2024/02/): 32 standards with "©2026" footers and revision years from 1997 to 2026 as printed in each. The colour-class lists at the end of each PDF are marked "for reference purposes only and not an official part of the CFA Show Standard"; they were checked against the standard's text. https://cfa.org/breed/nebelung/ returns 404 (not a CFA breed).
- [R89] FIFe breed standards, linked from https://fifeweb.org/cats/breeds/, headers dated 01.01.2026 (BLH/BSH and SIB/NEM 01.07.2026): https://fifeweb.org/wp-content/uploads/2023/10/ followed by BAL-SIA-OLH-OSH.pdf, BUR.pdf, SBI.pdf, RAG.pdf, EXO-PER.pdf, BLH-BSH.pdf, CHA.pdf, RUS.pdf, KOR.pdf, ABY-SOM.pdf, SIN.pdf, TUV.pdf, TUA.pdf, MCO.pdf, NFO.pdf, SIB-NEM.pdf, MAU.pdf, OCI.pdf, BEN.pdf, JBS.pdf, MAN-CYM.pdf, SPH.pdf, DRX.pdf and CRX.pdf; and https://fifeweb.org/wp-content/uploads/2025/05/Charcoal-BEN.pdf, https://fifeweb.org/wp-content/uploads/2025/08/Golden-BLH-BSH.pdf.
- [R90] TICA, All Breed Standards, May 2025, https://tica.org/wp-content/uploads/2025/05/AllBreedStandards.pdf, read through the Wayback Machine copy https://web.archive.org/web/2025id_/https://tica.org/wp-content/uploads/2025/05/AllBreedStandards.pdf because tica.org refused automated access. It may be older than TICA's current standards.
- [R91] GCCF, Russian Standard of Points, October 2025, https://www.gccfcats.org/wp-content/uploads/2025/11/Russian-SOPs.October-2025.pdf, and Russian Registration Policy, June 2025, https://www.gccfcats.org/wp-content/uploads/2025/08/Russian-Registration-Policy-June-2025.pdf.
- [R92] GCCF, Tonkinese Standard of Points, June 2025, https://www.gccfcats.org/wp-content/uploads/2025/08/2025-06-Tonkinese-SOP-clean-copy-2.pdf, and Tonkinese EMS codes, issue 6, https://www.gccfcats.org/wp-content/uploads/2023/01/EMS-Codes-Tonkinese-issue-6-2023-01-01.pdf.
- [R93] GCCF, Asian Standard of Points, May 2024 (the Bombay as the black Asian Self), https://www.gccfcats.org/wp-content/uploads/2024/07/Asian-SOP.May2024.pdf.

Reference added with the cross simulator (2026-12-02):

- [R94] Cochran WG. 1954. Some methods for strengthening the common χ² tests. *Biometrics* 10(4):417–451. doi:10.2307/3001616. (statistics, not genetics; title, journal, volume, issue, first page and year confirmed in Crossref on 2026-12-02; the last page, 451, as commonly cited, not confirmed; paper not read)
