/**
 * Where the focus goes when an open popover vanishes with the text that
 * held it (`docs/specs/ui/genotype-editor.md`, section 7, accessibility):
 * the gene panel moves to another locus, or a summary under a row
 * closes. React Aria returns the focus to the term that opened the
 * popover, but that term is gone too, and the focus would fall to the
 * page. So the term tells its host, and the host gives the focus to the
 * element the spec names: the panel's heading, or the row's info button.
 */
import { createContext, type RefObject, useEffect, useRef } from "react";

/** What a popover tells the text that holds it. */
export interface PopoverHost {
  /** The popover's term left the page while its popover was open. */
  readonly lostWhileOpen: () => void;
}

/** The host of the popovers below it; by default, nobody is told. */
export const PopoverHostContext = createContext<PopoverHost>({
  lostWhileOpen: () => undefined,
});

/**
 * A host that, when `shown` changes and an open popover left with what
 * was shown before, gives the focus to `target`.
 *
 * @param target the element that takes the focus: a heading or a button.
 * @param shown what the host shows, the locus or whether it is open;
 *   when it changes, the popovers of what it showed before are gone.
 */
export function usePopoverHost(
  target: RefObject<HTMLElement | null>,
  shown: unknown,
): PopoverHost {
  const lost = useRef(false);
  // Moving the focus is what an effect is for (react.md, "Effects"): it
  // runs after the term's cleanup has said its popover was open.
  useEffect(() => {
    if (lost.current) {
      lost.current = false;
      target.current?.focus();
    }
  }, [shown, target]);
  return {
    lostWhileOpen: () => {
      lost.current = true;
    },
  };
}
