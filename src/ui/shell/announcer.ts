/**
 * What a page announces to a screen reader without moving the focus, the
 * builder's "The cat changed." among them (react.md, "Announcements";
 * `docs/specs/apps/builder/screen.md`, section 5). The entry of each page
 * makes one, and the shell draws it in its status region, present and
 * empty from the first moment. A screen sends its words here from the
 * handler of the user's action, one announcement per action.
 */

/** The last announcement, and how many there were, so that a repeat is told apart. */
export interface Announcement {
  /** The words, in the page's language; "" before the first. */
  readonly text: string;
  /** How many announcements were made; the region redraws on each. */
  readonly count: number;
}

/** The announcements of a page, made once by its entry. */
export interface Announcer {
  /**
   * The last announcement, the same object until the next. A property
   * made once, as `subscribe` is, for `useSyncExternalStore`.
   */
  readonly getState: () => Announcement;
  /**
   * Calls `listener` after every announcement; returns the function that
   * stops it. A property made once, so that React keeps it between renders.
   */
  readonly subscribe: (listener: () => void) => () => void;
  /** Says `text`, words already in the page's language. */
  announce(text: string): void;
  /**
   * Adds `text` after the words of the last announcement, made by the same
   * action of the user, so that the action is still one announcement: the
   * genotype editor's note after the page's "The cat changed.". Before any
   * announcement, says `text` alone.
   */
  append(text: string): void;
}

/** Makes the announcer of a page, with nothing said yet. */
export function createAnnouncer(): Announcer {
  let state: Announcement = { text: "", count: 0 };
  const listeners = new Set<() => void>();
  function tell(): void {
    for (const listener of [...listeners]) {
      listener();
    }
  }
  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    announce(text) {
      state = { text, count: state.count + 1 };
      tell();
    },
    append(text) {
      state =
        state.count === 0
          ? { text, count: 1 }
          : { text: `${state.text} ${text}`, count: state.count };
      tell();
    },
  };
}
