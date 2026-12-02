import { defineConfig, devices } from "@playwright/test";
import {
  PAGES_PORT,
  PAGES_SITE,
  PREVIEW_PORT,
  PREVIEW_SITE,
  RUNNING,
} from "./e2e/sites.ts";

// A server already running, such as `npm run dev` or the deployed site;
// otherwise the built site under vite preview, at the base path it has on
// GitHub Pages (testing.md, "Against the built site"), and the same build
// under a static server that answers a missing file with the site's 404,
// as GitHub Pages does (e2e/sites.ts).
const running = RUNNING;
const preview = PREVIEW_SITE;
const ci = process.env["CI"] !== undefined;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  // A test that passed only on its retry is a defect to find, so on CI it
  // fails the run, and the site is not deployed.
  failOnFlakyTests: ci,
  reporter: ci ? [["html", { open: "never" }], ["github"]] : "list",
  use: {
    baseURL: running ?? preview,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // No field rather than `webServer: undefined`, which
  // exactOptionalPropertyTypes refuses. The run starts its own server and
  // refuses one already on the port: each worktree builds its own dist/,
  // and a server left by another would be tested in its place.
  ...(running === undefined && {
    webServer: [
      {
        command: `npm run preview -- --port ${String(PREVIEW_PORT)} --strictPort`,
        url: preview,
        reuseExistingServer: false,
      },
      {
        command: `node e2e/pagesServer.ts ${String(PAGES_PORT)}`,
        url: PAGES_SITE,
        reuseExistingServer: false,
      },
    ],
  }),
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: /screens\.spec\.ts/,
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testIgnore: /screens\.spec\.ts/,
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testIgnore: /screens\.spec\.ts/,
    },
    {
      name: "screens",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /screens\.spec\.ts/,
    },
  ],
});
