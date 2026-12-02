/**
 * The geometry the tests use to measure a tortoiseshell's patches: the
 * field of the patches as a grid of points, a blob's path flattened to a
 * polygon, and the share of the field the blobs cover. Used by the tests
 * of `planCat` and of the gene pages' cats; no page imports it.
 */
import type { FieldEllipse } from "../palette.ts";

/** A point of the drawing's `viewBox`. */
export type Point = readonly [number, number];

/** The points of a grid of 4 units that fall inside the patch field. */
export function gridOfField(field: readonly FieldEllipse[]): Point[] {
  const points: Point[] = [];
  for (let x = 0; x <= 520; x += 4) {
    for (let y = 0; y <= 420; y += 4) {
      const inside = field.some(
        ({ cx, cy, rx, ry }) =>
          ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
      );
      if (inside) points.push([x, y]);
    }
  }
  return points;
}

/** A blob's path flattened to a polygon, sixteen points per Bézier. */
export function polygon(path: string): Point[] {
  const numbers = (path.match(/-?\d+(?:\.\d+)?/gu) ?? []).map(Number);
  const pairs: Point[] = [];
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    const x = numbers[index];
    const y = numbers[index + 1];
    if (x === undefined || y === undefined) throw new Error("odd path");
    pairs.push([x, y]);
  }
  const [start, ...rest] = pairs;
  if (start === undefined) throw new Error("empty path");
  const out: Point[] = [];
  let from = start;
  for (let index = 0; index + 1 < rest.length; index += 2) {
    const control = rest[index];
    const to = rest[index + 1];
    if (control === undefined || to === undefined) throw new Error("bad path");
    for (let step = 0; step < 16; step += 1) {
      const t = step / 16;
      const u = 1 - t;
      out.push([
        u * u * from[0] + 2 * u * t * control[0] + t * t * to[0],
        u * u * from[1] + 2 * u * t * control[1] + t * t * to[1],
      ]);
    }
    from = to;
  }
  return out;
}

/** Whether a point is inside a polygon, by the even-odd rule. */
export function inside([x, y]: Point, shape: readonly Point[]): boolean {
  let result = false;
  let previous = shape.at(-1);
  for (const current of shape) {
    if (previous === undefined) break;
    const [x1, y1] = current;
    const [x0, y0] = previous;
    if (y1 > y !== y0 > y && x < ((x0 - x1) * (y - y1)) / (y0 - y1) + x1) {
      result = !result;
    }
    previous = current;
  }
  return result;
}

/** The share of the field's grid that falls in at least one blob. */
export function coverage(
  blobs: readonly Point[][],
  field: readonly Point[],
): number {
  // A point is tested against a blob only inside the blob's bounding box.
  const boxes = blobs.map((blob) => ({
    blob,
    left: Math.min(...blob.map(([x]) => x)),
    right: Math.max(...blob.map(([x]) => x)),
    top: Math.min(...blob.map(([, y]) => y)),
    bottom: Math.max(...blob.map(([, y]) => y)),
  }));
  const covered = field.filter(([x, y]) =>
    boxes.some(
      ({ blob, left, right, top, bottom }) =>
        x >= left &&
        x <= right &&
        y >= top &&
        y <= bottom &&
        inside([x, y], blob),
    ),
  ).length;
  return covered / field.length;
}
