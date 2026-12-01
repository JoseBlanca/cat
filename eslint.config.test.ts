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
