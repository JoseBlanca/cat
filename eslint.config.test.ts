/**
 * The rules of eslint.config.js that keep the layers apart and the texts
 * out of the code, tried on short pieces of code that break them and on
 * pieces that do not (configs.md, "eslint.config.js").
 *
 * The pieces are linted as if they were files at the path given, which
 * need not exist. Since no tsconfig holds such a file, the rules that read
 * types are turned off for them; the rules tried here need none.
 */
import { ESLint } from "eslint";
import tseslint from "typescript-eslint";
import { describe, expect, test } from "vitest";
import packageJson from "./package.json";
import viteConfig from "./vite.config.ts";

const eslint = new ESLint({
  cwd: import.meta.dirname,
  overrideConfig: [
    { files: ["**/*.{ts,tsx}"], ...tseslint.configs.disableTypeChecked },
  ],
});

/** The rules that refuse `code` as the file `file`, one per message. */
async function refusedBy(file: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: file });
  if (result === undefined) {
    throw new Error(`cat_coat defect: ESLint gave no result for ${file}.`);
  }
  return result.messages.map((message) => message.ruleId ?? message.message);
}

describe("an application imports no other application", () => {
  test.each([
    ["src/apps/builder/probe.ts", 'import { x } from "../cross/x.ts";'],
    ["src/apps/builder/probe.ts", 'import { x } from "../../apps/cross/x.ts";'],
    [
      "src/apps/builder/steps/probe.ts",
      'import { x } from "../../cross/x.ts";',
    ],
    ["src/apps/builder/probe.ts", 'export { x } from "../cross/x.ts";'],
    ["src/apps/builder/probe.ts", 'export * from "../cross/x.ts";'],
    ["src/apps/builder/probe.ts", 'export const m = import("../cross/x.ts");'],
  ])("%s refuses %s", async (file, code) => {
    expect(await refusedBy(file, `${code}\n`)).toContain(
      "cat_coat/no-other-application",
    );
  });

  test.each([
    ["src/apps/builder/probe.ts", 'import { x } from "./x.ts";'],
    ["src/apps/builder/steps/probe.ts", 'import { x } from "../x.ts";'],
    ["src/apps/builder/probe.ts", 'import { x } from "../builder/x.ts";'],
    ["src/apps/builder/probe.ts", 'import { x } from "../../ui/cross/x.ts";'],
    ["src/apps/builder/probe.ts", 'import { x } from "../../core/x.ts";'],
  ])("%s allows %s", async (file, code) => {
    expect(await refusedBy(file, `${code}\nexport const y = x;\n`)).toEqual([]);
  });
});

describe("src/core and src/render hold no component", () => {
  test.each(["src/core/probe.tsx", "src/render/probe.tsx"])(
    "%s refuses JSX, an element or a fragment",
    async (file) => {
      const refused = await refusedBy(
        file,
        "export const y = <g />;\nexport const z = <></>;\n",
      );
      // The file itself, then the element and the fragment.
      expect(refused).toEqual([
        "no-restricted-syntax",
        "no-restricted-syntax",
        "no-restricted-syntax",
      ]);
    },
  );

  test.each(["src/core/probe.tsx", "src/render/probe.tsx"])(
    "%s is refused as a .tsx file even with no JSX",
    async (file) => {
      expect(await refusedBy(file, "export const y = 1;\n")).toEqual([
        "no-restricted-syntax",
      ]);
    },
  );
});

describe("src/render imports no library", () => {
  test.each([
    'import { x } from "d3";',
    'import { x } from "react";',
    'import { x } from "react/jsx-runtime";',
    'import { x } from "@react-aria/utils";',
  ])("refuses %s", async (code) => {
    expect(
      await refusedBy("src/render/probe.ts", `${code}\nexport const y = x;\n`),
    ).toEqual(["@typescript-eslint/no-restricted-imports"]);
  });

  test.each([
    'import { x } from "./x.ts";',
    'import { x } from "../core/x.ts";',
    'import x from "../data/palette.json";',
    'import x from "../../assets/cat/cat.svg?raw";',
  ])("allows %s", async (code) => {
    expect(
      await refusedBy("src/render/probe.ts", `${code}\nexport const y = x;\n`),
    ).toEqual([]);
  });
});

describe("src/core and src/render load no module by import()", () => {
  test.each([
    ["src/core/probe.ts", 'export const m = import("../ui/x.ts");'],
    ["src/core/probe.ts", 'export const m = import("./x.ts");'],
    ["src/render/probe.ts", 'export const m = import("react");'],
    [
      "src/render/probe.ts",
      "export const m = (p: string): unknown => import(p);",
    ],
  ])("%s refuses %s", async (file, code) => {
    expect(await refusedBy(file, `${code}\n`)).toEqual([
      "no-restricted-syntax",
    ]);
  });
});

describe("src/core reads no text and no colour", () => {
  test.each([
    'import x from "../data/i18n/shell.json";',
    'import x from "../data/i18n/genetics.json";',
    'import x from "../data/palette.json";',
  ])("refuses %s", async (code) => {
    expect(
      await refusedBy("src/core/probe.ts", `${code}\nexport const y = x;\n`),
    ).toEqual(["@typescript-eslint/no-restricted-imports"]);
  });

  test.each([
    'import x from "../data/loci.json";',
    'import x from "../data/naming/cfa.json";',
  ])("allows %s", async (code) => {
    expect(
      await refusedBy("src/core/probe.ts", `${code}\nexport const y = x;\n`),
    ).toEqual([]);
  });
});

/** A component of src/ui whose body is `jsx`, with a number and a label. */
function component(jsx: string): string {
  return `export const C = (n: number, label: string): unknown => [n, label, ${jsx}];\n`;
}

/** The attributes whose text a user reads or hears (i18n.md). */
const TEXT_ATTRIBUTES = [
  "aria-label",
  "aria-description",
  "aria-valuetext",
  "aria-roledescription",
  "aria-placeholder",
  "title",
  "alt",
  "placeholder",
];

describe("src/ui and src/apps write no text in the code", () => {
  test.each([
    "<p>Gato</p>",
    '<p>{"Gato"}</p>',
    '<>{"Gato"}</>',
    "<p>{`Gato ${n}`}</p>",
    ...TEXT_ATTRIBUTES.flatMap((attribute) => [
      `<img ${attribute}="Un gato" />`,
      `<img ${attribute}={"Un gato"} />`,
      `<img ${attribute}={\`gato \${n}\`} />`,
    ]),
    "<p>{n.toFixed(2)}</p>",
  ])("refuses %s", async (jsx) => {
    expect(await refusedBy("src/ui/probe.tsx", component(jsx))).toEqual([
      "no-restricted-syntax",
    ]);
  });

  test("refuses toFixed outside JSX too", async () => {
    expect(
      await refusedBy(
        "src/apps/home/probe.ts",
        "export const f = (n: number): string => n.toFixed(2);\n",
      ),
    ).toEqual(["no-restricted-syntax"]);
  });

  test.each([
    "<p>{n}</p>",
    "<p>{label}</p>",
    "<p>{`${n} / ${n}`}</p>",
    '<p>{" / "}</p>',
    '<p className={"cat"}>{label}</p>',
    '<p>{format("site.name")}</p>',
    "<img alt={label} />",
    "<img title={`${label}`} />",
  ])("allows %s", async (jsx) => {
    expect(
      await refusedBy(
        "src/ui/probe.tsx",
        `export declare function format(key: string): string;\n${component(jsx)}`,
      ),
    ).toEqual([]);
  });
});

/**
 * eslint-plugin-compat sees a global function or a property of a global
 * object, and not a method of a variable, `element.showPopover()`, whose
 * type it does not read (typescript.md, "DOM APIs above the floor").
 */
describe("what runs in the browser calls nothing the floor lacks", () => {
  test.each([
    ["src/ui/probe.ts", "requestIdleCallback(() => undefined);"],
    ["src/apps/home/probe.ts", "requestIdleCallback(() => undefined);"],
    ["src/core/probe.ts", "requestIdleCallback(() => undefined);"],
    ["src/ui/probe.ts", "export const a = navigator.userActivation;"],
  ])("%s refuses %s", async (file, code) => {
    expect(await refusedBy(file, `${code}\n`)).toContain("compat/compat");
  });

  test.each([
    ["src/ui/probe.test.ts", "requestIdleCallback(() => undefined);"],
    [
      "src/ui/probe.ts",
      'if (typeof requestIdleCallback === "function") {\n  requestIdleCallback(() => undefined);\n}',
    ],
  ])("%s allows %s", async (file, code) => {
    expect(await refusedBy(file, `${code}\n`)).not.toContain("compat/compat");
  });

  test("the build's target is the lint's browserslist", () => {
    const list = packageJson.browserslist;
    const desktop = list
      .filter((query) => !query.startsWith("ios_saf "))
      .map((query) => query.replace(" >= ", ""));
    expect(viteConfig.build?.target).toEqual(desktop);
    const safari = list.find((query) => query.startsWith("safari "));
    expect(list).toContain(safari?.replace("safari", "ios_saf"));
  });
});
