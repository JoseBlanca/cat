/**
 * The entries of the files of texts whose key the code builds from an id
 * of the model, `allele.C.cs.name`: looked up by their key, a missing one
 * being a defect, which the test of the texts finds first for every id
 * (i18n.md, "Testing the texts").
 */
import genetics from "../../data/i18n/genetics.json";
import type { AlleleOf, LocusId } from "../../core/loci.ts";
import type { Entry } from "./formatMessage.tsx";

/** The key of the label of a locus, built from its id: `locus.A.label`. */
type LocusLabelKey = `locus.${LocusId}.label`;

/** The key of the name of an allele, built from the ids: `allele.C.cs.name`. */
type AlleleNameKey = {
  [L in LocusId]: `allele.${L}.${AlleleOf[L]}.name`;
}[LocusId];

/**
 * The entries of `genetics.json`, by key. Typed with every key the code
 * builds from the ids of the model, so that a locus or an allele whose
 * text is missing from the file fails the type check here.
 */
const GENETICS: Readonly<Record<LocusLabelKey | AlleleNameKey, Entry>> =
  genetics;

/** The entry of a key of a file; a defect when the file lacks it. */
export function entryOf(
  file: Readonly<Record<string, Entry>>,
  key: string,
): Entry {
  const found = Object.hasOwn(file, key) ? file[key] : undefined;
  if (found === undefined) {
    throw new Error(`cat_coat defect: no text under the key ${key}.`);
  }
  return found;
}

/** The key of the short name of an allele, `allele.C.cs.name`. */
export function alleleNameKey<L extends LocusId>(
  locus: L,
  allele: AlleleOf[L],
): string {
  return `allele.${locus}.${allele}.name`;
}

/** The short name of an allele, "colourpoint (Siamese)". */
export function alleleNameEntry<L extends LocusId>(
  locus: L,
  allele: AlleleOf[L],
): Entry {
  return entryOf(GENETICS, alleleNameKey(locus, allele));
}

/** The heading of a locus: the locus, its gene, and what it does. */
export function locusLabelEntry(locus: LocusId): Entry {
  return entryOf(GENETICS, `locus.${locus}.label`);
}
