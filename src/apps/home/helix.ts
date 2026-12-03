/**
 * The geometry of a double helix as the home page draws it
 * (`docs/specs/apps/home/cards.md`, section 1, "The pictures"): two
 * strands that wind round each other upright, and the rungs between
 * them, the base pairs. Pure: numbers in, path data out.
 */

/** A helix: where it stands, its size, and how many rungs it has. */
export interface HelixSpec {
  /** The x of its axis. */
  readonly centre: number;
  /** The y of its top. */
  readonly top: number;
  readonly height: number;
  /** Half its width. */
  readonly radius: number;
  /** How many times the strands wind round each other. */
  readonly turns: number;
  /** How many rungs, spread evenly from the top to the bottom. */
  readonly rungs: number;
}

/** One rung: a horizontal line from one strand to the other. */
export interface Rung {
  readonly x1: number;
  readonly x2: number;
  readonly y: number;
}

/** The parts of a helix, drawn back strand first, then the rungs, then the front strand. */
export interface HelixPaths {
  /** The pieces of the strands that pass behind, as path data. */
  readonly back: string;
  /** The pieces of the strands that pass in front, as path data. */
  readonly front: string;
  /** The rungs, top to bottom. */
  readonly rungs: readonly Rung[];
}

/** The points sampled along each strand. */
const STEPS = 96;

/** A number with two decimals at most, for path data. */
function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/**
 * The strands and the rungs of a helix. A strand is in front while it
 * goes from the left to the right, where the cosine of its phase is
 * positive, and behind on its way back; so each strand is cut where it
 * is farthest out. The rungs sit at the middles of equal slices of the
 * height: with four or six to a turn, none falls where the strands cross.
 */
export function helixPaths(spec: HelixSpec): HelixPaths {
  const { centre, top, height, radius, turns } = spec;
  const phaseAt = (t: number): number => t * turns * 2 * Math.PI;
  const xAt = (t: number, side: number): number =>
    centre + side * radius * Math.sin(phaseAt(t));
  const front: string[] = [];
  const back: string[] = [];
  for (const side of [1, -1]) {
    let piece: string[] = [];
    let inFront: boolean | null = null;
    for (let step = 0; step <= STEPS; step += 1) {
      const t = step / STEPS;
      const point = `${n(xAt(t, side))},${n(top + t * height)}`;
      const nowInFront = side * Math.cos(phaseAt(t)) > 0;
      if (inFront !== null && nowInFront !== inFront) {
        piece.push(point);
        (inFront ? front : back).push(`M${piece.join("L")}`);
        piece = [];
      }
      piece.push(point);
      inFront = nowInFront;
    }
    (inFront === true ? front : back).push(`M${piece.join("L")}`);
  }
  const rungs = Array.from({ length: spec.rungs }, (_, index): Rung => {
    const t = (index + 0.5) / spec.rungs;
    return { x1: xAt(t, 1), x2: xAt(t, -1), y: top + t * height };
  });
  return { back: back.join(""), front: front.join(""), rungs };
}
