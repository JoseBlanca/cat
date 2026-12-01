// @vitest-environment jsdom
/**
 * The store of the page's language in jsdom, with two roots of React drawn
 * as the entry of a page draws them, the error bar's and the
 * application's, each inside a `PageLanguage`: a change of language
 * draws both again in the new language, sets `<html lang>` and the title,
 * and writes the address and the stored choice, even when the storage or
 * the history refuses (docs/architecture.md, section 8).
 */
import { act, createElement, type ReactElement } from "react";
import { useLocale } from "react-aria-components";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import shell from "../data/i18n/shell.json";
import { LANGUAGE_STORAGE_KEY, type Language } from "./language.ts";
import { createLanguageStore, type LanguageStore } from "./languageStore.ts";
import { createAnnouncer } from "./shell/announcer.ts";
import { createDefects, type Defects } from "./shell/defects.ts";
import { ErrorBar } from "./shell/ErrorBar.tsx";
import { PageLanguage } from "./shell/PageLanguage.tsx";

/** The text of the bar's alert in `language`: its message, with the words of the link. */
function barMessage(language: Language): string {
  return shell["errorBar.message"][language].replace(
    "{issues}",
    shell["errorBar.issues.link"][language],
  );
}

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

let defects: Defects;
let barContainer: HTMLElement;
let screenContainer: HTMLElement;
let barRoot: Root;
let screenRoot: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.history.replaceState(null, "", "/cat_coat/?lang=en");
  window.localStorage.clear();
  defects = createDefects();
  defects.report(
    new Error("cat_coat defect: thrown by the test."),
    "event",
    null,
  );
  barContainer = document.createElement("div");
  screenContainer = document.createElement("div");
  document.body.append(barContainer, screenContainer);
  barRoot = createRoot(barContainer);
  screenRoot = createRoot(screenContainer);
});

afterEach(() => {
  act(() => {
    barRoot.unmount();
    screenRoot.unmount();
  });
  barContainer.remove();
  screenContainer.remove();
  vi.restoreAllMocks();
});

/** A screen that shows the site's name and React Aria's locale. */
function Screen({ language }: { readonly language: Language }): ReactElement {
  const { locale } = useLocale();
  return createElement("h1", { lang: locale }, shell["site.name"][language]);
}

/** Draws both roots inside the page's language, as the entry does. */
async function drawRoots(store: LanguageStore): Promise<void> {
  act(() => {
    barRoot.render(
      createElement(PageLanguage, {
        store,
        children: (language: Language) =>
          createElement(ErrorBar, {
            defects,
            announcer: createAnnouncer(),
            language,
          }),
      }),
    );
    screenRoot.render(
      createElement(PageLanguage, {
        store,
        children: (language: Language) => createElement(Screen, { language }),
      }),
    );
  });
  // The bar puts in its words on the task after its first commit.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

/** Expects both roots, the page's lang and its title in `language`. */
function expectPageIn(language: Language, locale: string): void {
  expect(barContainer.querySelector('[role="alert"]')?.textContent).toBe(
    barMessage(language),
  );
  const heading = screenContainer.querySelector("h1");
  expect(heading?.textContent).toBe(shell["site.name"][language]);
  expect(heading?.lang).toBe(locale);
  expect(document.documentElement.lang).toBe(language);
  expect(document.title).toBe(shell["site.name"][language]);
}

describe("the store of the page's language", () => {
  test("sets the page's lang and title to the language it is made with", () => {
    createLanguageStore("es", shell["site.name"]);
    expect(document.documentElement.lang).toBe("es");
    expect(document.title).toBe(shell["site.name"].es);
  });

  test("setLanguage draws both roots again in the new language, and writes the address and the storage", async () => {
    const store = createLanguageStore("en", shell["site.name"]);
    await drawRoots(store);
    expectPageIn("en", "en-US");

    act(() => {
      store.setLanguage("es");
    });

    expectPageIn("es", "es-ES");
    expect(window.location.search).toBe("?lang=es");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("es");
  });

  test("a storage that refuses the write leaves the page in the new language", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException(
        "The quota has been exceeded.",
        "QuotaExceededError",
      );
    });
    const store = createLanguageStore("en", shell["site.name"]);
    await drawRoots(store);

    act(() => {
      store.setLanguage("es");
    });

    expectPageIn("es", "es-ES");
    expect(window.location.search).toBe("?lang=es");
  });

  test("a history that refuses the rewrite leaves the page in the new language", async () => {
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {
      throw new DOMException("Too many calls.", "SecurityError");
    });
    const store = createLanguageStore("en", shell["site.name"]);
    await drawRoots(store);

    act(() => {
      store.setLanguage("es");
    });

    expectPageIn("es", "es-ES");
    expect(window.location.search).toBe("?lang=en");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("es");
  });
});
