/**
 * An announcement made after a pause, for a control whose every change
 * is an action: on Windows and Linux each arrow key on a closed select
 * chooses the next option, and a screen-reader user browsing the breed
 * menu would hear one announcement per breed. The page changes at once;
 * only the words wait, and the last of a run is said once.
 */
import type { Announcer } from "./announcer.ts";

/** Announcements said after a pause, the latest replacing any pending. */
export interface DelayedAnnouncer {
  /** Says `text` after the pause, unless another comes first. */
  announce(text: string): void;
  /** Drops the pending announcement, before another is said at once. */
  cancel(): void;
}

/** Announcements through `announcer`, each said `delayMs` after the last request. */
export function delayedAnnouncer(
  announcer: Announcer,
  delayMs: number,
): DelayedAnnouncer {
  let pending: ReturnType<typeof setTimeout> | null = null;
  const cancel = (): void => {
    if (pending !== null) clearTimeout(pending);
    pending = null;
  };
  return {
    announce(text) {
      cancel();
      pending = setTimeout(() => {
        pending = null;
        announcer.announce(text);
      }, delayMs);
    },
    cancel,
  };
}
