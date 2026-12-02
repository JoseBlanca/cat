// @vitest-environment jsdom
/**
 * The breed menu's markup (`docs/specs/ui/breed-menu.md`, section 7, as
 * amended on 2 December 2026): each label names its select, the line
 * describes both, Breed lists "No breed" and the breeds sorted in the
 * page's language, Colour lists the chosen breed's varieties and is
 * disabled when there is nothing to choose, and the way back shows only
 * with a cat before and gives the focus to Breed. What the keyboard does
 * in a real browser is tested in the flows of e2e/.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import breedListJson from "../../data/breedList.json";
import { type BreedListing, readBreedList } from "../../core/presets.ts";
import notesJson from "../../data/i18n/breedNotes.json";
import presetsJson from "../../data/presets.json";
import { type BreedData, readBreedData } from "./breedData.ts";
import { BreedMenu } from "./BreedMenu.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

const BREED_DATA: BreedData = (() => {
  const read = readBreedData(presetsJson, notesJson);
  if (!read.ok) throw new Error(read.error);
  return read.value;
})();

const BREEDS: readonly BreedListing[] = (() => {
  const read = readBreedList(breedListJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
})();

let container: HTMLElement;
let root: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
});

function draw(
  entry: string | null,
  language: "es" | "en",
  canGoBack = false,
  onBack: () => void = () => undefined,
  { loaded = true, failed = false } = {},
): void {
  act(() => {
    root.render(
      createElement(BreedMenu, {
        breeds: BREEDS,
        shown: entry,
        applied:
          entry === null || !loaded
            ? null
            : (BREED_DATA.presets.get(entry) ?? null),
        data: loaded ? BREED_DATA : null,
        failed,
        canGoBack,
        onWarm: () => undefined,
        onChoose: () => undefined,
        onBack,
        language,
      }),
    );
  });
}

/** The select whose label reads `name`. */
function selectNamed(name: string): HTMLSelectElement {
  const label = [...container.querySelectorAll("label")].find(
    (element) => element.textContent === name,
  );
  const select = document.getElementById(label?.htmlFor ?? "");
  if (!(select instanceof HTMLSelectElement)) {
    throw new Error(`no select named ${name}`);
  }
  return select;
}

function optionTexts(select: HTMLSelectElement): string[] {
  return [...select.options].map((option) => option.text);
}

describe("the breed menu", () => {
  test("each label names its select, and the line describes both", () => {
    draw(null, "en");
    const breed = selectNamed("Breed");
    const colour = selectNamed("Colour");
    const line = document.getElementById(
      breed.getAttribute("aria-describedby") ?? "",
    );
    expect(colour.getAttribute("aria-describedby")).toBe(line?.id);
    expect(line?.textContent).toBe(
      "Choosing a breed replaces every allele and the sex chromosomes.",
    );
  });

  test("Breed lists No breed and the 30 breeds, Abyssinian first in English", () => {
    draw(null, "en");
    const texts = optionTexts(selectNamed("Breed"));
    expect(texts).toHaveLength(31);
    expect(texts.slice(0, 2)).toEqual(["No breed", "Abyssinian"]);
  });

  test("Breed lists Ninguna raza and Abisinio first in Spanish", () => {
    draw(null, "es");
    expect(optionTexts(selectNamed("Raza")).slice(0, 2)).toEqual([
      "Ninguna raza",
      "Abisinio",
    ]);
  });

  test("with No breed, Colour is disabled, with Choose a breed first alone", () => {
    draw(null, "en");
    const colour = selectNamed("Colour");
    expect(optionTexts(colour)).toEqual(["Choose a breed first"]);
    expect(colour.disabled).toBe(true);
  });

  test("the menu has its heading, and the meaning of the line closed with an entry", () => {
    draw(null, "es");
    expect(container.querySelector("h3")?.textContent).toBe("Un gato de raza");
    expect(container.querySelector("details")).toBeNull();
    draw("siamese.sealPoint", "en");
    const details = container.querySelector("details");
    expect(details?.open).toBe(false);
    expect(details?.querySelector("summary")?.textContent).toBe(
      "What does this mean?",
    );
  });

  test("with the Siamese, Colour lists its four varieties and shows the chosen one", () => {
    draw("siamese.chocolatePoint", "en");
    const colour = selectNamed("Colour");
    expect(optionTexts(colour)).toEqual([
      "seal point",
      "chocolate point",
      "blue point",
      "lilac point",
    ]);
    expect(colour.disabled).toBe(false);
    expect(colour.value).toBe("siamese.chocolatePoint");
    expect(selectNamed("Breed").value).toBe("siamese");
  });

  test("with the Bombay, Colour is disabled and shows its one variety", () => {
    draw("bombay.black", "en");
    const colour = selectNamed("Colour");
    expect(optionTexts(colour)).toEqual(["black"]);
    expect(colour.disabled).toBe(true);
  });

  test("the way back shows only with a cat before, and its press gives the focus to Breed", () => {
    draw("siamese.sealPoint", "en");
    expect(container.querySelector("button")).toBeNull();
    const onBack = vi.fn();
    draw("siamese.sealPoint", "en", true, onBack);
    const button = container.querySelector("button");
    expect(button?.textContent).toBe("Back to the cat before");
    act(() => {
      button?.click();
    });
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(selectNamed("Breed"));
  });

  test("a choice made before the data arrives shows in the selects, and the line says it loads", () => {
    draw("siamese.bluePoint", "en", false, () => undefined, { loaded: false });
    expect(selectNamed("Breed").value).toBe("siamese");
    expect(selectNamed("Colour").value).toBe("siamese.bluePoint");
    expect(container.textContent).toContain("Loading the breed's genotype…");
  });

  test("a failed download says the breed data could not be loaded", () => {
    draw(null, "es", false, () => undefined, { loaded: false, failed: true });
    expect(container.textContent).toContain(
      "No se pudieron cargar los datos de las razas.",
    );
    expect(selectNamed("Raza").value).toBe("");
  });
});
