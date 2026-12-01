# Testing

How cat_coat is tested: which kind of test covers which part of the
code, how Vitest and Playwright are set up, how a session sees the
screens it changed, how the site is checked and deployed, and what the
tests must show before the work is called done. `SKILL.md`, beside this
file, is the hub, and its list of checks runs the commands given here.
The rules of popnei's coding skill hold here as they are written there:
the test comes first and fails on its assertion before the change, its
numbers are literals from a reference, and a check that could not be run
is reported as not run.

Written on 1 December 2026, before any code, from popnei_web's
testing.md, which was revised over two months of use. It is revised
again after the first piece, when the commands have run for real here.

## Which test covers what

Most of the tests are on `src/core` and the data, few on the screens. A
wrong dominance in the core names a cat wrongly in every screen that
shows it, and nothing on the screen looks wrong to a student. A test of
the core is a plain function called in node, runs in milliseconds, and
says exactly what broke. A test in a browser takes seconds, depends on
timing, and when it fails says only that something on the path broke.

| part | tool | environment | what it checks |
|---|---|---|---|
| `src/core` | Vitest | node | the model, the chain, the names, the crosses, the fractions, the generator; examples from the domain spec and the research, and properties (`core.md`, "Testing the core") |
| `src/data` | Vitest | node | every data file read and checked, the references between them, both languages of every text, the sources (`core.md`, `i18n.md`) |
| `src/render`, the plan | Vitest | node | the groups shown, the values of the colours, the masks from a seed (`render.md`) |
| `src/render`, the markup | Vitest | jsdom, if taken | ids unique between two cats, the export with no `var(` |
| `src/ui/tokens.css` | Vitest | node | the contrast of the pairs of tokens, and the two dark blocks alike (`css.md`) |
| `src/ui`, `src/apps` | Playwright | browser | the screens, as part of the flows of the use cases |
| the whole site | Playwright | Chromium, Firefox, WebKit | a few flows from start to end, in both languages, axe on each state, the cat drawn and exported, and the same seed giving the same cat in the three engines |

### The core: examples, and properties

The core has no DOM and no React, so its tests are like the cargo tests
of popnei: build a value, call the function, compare with a literal. The
literals come from outside the code: the rows of the naming table of the
domain spec, the EMS codes of the research, the fractions of a cross
worked by hand in the spec of the piece. A test that computes its
expectation with the code under test checks nothing.

Some of what the core promises holds for every genotype, not for one
example, and is tested as a property: every genotype gets exactly one
name in every registry, `reactionNorm` never throws, the fractions of a cross
sum to 1, a stream gives the same values for the same seed and label.
The v1 loci give about a million autosomal genotypes, times the sexes
and the genotypes at O; whether they are all enumerated in a test, or
sampled, is decided by measuring the enumeration first: a suite that
takes minutes is run less often. Sampled, the pairs of loci that the
chain makes interact, KIT with TYR, A with O and I, are still enumerated
whole.

A property is sampled with fast-check, the property-based testing
library of JavaScript, the one Hypothesis is to pytest, if the owner
takes it, as popnei_web's did on 24 September 2026: it draws the inputs,
and when a property fails it shrinks the input to the smallest one that
still fails and prints the seed that reproduces it. It is a development
dependency, so nothing of it reaches the site, used plainly,
`fc.assert(fc.property(...))` inside a Vitest `test`.

A property does not replace the literals. The first values of the
generator for seed 1 are asserted as literals too, so that a change of
the generator is a failing test and a decision, and not a silent change
of every cat shown for a seed.

### The screens: by Playwright, without Testing Library

A screen is built in small pieces and changes after the owner tries each
one (the `building` skill). A test of every state of a screen that is
still changing is rewritten at every change, and works against trying
the screen early. So while a screen is being built, its tests are one or
two flows for each use case it serves, that walk the path the use case
gives, with axe on the states they pass through. The flows of each state
are added once the owner has accepted the screen. The core, the data and
the plan of the drawing are tested in full from the start, since a
mistake there teaches something false that no screen shows.

The screens are not tested one component at a time. The logic lives in
the core, and a screen reads it, so a test of a component alone would
check little that a flow does not. Testing Library,
`@testing-library/react`, runs components in jsdom, which is not a
browser: the focus, the pointer and the keyboard that React Aria handles
are emulated there, and a test can pass on a screen that does not work
in a real browser. It is also three packages more.

So the screens are tested in the flows of Playwright, in the three real
engines. The rule that makes Testing Library good is kept there: an
element is found as a user finds it, by its role and its name,
`page.getByRole("radio", { name: "cs" })`, `page.getByRole("button", {
name: "Another cat" })`, and never by a CSS class or a test id. Such a
locator is itself a check of accessibility: a control that a screen
reader cannot name cannot be found by the test either. A flow that runs
in both languages takes its names from the data files, not from literals
written twice.

## Vitest

Vitest runs the tests that need no browser. It is part of the Vite world,
reads the same configuration as the build, and runs TypeScript with no
step of its own.

Its configuration is in `vite.config.ts`, in a `test` section, and not in
a file of its own: the tests see the same plugins and the same paths as
the build, and the owner has one file to open. It has one project, as
Vitest calls a group of tests with its own environment, in node, and a
second in jsdom for two components shared by the applications whose
markup a flow cannot check well: the cat (ids unique between two cats)
and the genotype editor (no two toggles named alike between two
editors, `docs/specs/ui/genotype-editor.md`). A
project written inline does not take the plugins and the options of the
file unless it says `extends: true`.

```ts
// the `test` field of the defineConfig of vite.config.ts, in configs.md
test: {
  projects: [
    {
      extends: true,
      test: {
        name: "node",
        include: [
          "src/core/**/*.test.ts",
          "src/data/**/*.test.ts",
          "src/render/**/*.test.ts",
          "src/ui/**/*.test.ts",
          "eslint.config.test.ts",
        ],
        environment: "node",
      },
    },
  ],
},
```

- A test file is beside the file it tests and ends in `.test.ts`:
  `src/core/reactionNorm.test.ts`; the test of the lint's rules is beside
  `eslint.config.js` (`configs.md`). Playwright's files end in `.spec.ts` and
  live in `e2e/`. The `include` names `src/` and `.test.ts` because
  Vitest by default also picks up `.spec.ts` files, and would try to run
  the Playwright tests.
- `describe`, `test` and `expect` are imported from `vitest` in each file,
  and `globals` stays off, so that a reader sees where every name comes
  from.
- The name of a test says the behaviour and its outcome, in words:
  `test("a male red and a black female give tortoiseshell daughters and black sons")`.
- A fraction is compared exactly, `toEqual({ num: 9, den: 16 })`. A float
  that our code computes, a colour mixed, is compared with `toBeCloseTo`
  or a tolerance written with its reason, never with `toBe`.

The scripts in `package.json`:

| script | command | what it is for |
|---|---|---|
| `test` | `vitest run` | every Vitest test, once; the check before done |
| `test:watch` | `vitest` | for the owner at a terminal: reruns the tests of what changed on every save |

A session always runs `npm test`, never `npx vitest` alone, because in a
terminal plain `vitest` does not end: it waits for changes.

Coverage is not measured, as in popnei_web: a percentage rewards a test
that runs a line without asserting anything about it, and the rule that
matters, that each test can fail, is not one a percentage sees.

## Playwright

Playwright drives real browsers from a test written in TypeScript. It
runs Chromium, Firefox and WebKit, the engines of Chrome and Edge, of
Firefox and of Safari. The WebKit of Playwright is built from the same
engine as Safari but is not Safari itself; a problem found only in Safari
on an iPad is out of its reach.

### Against the built site

The flows run against the site as GitHub Pages will serve it: built by
`vite build` into `dist/`, and served by `vite preview` under the same
base path, `/cat_coat/`. The development server does things the built
site does not, it serves the sources one by one and rewrites them on the
fly, so a flow that passes against it can still fail on the real site;
an asset of the artwork or a path that forgot the base are the usual
cases.

```ts
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

const running = process.env.BASE_URL; // a server already running, or the deployed site
const preview = "http://localhost:4173/cat_coat/";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  failOnFlakyTests: !!process.env.CI,
  reporter: process.env.CI ? [["html", { open: "never" }], ["github"]] : "list",
  use: {
    baseURL: running ?? preview,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: running
    ? undefined
    : {
        command: "npm run preview -- --port 4173 --strictPort",
        url: preview,
        reuseExistingServer: false,
      },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /screens\.spec\.ts/ },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: /screens\.spec\.ts/ },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: /screens\.spec\.ts/ },
    { name: "screens", use: { ...devices["Desktop Chrome"] }, testMatch: /screens\.spec\.ts/ },
  ],
});
```

- A run starts its own preview server, `reuseExistingServer: false`, and
  stops at once, saying that the address is already used, when another
  server holds port 4173. Each worktree builds its own `dist/`, and in
  popnei_web a run that took over a server left by another tree tested
  that tree's build in silence (11 October 2026). The server on the port
  is stopped first, or the run given `BASE_URL` to test it on purpose.
- A page is opened with a path relative to the base and with no leading
  slash, `page.goto("builder.html")`. With a leading slash,
  `"/builder.html"`, the base path is dropped and the test opens a page
  that does not exist on GitHub Pages.
- The browsers are installed once per machine with
  `npx playwright install`, a download of several hundred MB, and again
  when Playwright is upgraded.

The scripts:

| script | command |
|---|---|
| `test:e2e` | `npm run build && playwright test --project=chromium --project=firefox --project=webkit` |
| `screens` | `npm run build && playwright test --project=screens` |

On the owner's Mac, Playwright 1.63.0 could not launch Firefox in
popnei_web (September 2026), so `test:e2e` failed there before its first
test. If that still holds, the check is run locally in the other two
engines, `npm run build && npx playwright test --project=chromium
--project=webkit`, Firefox runs on GitHub, and the report says so.

What differs on GitHub's runners, as popnei_web found: the fonts are
Ubuntu's, DejaVu Sans for `system-ui`, wider than the Mac's, so a label
that fits one line on the Mac may take two there, and the Spanish one
more often. A flow that asserts that a text fits measures whether it
fits and asserts only then; popnei_web's deploy failed from 9 to 13
October 2026 on flows that assumed it.

### The same cat in every engine

The promise that the same seed gives the same cat (`core.md`, "The
seeded generator") is tested where it can break, in the engines: a flow
opens a cat of a fixed genotype and seed, a tortoiseshell with white, in
each of the three, reads the path data of its patches and of the edge of
its white from the page, and compares them with the literals that the
plan gives in node.

### Writing a flow without sleeps

- An assertion waits for what it expects: `await
  expect(page.getByRole("heading", { name: "Calico" })).toBeVisible()`
  retries until it is there or the timeout passes. A fixed wait,
  `page.waitForTimeout(2000)`, is never used: it is too short on a slow
  machine and wastes time on a fast one, and it is where flaky tests come
  from.
- Each test starts from a fresh page, and none depends on another having
  run before it.
- Each key or action is checked alone, from a state where it would do
  something. A flow that guards against a defect is seen to fail with the
  defect put back; in popnei_web, five keys pressed in a row passed with
  the defect present, since one key did what another was meant not to
  (10 October 2026).
- What is proven in the core is not proven again here. That B/b D/d ×
  B/b D/d gives 9:3:3:1 is shown by the core's tests; the flow checks
  that the screen shows the classes and their fractions.
- A test that failed and passed on its retry is reported by Playwright as
  flaky. That is a defect to find, not a pass, and on CI
  `failOnFlakyTests` makes it fail the run.

When a flow fails, Playwright keeps a trace, a recording of the test with
the page at every step, its console and its network, and a screenshot.
A session reads the error, the screenshot and the console lines from
`test-results/`.

### Accessibility, with axe

axe, from Deque, is the usual automatic checker of accessibility, and
`@axe-core/playwright` runs it inside a Playwright test, if the owner
takes it, as popnei_web's did. It finds what can be found in the page
without a person: a control with no name, text whose contrast is too
low, an image with no text, a page with no language. It does not find
whether the order of the Tab key makes sense, or whether a step of the
explanation says what happened.

A fixture, `e2e/axe.ts`, builds the checker once with the rules of WCAG
2.2 at levels A and AA, and each flow runs it at every state it reaches,
in both languages, and expects no violations. A rule is excluded only on
one element and with the reason in a comment. axe does not finish while
Playwright's clock holds the page still (`page.clock.pauseAt`), as
popnei_web found on 12 October 2026; it runs with the clock going.

## Seeing the screens

The owner cannot tell from the code whether a screen is right, and
neither can a reviewer of the code, so looking at the screen is part of
the verification.

### The screens, as pictures

`e2e/screens.spec.ts` is not a test of anything; it is a script that
takes the applications through their states and writes a PNG of each into
`screens/`, which git ignores. One file per state, language and theme,
named for them, `builder-calico-es-light.png`,
`builder-white-en-dark.png`, since a screen breaks on its own in the
other language, where the words are longer, and in the dark theme. A
session that changed a screen runs `npm run screens`, opens the PNGs of
the states it changed and looks at them itself, and then gives the owner
the paths of those files to look at. It says what each picture should
show, so the owner knows what to check: the stripes hidden under the
white, the points darker than the body.

A state added to a screen is a state added to `screens.spec.ts`, in the
same change.

### The running application, during development

`npm run dev` starts Vite's development server at
`http://localhost:5173/cat_coat/`, which updates the page in the browser
on every save. A person at the browser uses it directly.

A session has no browser to look at, so it starts the server in the
background, waits until `curl -s -o /dev/null -w "%{http_code}"` on that
address gives 200, and runs the screens against it with no build:
`BASE_URL=http://localhost:5173/cat_coat/ npx playwright test
--project=screens`. It stops the server when it is done. For a quick
look at one state, a Playwright test of its own in `e2e/scratch.spec.ts`,
never committed, can open the page, act, and save one screenshot.

### Visual regression: later

Comparing every screenshot with one approved before,
`expect(page).toHaveScreenshot()`, is not adopted in the first version,
for popnei_web's two reasons: the screens will change on purpose almost
every day at first, so the pictures would be approved again rather than
read; and the pictures differ between the owner's Mac and the Linux of
GitHub's runners. The cat is the first candidate once it is stable,
since a layer out of place is exactly what a picture shows and a test of
the plan does not.

## Before the work is called done

For the testing part of the hub's list:

1. The test came first and failed on its assertion before the change. For
   a screen that is a flow, or a step of one, that fails because the
   control or the text is not there yet.
2. `npm test` passes.
3. `npm run test:e2e` passes in the three engines, with axe finding
   nothing. It runs for every change to the code or the data, not only to
   the screens: the core and the data reach the screens, and the build is
   checked by it as well.
4. When a screen changed, `npm run screens` was run, and the session
   looked at the PNGs of the states that changed, in both languages and
   both themes, before the owner tries the screen.
5. The output of each command is reported. A test that passed only on a
   retry is reported as flaky. A browser that is not installed, or a
   layer that does not exist yet, is reported as not run, not as passed.

## Continuous integration and deployment

A workflow, `.github/workflows/ci.yml`, written with the scaffold. On
every push and pull request:

- **check**: `npm ci`, the format, the types, the lint, and `npm test`.
- **full**: `npm ci` and `npm run test:full`, `reactionNorm` on every
  genotype of the v1 loci with the properties of the chain's spec
  (`scripts/full-run.ts`), with a time limit of 15 minutes; a few
  minutes on a runner, too long for `npm test`, which samples them.
- **e2e**: one job for each engine, each installing its browser alone
  with `npx playwright install --with-deps <engine>`, building the site
  and running its flows; the HTML report and `test-results/` uploaded as
  an artifact after every run not cancelled, kept 14 days, so that the
  traces can be read. When an engine's job grows past its time limit,
  its tests are split with `--shard`, as popnei_web's were.

On a push to `main`, when all of them passed:

- **deploy**: `npm ci`, `npm run build`, then `actions/configure-pages`,
  `actions/upload-pages-artifact` with `dist/`, and
  `actions/deploy-pages`, with the permissions `contents: read`,
  `pages: write` and `id-token: write`, as Vite's guide to GitHub Pages
  gives them. popnei_web's job used `actions/checkout@v7`,
  `actions/setup-node@v7` with node 24, `actions/configure-pages@v6`,
  `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5`, the
  major versions of 24 September 2026; the scaffold checks for newer.

The repository's Pages are set to deploy from GitHub Actions, once, in
its settings, by the owner. The site is then served at
`https://jblanca.net/cat_coat/`, since the owner's user site,
`joseblanca.github.io`, has the custom domain `jblanca.net`, and a
project site of the same account is served under it at the name of its
repository; GitHub's own address, `https://joseblanca.github.io/cat_coat/`,
answers with a redirect there. That is how popnei_web's first deploy
reached `https://jblanca.net/popnei_web/` on 24 September 2026, which
its report recorded, and the redirect was seen again on 1 December 2026.
So the repository has no `CNAME` file of its own, which would ask GitHub
for a domain of its own; and a rename of the repository changes the
address and the base of `vite.config.ts` together.

After the first deploy, and after a deploy that changed how the site is
built: the flows run against the deployed site, `BASE_URL=https://jblanca.net/cat_coat/
npx playwright test --project=chromium --project=webkit`, and `curl -sI`
on GitHub's address shows the 301 to `jblanca.net`.

The workflow has one `concurrency` group for each branch, with
`cancel-in-progress: false`, as GitHub's starter workflow for Pages: the
runs of a branch go one at a time in the order of the pushes, so an older
run whose e2e finishes later cannot publish over a newer one. Each job
has a `timeout-minutes`, 30 for e2e (20 until 1 December 2026), 15 for full and 10 for the others, so that a
browser that hangs stops the run instead of holding a runner for six
hours.

A push to `main` is a deploy, and is made only on the owner's order
(`CLAUDE.md`).

## The dependencies of the tests

All are development dependencies, none reaches the site.

| package | for | decision |
|---|---|---|
| `vitest` | the tests without a browser | taken by the owner on 1 December 2026 |
| `@playwright/test` | the tests in the three browsers | taken by the owner on 1 December 2026 |
| `fast-check` | the property tests of the core | proposed; taken in popnei_web |
| `jsdom` | the tests of the markup of the cat | proposed, when those tests are written |
| `@axe-core/playwright` | the checks of accessibility, by Deque | proposed; taken in popnei_web |

Not taken, for the reasons above: happy-dom, `@testing-library/react`
with `user-event` and `jest-dom`, coverage, and tools of visual
regression for now.

## When this file is wrong

No code existed when it was written. The configuration above is to be
tried on the first piece: a command that is not the right one, a timeout
that proves too short, a rule of axe that proves wrong for React Aria,
is corrected here with what showed it.

## Sources

- The testing.md of popnei_web,
  `/Users/jose/devel/popnei_web/.claude/skills/coding/testing.md`, and its
  report of the first deploy, `docs/plans/site.report.md` there.
- Vitest, projects: https://vitest.dev/guide/projects
- Playwright, best practices: https://playwright.dev/docs/best-practices
- Playwright, web server: https://playwright.dev/docs/test-webserver
- Playwright, accessibility testing with axe: https://playwright.dev/docs/accessibility-testing
- Playwright, continuous integration: https://playwright.dev/docs/ci-intro
- fast-check: https://fast-check.dev/docs/introduction/
- Vite, deploying a static site, GitHub Pages: https://vite.dev/guide/static-deploy
- GitHub Docs, "About custom domains and GitHub Pages": a custom domain
  of a user site applies to the project sites of that account.
