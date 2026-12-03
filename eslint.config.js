// @ts-check
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import compat from "eslint-plugin-compat";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// What a layer must not import, from the table of SKILL.md.
const render = {
  group: ["**/render/**"],
  message: "src/core does not import the drawing.",
};
const ui = { group: ["**/ui/**"], message: "Only src/apps imports src/ui." };
const apps = {
  group: ["**/apps/**"],
  message: "Nothing imports an application.",
};
// The core gives no word and no colour (docs/architecture.md, section 6):
// the texts are the screens', the palette the drawing's.
const textsAndColours = {
  group: ["**/data/i18n/**", "**/data/palette.json"],
  message: "src/core reads no text and no colour (docs/architecture.md, 6).",
};
// The core and the drawing import nothing but their own files, the core,
// src/data and assets/cat: any path that is not relative is a library,
// React among them.
const library = {
  regex: "^[^.]",
  message:
    "src/core and src/render import no library; React belongs to src/ui and src/apps.",
};
// The core and the drawing hold no component: no JSX, whose hidden import
// of react/jsx-runtime no import rule sees, and so no .tsx file.
const noComponent = [
  {
    selector: "JSXElement, JSXFragment",
    message:
      "src/core and src/render hold no JSX; components belong to src/ui.",
  },
];
const noTsxFile = {
  selector: "Program",
  message: "src/core and src/render hold no component, so no .tsx file.",
};
// An import(), whose path may be any expression, passes by every rule of
// the imports; the core and the drawing load all they need statically.
const noImportCall = {
  selector: "ImportExpression",
  message: "src/core and src/render import statically, so the lint sees it.",
};
// What the tests share, fast-check and Vitest belong to the tests.
const testOnly = {
  group: ["**/testSupport*", "fast-check", "vitest", "vitest/*"],
  message: "Only the tests import testSupport.ts, fast-check and Vitest.",
};

// The attributes whose text a user reads or hears.
const textAttribute = `JSXAttribute[name.name=/^(${[
  "aria-label",
  "aria-description",
  "aria-valuetext",
  "aria-roledescription",
  "aria-placeholder",
  "title",
  "alt",
  "placeholder",
].join("|")})$/]`;
// A child of an element or a fragment written between braces.
const child = ":matches(JSXElement, JSXFragment) > JSXExpressionContainer";
// A string or a part of a template with a letter in it.
const literalWord = "Literal[value=/\\p{L}/u]";
const templateWord = "TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]";

// No text in the code (i18n.md): a word in JSX, as text, a string or a
// template between braces; a string given to an attribute a user reads or
// hears, or a word between its braces; and a number written by toFixed.
const noTextInCode = [
  {
    selector: "JSXText[value=/\\p{L}/u]",
    message: "A text a user reads comes from src/data/i18n (i18n.md).",
  },
  {
    selector: `${child} > ${literalWord}, ${child} > ${templateWord}`,
    message: "A text a user reads comes from src/data/i18n (i18n.md).",
  },
  {
    selector: [
      `${textAttribute} > Literal`,
      `${textAttribute} > JSXExpressionContainer > ${literalWord}`,
      `${textAttribute} > JSXExpressionContainer > ${templateWord}`,
    ].join(", "),
    message: "A text a user reads or hears comes from src/data/i18n (i18n.md).",
  },
  {
    selector:
      "CallExpression > MemberExpression.callee[property.name='toFixed']",
    message:
      "A number is written by Intl.NumberFormat of the page's language (i18n.md).",
  },
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: "Messages are parsed into elements by formatMessage (i18n.md).",
  },
  {
    selector:
      "AssignmentExpression > MemberExpression[property.name=/^(innerHTML|outerHTML)$/]",
    message: "No markup is written as text into the page.",
  },
];

/** The folder of the applications, each in a folder of its own. */
const APPS_FOLDER = join(import.meta.dirname, "src", "apps");

/**
 * The application whose folder holds a file, or `null` when none does.
 * @param {string} file an absolute path.
 */
function applicationOf(file) {
  const path = relative(APPS_FOLDER, file);
  return path.startsWith("..") || isAbsolute(path)
    ? null
    : (path.split(sep)[0] ?? null);
}

/**
 * No application imports another (SKILL.md, the layers). The path of each
 * relative import is resolved from the file that imports it, so the rule
 * holds at any depth of an application's folder and needs no list of the
 * applications. A pattern of no-restricted-imports sees the path as
 * written, "../cross/x.ts", and cannot tell where it leads.
 * @type {import("eslint").Rule.RuleModule}
 */
const noOtherApplication = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      other:
        "An application imports no other application: what both need goes to src/core, src/render or src/ui.",
    },
  },
  create(context) {
    const own = applicationOf(context.filename);
    /** @param {import("estree").Node | null | undefined} source */
    const check = (source) => {
      if (
        own === null ||
        source?.type !== "Literal" ||
        typeof source.value !== "string" ||
        !source.value.startsWith(".")
      ) {
        return;
      }
      const target = applicationOf(
        resolve(dirname(context.filename), source.value),
      );
      if (target !== null && target !== own) {
        context.report({ node: source, messageId: "other" });
      }
    };
    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
    };
  },
};

// What is random comes from the seeded streams, and nothing that decides
// an outcome goes through a function engines may round differently
// (core.md, "The seeded generator").
const noUnseeded = [
  {
    object: "Math",
    property: "random",
    message: "Use a stream of src/core/rng.ts.",
  },
  {
    object: "Date",
    property: "now",
    message: "The core and the drawing read no clock.",
  },
  ...["sin", "cos", "tan", "exp", "log", "pow", "atan2"].map((property) => ({
    object: "Math",
    property,
    message:
      "Engines may round it differently; see core.md, 'The seeded generator'.",
  })),
];

export default defineConfig(
  globalIgnores([
    "dist/",
    "playwright-report/",
    "test-results/",
    "screens/",
    ".claude/",
    // The artwork's draw-time benchmark, a CommonJS script of the
    // artist's tools run by hand, not code of the site.
    "tools/cat-art/bench.cjs",
  ]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      eqeqeq: "error",
      "prefer-const": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-param-reassign": ["error", { props: true }],
      "no-restricted-exports": [
        "error",
        {
          restrictDefaultExports: {
            direct: true,
            named: true,
            defaultFrom: true,
            namedFrom: true,
            namespaceFrom: true,
          },
        },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        {
          considerDefaultExhaustiveForUnions: false,
          requireDefaultForNonUnion: true,
        },
      ],
      "@typescript-eslint/strict-boolean-expressions": [
        "error",
        { allowString: false, allowNumber: false, allowNullableObject: true },
      ],
    },
  },
  {
    files: ["src/core/**/*.{ts,tsx}"],
    ignores: ["src/core/**/*.test.ts", "src/core/testSupport.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        { patterns: [render, ui, apps, library, textsAndColours, testOnly] },
      ],
      "no-restricted-syntax": ["error", ...noComponent, noImportCall],
      "no-restricted-properties": ["error", ...noUnseeded],
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
    },
  },
  {
    files: ["src/render/**/*.{ts,tsx}"],
    ignores: ["src/render/**/*.test.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        { patterns: [ui, apps, library, testOnly] },
      ],
      "no-restricted-syntax": ["error", ...noComponent, noImportCall],
      "no-restricted-properties": ["error", ...noUnseeded],
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
    },
  },
  {
    files: ["src/core/**/*.tsx", "src/render/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        noTsxFile,
        ...noComponent,
        noImportCall,
      ],
    },
  },
  {
    files: ["src/ui/**/*.{ts,tsx}", "src/apps/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
    rules: {
      "no-restricted-syntax": ["error", ...noTextInCode],
    },
  },
  {
    files: ["src/ui/**/*.{ts,tsx}"],
    ignores: ["src/ui/**/*.test.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        { patterns: [apps, testOnly] },
      ],
    },
  },
  {
    files: ["src/apps/**/*.{ts,tsx}"],
    ignores: ["src/apps/**/*.test.ts"],
    plugins: {
      cat_coat: { rules: { "no-other-application": noOtherApplication } },
    },
    rules: {
      "cat_coat/no-other-application": "error",
      "@typescript-eslint/no-restricted-imports": [
        "error",
        { patterns: [testOnly] },
      ],
    },
  },
  {
    // What runs in the browser calls no function of the browser that the
    // floor lacks (typescript.md), the floor being the "browserslist" of
    // package.json. A call behind a check that the function exists, the
    // fallback that typescript.md asks for, passes. The tests run in node.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.{ts,tsx}", "src/**/testSupport.ts"],
    extends: [compat.configs["flat/recommended"]],
  },
  {
    // The scripts run in Node and report on the terminal.
    files: ["scripts/**/*.ts", "tools/home-art/**/*.ts"],
    rules: { "no-console": "off" },
  },
  {
    // The tools read their configuration from a default export.
    files: ["*.config.ts", "*.config.js"],
    rules: { "no-restricted-exports": "off" },
  },
  {
    // This file and any other JavaScript is not in a tsconfig: the rules
    // that need no types.
    files: ["**/*.{js,mjs}"],
    extends: [js.configs.recommended, tseslint.configs.disableTypeChecked],
    languageOptions: { globals: { console: "readonly" } },
    rules: {
      eqeqeq: "error",
      "prefer-const": "error",
      "no-param-reassign": ["error", { props: true }],
    },
  },
);
