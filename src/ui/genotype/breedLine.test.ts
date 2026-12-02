/**
 * The line under the breed menu, a pure function of the preset and the
 * language (`docs/specs/ui/breed-menu.md`, sections 5 and 7): the three
 * lines the spec writes out, in both languages, word for word, and the
 * groups, numbers, chosen loci and notes of a few entries.
 */
import { describe, expect, test } from "vitest";
import presetsJson from "../../data/presets.json";
import { type Preset, readPresets } from "../../core/presets.ts";
import { breedLine, breedNotes, entryName } from "./breedLine.ts";

function presetOf(id: string): Preset {
  const read = readPresets(presetsJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  const found = read.value.find((preset) => preset.id === id);
  if (found === undefined) throw new Error(`no preset ${id}`);
  return found;
}

describe("the line of an entry", () => {
  test("Siamese, seal point, in English and in Spanish", () => {
    const preset = presetOf("siamese.sealPoint");
    expect(breedLine(preset, "en").text).toBe(
      "Siamese, seal point. Partly established: some loci were measured. Measured in the DNA of cats of the breed, where 9 in 10 or more carry this look's alleles: C (colour) and KIT (white), in 146 cats. Chosen by the builder, not measured: B (brown), D (dilute), T (tabby) and Ti (ticked). The rest follows the breed's standard, the rules cat clubs write for it.",
    );
    expect(breedLine(preset, "es").text).toBe(
      "Siamés, seal point. Establecido en parte: se midieron algunos loci. Medido en el ADN de gatos de la raza, donde 9 de cada 10 o más llevan los alelos de este aspecto: C (color) y KIT (blanco), en 146 gatos. Elegido por el constructor, sin medir: B (marrón), D (diluido), T (atigrado) y Ti (ticked). El resto sigue el estándar de la raza, las reglas que los clubes felinos escriben para ella.",
    );
  });

  test("Siamese, chocolate point: B follows the standard, so it is not among the chosen loci", () => {
    const preset = presetOf("siamese.chocolatePoint");
    expect(breedLine(preset, "en").text).toBe(
      "Siamese, chocolate point. Partly established: some loci were measured. Measured in the DNA of cats of the breed, where 9 in 10 or more carry this look's alleles: C (colour) and KIT (white), in 146 cats. Chosen by the builder, not measured: D (dilute), T (tabby) and Ti (ticked). The rest follows the breed's standard, the rules cat clubs write for it.",
    );
    expect(breedLine(preset, "es").text).toBe(
      "Siamés, chocolate point. Establecido en parte: se midieron algunos loci. Medido en el ADN de gatos de la raza, donde 9 de cada 10 o más llevan los alelos de este aspecto: C (color) y KIT (blanco), en 146 gatos. Elegido por el constructor, sin medir: D (diluido), T (atigrado) y Ti (ticked). El resto sigue el estándar de la raza, las reglas que los clubes felinos escriben para ella.",
    );
  });

  test("Persian, black, an example", () => {
    const preset = presetOf("persian.black");
    expect(breedLine(preset, "en").text).toBe(
      "Persian, black. An example: the breed allows many colours, and this is one of them. Chosen by the builder: O (orange), B (brown), C (colour), D (dilute), I (silver), A (agouti), T (tabby), Ti (ticked), Sp (spotted) and KIT (white).",
    );
    expect(breedLine(preset, "es").text).toBe(
      "Persa, negro. Un ejemplo: la raza admite muchos colores, y este es uno de ellos. Elegido por el constructor: O (naranja), B (marrón), C (color), D (diluido), I (plateado), A (agutí), T (atigrado), Ti (ticked), Sp (moteado) y KIT (blanco).",
    );
  });

  test("the Abyssinian ruddy groups its loci by number of cats, the largest first", () => {
    expect(breedLine(presetOf("abyssinian.ruddy"), "en").text).toContain(
      ": C (colour), A (agouti), KIT (white) and L (long hair), in 167 cats; Ti (ticked), in 37 cats.",
    );
  });

  test("the Ocicat's groups, with A measured and not among its chosen loci", () => {
    const line = breedLine(presetOf("ocicat.tawnySpotted"), "en").text;
    expect(line).toContain(
      "A (agouti) and L (long hair), in 76 cats; KIT (white), in 75 cats.",
    );
    expect(line).toContain(
      "Chosen by the builder, not measured: B (brown), D (dilute), I (silver) and T (tabby).",
    );
  });

  test("the Ragdoll's 1,115 cats are written as each language writes them", () => {
    const preset = presetOf("ragdoll.sealColourpoint");
    expect(breedLine(preset, "en").text).toContain("in 1,115 cats");
    expect(breedLine(preset, "es").text).toContain("en 1115 gatos");
  });

  test("the Ragdoll seal mitted takes the line of a model, without KIT among its chosen loci", () => {
    const line = breedLine(presetOf("ragdoll.sealMitted"), "en").text;
    expect(line).toContain(
      "A breeders' model. Measured in the DNA of cats of the breed",
    );
    expect(line).toContain(
      "Chosen by the builder, not measured: B (brown), D (dilute), A (agouti), T (tabby) and Ti (ticked). KIT (white) follows what breeders believe.",
    );
  });

  test("the Himalayan takes the line of the standard, then the note on its hidden T", () => {
    const preset = presetOf("himalayan.sealPoint");
    expect(breedLine(preset, "en").text).toBe(
      "Himalayan, seal point. Set by the breed's standard alone: no DNA study measured this look in enough cats of the breed. Chosen by the builder, not measured: B (brown), D (dilute), A (agouti), T (tabby) and Ti (ticked). The rest follows the standard, the rules cat clubs write for the breed.",
    );
    expect(breedNotes(preset, "en").map((note) => note.message.text)).toEqual([
      "T (tabby) does not show in this cat, because a/a hides the stripes. Its tb/tb, classic tabby, comes from how common that allele is in the breed; we have not checked how many cats that figure rests on.",
    ]);
  });

  test("the Bengal's notes are the spots, then its own", () => {
    expect(
      breedNotes(presetOf("bengal.brownSpotted"), "es").map((note) => note.id),
    ).toEqual(["spots", "bengal"]);
  });

  test("the entry's name is the breed and the variety", () => {
    expect(
      entryName(
        presetOf("norwegianForestCat.brownMackerelTabbyWithWhite"),
        "es",
      ).text,
    ).toBe("Bosque de Noruega, atigrado rayado marrón con blanco");
  });
});
