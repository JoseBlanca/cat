/**
 * The errors of our own code that no error boundary sees, on the built
 * home page: one thrown in an event handler and a promise rejected with
 * nothing to handle it reach the error bar, an alert whose words are the
 * page's language (react.md, "Errors"). What a boundary catches is
 * tested in src/ui/shell/errorBoundary.test.ts, since a flow cannot make
 * a screen throw without a hook in the site.
 */
import type { Page } from "@playwright/test";
// Node, which runs the flows, imports JSON only with its type named.
import shell from "../src/data/i18n/shell.json" with { type: "json" };
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";

/** The text of the bar's alert in `language`: its message, with the words of the link. */
function barMessage(language: Language): string {
  return shell["errorBar.message"][language].replace(
    "{issues}",
    shell["errorBar.issues.link"][language],
  );
}

test.use({ locale: "en-US" });

/**
 * Throws a defect from a handler of the page, a timer, since a throw
 * directly inside page.evaluate would reject the call of the test and
 * never reach the page's listener.
 */
async function throwFromHandler(page: Page): Promise<void> {
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error("cat_coat defect: thrown by the test.");
    });
  });
}

/** Opens the home page in `language` and waits for its heading. */
async function openHome(page: Page, language: Language): Promise<void> {
  await page.goto(`./?lang=${language}`);
  await expect(
    page.getByRole("heading", { level: 1, name: shell["site.name"][language] }),
  ).toBeVisible();
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the page opens with an empty error bar, and a defect thrown from a handler shows the bar as an alert`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openHome(page, language);
    await expect(page.getByRole("alert")).toHaveText("");
    await expect(page.getByRole("button")).toHaveCount(0);

    await throwFromHandler(page);

    await expect(page.getByRole("alert")).toHaveText(barMessage(language));
    await expect(
      page.getByRole("alert").getByRole("link", {
        name: shell["errorBar.issues.link"][language],
      }),
    ).toHaveAttribute("href", "https://github.com/JoseBlanca/cat_coat/issues");
    await expect(
      page.getByRole("button", {
        name: shell["errorBar.copy.label"][language],
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: shell["errorBar.close.label"][language],
      }),
    ).toBeVisible();
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });

  test(`in ${language}, a promise rejected with nothing to handle it shows the bar`, async ({
    page,
  }) => {
    await openHome(page, language);

    await page.evaluate(() => {
      void Promise.reject(new Error("cat_coat defect: rejected by the test."));
    });

    await expect(page.getByRole("alert")).toHaveText(barMessage(language));
  });
}

test("an index.html without #root shows the bar, drawn before the entry looks for it", async ({
  page,
}) => {
  // The page as served, less the application's element: the entry's
  // lookup of it throws after the bar is drawn.
  await page.route("**/cat_coat/", async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({
      response,
      body: html.replace('<div id="root"></div>', ""),
    });
  });
  await page.goto("./");

  await expect(page.getByRole("alert")).toHaveText(barMessage("en"));
});

test("Close empties the bar and gives the focus to the page's heading", async ({
  page,
}) => {
  await openHome(page, "en");
  await throwFromHandler(page);
  await expect(page.getByRole("alert")).toHaveText(barMessage("en"));

  await page
    .getByRole("button", { name: shell["errorBar.close.label"].en })
    .click();

  await expect(page.getByRole("alert")).toHaveText("");
  await expect(page.getByRole("button")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { level: 1, name: shell["site.name"].en }),
  ).toBeFocused();
});

test("Copy the details with no clipboard shows them in a box", async ({
  page,
}) => {
  await openHome(page, "en");
  // A browser without the clipboard, as on a page served over plain HTTP
  // from another machine.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await throwFromHandler(page);

  await page
    .getByRole("button", { name: shell["errorBar.copy.label"].en })
    .click();

  // Said through the page's one status region, and shown on the bar.
  await expect(page.getByRole("status")).toHaveText(
    shell["errorBar.notCopied"].en,
  );
  await expect(
    page.locator("#errors p", { hasText: shell["errorBar.notCopied"].en }),
  ).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: shell["errorBar.details.label"].en }),
  ).toHaveValue(/cat_coat defect: thrown by the test\./);
});
