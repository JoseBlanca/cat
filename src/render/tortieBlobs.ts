/**
 * The tortoiseshell patches: seeded blobs over the body, where the random
 * inactivation of one X put each line of pigment cells
 * (`docs/specs/render/plan-cat.md`, section 3; research, section 1.2, O).
 *
 * Every number is reached from integer draws of the stream
 * `"tortiePatches"` by `+`, `-`, `*` and `/` alone, the unit vectors of the
 * eight directions written as literals, so that every engine writes the
 * same path data for the same seed (`.claude/skills/coding/render.md`,
 * "What is drawn at random").
 */

import { nextBelow, type Seed, type Stream, stream } from "../core/rng.ts";
import type { FieldEllipse, PatchSize } from "./palette.ts";

/** √½, the coordinate of a unit vector at 45°, written out rather than computed. */
const HALF_SQRT_2 = 0.7071067811865476;

/** The unit vectors of the eight vertices of a blob, 45° apart, from 0°. */
const DIRECTIONS: readonly (readonly [number, number])[] = [
  [1, 0],
  [HALF_SQRT_2, HALF_SQRT_2],
  [0, 1],
  [-HALF_SQRT_2, HALF_SQRT_2],
  [-1, 0],
  [-HALF_SQRT_2, -HALF_SQRT_2],
  [0, -1],
  [HALF_SQRT_2, -HALF_SQRT_2],
];

/** The factor of each vertex's distance, in hundredths: drawn in [0.75, 1.25]. */
const MIN_FACTOR = 75;
const FACTOR_STEPS = 51;

/** Coordinates and radii are drawn in tenths of a unit of the `viewBox`. */
const TENTHS = 10;

/** More draws than this for one centre means the field is a defect. */
const MAX_TRIES = 1000;

/**
 * The path data of the blobs of a tortoiseshell for a seed: `size.count`
 * blobs, each with a centre drawn uniformly in the field by rejection, a
 * radius drawn uniformly between the size's smallest and largest, and
 * eight vertices at fixed angles, each at the radius times a factor drawn
 * in [0.75, 1.25]; the path is closed, a quadratic Bézier through the
 * midpoints of the vertices, numbers rounded to a tenth. Throws, a defect,
 * when the field is empty or no centre falls in it in many tries.
 */
export function tortieBlobs(
  seed: Seed,
  size: PatchSize,
  field: readonly FieldEllipse[],
): readonly string[] {
  const s = stream(seed, "tortiePatches");
  const box = boundingBox(field);
  const blobs: string[] = [];
  for (let index = 0; index < size.count; index += 1) {
    const [x, y] = centre(s, field, box);
    const radius =
      size.minRadius * TENTHS +
      nextBelow(s, (size.maxRadius - size.minRadius) * TENTHS + 1);
    const vertices = DIRECTIONS.map(([dx, dy]): [number, number] => {
      const distance = radius * (MIN_FACTOR + nextBelow(s, FACTOR_STEPS));
      return [
        (x + (distance * dx) / 100) / TENTHS,
        (y + (distance * dy) / 100) / TENTHS,
      ];
    });
    blobs.push(blobPath(vertices));
  }
  return blobs;
}

/** The smallest box around the field, in tenths. */
interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

function boundingBox(field: readonly FieldEllipse[]): Box {
  if (field.length === 0) {
    throw new Error("cat_coat defect: the patch field has no ellipse");
  }
  const left = Math.min(...field.map(({ cx, rx }) => cx - rx));
  const right = Math.max(...field.map(({ cx, rx }) => cx + rx));
  const top = Math.min(...field.map(({ cy, ry }) => cy - ry));
  const bottom = Math.max(...field.map(({ cy, ry }) => cy + ry));
  return {
    x: left * TENTHS,
    y: top * TENTHS,
    width: (right - left) * TENTHS,
    height: (bottom - top) * TENTHS,
  };
}

/** A centre in the field, in tenths: points drawn in the box until one falls in an ellipse. */
function centre(
  s: Stream,
  field: readonly FieldEllipse[],
  box: Box,
): readonly [number, number] {
  for (let tries = 0; tries < MAX_TRIES; tries += 1) {
    const x = box.x + nextBelow(s, box.width + 1);
    const y = box.y + nextBelow(s, box.height + 1);
    if (field.some((ellipse) => inEllipse(x, y, ellipse))) return [x, y];
  }
  throw new Error("cat_coat defect: no centre fell in the patch field");
}

/**
 * Whether a point, in tenths, is in an ellipse, in units: dx²·ry² +
 * dy²·rx² ≤ (10·rx·ry)², integers below 2**53 for a field inside the
 * `viewBox`, so exact.
 */
function inEllipse(
  x: number,
  y: number,
  { cx, cy, rx, ry }: FieldEllipse,
): boolean {
  const dx = x - cx * TENTHS;
  const dy = y - cy * TENTHS;
  const scale = TENTHS * rx * ry;
  return dx * dx * ry * ry + dy * dy * rx * rx <= scale * scale;
}

/** A number rounded to a tenth, as text. */
function tenth(value: number): string {
  return String(Math.round(value * TENTHS) / TENTHS);
}

function point([x, y]: readonly [number, number]): string {
  return `${tenth(x)},${tenth(y)}`;
}

/** The closed path through the midpoints of the vertices, each vertex the control of a quadratic Bézier. */
function blobPath(vertices: readonly (readonly [number, number])[]): string {
  const midpoints = vertices.map(([x, y], index): [number, number] => {
    const [nextX, nextY] = at(vertices, (index + 1) % vertices.length);
    return [(x + nextX) / 2, (y + nextY) / 2];
  });
  const segments = vertices.map(
    (vertex, index) => ` Q${point(vertex)} ${point(at(midpoints, index))}`,
  );
  return `M${point(at(midpoints, midpoints.length - 1))}${segments.join("")} Z`;
}

/** The item at an index the code keeps in range; a missing one is a defect. */
function at<T>(list: readonly T[], index: number): T {
  const item = list[index];
  if (item === undefined) {
    throw new Error(`cat_coat defect: no vertex at ${String(index)}`);
  }
  return item;
}
