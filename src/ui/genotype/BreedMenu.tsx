/**
 * The breed menu under the genotype editor (`docs/specs/ui/breed-menu.md`,
 * section 4, as the owner amended it on 2 December 2026): two of the
 * browser's own selects side by side, Breed and then Colour, and the
 * line that says how sure the entry's genotype is, which describes both
 * selects. There is no way back to the cat a choice replaced (decision
 * 10 of the spec).
 *
 * Breed lists "No breed" and the breeds, sorted by their names in the
 * page's language; choosing a breed chooses its first entry, the
 * research's typical look. Colour lists the varieties of the chosen
 * breed, and is disabled with "No breed" and for a breed of one variety.
 * The lists come from `breedList.json`, in the first download; the
 * genotypes and the notes are loaded when the menu is first used, which
 * the page starts on `onWarm` (section 8). The menu holds no state: the
 * page holds the entry shown and the one applied, and each choice goes to
 * `onChoose` once. The selects are native because a select is the whole
 * widget, and React Aria's would cost the builder's download what it has
 * left (decision 6 of the spec).
 */
import { type ReactElement, useId } from "react";
import type { BreedListing, Preset } from "../../core/presets.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./BreedMenu.module.css";
import type { BreedData } from "./breedData.ts";
import { breedLine, breedName, menuWord, varietyName } from "./breedLine.ts";

/** What the menu is drawn with. */
export interface BreedMenuProps {
  /** The breeds and their varieties, in the order of `breedList.json`. */
  readonly breeds: readonly BreedListing[];
  /**
   * The full id of the entry the selects show, `"siamese.sealPoint"`: the
   * one applied, or one chosen while the data loads; null for "No breed".
   */
  readonly shown: string | null;
  /** The entry applied to the genotype, whose line is shown; null when none. */
  readonly applied: Preset | null;
  /** The loaded breed data, for the notes; null before it arrives. */
  readonly data: BreedData | null;
  /** Whether the last download of the breed data failed. */
  readonly failed: boolean;
  /** The first focus or press of a select: time to load the breed data. */
  readonly onWarm: () => void;
  /** An entry chosen by its full id, or "No breed" when null; once per action. */
  readonly onChoose: (entry: string | null) => void;
  /** The language of the page. */
  readonly language: Language;
  /**
   * The menu's heading when there are several on a page, the cross's
   * "Mother's breed" and "Father's breed", so that the two share no name;
   * "Breed" otherwise.
   */
  readonly heading?: Message;
  /** A line of the page's own under the menu's, the cross's for the mother; none otherwise. */
  readonly note?: Message;
  /** The line before any choice, when the page's differs: the cross keeps the sex chromosomes. */
  readonly hint?: Message;
}

/** The value of "No breed" in Breed, which no breed id can be. */
const NO_BREED = "";

/** The breed menu. */
export function BreedMenu({
  breeds,
  shown,
  applied,
  data,
  failed,
  onWarm,
  onChoose,
  language,
  heading,
  note,
  hint,
}: BreedMenuProps): ReactElement {
  const breedId = useId();
  const colourId = useId();
  const lineId = useId();
  const headingId = useId();
  const breedLabelId = useId();
  const colourLabelId = useId();
  // With a heading of its own, each select is named after it too,
  // "Mother's breed, Breed", so that two menus on a page share no name.
  const named = (labelId: string): { "aria-labelledby"?: string } =>
    heading === undefined
      ? {}
      : { "aria-labelledby": `${headingId} ${labelId}` };

  // The breeds sorted by name in the page's language, for the screen alone.
  const collator = new Intl.Collator(language);
  const sorted = breeds
    .map((listing) => ({
      listing,
      name: breedName(listing.id, language).text,
    }))
    .toSorted((a, b) => collator.compare(a.name, b.name));
  const shownBreed =
    shown === null
      ? null
      : (breeds.find((listing) => shown.startsWith(`${listing.id}.`)) ?? null);
  if (shown !== null && shownBreed === null) {
    throw new Error(`cat_coat defect: no breed for the entry ${shown}.`);
  }
  const varieties = shownBreed?.varieties ?? [];
  const colourOff = varieties.length <= 1;
  const warm = {
    onFocus: onWarm,
    onPointerDown: onWarm,
  };

  return (
    <section aria-labelledby={headingId} className={classOf(styles, "menu")}>
      <h3 id={headingId} className={classOf(styles, "heading")}>
        {(heading ?? menuWord("breeds.heading", language)).node}
      </h3>
      <div className={classOf(styles, "selects")}>
        <div className={classOf(styles, "field")}>
          <label
            id={breedLabelId}
            htmlFor={breedId}
            className={classOf(styles, "label")}
          >
            {menuWord("breeds.breedLabel", language).node}
          </label>
          <span className={classOf(styles, "selectBox")}>
            <select
              id={breedId}
              className={classOf(styles, "select")}
              value={shownBreed?.id ?? NO_BREED}
              aria-describedby={lineId}
              {...named(breedLabelId)}
              {...warm}
              onChange={(event) => {
                const breed = event.currentTarget.value;
                const base = breeds.find((listing) => listing.id === breed)
                  ?.varieties[0];
                onChoose(base === undefined ? null : `${breed}.${base}`);
              }}
            >
              <option value={NO_BREED}>
                {menuWord("breeds.none", language).text}
              </option>
              {sorted.map(({ listing, name }) => (
                <option key={listing.id} value={listing.id}>
                  {name}
                </option>
              ))}
            </select>
          </span>
        </div>
        <div className={classOf(styles, "field")}>
          <label
            id={colourLabelId}
            htmlFor={colourId}
            className={classOf(styles, "label")}
          >
            {menuWord("breeds.colourLabel", language).node}
          </label>
          <span className={classOf(styles, "selectBox")}>
            <select
              id={colourId}
              className={classOf(styles, "select")}
              value={shown ?? ""}
              disabled={colourOff}
              aria-describedby={lineId}
              {...named(colourLabelId)}
              {...warm}
              onChange={(event) => {
                onChoose(event.currentTarget.value);
              }}
            >
              {shownBreed === null && (
                <option value="">
                  {menuWord("breeds.colourFirst", language).text}
                </option>
              )}
              {shownBreed !== null &&
                varieties.map((variety) => (
                  <option key={variety} value={`${shownBreed.id}.${variety}`}>
                    {varietyName(variety, language).text}
                  </option>
                ))}
            </select>
          </span>
        </div>
      </div>
      <div id={lineId} className={classOf(styles, "line")}>
        {failed ? (
          <p>{menuWord("breeds.loadFailed", language).node}</p>
        ) : applied !== null && applied.id === shown && data !== null ? (
          <>
            <p>{breedLine(applied, language).node}</p>
            {data.notes(applied, language).map((note) => (
              <p key={note.id}>{note.message.node}</p>
            ))}
          </>
        ) : shown !== null ? (
          <p>{menuWord("breeds.loading", language).node}</p>
        ) : (
          <p>{(hint ?? menuWord("breeds.hint", language)).node}</p>
        )}
        {note !== undefined && <p>{note.node}</p>}
      </div>
      {applied !== null && data !== null && !failed && (
        <details className={classOf(styles, "meaning")}>
          <summary className={classOf(styles, "meaningSummary")}>
            {data.meaning(language).summary.node}
          </summary>
          <p className={classOf(styles, "meaningText")}>
            {data.meaning(language).text.node}
          </p>
        </details>
      )}
    </section>
  );
}
