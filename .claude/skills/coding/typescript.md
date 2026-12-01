# TypeScript

The rules of the language for every layer of cat_coat: the compiler and
the language it accepts, the rules of the code, the names, and how
errors are handled. `SKILL.md`, beside this file, is the hub, with the
layers, the order of the work and the checks; every session reads both,
and the topic file of its part. The configuration that enforces most of
what follows is in `configs.md`. The rules are popnei_web's, carried over
on 1 December 2026, and its dates are the dates of the decisions there.

## The compiler and the language

The compiler is the TypeScript that `configs.md` pins, 6.0.3 in
popnei_web, with its options; the move to 7 is made when
typescript-eslint supports it, as the owner decided for popnei_web.

The language is that of ES2022, with the array methods of ES2023, because
of the floor of the browsers, Chrome and Edge 111, Firefox 115 and Safari
16.4, which popnei_web's owner set on 24 September 2026 and which holds
here until `docs/architecture.md` sets this project's. A function added
to JavaScript after that would fail in those browsers and only there,
since Vite rewrites newer syntax for them and adds no missing function;
the compiler refuses what its `lib` does not declare. So `at`,
`Object.hasOwn`, `structuredClone`, `findLast`, `findLastIndex`,
`toSorted`, `toReversed`, `toSpliced` and `with` are allowed, and these
are not, although some are in a `lib` the compiler knows:

- `Promise.withResolvers`, `Object.groupBy` and `Map.groupBy`, of
  ES2024: Firefox 119 and 121, Safari 17.4. Grouping the offspring of a
  cross by name is a loop over a `Map`.
- The methods of `Set`, `union`, `intersection` and the others: Firefox
  127, Safari 17.
- `using` and `Symbol.dispose`: Chrome 134 and 125, Firefox 141, and not
  in Safari.
- A symbol as the key of a `WeakMap`, of ES2023: Firefox 146. Its types,
  `ES2023.Collection`, are left out of `lib` for that reason.
- The rounding options and `formatRange` of `Intl.NumberFormat`, of
  ES2023: Firefox 116. `ES2023.Intl` is left out of `lib` too.
- `Intl.Segmenter`: Firefox 125. Its types are in `ES2022`, so the
  compiler does not refuse it, and this rule is what keeps it out.
- A top-level `await` in a module: Safari before 27 fails when two
  modules import one that has it (WebKit bug 242740).

The versions are those of MDN's browser compatibility data, 8.1.2, read
on 24 September 2026 for popnei_web.

**DOM APIs above the floor.** The same holds for the functions of the
browser, and here the type checker catches nothing: the `DOM` library
of TypeScript declares what the current browsers have, with no floor, so
each of these compiles in `src/ui` and `src/apps` and fails in the older
browsers alone. Not used without a fallback that the flows try:

- The popover, the attribute `popover` and `HTMLElement.showPopover`:
  Chrome 114, Firefox 125, Safari 17. React Aria's popovers do not need
  it.
- `Element.checkVisibility`: Safari 17.4.
- `requestIdleCallback`: not in Safari.
- `Document.startViewTransition`: Firefox 144, Safari 18.
- `URL.canParse`: Chrome 120, Safari 17. A `new URL` in a `try` does the
  same.
- `AbortSignal.any`: Chrome 116, Firefox 124, Safari 17.4.

The list is of the ones a screen of cat_coat is likely to reach for, not
of all of them; an API not named here is looked up on MDN against the
floor before it is used. Since 1 December 2026 the lint checks the floor
too, with `eslint-plugin-compat` and the `browserslist` of
`package.json` (`configs.md`), but only in part: it catches
`requestIdleCallback` and the other functions and objects reached from
a global, and misses a method called on a variable,
`element.showPopover()`, `element.checkVisibility()`, and the recent
ones its tables lack, `URL.canParse`, `AbortSignal.any` and
`document.startViewTransition`. A lint that passes does not show that
the code keeps to the floor; this list and MDN still do.

Two of the options go beyond `strict` and change how code is written:

- **`noUncheckedIndexedAccess`**: `array[i]` and `record[key]` have the
  type `T | undefined`, because an index can be out of range and nothing
  else in TypeScript says so. Walk arrays with `for...of`, `map`,
  `entries()`; when an index is needed, check the value, and a missing one
  that the code makes impossible is a defect (below). Not `array[i]!` and
  not `array[i] ?? 0`: the first silences the check and the second turns
  a bug into a zero that looks like a result.
- **`exactOptionalPropertyTypes`**: an optional field may be absent but
  not `undefined`. It matters because `JSON.stringify` drops a field that
  is `undefined`, so a value in memory and the same value written to a
  link or read from a data file would differ.

## The rules of the code

- **No `any`.** A value whose type is not known is `unknown`, and is
  narrowed with `typeof`, `in`, `Array.isArray` before it is used. The
  lint denies `any` and every use of a value typed `any` that comes from a
  library.
- **`unknown` at every boundary, then validated.** What comes from
  outside the program has no type until it is checked: the JSON of a data
  file, the query of a link, anything read from `localStorage`. Each has
  one function that takes `unknown` and gives a `Result` of the typed
  value (below), checking every field, and nothing reads the value before
  it. `loci as LociModel` is the bug this rule prevents: it compiles and
  checks nothing. A data file is ours, but it is edited by hand, and a
  naming table with an allele misspelt would otherwise name no cat.
- **No type assertions**, `x as T`, in `src/core` and `src/render`, which
  the lint denies there; `as const` is allowed. An assertion is a claim
  the compiler takes on trust. The one allowed place is where a branded
  type is made (below), with an `eslint-disable-next-line` that gives the
  reason. In `src/ui` and `src/apps` an assertion is sometimes the only
  way to type the DOM, and `react.md` says when.
- **Discriminated unions for states and results.** A thing that can be in
  several states is a union whose members share a literal field, `kind`,
  and each carries only what that state has:

  ```ts
  type Coat =
    | { readonly kind: "white"; readonly cause: "kit" | "albino" | "both" }
    | { readonly kind: "pigmented"; readonly orange: OrangeState;
        readonly eumelanin: EumelaninColour; readonly pattern: Pattern };
  ```

  not an object with `isWhite`, `pattern?` and `whiteCause?`, which
  allows combinations that mean nothing. A `switch` on `kind` has no
  `default`, and the lint `switch-exhaustiveness-check` fails when a
  member is not handled, so adding a state shows every place that has to
  learn it.
- **No enums**, which `erasableSyntaxOnly` forbids, nor namespaces nor
  parameter properties: Vite strips the types of a file without compiling
  it, and these three are TypeScript that emits code. A finite set is a
  union of string literals; when the list is needed at run time, it is an
  `as const` array and the type is taken from it,
  `const SEXES = ["female", "male", "xxy"] as const` and
  `type Sex = (typeof SEXES)[number]`.
- **Branded types for values of the same primitive that must not mix.**
  The id of a locus and the id of an allele are both strings; an allele
  id is `type AlleleId = string & { readonly __brand: "AlleleId" }`, and
  only the reader of the model makes one, after checking that the locus
  has it, so a string from a link does not reach `reactionNorm` unchecked. This
  is the newtype of Rust, and costs nothing at run time.
- **`interface` for the shape of an object, `type` for a union**, which the
  lint's stylistic rules ask for.
- **Exported functions declare their return type**, which the lint
  enforces. The signature is the contract, and an inferred one changes
  when the body does, silently.
- **`null` for "not set", `undefined` only where a library or an optional
  argument gives it.** The data and the links use `null`, because JSON has
  `null` and has no `undefined`.
- **Conditions are booleans.** `if (count)` is false for 0, a real count,
  and `if (name)` for the empty string; the lint `strict-boolean-expressions`
  asks for `count > 0`, `name !== ""`, `value !== null`.
- **No classes of our own** unless a library asks for one. A module of
  functions over plain data is easier to test, serialise and compare. A
  thing with state and a lifetime, the generator of a stream of random
  numbers, is an object of functions returned by a function that holds
  the state in its closure, or a plain value passed in and given back.
- **Named exports only, no `export default`**, which the lint denies
  outside the configuration files of the tools, which need one. A named
  export has the same name at every import, so a search finds every use
  and a rename in the editor reaches them all; a default export is named
  anew at each import.
- **ES modules**, as the package is `"type": "module"`; no `require`.
- **Every exported function, type and field has a doc comment**, `/** */`,
  in the style of the `writing` skill: what it is, what it gives, and,
  for a function that can fail, the cases. In the core, a doc comment
  names the section of the research a rule comes from.
- **A lint is silenced on one line**, `// eslint-disable-next-line <rule>
  -- <reason>`, never for a file, and never `@ts-ignore`: a
  `@ts-expect-error` with a reason where the compiler is wrong, which
  fails when it no longer is.
- **No plain object is indexed by a string from outside.** A string from
  a link can be `constructor` or `__proto__`, which a plain object
  already has or treats specially. A lookup by such a string is a `Map`,
  or a check against the list of ids first.
- **Arrays are sorted with a comparator, into a copy**,
  `classes.toSorted((a, b) => b.count - a.count)`, since `sort` changes
  the array it is called on and `toSorted`, which the floor has, does
  not. `sort()` with no comparator compares numbers as text, `[10, 9, 1]`
  becomes `[1, 10, 9]`. Text is compared with `<` for anything that has
  to be the same everywhere, an order in a test, a key; `localeCompare`
  depends on the language of the browser, and is for what the screen
  shows alone.

## Names

- A name says what the value is, `numClasses`, `whiteGrade`, never `n`,
  `data`, `tmp`, `val`.
- The things of the genetics have the names of the domain spec as the
  research corrected them: a locus, an allele, a genotype, the chain and
  its steps, eumelanin and phaeomelanin, the KIT locus with W, S and w+.
  The path from a genotype to a cat has the names the owner set on 1
  December 2026 for what the site teaches, phenotype = genotype +
  environment (`docs/architecture.md`, section 1): the reaction norm,
  `ReactionNorm`, made by `reactionNorm`; the environment,
  `Environment`, the seed; the genetic background, `Background`, the eye
  colour the user chooses, never called environment; the phenotype,
  `Phenotype`, made by `phenotype`; and the sex-chromosome complement,
  `Complement`, never "karyotype". The same thing has the same name in
  the data, the core, the drawing and the keys of the texts. The ids of the loci are their
  symbols, `"O"`, `"A"`, `"B"`, `"C"`, `"D"`, `"I"`, `"T"`, `"Ti"`,
  `"Sp"`, `"KIT"`, `"L"`, and the ids of the alleles their symbols in
  ASCII, `"cs"` for c<sup>s</sup> and `"wwt"` for w<sup>+</sup>, a superscript `+` written `wt`, as
  `core.md` sets them.
- `camelCase` for values, functions and fields, `PascalCase` for types
  and React components, `UPPER_SNAKE_CASE` for a constant of a module
  that is a default or a fixed list. Files in `src/core` and `src/render`
  are `camelCase.ts`; `react.md` says how the files of components are
  named.
- A number that changes what a user sees or is told is in the data, with
  its source, or a named constant with a doc comment that says where it
  comes from, `MAX_EXACT_CLASSES = 100_000`, the size above which the
  domain spec draws the offspring instead of counting them; never a
  literal in the middle of the code.

## Errors

Two kinds of failure, handled in two ways.

**What can go wrong with good code is a value.** A link that names an
allele the locus does not have, a cross too large to count exactly, a
data file a hand edit broke: these are expected, and the caller has to
handle them. A function that can fail this way returns a `Result`,
defined once in `src/core/result.ts`:

```ts
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };
```

and `E` is a discriminated union of the ways that function fails, each
with the facts that explain it, the locus, the value found:
`{ kind: "unknownAllele"; locus: LocusId; found: string }`. The text the
user reads is written from it by the screen, through the texts of
`i18n.md`, so the tests assert the `kind` and the facts, not the wording.

The reason, against throwing: a TypeScript function says nothing of what
it throws, `catch` gives an `unknown`, and nothing makes a caller handle
it. A `Result` is in the signature, and the compiler makes the caller look
at `ok` before it reaches `value`. No library for it, neverthrow or
Effect: the type above is all of it.

**A defect is thrown.** A state the code makes impossible, a genotype
with an allele of another locus after the reader checked it, a text key
missing after the test of the keys passed, throws an `Error` whose message
starts with `cat_coat defect:` and says what was expected. Nothing catches
it but the outermost layer: the error boundary of React, which shows that
the application failed; and the handler of the window's `error` and
`unhandledrejection` events on the page, for a defect thrown in an event
handler or in a promise whose rejection nothing handles, which no error
boundary sees (`react.md`, "Errors"). A defect that were caught and
passed over would hide a bug in what a student is taught.

- Only `Error` objects are thrown, which the lint enforces.
- A promise is awaited or returned, never left floating, which the lint
  enforces: a promise nobody awaits loses its error. The export of a PNG
  is the one promise expected here.
- `catch (error)` gives an `unknown`; it is narrowed with `error
  instanceof Error` before its message is read.

## Sources

- The typescript.md of popnei_web,
  `/Users/jose/devel/popnei_web/.claude/skills/coding/typescript.md`.
- The options of `tsconfig.json`: https://www.typescriptlang.org/tsconfig/
- MDN's browser compatibility data, `@mdn/browser-compat-data` 8.1.2,
  read on 24 September 2026, for the versions above.
