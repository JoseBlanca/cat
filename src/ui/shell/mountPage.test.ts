// @vitest-environment jsdom
/**
 * The start-up every page shares (`mountPage`): a page that throws while
 * it is drawn, as one whose data file is refused does, shows its heading
 * under the error boundary and the error bar, not a blank page
 * (`docs/specs/apps/genes/page.md`, section 13, "Errors").
 */
import { act } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import shell from "../../data/i18n/shell.json";
import { mountPage } from "./mountPage.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const errors = document.createElement("div");
  errors.id = "errors";
  const root = document.createElement("div");
  root.id = "root";
  document.body.replaceChildren(errors, root);
  // React writes the caught error to the console as well.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

test("a page whose data is refused while it is drawn shows its heading and the error bar", async () => {
  await act(async () => {
    mountPage({
      titles: { es: "Prueba", en: "Test" },
      heading: () => "The page's heading",
      page: () => {
        throw new Error("cat_coat defect: a file was refused.");
      },
    });
    await Promise.resolve();
  });
  // The bar shows its words a moment after its first commit.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
  expect(document.querySelector("#root h1")?.textContent).toBe(
    "The page's heading",
  );
  const alert = document.querySelector("#errors [role=alert]");
  expect(alert?.textContent).toContain(
    shell["errorBar.message"].en.slice(0, 30),
  );
});
