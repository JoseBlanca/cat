import { type ReactElement, useState } from "react";
import home from "../../data/i18n/home.json";
import shell from "../../data/i18n/shell.json";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { builderHref, crossHref, genesIndexHref } from "../../ui/siteLinks.ts";
import styles from "./HomeApp.module.css";
import builderPicture from "./pictures/builder.webp";
import crossPicture from "./pictures/cross.webp";
import genesPicture from "./pictures/genes.webp";

/** The props of the home page. */
interface HomeAppProps {
  /** The language the page is shown in. */
  readonly language: Language;
}

/** The size in pixels of every picture of `pictures/`, made by `npm run art:home`. */
const PICTURE_WIDTH = 400;
const PICTURE_HEIGHT = 240;

/** What a card shows: its picture, its heading, its line, and where it goes. */
interface CardProps {
  readonly picture: string;
  readonly title: string;
  readonly about: string;
  readonly href: string;
}

/**
 * A card of the home page (`docs/specs/apps/home/cards.md`, section 1):
 * a decorative picture on its light panel, a heading of the second level
 * whose link covers the whole card, and the line that says what a user
 * does there.
 */
function Card({ picture, title, about, href }: CardProps): ReactElement {
  // A picture that fails to load is hidden, so that the panel stays
  // empty and no browser draws its sign of a broken image there.
  const [failed, setFailed] = useState(false);
  return (
    <li className={classOf(styles, "card")}>
      <div className={classOf(styles, "panel")}>
        <img
          className={classOf(styles, "picture")}
          src={picture}
          hidden={failed}
          onError={() => {
            setFailed(true);
          }}
          width={PICTURE_WIDTH}
          height={PICTURE_HEIGHT}
          // Decorative: the heading and the line say it all, so a
          // screen reader skips it (WCAG 2.2, 1.1.1). Between braces,
          // since the lint refuses a word written in an alt.
          alt={""}
        />
      </div>
      <h2 className={classOf(styles, "title")}>
        <a className={classOf(styles, "link")} href={href}>
          {title}
        </a>
      </h2>
      <p>{about}</p>
    </li>
  );
}

/**
 * The home page of the site, at /cat/: the site's name in the page's
 * language, and a card for the builder, the crosses and the gene pages.
 */
export function HomeApp({ language }: HomeAppProps): ReactElement {
  return (
    <main className={classOf(styles, "main")}>
      {/* Focusable, so that Close of the error bar can give it the focus. */}
      <h1 tabIndex={-1}>{shell["site.name"][language]}</h1>
      <ul className={classOf(styles, "cards")}>
        <Card
          picture={builderPicture}
          title={home["home.builder.title"][language]}
          about={home["home.builder.about"][language]}
          href={builderHref(language)}
        />
        <Card
          picture={crossPicture}
          title={home["home.cross.title"][language]}
          about={home["home.cross.about"][language]}
          href={crossHref(language)}
        />
        <Card
          picture={genesPicture}
          title={home["home.genes.title"][language]}
          about={home["home.genes.about"][language]}
          href={genesIndexHref(language)}
        />
      </ul>
    </main>
  );
}
