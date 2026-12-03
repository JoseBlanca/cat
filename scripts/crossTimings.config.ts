/**
 * The configuration of `crossTimings.spec.ts`, the timings of the cross
 * at its cap: the site's Playwright configuration, its servers and its
 * engines, with the timings as its only test. Run by hand (the script
 * says how); never by `npm run test:e2e`, whose tests are in `e2e/`.
 */
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";
import config from "../playwright.config.ts";

/** The root of the repository, where the servers of the site start. */
const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** The site's servers, started from the root, not from this folder. */
const servers = [config.webServer ?? []]
  .flat()
  .map((server) => ({ ...server, cwd: ROOT }));

// eslint-disable-next-line no-restricted-exports -- Playwright reads a configuration from its default export
export default defineConfig({
  ...config,
  testDir: ".",
  ...(servers.length > 0 && { webServer: servers }),
  testMatch: /crossTimings\.spec\.ts/,
  projects: (config.projects ?? []).filter(
    (project) => project.name === "chromium" || project.name === "webkit",
  ),
  workers: 1,
});
