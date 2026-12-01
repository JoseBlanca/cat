/**
 * The rewrites of the page's address, its query parameters, as
 * docs/architecture.md, section 8, gives them: each replaces the current
 * entry of the history (`replaceState`), so that the back button leaves
 * the page instead of stepping through every change; they are throttled
 * to at most one every 300 ms, since Safari refuses more than 100 in 30
 * seconds with an error; and a rewrite that fails is caught, leaving the
 * address as it was. Every rewrite of a page goes through one writer, so
 * that the language and, later, the builder's cat share the throttle.
 */

/** The least time between two rewrites of the address, in milliseconds. */
export const ADDRESS_REWRITE_INTERVAL_MS = 300;

/** The writer of a page's address, made once by its entry. */
export interface AddressWriter {
  /**
   * Sets the parameter `name` of the address to `value`: at once when the
   * last rewrite was at least 300 ms ago, otherwise when those 300 ms have
   * passed, with every parameter set in between.
   */
  setParameter(name: string, value: string): void;
}

/**
 * Makes the writer of the address of `target`, the page's window unless a
 * test gives another.
 */
export function createAddressWriter(target: Window = window): AddressWriter {
  const pending = new Map<string, string>();
  let lastRewrite = Number.NEGATIVE_INFINITY;
  let timer: ReturnType<typeof setTimeout> | null = null;

  function rewrite(): void {
    timer = null;
    lastRewrite = Date.now();
    try {
      const address = new URL(target.location.href);
      for (const [name, value] of pending) {
        address.searchParams.set(name, value);
      }
      target.history.replaceState(target.history.state, "", address);
      pending.clear();
    } catch {
      // Safari past its limit, or a page whose history refuses the
      // address: the address stays as it was, and what the page shows is
      // not changed by it. The parameters are kept for the next rewrite.
    }
  }

  return {
    setParameter(name, value) {
      pending.set(name, value);
      if (timer !== null) {
        return;
      }
      const wait = lastRewrite + ADDRESS_REWRITE_INTERVAL_MS - Date.now();
      if (wait <= 0) {
        rewrite();
      } else {
        timer = setTimeout(rewrite, wait);
      }
    },
  };
}
