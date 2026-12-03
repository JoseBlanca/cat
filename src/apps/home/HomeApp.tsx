import type { ReactElement } from "react";
import home from "../../data/i18n/home.json";
import shell from "../../data/i18n/shell.json";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import {
  builderHref,
  crossHref,
  genesIndexHref,
  inferHref,
} from "../../ui/siteLinks.ts";
import styles from "./HomeApp.module.css";
import { CatCrossCat, GenesAndCat, ThreeHelices } from "./HomePictures.tsx";
import builderCat from "./pictures/builder.webp";
import crossCats from "./pictures/cross.webp";
import inferCat from "./pictures/infer.webp";

/** The props of the home page. */
interface HomeAppProps {
  /** The language the page is shown in. */
  readonly language: Language;
}

/** What a card shows: its picture, its heading, its line, and where it goes. */
interface CardProps {
  readonly picture: ReactElement;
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
  return (
    <li className={classOf(styles, "card")}>
      <div className={classOf(styles, "panel")}>{picture}</div>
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
 * language, and a card for the builder, the finder, the crosses and the
 * gene pages.
 */
export function HomeApp({ language }: HomeAppProps): ReactElement {
  return (
    <main className={classOf(styles, "main")}>
      {/* Focusable, so that Close of the error bar can give it the focus. */}
      <h1 tabIndex={-1}>{shell["site.name"][language]}</h1>
      <ul className={classOf(styles, "cards")}>
        <Card
          picture={<GenesAndCat cat={builderCat} order="genesFirst" />}
          title={home["home.builder.title"][language]}
          about={home["home.builder.about"][language]}
          href={builderHref(language)}
        />
        <Card
          picture={<GenesAndCat cat={inferCat} order="catFirst" />}
          title={home["home.infer.title"][language]}
          about={home["home.infer.about"][language]}
          href={inferHref(language)}
        />
        <Card
          picture={<CatCrossCat cats={crossCats} />}
          title={home["home.cross.title"][language]}
          about={home["home.cross.about"][language]}
          href={crossHref(language)}
        />
        <Card
          picture={<ThreeHelices />}
          title={home["home.genes.title"][language]}
          about={home["home.genes.about"][language]}
          href={genesIndexHref(language)}
        />
      </ul>
    </main>
  );
}
