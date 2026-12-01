/**
 * The class of a CSS Module by its name (css.md, "CSS Modules"). Vite
 * types a module as an object of any name, so a misspelt class would
 * compile and leave the element with no style; this throws a defect
 * instead, on the first drawing of the component.
 */
export function classOf(
  styles: Readonly<Record<string, string>>,
  name: string,
): string {
  const found = styles[name];
  if (found === undefined) {
    throw new Error(`cat_coat defect: its CSS Module has no class .${name}.`);
  }
  return found;
}
