import type { ReactElement } from "react";
import shell from "../../data/i18n/shell.json";
import type { Language } from "../../ui/language.ts";

/** The props of the home page. */
interface HomeAppProps {
  /** The language the page is shown in. */
  readonly language: Language;
}

/**
 * The home page of the site, at /cat_coat/: for now, the site's name in the
 * page's language. The links to the applications come with them.
 */
export function HomeApp({ language }: HomeAppProps): ReactElement {
  return (
    <main>
      {/* Focusable, so that Close of the error bar can give it the focus. */}
      <h1 tabIndex={-1}>{shell["site.name"][language]}</h1>
    </main>
  );
}
