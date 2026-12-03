/**
 * The pictures of the home page's cards (`docs/specs/apps/home/cards.md`,
 * section 1, "The pictures"), each one inline SVG of 400 × 240 units on
 * the card's light panel. The cats are fixed images made by
 * `npm run art:home` (`pictures/`); the helices, the arrow and the × are
 * drawn here, coloured by the tokens of `tokens.css`, which stay the
 * same in both themes, since the panel does.
 *
 * The pictures are decorative: the heading and the line of a card say
 * everything a user needs, so each SVG is hidden from screen readers and
 * has no title (WCAG 2.2, 1.1.1).
 */
import { type ReactElement, type ReactNode, useState } from "react";
import { classOf } from "../../ui/classOf.ts";
import { type HelixSpec, helixPaths } from "./helix.ts";
import styles from "./HomePictures.module.css";

/** The width and the height of every picture, in the units of its `viewBox`. */
const WIDTH = 400;
const HEIGHT = 240;

/** A colour of a rung, 1 to 4: one of the tokens `--color-art-rung-*`. */
type RungColour = 1 | 2 | 3 | 4;

const RUNG_CLASS: Readonly<Record<RungColour, string>> = {
  1: "rung1",
  2: "rung2",
  3: "rung3",
  4: "rung4",
};

/** The rungs of the helix beside a cat, top to bottom; which is which carries no meaning. */
const CAT_HELIX_RUNGS: readonly RungColour[] = [
  1, 4, 2, 3, 4, 1, 2, 1, 3, 2, 4, 3,
];

/**
 * The rungs of the three helices of the genes card: fewer and thicker,
 * so that one rung reads at 200 pixels. The rung at `CHANGED_RUNG`
 * takes another colour in each helix; the rungs above and below it are
 * of a fourth colour, so that none of the three matches its neighbours.
 */
const GENES_RUNGS: readonly RungColour[] = [1, 3, 4, 1, 4, 2];
const CHANGED_RUNG = 3;
const CHANGED_COLOURS: readonly RungColour[] = [1, 2, 3];

/** The helices top and height, in every picture. */
const HELIX_TOP = 20;
const HELIX_HEIGHT = 200;

/** The decorative SVG of a picture. */
function Picture({
  children,
}: {
  readonly children?: ReactNode;
}): ReactElement {
  return (
    <svg
      className={classOf(styles, "picture")}
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A helix with its rungs coloured, the strand behind first. */
function Helix({
  spec,
  colours,
  stroke,
}: {
  readonly spec: Omit<HelixSpec, "rungs">;
  readonly colours: readonly RungColour[];
  readonly stroke: number;
}): ReactElement {
  const paths = helixPaths({ ...spec, rungs: colours.length });
  return (
    <g>
      <path
        className={classOf(styles, "back")}
        d={paths.back}
        strokeWidth={stroke}
      />
      {paths.rungs.map((rung, index) => (
        <line
          // The rungs never change order: the index is their identity.
          key={index}
          className={classOf(styles, RUNG_CLASS[colours[index] ?? 1])}
          x1={rung.x1}
          x2={rung.x2}
          y1={rung.y}
          y2={rung.y}
          strokeWidth={stroke}
        />
      ))}
      <path
        className={classOf(styles, "line")}
        d={paths.front}
        strokeWidth={stroke + 1}
      />
    </g>
  );
}

/** An arrow pointing right, from x1 to x2, at the middle of the height. */
function Arrow({
  x1,
  x2,
}: {
  readonly x1: number;
  readonly x2: number;
}): ReactElement {
  const y = HEIGHT / 2;
  const head = 14;
  return (
    <path
      className={classOf(styles, "line")}
      d={`M${String(x1)},${String(y)}H${String(x2 - 4)}M${String(x2 - head)},${String(y - head)}L${String(x2)},${String(y)}L${String(x2 - head)},${String(y + head)}`}
      strokeWidth={6}
    />
  );
}

/** A picture of cats, in its box of the drawing; `onError` when it fails to load. */
function CatImage({
  href,
  x,
  y,
  width,
  height,
  onError,
}: {
  readonly href: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly onError: () => void;
}): ReactElement {
  return (
    <image
      href={href}
      x={x}
      y={y}
      width={width}
      height={height}
      onError={onError}
    />
  );
}

/** The helix beside a cat, with the colours of its rungs. */
function CatHelix({ centre }: { readonly centre: number }): ReactElement {
  return (
    <Helix
      spec={{
        centre,
        top: HELIX_TOP,
        height: HELIX_HEIGHT,
        radius: 26,
        turns: 2,
      }}
      colours={CAT_HELIX_RUNGS}
      stroke={5}
    />
  );
}

/** The box of a sitting cat in the drawing, 189 × 220 units; its picture has 1.3 pixels to the unit (`tools/home-art/make.ts`). */
const CAT_WIDTH = 189;
const CAT_HEIGHT = 220;
const CAT_TOP = (HEIGHT - CAT_HEIGHT) / 2;

/**
 * A helix, an arrow and a cat: from genes to the cat, the builder's
 * card; or the reverse, the cat first, for the finder's card, whose cat
 * is mirrored to face the arrow (`pictures/infer.webp`). When the cat
 * fails to load, the drawing is empty: no helix and no arrow point at a
 * cat that is not there, and no browser draws its sign of a broken
 * image; the panel keeps its size and the card still works.
 */
export function GenesAndCat({
  cat,
  order,
}: {
  /** The address of the picture of the cat. */
  readonly cat: string;
  readonly order: "genesFirst" | "catFirst";
}): ReactElement {
  const [failed, setFailed] = useState(false);
  const fail = (): void => {
    setFailed(true);
  };
  if (failed) {
    return <Picture />;
  }
  if (order === "genesFirst") {
    return (
      <Picture>
        <CatHelix centre={62} />
        <Arrow x1={110} x2={176} />
        <CatImage
          href={cat}
          x={WIDTH - CAT_WIDTH}
          y={CAT_TOP}
          width={CAT_WIDTH}
          height={CAT_HEIGHT}
          onError={fail}
        />
      </Picture>
    );
  }
  return (
    <Picture>
      <CatImage
        href={cat}
        x={0}
        y={CAT_TOP}
        width={CAT_WIDTH}
        height={CAT_HEIGHT}
        onError={fail}
      />
      <Arrow x1={WIDTH - 176} x2={WIDTH - 110} />
      <CatHelix centre={WIDTH - 62} />
    </Picture>
  );
}

/**
 * The cross's two cats, 396 × 204 units in one picture, with a × between
 * them; an empty drawing when the picture fails to load, as above.
 */
export function CatCrossCat({
  cats,
}: {
  /** The address of the picture of the two cats. */
  readonly cats: string;
}): ReactElement {
  const width = 396;
  const height = 204;
  const top = (HEIGHT - height) / 2;
  const x = WIDTH / 2;
  const y = HEIGHT / 2 + 20;
  const r = 11;
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <Picture />;
  }
  return (
    <Picture>
      <CatImage
        href={cats}
        x={(WIDTH - width) / 2}
        y={top}
        width={width}
        height={height}
        onError={() => {
          setFailed(true);
        }}
      />
      <path
        className={classOf(styles, "line")}
        d={`M${String(x - r)},${String(y - r)}L${String(x + r)},${String(y + r)}M${String(x + r)},${String(y - r)}L${String(x - r)},${String(y + r)}`}
        strokeWidth={6}
      />
    </Picture>
  );
}

/**
 * Three helices, the same but for one rung, the base pair, of another
 * colour in each: three alleles of one gene. The differing rungs share a
 * row, with a soft band behind it, a tint darker than the panel, from
 * the outer edge of the first helix to that of the last.
 */
export function ThreeHelices(): ReactElement {
  const bandY =
    HELIX_TOP + ((CHANGED_RUNG + 0.5) / GENES_RUNGS.length) * HELIX_HEIGHT;
  // As high as a rung's slice of the helix, less a little, so that it
  // holds the one row; as wide as the three helices with their strokes.
  const band = 26;
  const radius = 42;
  const stroke = 9;
  const left = WIDTH / 2 - 120 - radius - stroke - 4;
  return (
    <Picture>
      <rect
        className={classOf(styles, "band")}
        x={left}
        y={bandY - band / 2}
        width={WIDTH - 2 * left}
        height={band}
        rx={band / 2}
      />
      {CHANGED_COLOURS.map((changed, index) => (
        <Helix
          key={changed}
          spec={{
            centre: WIDTH / 2 + (index - 1) * 120,
            top: HELIX_TOP,
            height: HELIX_HEIGHT,
            radius,
            turns: 1.5,
          }}
          colours={GENES_RUNGS.map((colour, rung) =>
            rung === CHANGED_RUNG ? changed : colour,
          )}
          stroke={stroke}
        />
      ))}
    </Picture>
  );
}
