/**
 * The breed menu under the genotype editor (`docs/specs/ui/breed-menu.md`,
 * section 4, as the owner amended it on 2 December 2026): two of the
 * browser's own selects side by side, Breed and then Colour, the button
 * "Back to the cat before" while there is a cat before, and the line that
 * says how sure the entry's genotype is, which describes both selects.
 *
 * Breed lists "No breed" and the breeds, sorted by their names in the
 * page's language; choosing a breed chooses its first entry, the
 * research's typical look. Colour lists the varieties of the chosen
 * breed, and is disabled with "No breed" and for a breed of one variety.
 * The menu holds no state: the page holds the entry, and each choice goes
 * to `onChoose` once. The selects are native because a select is the
 * whole widget, and React Aria's would cost the builder's download what
 * it has left (decision 6 of the spec).
 */
import { type ReactElement, useId, useRef } from "react";
import type { Preset } from "../../core/presets.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { Button } from "../widgets/Button.tsx";
import styles from "./BreedMenu.module.css";
import {
  breedLine,
  breedName,
  breedNotes,
  menuWord,
  varietyName,
} from "./breedLine.ts";

/** What the menu is drawn with. */
export interface BreedMenuProps {
  /** Every entry, in the order of `presets.json`. */
  readonly presets: readonly Preset[];
  /** The full id of the chosen entry; null for "No breed". */
  readonly entry: string | null;
  /** Whether there is a cat before, which shows the way back. */
  readonly canGoBack: boolean;
  /** An entry chosen, or "No breed" when null; once per action of the user. */
  readonly onChoose: (preset: Preset | null) => void;
  /** "Back to the cat before" pressed. */
  readonly onBack: () => void;
  /** The language of the page. */
  readonly language: Language;
}

/** The value of "No breed" in Breed, which no breed id can be. */
const NO_BREED = "";

/** The breed menu. */
export function BreedMenu({
  presets,
  entry,
  canGoBack,
  onChoose,
  onBack,
  language,
}: BreedMenuProps): ReactElement {
  const breedId = useId();
  const colourId = useId();
  const lineId = useId();
  const headingId = useId();
  const breedSelect = useRef<HTMLSelectElement>(null);

  // The breeds in the file's order, each with its entries, then sorted by
  // name in the page's language, for the screen alone.
  const byBreed = new Map<string, Preset[]>();
  for (const preset of presets) {
    byBreed.set(preset.breed, [...(byBreed.get(preset.breed) ?? []), preset]);
  }
  const collator = new Intl.Collator(language);
  const breeds = [...byBreed.keys()]
    .map((breed) => ({ breed, name: breedName(breed, language).text }))
    .toSorted((a, b) => collator.compare(a.name, b.name));

  const chosen =
    entry === null
      ? null
      : (presets.find((preset) => preset.id === entry) ?? null);
  if (entry !== null && chosen === null) {
    throw new Error(`cat_coat defect: no entry ${entry} in presets.json.`);
  }
  const varieties = chosen === null ? [] : (byBreed.get(chosen.breed) ?? []);
  const colourOff = varieties.length <= 1;

  return (
    <section aria-labelledby={headingId} className={classOf(styles, "menu")}>
      <h3 id={headingId} className={classOf(styles, "heading")}>
        {menuWord("breeds.heading", language).node}
      </h3>
      <div className={classOf(styles, "selects")}>
        <div className={classOf(styles, "field")}>
          <label htmlFor={breedId} className={classOf(styles, "label")}>
            {menuWord("breeds.breedLabel", language).node}
          </label>
          <span className={classOf(styles, "selectBox")}>
            <select
              ref={breedSelect}
              id={breedId}
              className={classOf(styles, "select")}
              value={chosen?.breed ?? NO_BREED}
              aria-describedby={lineId}
              onChange={(event) => {
                const breed = event.currentTarget.value;
                onChoose(
                  breed === NO_BREED ? null : (byBreed.get(breed)?.[0] ?? null),
                );
              }}
            >
              <option value={NO_BREED}>
                {menuWord("breeds.none", language).text}
              </option>
              {breeds.map(({ breed, name }) => (
                <option key={breed} value={breed}>
                  {name}
                </option>
              ))}
            </select>
          </span>
        </div>
        <div className={classOf(styles, "field")}>
          <label htmlFor={colourId} className={classOf(styles, "label")}>
            {menuWord("breeds.colourLabel", language).node}
          </label>
          <span className={classOf(styles, "selectBox")}>
            <select
              id={colourId}
              className={classOf(styles, "select")}
              value={chosen?.id ?? ""}
              disabled={colourOff}
              aria-describedby={lineId}
              onChange={(event) => {
                const id = event.currentTarget.value;
                const preset = varieties.find((variety) => variety.id === id);
                if (preset !== undefined) onChoose(preset);
              }}
            >
              {chosen === null && (
                <option value="">
                  {menuWord("breeds.colourFirst", language).text}
                </option>
              )}
              {varieties.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {varietyName(preset.variety, language).text}
                </option>
              ))}
            </select>
          </span>
        </div>
      </div>
      {canGoBack && (
        <div>
          <Button
            label={menuWord("breeds.back", language)}
            variant="secondary"
            onPress={() => {
              // The button goes once pressed, so the focus moves to Breed
              // rather than being lost to the top of the page.
              breedSelect.current?.focus();
              onBack();
            }}
          />
        </div>
      )}
      <div id={lineId} className={classOf(styles, "line")}>
        {chosen === null ? (
          <p>{menuWord("breeds.hint", language).node}</p>
        ) : (
          <>
            <p>{breedLine(chosen, language).node}</p>
            {breedNotes(chosen, language).map((note) => (
              <p key={note.id}>{note.message.node}</p>
            ))}
          </>
        )}
      </div>
      {chosen !== null && (
        <details className={classOf(styles, "meaning")}>
          <summary className={classOf(styles, "meaningSummary")}>
            {menuWord("breeds.meaning.summary", language).node}
          </summary>
          <p className={classOf(styles, "meaningText")}>
            {menuWord("breeds.meaning.text", language).node}
          </p>
        </details>
      )}
    </section>
  );
}
