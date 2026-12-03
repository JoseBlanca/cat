# The configuration files

The files that set up npm, the compiler, the linter, the formatter and
Vite, as the scaffold is to create them, with the reason of each setting
that is not the default. `SKILL.md` and `typescript.md`, beside this
file, give the rules they enforce; the configuration of Vitest and of
Playwright is in `testing.md`.

They are popnei_web's, carried over on 1 December 2026 without what its
two workers, its wasm packages and its probe needed, and with the layers
of cat_coat. popnei_web's were run on 24 September 2026 against a scratch
project and caught what they are meant to; these have not been run yet.
The scaffold runs them, and each rule that is new here, the layers, the
texts in the code, the random numbers, is tried on a piece of code that
breaks it and on one that does not, in `eslint.config.test.ts`, a Vitest
test that lints each piece as a file at the path it gives, through
ESLint's Node API. A rule added or changed gets its cases there, in the
same commit; a scratch file, `npx eslint --stdin --stdin-filename
<file>`, as popnei_web tried its own, shows a rule once and is not kept.

## The versions

Exact, as `SKILL.md`, "Dependencies", says, and set when the project is
scaffolded. popnei_web's, as its `package.json` holds them on 1
December 2026, most of them pinned on 24 September 2026, are where they
start; the scaffold runs
`npm view <name> version` for each, proposes to the owner any newer one
worth taking, and writes here the versions it set.

| package | popnei_web's | cat_coat's |
|---|---|---|
| `typescript` | 6.0.3 | 6.0.3 |
| `typescript-eslint` | 8.70.1 | 8.70.1 |
| `eslint` | 10.11.0 | 10.11.0 |
| `@eslint/js` | 10.0.1 | 10.0.1 |
| `eslint-plugin-react-hooks` | 7.1.1 | 7.1.1 |
| `prettier` | 3.9.9 | 3.9.9 |
| `vite` | 8.3.0 | 8.3.0 |
| `@vitejs/plugin-react` | 6.1.1 | 6.1.1 |
| `vitest` | 5.0.1 | 5.0.1 |
| `@playwright/test` | 1.63.0 | 1.63.0 |
| `react`, `react-dom` | 19.3.0 | 19.3.0 |
| `@types/react`, `@types/react-dom` | 19.3.0 | 19.3.0 |
| `@types/node` | 24.13.6 | 24.13.6 |
| `react-aria-components` | 1.21.1 | 1.21.1 |
| `@react-aria/optimize-locales-plugin` | 2.0.2 | 2.0.2, decided by the owner, 1 December 2026 |
| `fast-check` | 4.10.2 | 4.10.2, decided by the owner, 1 December 2026 |
| `jsdom` | 30.1.1 | 30.1.1, decided by the owner, 1 December 2026 |
| `@axe-core/playwright` | 4.13.0 | 4.13.0, decided by the owner, 1 December 2026 |
| `babel-plugin-react-compiler` | not taken | 1.0.0, the React Compiler, decided by the owner, 1 December 2026 |
| `@babel/core` | not taken | 8.1.4, for the compiler, same decision |
| `@rolldown/plugin-babel` | not taken | 0.2.4, for the compiler, same decision |
| `eslint-plugin-compat` | not taken | 7.0.2, decided by the owner, 1 December 2026 |

`@rolldown/plugin-babel` is 0.2.4 and not the newest, 0.3.2, because
`@vitejs/plugin-react` 6.1.1 accepts `^0.1.7 || ^0.2.0` of it.
`@babel/core` is Babel 8, which carries its own types, so
`@types/babel__core` is not needed; `eslint-plugin-react-hooks` keeps
the Babel 7 it depends on in a folder of its own.

## `.npmrc`

```
save-exact=true
engine-strict=true
```

`save-exact` writes `"vite": "8.3.0"` and not `"^8.3.0"`, so an upgrade
is a change of `package.json` someone made. `engine-strict` makes an
install on a Node older than `engines` fail instead of warn.

## `package.json`, the parts that are not dependencies

```json
{
  "name": "cat_coat",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "dev": "vite",
    "build": "vite build && node scripts/check-locales.ts",
    "preview": "vite preview",
    "typecheck": "tsc -b",
    "lint": "eslint --max-warnings=0 .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:full": "node --import ./scripts/jsonImports.ts scripts/full-run.ts",
    "test:e2e": "npm run build && playwright test --project=chromium --project=firefox --project=webkit",
    "screens": "npm run build && playwright test --project=screens"
  },
  "browserslist": [
    "chrome >= 111",
    "edge >= 111",
    "firefox >= 115",
    "safari >= 16.4",
    "ios_saf >= 16.4"
  ]
}
```

- `test:full` is the full run of the core over every genotype and of the
  genotype finder over its tree of questions, minutes long and so not in
  `npm test`. Node refuses to import a JSON file without the attribute
  `with { type: "json" }`, which the core does not write since Vite needs
  none; `scripts/jsonImports.ts`, loaded first by `--import`, adds it in a
  resolve hook (added on 3 December 2026, after the code review of work
  package 3 of the genotype finder).
- `private` keeps it from being published to npm by mistake.
- `engines` is Node 24, the long term support release, as in popnei_web;
  the continuous integration uses the same major version.
- `build` does not run `tsc` first, as Vite's template does, because the
  checks of `SKILL.md` run it on their own and a build that also type
  checks hides which of the two failed.
- `build` then runs `scripts/check-locales.ts`, which fails when the
  scripts of `dist/assets/` hold React Aria's words in a language other
  than es-ES and en-US, as they would if `optimizeLocales` were lost.
  Added on 1 December 2026: a scratch build without the plugin and with a
  `DatePicker` held 32 other locales and failed it. Every job of the
  continuous integration that builds, the flows and the deploy, runs it.
- `test:watch`, `test:e2e` and `screens` are `testing.md`'s.
- `--max-warnings=0`: a warning that is allowed to stay is one nobody
  reads. Every rule is an error or off.
- `browserslist` is the floor of the browsers (`docs/architecture.md`,
  section 10), written once for the tools that read it, which today is
  `eslint-plugin-compat`. Safari on the iPhone and the iPad, `ios_saf`,
  is named apart because browserslist counts it as a browser of its own.
  Vite does not read this list, so `build.target` in `vite.config.ts`
  says the same in its own words, and a test of `eslint.config.test.ts`
  fails when the two disagree.

## TypeScript

Five files: one with the options every part shares, one for the core
with no DOM, one for the page, one for node, the configuration files and
the flows, and one that lists them; a sixth, for the tests that run in
node, when they need what the code they test must not have.

`tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "moduleDetection": "force",
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "erasableSyntaxOnly": true,
    "skipLibCheck": true,

    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "noPropertyAccessFromIndexSignature": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "allowUnreachableCode": false,
    "noUncheckedSideEffectImports": true
  }
}
```

- `target` ES2022 and `lib` ES2022 with `ES2023.Array`, the language of
  the floor of the browsers, Chrome and Edge 111, Firefox 115, Safari
  16.4. Vite rewrites newer syntax for `build.target`, but it adds no
  missing function, so `lib` is what keeps the code from calling one
  those browsers lack; what it lets through and the floor lacks is
  listed in `typescript.md`. When the floor changes, `lib` changes with
  it.
- `moduleResolution: "bundler"`, the one for code that Vite resolves;
  `allowImportingTsExtensions` and `noEmit`, so imports name the `.ts`
  file and `tsc` only checks.
- `resolveJsonModule`, so that the core and the screens import the data
  files of `src/data`, and the type of a key of the texts is taken from
  its file (`i18n.md`). The type the compiler infers for a JSON file is
  not trusted for anything else: the data is read through its checking
  function (`core.md`, "The model of the loci is data").
- `verbatimModuleSyntax`, `isolatedModules` and `erasableSyntaxOnly`,
  because Vite removes the types of each file on its own, with no
  knowledge of the others: an import used only as a type has to say
  `import type`, or it would be kept and fail at run time, and enums,
  namespaces and parameter properties, which emit code, are refused.
- `skipLibCheck`, so that the `.d.ts` of a dependency are not checked
  against our options, which they were not written for.
- `strict`, and the checks that `strict` leaves out:
  `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, whose
  reasons are in `typescript.md`; `noImplicitReturns`;
  `noFallthroughCasesInSwitch`; `noImplicitOverride`;
  `noPropertyAccessFromIndexSignature`, so that `record["name"]`, which
  may be absent, does not look like `object.name`, which is there;
  `noUnusedLocals` and `noUnusedParameters`; unreachable code as an
  error; and an import of a file for its side effects, a CSS file, that
  does not resolve.

`tsconfig.core.json`, the core, with no DOM:

```json
{
  "extends": "./tsconfig.base.json",
  "files": [],
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.core.tsbuildinfo",
    "lib": ["ES2022", "ES2023.Array"],
    "types": []
  },
  "include": ["src/core"],
  "exclude": ["**/*.test.ts"]
}
```

`lib` is the language alone and `types` is empty, so the core sees no
`window`, no `document`, no `setTimeout` and no types of node. `"files":
[]` is there for the stages before a layer has code: `tsc -b` fails with
"No inputs were found in config file" on a file whose `include` finds
nothing, and an empty `files` list silences that and nothing else.

`tsconfig.app.json`, the page: the drawing, the shared React and the
applications.

```json
{
  "extends": "./tsconfig.base.json",
  "files": [],
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "lib": ["ES2022", "ES2023.Array", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "jsx": "react-jsx"
  },
  "include": ["src/render", "src/ui", "src/apps"],
  "exclude": ["**/*.test.ts"]
}
```

`src/render` is checked with the DOM because its export reads an element
and draws on a canvas; its plan uses none, and its tests in node, which
fail on a `document`, keep it so. `vite/client` declares what Vite adds,
the imports of CSS Modules, of assets and of `?raw`, and `import.meta.env`.

`tsconfig.node.json`, the configuration files and the flows, which run
in node:

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "lib": ["ES2022", "ES2023.Array", "DOM"],
    "types": ["node", "vite/client"]
  },
  "include": ["vite.config.ts", "playwright.config.ts", "eslint.config.test.ts", "e2e"]
}
```

`DOM` is there for the functions a Playwright test passes to
`page.evaluate`, which run in the page. `eslint.config.test.ts`, the
test of the lint's own rules, runs in node and belongs to no layer, so it
is checked here.

`tsconfig.test.json`, the Vitest tests:

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.test.tsbuildinfo",
    "lib": ["ES2022", "ES2023.Array", "DOM", "DOM.Iterable"],
    "types": ["node", "vite/client"],
    "jsx": "react-jsx"
  },
  "include": ["src/**/*.test.ts"]
}
```

A test may read a file with `node:fs`, which the code it tests must not,
so the tests are checked apart from that code; the code under test is
still checked by its own file, without them.

`tsconfig.json`, which lists them, and which `tsc -b` and the editor read:

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.core.json" },
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" },
    { "path": "./tsconfig.test.json" }
  ]
}
```

## `eslint.config.js`

```js
// @ts-check
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import compat from "eslint-plugin-compat";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// What a layer must not import, from the table of SKILL.md.
const render = { group: ["**/render/**"], message: "src/core does not import the drawing." };
const ui = { group: ["**/ui/**"], message: "Only src/apps imports src/ui." };
const apps = { group: ["**/apps/**"], message: "Nothing imports an application." };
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
  message: "src/core and src/render import no library; React belongs to src/ui and src/apps.",
};
// The core and the drawing hold no component: no JSX, whose hidden import
// of react/jsx-runtime no import rule sees, and so no .tsx file.
const noComponent = [
  {
    selector: "JSXElement, JSXFragment",
    message: "src/core and src/render hold no JSX; components belong to src/ui.",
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
    selector: "CallExpression > MemberExpression.callee[property.name='toFixed']",
    message: "A number is written by Intl.NumberFormat of the page's language (i18n.md).",
  },
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: "Messages are parsed into elements by formatMessage (i18n.md).",
  },
  {
    selector: "AssignmentExpression > MemberExpression[property.name=/^(innerHTML|outerHTML)$/]",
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
  return path.startsWith("..") || isAbsolute(path) ? null : (path.split(sep)[0] ?? null);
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
      const target = applicationOf(resolve(dirname(context.filename), source.value));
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
  { object: "Math", property: "random", message: "Use a stream of src/core/rng.ts." },
  { object: "Date", property: "now", message: "The core and the drawing read no clock." },
  ...["sin", "cos", "tan", "exp", "log", "pow", "atan2"].map((property) => ({
    object: "Math",
    property,
    message: "Engines may round it differently; see core.md, 'The seeded generator'.",
  })),
];

export default defineConfig(
  globalIgnores(["dist/", "playwright-report/", "test-results/", "screens/", ".claude/"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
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
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true },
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
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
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
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
    },
  },
  {
    files: ["src/core/**/*.tsx", "src/render/**/*.tsx"],
    rules: { "no-restricted-syntax": ["error", noTsxFile, ...noComponent, noImportCall] },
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
      "@typescript-eslint/no-restricted-imports": ["error", { patterns: [apps, testOnly] }],
    },
  },
  {
    files: ["src/apps/**/*.{ts,tsx}"],
    ignores: ["src/apps/**/*.test.ts"],
    plugins: { cat_coat: { rules: { "no-other-application": noOtherApplication } } },
    rules: {
      "cat_coat/no-other-application": "error",
      "@typescript-eslint/no-restricted-imports": ["error", { patterns: [testOnly] }],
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
```

- `strictTypeChecked` is typescript-eslint's strictest shared set, with
  the rules that read types: no `any` and no use of one, no floating
  promise, no non-null assertion `!`, no condition that is always true,
  only `Error` thrown, `@ts-expect-error` only with a description.
- `projectService: true` finds the `tsconfig` of each file by itself, the
  way the editor does. `.claude/` is ignored, since a worktree under
  `.claude/worktrees/` holds a `tsconfig` of its own: with both roots in
  sight, typescript-eslint refused to parse any file of popnei_web's main
  checkout, 516 errors, on 29 September 2026.
- The rules added beyond it, and why: `switch-exhaustiveness-check`, so a
  new member of a union fails wherever it is not handled, a `default`
  included, which would otherwise swallow it;
  `strict-boolean-expressions`, so that 0 and the empty string are not
  read as "absent"; `explicit-module-boundary-types`, so exported
  signatures are written; `no-param-reassign` with `props`, a write into
  an argument; `consistent-type-imports`, with `verbatimModuleSyntax`;
  `no-restricted-exports`, no default export; `no-console` but for
  warnings and errors, so no debugging line is committed.
- `no-restricted-imports` is typescript-eslint's version of the rule,
  which has `allowTypeImports` where a layer may take the types and not
  the values of another.
- **`cat_coat/no-other-application`**, a rule of ours written in the
  file, refuses to an application any import, static or `import()`, whose
  path leads into the folder of another, `../cross/x.ts` from
  `src/apps/builder/`. A pattern of `no-restricted-imports` cannot do it:
  it matches the path as written, so `"**/apps/cross/**"` never matches
  `../cross/x.ts`, and whether `../cross/` leaves the application depends
  on how deep the importing file is. The rule resolves the path from the
  file instead, and needs no list of the applications.
- **`library`** refuses to the core and to the drawing any import whose
  path does not start with `.`, which is every package, React and React
  Aria among them, as the table of `SKILL.md` says: the drawing imports
  the core, `src/data` and `assets/cat/` alone. A list of the packages
  refused would let in the next one. The tests of both are outside the
  blocks, and import Vitest and fast-check.
- **`textsAndColours`** refuses to the core the texts of `src/data/i18n/`
  and `src/data/palette.json`, the data it may not read
  (`docs/architecture.md`, section 6): the core gives kinds and facts,
  and the screens choose the words and the drawing the colours.
- **`noComponent`** refuses JSX in the core and the drawing, and
  `noTsxFile` any `.tsx` file there. JSX needs no import of React in the
  file: the compiler adds one of `react/jsx-runtime` that no import rule
  sees, so a component in `src/render/x.tsx` would bring React into the
  drawing with every import rule passing.
- **`noImportCall`** refuses `import()` in the core and the drawing.
  `no-restricted-imports` reads only the static imports, and the path of
  an `import()` may be built at run time, so it would load any layer or
  any package past the rules above. The core and the drawing are small
  and loaded whole; the screens may split their code with `import()`.
- **`noTextInCode`** refuses a word in JSX, written as text, `<p>Gato</p>`,
  or between braces, `{"Gato"}` or `` {`Gato ${n}`} ``; a literal string
  given to an attribute a user reads or hears, and a string or template
  with a letter between its braces, `alt={"Un gato"}`; so that a text
  cannot be written in one language in the code (`i18n.md`). It refuses
  `toFixed`, which writes a point in Spanish too, and the two ways of
  writing markup as text. A string between braces with no letter,
  `{" / "}`, and one given to an attribute no one reads,
  `className={"cat"}`, pass; so does a string that is an argument,
  `{format("site.name")}`, which is a key and not a text. A text built in
  a variable and then passed is not caught; the wrappers' `label` of type
  `Message` is (`react.md`).
- **`noUnseeded`** refuses `Math.random` and the clock in the core and the
  drawing, and the functions of `Math` whose last bit an engine may round
  otherwise (`core.md`, "The seeded generator"). A use of one of them
  that decides no outcome, an angle of the artwork computed once, is
  silenced on its line with the reason.
- **`compat/compat`**, of `eslint-plugin-compat`, taken by the owner on 1
  December 2026, refuses in all of `src/` but the tests a function or an
  object of the browser that a browser of the `browserslist` lacks, by
  MDN's tables of compatibility. It reads no types, so it sees a global,
  `requestIdleCallback(…)`, or a property of a global object,
  `navigator.userActivation`, and not a method of a variable,
  `element.showPopover()` or `element.checkVisibility()`, which pass it;
  and its tables, those of the package `ast-metadata-inferer` 0.8.1 that
  it depends on, lack some recent functions, `URL.canParse`,
  `AbortSignal.any`, `document.startViewTransition`, `CloseWatcher`. Both
  were tried on a scratch file of `src/ui` on 1 December 2026. So the
  list of `typescript.md`, "DOM APIs above the floor", stays the rule,
  and the lint is a second net. A call behind a check that the function
  exists, `if (typeof requestIdleCallback === "function")`, passes, as
  the fallback that list asks for.
- The blocks of the layers match `.tsx` as well as `.ts`, so that a
  component written by mistake in `src/core` is held to the rules of its
  layer, and refused by `noTsxFile`.

## `.prettierrc.json`

```json
{}
```

Prettier's defaults: 80 columns, double quotes, semicolons, trailing
commas. An empty file and not no file, so that the editor knows the
project uses Prettier. Prettier 3 skips what `.gitignore` lists, and what
`.prettierignore` lists besides:

```
# The documents are prose wrapped by hand (the writing skill).
*.md
```

A document is not code whose layout a tool should own: in popnei_web
`prettier --check` would have rewritten 21 of the documents and the
skills, whose tables and lists are laid out by hand. The JSON of
`src/data` is formatted by Prettier like the code.

## `.gitignore`

The file of 1 December 2026 holds `.DS_Store`, `node_modules/`, `dist/`,
`.vite/`, `coverage/`, `*.log`, `.env` and `.env.*`. The scaffold adds:

```
.claude/worktrees/
playwright-report/
test-results/
screens/
e2e/scratch.spec.ts
```

the worktrees of the sessions (`CLAUDE.md`), and what the tests write,
the reports and traces, the pictures of `npm run screens` and the
scratch test of `testing.md`, which is never committed. Prettier reads
this file too, so it skips them. Until the first line is added, a
worktree made under `.claude/worktrees/` shows in `git status` of the
main checkout as a folder not tracked.

## `vite.config.ts`

One file, with the build here and the tests in its `test` section, which
`testing.md` gives; `defineConfig` comes from `vitest/config` for that
reason.

```ts
import { resolve } from "node:path";
import optimizeLocales from "@react-aria/optimize-locales-plugin";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Each page is <name>/index.html at the root of the repository, so the
// build writes it to dist/<name>/ and it is served at /cat/<name>/
// (docs/architecture.md, section 7). The home page is index.html.
const page = (name: string): string =>
  resolve(import.meta.dirname, name === "index" ? "index.html" : `${name}/index.html`);

export default defineConfig({
  // GitHub Pages serves the repository cat at /cat/, under the
  // owner's domain, https://jblanca.net/cat/ (CLAUDE.md).
  base: "/cat/",
  // Several pages and no single-page fallback: a missing file is a 404,
  // as on GitHub Pages, and not index.html with status 200.
  appType: "mpa",
  // The React Compiler memoizes the components at build time, through
  // Babel, the route @vitejs/plugin-react 6 documents (react.md). React
  // Aria's words in the two languages of the site alone (i18n.md).
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    optimizeLocales.vite({ locales: ["es-ES", "en-US"] }),
  ],
  // A page is added here with its application: the build fails on a page
  // that does not exist.
  input: {
    index: page("index"),
    builder: page("builder"),
  },
  // The floor of the browsers (typescript.md).
  build: { target: ["chrome111", "edge111", "firefox115", "safari16.4"] },
  // test: { ... }, as testing.md gives it
});
```

- `base` is the path GitHub Pages serves a project site at. Every address
  in the code is relative or built from `import.meta.env.BASE_URL`; an
  address that starts with `/` points at the root of `jblanca.net`, which
  is the owner's user site and not this one, works in development, and
  gives a 404 once deployed.
- `appType: "mpa"` tells Vite the site has several pages and no fallback
  to one. Without it, the development server and `vite preview` answer a
  missing file with `index.html` and status 200, so a wrong address of an
  asset gives a wrong error instead of "not found"; GitHub Pages answers
  404, and the local servers then behave as it does.
- `input` lists the pages, one per application and the index that leads
  to them. Each page is an `index.html` in a folder of its own at the
  root of the repository, `builder/index.html`, because the build writes
  a page where it finds it, and the folder becomes the address,
  `/cat/builder/`. Each page's script
  is the `main.tsx` of its application, `src/apps/builder/main.tsx`.
  Vite 8 takes `input` at the top of the configuration;
  `build.rollupOptions.input` is its name before Rolldown, and
  deprecated.
- `build.target` is the floor of the browsers: Vite rewrites any newer
  syntax for them. `build.cssTarget` defaults to it, so the CSS has the
  same floor.
- `optimizeLocales`, if the owner takes it, answers React Aria's import
  of the words of each language not in `locales` with an empty module; in
  popnei_web, with English alone, it took the first script of a page from
  148.39 KB gzipped to 113.30 KB. Its list holds the languages the
  entries give React Aria's `I18nProvider`, and the two change together.
- The React Compiler, taken by the owner on 1 December 2026 (`react.md`),
  runs as a Babel step: `@vitejs/plugin-react` 6 no longer runs Babel
  itself, so `@rolldown/plugin-babel` does, with the plugin's
  `reactCompilerPreset`, which limits it to the files that can hold
  components. This is the route of the plugin's README and of react.dev's
  installation guide; the plugin's other route, `react({ compiler: true
  })` through `oxc-transform-react`, is marked experimental. The
  compiler's rules in the lint are in the `recommended` config of
  `eslint-plugin-react-hooks` 7, already on for `src/ui` and `src/apps`.
  On the home page it added 0.65 KB gzipped (84.12 to 84.77 KB) for
  `react/compiler-runtime` and the caches of three components.

## Sources

- The configs.md of popnei_web,
  `/Users/jose/devel/popnei_web/.claude/skills/coding/configs.md`.
- https://www.typescriptlang.org/tsconfig/
- https://typescript-eslint.io/getting-started/typed-linting/
- https://typescript-eslint.io/users/configs/
- https://eslint.org/docs/latest/rules/no-restricted-syntax and
  https://eslint.org/docs/latest/rules/no-restricted-properties
- https://vite.dev/guide/build and https://vite.dev/config/shared-options#base
- https://prettier.io/docs/options
