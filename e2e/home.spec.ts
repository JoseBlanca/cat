// Node, which runs the flows, imports JSON only with its type named.
import home from "../src/data/i18n/home.json" with { type: "json" };
import shell from "../src/data/i18n/shell.json" with { type: "json" };
import { LANGUAGE_STORAGE_KEY } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";

// The page is opened by a path relative to the base, "./", so that it is
// /cat/ and not the root of the host (testing.md, "Against the built
// site"). The browser's language is pinned to English, so that a test
// does not depend on the machine it runs on.
test.use({ locale: "en-US" });

test("the home page opens under /cat/ with its name in English", async ({
  page,
  makeAxeBuilder,
}) => {
  const response = await page.goto("./");
  expect(response?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe("/cat/");
  await expect(page).toHaveTitle(shell["site.name"].en);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { level: 1, name: shell["site.name"].en }),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});

test("with ?lang=es the home page is in Spanish", async ({
  page,
  makeAxeBuilder,
}) => {
  await page.goto("./?lang=es");
  await expect(page).toHaveTitle(shell["site.name"].es);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(
    page.getByRole("heading", { level: 1, name: shell["site.name"].es }),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});

test("with a choice stored and an English browser, the home page is in Spanish", async ({
  page,
}) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, "es");
  }, LANGUAGE_STORAGE_KEY);
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(
    page.getByRole("heading", { level: 1, name: shell["site.name"].es }),
  ).toBeVisible();
});

test.describe("with a Spanish browser", () => {
  test.use({ locale: "es-ES" });

  test("and no lang in the address, the home page is in Spanish", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page).toHaveTitle(shell["site.name"].es);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("and a storage that cannot be read, the home page opens in Spanish", async ({
    page,
  }) => {
    // As in some private windows: reaching localStorage throws.
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("The operation is insecure.", "SecurityError");
        },
      });
    });
    await page.goto("./");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(
      page.getByRole("heading", { level: 1, name: shell["site.name"].es }),
    ).toBeVisible();
  });
});

/** The light panel behind every picture, in both themes: --color-picture-panel. */
const PANEL = "rgb(247, 241, 227)";

/** The cards of the home page, in order, with the path each goes to. */
const CARDS = [
  { title: home["home.builder.title"], path: "/cat/builder/" },
  { title: home["home.infer.title"], path: "/cat/infer/" },
  { title: home["home.cross.title"], path: "/cat/cross/" },
  { title: home["home.genes.title"], path: "/cat/genes/" },
] as const;

for (const language of ["es", "en"] as const) {
  test.describe(`the cards, in ${language}`, () => {
    test("are four headings of the second level, each a link named by its heading alone, with a decorative picture", async ({
      page,
      makeAxeBuilder,
    }) => {
      // The three pictures of cats the page shows come from the server.
      const cats = ["builder", "infer", "cross"].map((name) =>
        page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname.startsWith(
              `/cat/assets/${name}-`,
            ) &&
            response.url().endsWith(".webp") &&
            response.ok(),
        ),
      );
      await page.goto(`./?lang=${language}`);
      await Promise.all(cats);
      const cards = page.getByRole("listitem");
      await expect(cards).toHaveCount(CARDS.length);
      await expect(page.getByRole("heading", { level: 2 })).toHaveText(
        CARDS.map((card) => card.title[language]),
      );
      await expect(page.getByRole("link")).toHaveCount(CARDS.length);
      for (const [index, card] of CARDS.entries()) {
        const link = cards
          .nth(index)
          .getByRole("heading", { level: 2 })
          .getByRole("link", { name: card.title[language], exact: true });
        await expect(link).toBeVisible();
        const href = await link.getAttribute("href");
        expect(new URL(href ?? "", page.url()).pathname).toBe(card.path);
        // One decorative picture, hidden from screen readers, untitled.
        const picture = cards.nth(index).locator("svg");
        await expect(picture).toHaveCount(1);
        await expect(picture).toHaveAttribute("aria-hidden", "true");
        await expect(picture.locator("title")).toHaveCount(0);
      }
      // The pictures are skipped by a screen reader: no image in the tree.
      await expect(page.getByRole("img")).toHaveCount(0);
      // Each card draws its own cats, and the genes' none.
      const hrefs = await cards.evaluateAll((items) =>
        items.map((item) =>
          [...item.querySelectorAll("image")].map(
            (image) => image.getAttribute("href") ?? "",
          ),
        ),
      );
      expect(hrefs).toHaveLength(CARDS.length);
      expect(hrefs[0]).toEqual([
        expect.stringMatching(/^\/cat\/assets\/builder-/),
      ]);
      expect(hrefs[1]).toEqual([
        expect.stringMatching(/^\/cat\/assets\/infer-/),
      ]);
      expect(hrefs[2]).toEqual([
        expect.stringMatching(/^\/cat\/assets\/cross-/),
      ]);
      expect(hrefs[3]).toEqual([]);
      expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    });

    for (const [index, card] of CARDS.entries()) {
      test(`a click on the picture of card ${String(index + 1)} opens its page in the same language`, async ({
        page,
      }) => {
        await page.goto(`./?lang=${language}`);
        // Near the top left of the card, on its picture, under the link's
        // cover.
        await page
          .getByRole("listitem")
          .nth(index)
          .click({ position: { x: 24, y: 24 } });
        await expect(page).toHaveURL((url) => url.pathname === card.path);
        await expect(page.locator("html")).toHaveAttribute("lang", language);
      });
    }

    test("the Tab key outlines the whole card, and a press of the pointer does not", async ({
      page,
      browserName,
    }) => {
      await page.goto(`./?lang=${language}`);
      const link = page.getByRole("link", {
        name: CARDS[0].title[language],
      });
      const card = page.getByRole("listitem").first();
      /**
       * The outline of the link's cover, and whether the cover spans the
       * card inside its border of 1 px.
       */
      const cover = (): Promise<{ style: string; spans: boolean }> =>
        link.evaluate((a) => {
          const style = getComputedStyle(a, "::after");
          const box = a.closest("li")?.getBoundingClientRect();
          return {
            style: style.outlineStyle,
            spans:
              Math.abs(
                Number.parseFloat(style.width) - ((box?.width ?? 0) - 2),
              ) < 0.5,
          };
        });
      // With the pointer: pressed and held on the picture, so that the
      // link takes the focus, in Chromium (WebKit gives a link none on a
      // press), but is not followed.
      const box = await card.boundingBox();
      await page.mouse.move((box?.x ?? 0) + 24, (box?.y ?? 0) + 24);
      await page.mouse.down();
      expect((await cover()).style).toBe("none");
      await expect(card).toHaveCSS("outline-style", "none");
      // With the keyboard: Tab from the page's heading; Option-Tab in
      // WebKit, where Tab alone skips the links, as in Safari.
      await page.goto(`./?lang=${language}`);
      await page.getByRole("heading", { level: 1 }).focus();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(link).toBeFocused();
      expect(await cover()).toEqual({ style: "solid", spans: true });
    });

    test("a drawing is at most 260 px wide, so its cats have two pixels to a CSS pixel", async ({
      page,
    }) => {
      for (const width of [320, 600, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`./?lang=${language}`);
        const widths = await page
          .locator("li svg")
          .evaluateAll((svgs) =>
            svgs.map((svg) => svg.getBoundingClientRect().width),
          );
        expect(widths).toHaveLength(CARDS.length);
        for (const drawn of widths) {
          expect(drawn).toBeLessThanOrEqual(260);
        }
      }
    });

    test("the panels stay light in the dark theme, and a card has its shadow in the light one", async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto(`./?lang=${language}`);
      for (const panel of await page.locator("li svg").locator("..").all()) {
        await expect(panel).toHaveCSS("background-color", PANEL);
      }
      await page.emulateMedia({ colorScheme: "light" });
      const shadow = await page
        .getByRole("listitem")
        .first()
        .evaluate((card) => getComputedStyle(card).boxShadow);
      expect(shadow).not.toBe("none");
    });

    test("the four cards are one column, or two in a row, never three", async ({
      page,
    }) => {
      for (const [width, columns] of [
        [320, 1],
        [600, 1],
        [687, 1],
        [688, 2],
        [1280, 2],
      ] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`./?lang=${language}`);
        const lefts = await page
          .getByRole("listitem")
          .evaluateAll((items) =>
            items.map((item) => Math.round(item.getBoundingClientRect().left)),
          );
        expect(new Set(lefts).size, `at ${String(width)} px`).toBe(columns);
      }
    });

    test("at 320 px the cards are one column with no scroll to the side", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`./?lang=${language}`);
      const lefts = await page
        .getByRole("listitem")
        .evaluateAll((items) =>
          items.map((item) => Math.round(item.getBoundingClientRect().left)),
        );
      expect(new Set(lefts).size).toBe(1);
      const widths = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(widths.scroll).toBeLessThanOrEqual(widths.client);
    });

    test("when the pictures fail to load, each card keeps its panel, its heading and its line, and still works; a drawing whose cat failed is empty", async ({
      page,
    }) => {
      await page.route("**/*.webp", (route) => route.abort());
      await page.goto(`./?lang=${language}`);
      const card = page.getByRole("listitem").nth(2);
      const panel = card.locator("svg").locator("..");
      await expect(panel).toHaveCSS("background-color", PANEL);
      const box = await panel.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThan(50);
      // No sign of a broken image is drawn on the panel, and no helix,
      // arrow or × points at a cat that is not there: the drawings of
      // the builder's, the finder's and the cross's cards are empty, the
      // genes' whole.
      await expect(page.locator("image")).toHaveCount(0);
      const cards = page.getByRole("listitem");
      await expect(cards.nth(0).locator("svg > *")).toHaveCount(0);
      await expect(cards.nth(1).locator("svg > *")).toHaveCount(0);
      await expect(cards.nth(2).locator("svg > *")).toHaveCount(0);
      await expect(cards.nth(3).locator("svg > *")).not.toHaveCount(0);
      await expect(
        card.getByText(home["home.cross.about"][language]),
      ).toBeVisible();
      await card.click({ position: { x: 24, y: 24 } });
      await expect(page).toHaveURL((url) => url.pathname === "/cat/cross/");
    });
  });
}
