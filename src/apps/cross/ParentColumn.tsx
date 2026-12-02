/**
 * One parent of the cross (`docs/specs/apps/cross/screen.md`, section 1,
 * item 2): its heading, the genotype editor with its sex chromosomes
 * fixed, its own breed menu, and, when it is heterozygous at both KIT
 * and L, the line that says its two chromosomes B1 with the button that
 * swaps the alleles of L between them. The parent's genotype is the
 * page's; the order of its pairs is its phase, and the swap reverses
 * the order of its L pair, which the editor's L row then shows
 * (`docs/designs/cross-simulator.md`, D4).
 */
import { type ReactElement, useId } from "react";
import type { Genotype } from "../../core/genotype.ts";
import type { BreedListing, Preset } from "../../core/presets.ts";
import { classOf } from "../../ui/classOf.ts";
import type { BreedData } from "../../ui/genotype/breedData.ts";
import { BreedMenu } from "../../ui/genotype/BreedMenu.tsx";
import { GenotypeEditor } from "../../ui/genotype/GenotypeEditor.tsx";
import { alleleMessage } from "../../ui/text/AlleleSymbol.tsx";
import type { Message } from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import styles from "./CrossApp.module.css";
import type { CrossWords } from "./crossWords.tsx";

/** Which parent. */
export type ParentRole = "mother" | "father";

/** What a parent's column is drawn with. */
export interface ParentColumnProps {
  readonly role: ParentRole;
  /** The parent's genotype, in the order that is its phase. */
  readonly genotype: Genotype;
  readonly breeds: readonly BreedListing[];
  /** The entry its breed menu shows, and the one applied. */
  readonly shown: string | null;
  readonly applied: Preset | null;
  readonly breedData: BreedData | null;
  readonly breedFailed: boolean;
  /** What the user can do to a parent; the same object on every render. */
  readonly actions: ParentActions;
  readonly words: CrossWords;
}

/**
 * What the user can do to a parent, given once by the page with the same
 * identity on every render, so that a change elsewhere, a new sample,
 * does not draw the two editors again.
 */
export interface ParentActions {
  /** The first focus or press of a breed menu: time to load the breed data. */
  readonly warm: () => void;
  /** An entry of a parent's breed menu, or "No breed" when null. */
  readonly choose: (role: ParentRole, entry: string | null) => void;
  /** A change of a parent's editor: its new genotype, and the new name of the toggle pressed. */
  readonly setGenotype: (
    role: ParentRole,
    next: Genotype,
    pressed: Message,
  ) => void;
  /** A press of the swap of a parent's alleles of L. */
  readonly swap: (role: ParentRole) => void;
}

/** Whether a genotype is heterozygous at both KIT and L, so that its phase matters. */
export function hasPhase(genotype: Genotype): boolean {
  const { KIT, L } = genotype.autosomes;
  return KIT[0] !== KIT[1] && L[0] !== L[1];
}

/** The parent's two chromosomes B1, in a sentence. */
export function phaseWords(genotype: Genotype, words: CrossWords): Message {
  const { KIT, L } = genotype.autosomes;
  return words.say("cross.phase.value", {
    kit1: alleleMessage("KIT", KIT[0]),
    l1: alleleMessage("L", L[0]),
    kit2: alleleMessage("KIT", KIT[1]),
    l2: alleleMessage("L", L[1]),
  });
}

/** The column of one parent. */
export function ParentColumn({
  role,
  genotype,
  breeds,
  shown,
  applied,
  breedData,
  breedFailed,
  actions,
  words,
}: ParentColumnProps): ReactElement {
  const headingId = useId();
  const phaseId = useId();
  const whyId = useId();
  const { say, language } = words;
  const mother = role === "mother";
  return (
    <section aria-labelledby={headingId} className={classOf(styles, "parent")}>
      <h2 id={headingId} className={classOf(styles, "sectionHeading")}>
        {say(mother ? "cross.mother.heading" : "cross.father.heading").node}
      </h2>
      <GenotypeEditor
        value={genotype}
        spare={null}
        complements={[mother ? "XX" : "XY"]}
        instance={{
          name: say(mother ? "cross.mother.editor" : "cross.father.editor"),
          prefix: say(mother ? "cross.mother.prefix" : "cross.father.prefix"),
        }}
        language={language}
        onChange={(...change) => {
          actions.setGenotype(role, change[0], change[2]);
        }}
      />
      {hasPhase(genotype) && (
        <div className={classOf(styles, "phase")}>
          <h3 id={phaseId} className={classOf(styles, "phaseHeading")}>
            {say(mother ? "cross.phase.mother" : "cross.phase.father").node}
          </h3>
          <p>{phaseWords(genotype, words).node}</p>
          <Button
            label={say(
              mother ? "cross.phase.swap.mother" : "cross.phase.swap.father",
            )}
            onPress={() => {
              actions.swap(role);
            }}
            describedBy={whyId}
          />
          <p id={whyId} className={classOf(styles, "muted")}>
            {say("cross.phase.why").node}
          </p>
        </div>
      )}
      <BreedMenu
        breeds={breeds}
        shown={shown}
        applied={applied}
        data={breedData}
        failed={breedFailed}
        onWarm={actions.warm}
        onChoose={(entry) => {
          actions.choose(role, entry);
        }}
        language={language}
        heading={say(mother ? "cross.mother.breed" : "cross.father.breed")}
        hint={say("cross.breed.hint")}
        {...(mother && applied !== null
          ? { note: say("cross.breed.mother") }
          : {})}
      />
    </section>
  );
}
