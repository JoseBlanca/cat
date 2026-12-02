# React

How the screens of `src/ui` and `src/apps` are written. Read it before
writing or changing a component. The TypeScript rules are in
`typescript.md`, and the layers and the checks in `SKILL.md`, beside this
file; the styles are in `css.md`; the texts in `i18n.md`; the cat in
`render.md`; the tests in `testing.md`. The rules are popnei_web's,
carried over on 1 December 2026 without what belonged to its store, its
workers and its plots.

React here only draws the screens. What a genotype gives, its reaction
norm, the phenotype that a seed makes of it, its name,
the steps of its explanation, the offspring of a cross, is in
`src/core`, plain TypeScript; what the cat looks like is in
`src/render`. A screen holds what the user chose, asks the core and the
drawing for the rest, and holds nothing else but what belongs to the
screen. Every rule below follows from that, or from making the
applications usable with a keyboard and a screen reader, which is the
default and not an extra: a class has students who use both.

## Versions

- React 19 and react-dom of the same version, as a client application:
  `createRoot` in the entry of each page, the code that starts when the
  page opens; no server rendering, no server components, no framework.
  popnei_web pinned 19.3.0 on 24 September 2026; the scaffold sets the
  version (`configs.md`).
- React Aria Components 1.x, the one package `react-aria-components`,
  not the separate `@react-aria/*` hooks. The components are the stable
  part of React Aria; the hooks under them are for building new widgets,
  which we do not do.
- `eslint-plugin-react-hooks` with its `recommended` config, which holds
  the Rules of Hooks, the dependency check of effects and the rules the
  React Compiler needs.
- **The React Compiler is on**, decided by the owner on 1 December 2026
  (`docs/architecture.md`, sections 10 and 15). popnei_web left it off
  on 24 September 2026. It memoizes components and values at build time,
  which `useMemo`, `useCallback` and `memo` do by hand, and takes three
  development dependencies, `babel-plugin-react-compiler`,
  `@rolldown/plugin-babel` and `@babel/core` (`configs.md`). So a
  `useMemo`, a `useCallback` or a `memo` is not written by hand; where a
  slowness is measured that the compiler did not remove, the reason goes
  beside it. A component the compiler cannot compile is reported by the
  rules of `eslint-plugin-react-hooks`.

Components are functions. The one class is the error boundary, because
React has no function form of it.

## What state goes where

There is one source of truth for each thing (`designing` skill,
invariant 3): what the user chose is held once, and everything made from
it is made again on each render, never kept.

| state | where it lives | why |
|---|---|---|
| the genotype with its sex-chromosome complement, the spare X, the seed (the environment), the registry of the names | the state of the application, once, at the root of its page, and in the link if the architecture puts it there | every part of the screen reads it, and a teacher's link must give the same cat |
| the reaction norm, the phenotype, the name, the steps, the plan of the drawing, the offspring | made in the render, by the core and `src/render` | made from the choice, so it cannot disagree with it |
| the language | the page, as `i18n.md` says | it belongs to the reader, not to the cat |
| the theme the user chose | `localStorage` and an attribute of `<html>` (`css.md`) | it belongs to this browser |
| a step of the explanation that is open, a dialog that is open, the tab of a panel | `useState` in the screen | nothing else needs it, and losing it on a reload loses nothing |

A value that can be calculated from other state is not state at all: it
is calculated in the render. A reaction norm kept in `useState` beside the
genotype it came from shows, after the next change, a cat of one
genotype and a name of the other.

How the state of the application is held, `useReducer` at the root of
the page or a small store outside React read with
`useSyncExternalStore`, is the architecture's decision. If it is a store
outside React, the rules of popnei_web hold: it is read with
`useSyncExternalStore`, never with `useState` and an effect that
subscribes; `subscribe` has the same identity on every call; a selector
returns a part of the state as it is, or a primitive, since one that
builds a new object on each call makes React render, call it again, and
stop with "The result of getSnapshot should be cached".

### Changes come from events

A change is made in the event handler of the user's action, `onChange`
of the control of a locus, `onPress` of the re-roll:

- **Never from the render**, which React may run several times, or throw
  away.
- **Never from an effect that watches a value**, "when the sex changes,
  reset the O locus". The handler that changed the sex makes the whole
  change, as one update, so that the screen never shows a male with two
  alleles at O for a frame.
- **One action of the user is one change**, so that the status region
  announces one new cat and not three.

## Effects

An effect is for synchronizing with something outside React: code that
must run because the component is on the screen. Almost nothing here is
that, since the genetics and the plan of the drawing are functions
called in the render. react.dev's page "You Might Not Need an Effect" is
the reference; its cases, as they appear here:

- **A value derived from props or state** is calculated in the render,
  not copied into state by an effect. The copy is one render late, and
  the two can disagree.
- **Resetting the state of a component when what it shows changes**, the
  steps that were open when a new cat is drawn, is done with a `key`,
  `<Steps key={genotypeKey} … />`, which makes React treat it as a new
  component with fresh state.
- **What an action of the user causes** goes in its event handler, not in
  an effect that watches the state it changed.
- **A subscription to something outside React**, a store, a media query,
  the address, is `useSyncExternalStore`.

What is left: moving the focus, writing into the status region, the
`<html lang>` and the title of the page when the language changes.

- **Every effect has the cleanup that undoes it, and doing it twice is
  harmless.** In development React mounts every component twice, the
  setups, the cleanups, the setups again; that is StrictMode, on in the
  entry of each page on purpose, since it shows at once an effect whose
  cleanup does not undo its setup. The answer to a double mount is never
  to make an effect "run once"; it is a cleanup that leaves nothing
  behind.
- **The effect lists what it reads**, and the lint checks it.

### Moving focus

The one place focus is moved by hand is a control that has the focus and
leaves the page by itself, not by the user's press of it: the focus goes
with it to the `<body>`, the next Tab starts from the top of the page,
and a screen reader says nothing. So such a control gives the focus,
when it had it, to the page's heading, which has `tabIndex={-1}` (the
review of work package 5 of popnei_web's plan no-undo, 10 October 2026).
React Aria moves the focus for dialogs, menus and popovers, and returns
it when they close.

A button whose action can change while it has the focus is keyed by what
it does, so that React draws a new element and the focus goes to the
heading; with no key, popnei_web's React kept the button, changed its
label, and Enter did what the user had not chosen (12 October 2026).

## Lists and keys

- **The key of an item is its identity in the data**: the id of the
  locus, the kind of the step, the name and sex of a class of offspring.
  React uses the key to know which item is which between two renders;
  with the index as key, removing the second item of three gives the
  third the state, the open disclosure, the focus, of the second.
- The index is a key only for a list that never reorders, never filters
  and whose items have no state, the kittens of one litter among them.
  A key made in the render, `Math.random()` or `crypto.randomUUID()`,
  makes every item new on every render and loses its state and its focus.
- The collections of React Aria, `Select`, `RadioGroup`, `Tabs`, take
  `id` on each item, and use it as the value of a selection: the id of
  the allele, never its position.

## Widgets: React Aria, wrapped once

Every interactive widget is a component of React Aria, wrapped with our
styles in `src/ui/widgets/`. A hand-made widget, a `<div onClick>` as a
button, a select built of divs, is not written: getting its roles, its
keyboard, its focus, its announcements and its behaviour on touch right
takes the testing with screen readers that Adobe does and we cannot. A
native element is fine where it is the whole widget: `<a>` for a link to
another application.

- **One wrapper per widget**, `src/ui/widgets/RadioGroup.tsx` with
  `RadioGroup.module.css`, which the screens import instead of
  `react-aria-components`. The look is in one place, and so is the
  adaptation to a new version of React Aria.
- **The wrapper takes a `label`, required, of the type the formatter
  gives**, `Message` (`i18n.md`), so that a field without a label is a
  type error, and a label written as a literal string is one too. The
  label is visible; `aria-label` alone is for a widget whose purpose is
  shown by something else.
- **The wrapper takes the props the screens need, not all of React
  Aria's**, and no `className`: where a widget sits is decided by the
  layout of its parent (`css.md`), not by styles passed into it.
- **Controlled**: `value` and `onChange`, from the state of the
  application; never `defaultValue`, which would keep a second copy of
  the value inside the widget.

What each one is for here, to be confirmed by the screen specs:

| need | React Aria | notes |
|---|---|---|
| the alleles of a locus, two to six | `RadioGroup` with `Radio` | every allele in sight, which teaches that a locus has several; arrows move between them; the symbol drawn by `AlleleSymbol` |
| the two alleles of a genotype | two `RadioGroup`s, or a `Select` per allele where there are many | a choice of the screen spec |
| the sex, female, male, XXY | `RadioGroup` | |
| a preset, a breed or a teaching cross | the browser's own `<select>`, which is the whole widget; a `Menu` when it is an action | React Aria's `Select` cost 21.2 KB gzipped of the builder's 200 (`docs/specs/ui/breed-menu.md`, decision 6) |
| another cat of the same genotype | `Button`, "Another cat", which draws a new seed | |
| what a step of the explanation adds | `Disclosure`, `DisclosurePanel` | |
| the help of a locus, a card | `DialogTrigger` with a `Popover` or a `Modal` and a `Heading slot="title"` | focus goes in and comes back; Escape closes |
| the language, the theme | `ToggleButtonGroup`, or links when the language is in the address | each language named in its own |
| the export | `MenuTrigger` with `Menu`: SVG, PNG | |

The status badge of a locus is text, not a widget.

### Announcements

A screen reader reads what has focus. What changes elsewhere, the cat
drawn again after a change of an allele, is heard only through a live
region.

- **One status region in the shell**, `<div role="status">`, present from
  the first render and empty; what is announced is written into it. A
  region added at the moment of the change is not announced by every
  screen reader, which is why it exists before. Everything a page
  announces goes through it, the error bar's "Copied" too; no component
  draws a `role="status"` of its own: the error bar had one beside the
  page's, and the builder's flows had to step around it (the review of
  the builder, 1 December 2026).
- **A change of the cat announces its new name**, "Chocolate silver
  classic tabby", in the page's language, and not the steps of the
  explanation, which would talk over the control the user is on; the
  steps are there to be read when the user moves to them.
- `role="alert"` is kept for what interrupts, which here is only the bar
  of an error of the application (below).

### Keyboard shortcuts

None in the first version: each one is a key that some screen reader or
browser also wants.

## Errors

- **An error boundary around each screen of an application**, a small
  class component in `src/ui/shell/ErrorBoundary.tsx`. It catches what
  throws while rendering and shows, in place of what failed, its heading
  alone; the error goes to the bar at the top of the page, below. The
  rest of the page keeps working. Without one, an error in any component
  empties the whole page.
- **An error that nothing else shows**, one thrown in an event handler
  or in a promise whose rejection nothing handles, reaches no error
  boundary. The entry of each page listens to the window's `error` and
  `unhandledrejection` events and shows the error in a bar at the top of
  the page, which says that the application met an error of its own and
  what to do, reload the page, with a button that copies the details for
  a report; it is `role="alert"`, and stays until it is closed. Its
  words are entries of `shell.json`, in both languages. popnei_web's
  owner decided this bar on 25 September 2026, against a short
  "Something went wrong" that leaves nothing to report, and against the
  console, which a user does not open.
- The entry of the page passes `onUncaughtError` and `onCaughtError` to
  `createRoot`, which give the error to the bar; there is no server to
  send them to.

## Performance

- **Nothing costly runs in a component** without a measure.
  `reactionNorm`, `phenotype` and the plan of a cat are expected to take well under a millisecond;
  the offspring of a large cross, drawn 10⁵ times, are not, and are
  measured on the built site in each engine before a screen calls them
  in a render (`designing` skill, "The page frozen").
- **State that changes fast lives low.** The point under the mouse, a
  hover over a kitten, is state of the smallest component that shows it.
- **A cat drawn again changes attributes**, the custom properties and the
  groups shown, and is not unmounted and mounted again, which would lose
  the focus inside it and cost a new parse of the artwork.

## The layout of the files

```
src/ui/
  shell/                    the header, the switch of language and theme,
                            the status region, the error bar, ErrorBoundary.tsx
  widgets/                  RadioGroup.tsx RadioGroup.module.css Select.tsx …
  text/                     formatMessage, AlleleSymbol, GenotypeText
  cat/                      Cat.tsx, which draws a plan of src/render
src/apps/builder/
  main.tsx                  the entry of builder.html
  BuilderApp.tsx            the root: the state of the application
  LocusControl.tsx          a part used by this application alone
  LocusControl.module.css
```

- One component per file, named as the file, exported by name.
- A part used by one application stays in its folder; it moves to
  `src/ui` only when a second application needs it.
- The styles of a component are in the CSS Module of the same name
  beside it (`css.md`).
- The page structure: `<header>`, with the links to the other
  applications in a `<nav>`, and the screen in `<main>` with one `<h1>`,
  each part an `<h2>`, so that a screen reader can move by headings.

## Accessibility review

What a reviewer checks on every change of a screen is the
`accessibility` section of `.claude/skills/code-review/categories.md`.
The writer of a screen does one thing more: a screen reader is tried on
each new widget and each new screen, VoiceOver on macOS with Safari at
least, since that is where most bugs of ARIA show, in both languages.
The automatic check, axe in the Playwright tests, is in `testing.md`; it
finds what a machine can see, a missing name, a low contrast, and not
whether the order, the names and the announcements make sense.

## When this file is wrong

No screen existed when it was written, on 1 December 2026. The first
piece will try the state of the application, the wrappers, the status
region and the cat. What proves wrong there is corrected here, with what
showed it.

## Sources

- The react.md of popnei_web,
  `/Users/jose/devel/popnei_web/.claude/skills/coding/react.md`.
- react.dev: "You Might Not Need an Effect", "Synchronizing with Effects",
  `useSyncExternalStore`, `<StrictMode>`, "Rules of React",
  "Preserving and Resetting State", "Rendering Lists"; "React Compiler
  v1.0", 7 October 2025.
- React Aria, react-aria.adobe.com: "Styling", "RadioGroup", "Quality"
  (the screen readers it is tested with).
- WCAG 2.2, w3.org/TR/WCAG22, and WAI-ARIA Authoring Practices, "Live
  regions".
