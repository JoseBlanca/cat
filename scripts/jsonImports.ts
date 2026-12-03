/**
 * Lets a script run by Node import the core's data files as Vite does,
 * `import lociJson from "../data/loci.json"`, with no import attribute:
 * Node refuses a JSON module without `with { type: "json" }`, which the
 * core does not write, since Vite needs none. A resolve hook gives every
 * `.json` module the attribute. Loaded before the script, with
 * `node --import ./scripts/jsonImports.ts`.
 */

import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    const resolved = nextResolve(specifier, context);
    return resolved.url.endsWith(".json")
      ? {
          ...resolved,
          importAttributes: { ...context.importAttributes, type: "json" },
        }
      : resolved;
  },
});
