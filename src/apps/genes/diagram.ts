/**
 * The placement of the loci in the diagram of the index
 * (`docs/specs/apps/genes/diagram.md`, section 2), read from
 * `src/data/genePages/diagram.json`: the steps of the order of
 * action of research 11.3, each in its lane with its loci in order, and
 * the loci outside that order. The file is checked by `readDiagram`, and
 * its test checks that it names every locus once.
 */
import diagramJson from "../../data/genePages/diagram.json";
import { LOCI, type LocusId } from "../../core/loci.ts";
import type { Result } from "../../core/result.ts";

/**
 * KIT's place, then the groups of the pigment lane, then those of the
 * pattern lane, each lane's in its order of action (research 11.3; the owner, 2 December
 * 2026, diagram.md, amendment).
 */
export const STAGE_IDS = [
  "cells",
  "switch",
  "make",
  "dark",
  "transport",
  "pattern",
  "banding",
] as const;

/** A stage of the order of action. */
export type StageId = (typeof STAGE_IDS)[number];

/** The lanes of the diagram; `both` is KIT's stage, drawn across the two. */
export const LANES = ["both", "pattern", "pigment"] as const;

/** A lane of the diagram. */
export type Lane = (typeof LANES)[number];

/** A stage, with its lane and its loci in order. */
export interface Stage {
  readonly id: StageId;
  readonly lane: Lane;
  readonly loci: readonly LocusId[];
}

/** The placement of the diagram. */
export interface Diagram {
  /** The stages, in the order of action. */
  readonly stages: readonly Stage[];
  /** The loci that have no place in the order, I and L. */
  readonly outside: readonly LocusId[];
}

/** What is wrong with the file, with the value found. */
export interface DiagramError {
  readonly kind: "shape" | "stage" | "lane" | "locus";
  readonly found: string;
}

function isOneOf<T extends string>(
  values: readonly T[],
  value: unknown,
): value is T {
  return values.some((item) => item === value);
}

function lociOf(value: unknown): Result<readonly LocusId[], DiagramError> {
  if (!Array.isArray(value)) {
    return { ok: false, error: { kind: "shape", found: String(value) } };
  }
  const loci: LocusId[] = [];
  for (const item of value) {
    if (!isOneOf(LOCI, item)) {
      return { ok: false, error: { kind: "locus", found: String(item) } };
    }
    loci.push(item);
  }
  return { ok: true, value: loci };
}

/** The placement in a parsed file, or what is wrong with it. */
export function readDiagram(json: unknown): Result<Diagram, DiagramError> {
  if (typeof json !== "object" || json === null) {
    return { ok: false, error: { kind: "shape", found: String(json) } };
  }
  const stagesJson: unknown = Reflect.get(json, "stages");
  if (!Array.isArray(stagesJson)) {
    return { ok: false, error: { kind: "shape", found: "stages" } };
  }
  const stages: Stage[] = [];
  for (const stage of stagesJson) {
    if (typeof stage !== "object" || stage === null) {
      return { ok: false, error: { kind: "shape", found: String(stage) } };
    }
    const id: unknown = Reflect.get(stage, "id");
    const lane: unknown = Reflect.get(stage, "lane");
    if (!isOneOf(STAGE_IDS, id)) {
      return { ok: false, error: { kind: "stage", found: String(id) } };
    }
    if (!isOneOf(LANES, lane)) {
      return { ok: false, error: { kind: "lane", found: String(lane) } };
    }
    const loci = lociOf(Reflect.get(stage, "loci"));
    if (!loci.ok) return loci;
    stages.push({ id, lane, loci: loci.value });
  }
  const outside = lociOf(Reflect.get(json, "outside"));
  if (!outside.ok) return outside;
  return { ok: true, value: { stages, outside: outside.value } };
}

let cached: Diagram | null = null;

/**
 * The placement of the file, read the first time it is asked for, while
 * the page is drawn, so that a refused file reaches the error bar; a
 * refusal is a defect, which the test of the file finds first.
 */
export function diagram(): Diagram {
  if (cached === null) {
    const read = readDiagram(diagramJson);
    if (!read.ok) {
      throw new Error(
        `cat_coat defect: diagram.json was refused: ${JSON.stringify(read.error)}`,
      );
    }
    cached = read.value;
  }
  return cached;
}

/**
 * The lanes in the order the diagram draws and reads them: KIT's stage,
 * then the pigment lane on top, then the pattern lane under it (the
 * owner, 2 December 2026; diagram.md, amendment).
 */
export const LANE_ORDER: readonly Lane[] = ["both", "pigment", "pattern"];

/**
 * The loci in the order of the diagram, the order of reading: the stages
 * lane by lane in `LANE_ORDER`, then those outside the order.
 */
export function diagramOrder(): readonly LocusId[] {
  const { stages, outside } = diagram();
  return [
    ...LANE_ORDER.flatMap((lane) =>
      stages.filter((stage) => stage.lane === lane).flatMap((s) => s.loci),
    ),
    ...outside,
  ];
}
