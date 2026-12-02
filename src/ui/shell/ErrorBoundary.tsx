/**
 * The error boundary around each screen of an application (react.md,
 * "Errors"): it catches what throws while React draws the screen, and
 * draws in its place the screen's `<h1>` alone, in a `<main>`, so that
 * the rest of the page keeps working. It has no words of its own: React
 * gives the error to `onCaughtError` of the root (`defectsRootOptions`),
 * and the error bar says what happened.
 *
 * A class, since React has no function form of a boundary.
 */
import { Component, type ReactNode } from "react";

/** What the boundary is drawn with. */
export interface ErrorBoundaryProps {
  /** The words of the screen's `<h1>`, drawn alone when the screen fails. */
  readonly heading: string;
  /** The screen. */
  readonly children: ReactNode;
  /**
   * What is drawn in place of a part of a page that failed, a section
   * with its heading or a cat's empty place, so that the rest of the
   * page stays; the screen's `<h1>` in a `<main>` when absent.
   */
  readonly fallback?: ReactNode;
}

/** What the boundary remembers. */
interface ErrorBoundaryState {
  /** Something under the boundary threw while it was drawn. */
  readonly failed: boolean;
}

/** The boundary of a screen. */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = { failed: false };

  /** The state after a component under the boundary threw. */
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  /** The screen, or its heading alone once it has failed. */
  override render(): ReactNode {
    if (this.state.failed && this.props.fallback !== undefined) {
      return this.props.fallback;
    }
    if (this.state.failed) {
      // In a <main>, since the screen's own <main> is gone with it and the
      // page keeps its main landmark, which a screen reader jumps to. The
      // heading is focusable, so that Close of the error bar can give it
      // the focus.
      return (
        <main>
          <h1 tabIndex={-1}>{this.props.heading}</h1>
        </main>
      );
    }
    return this.props.children;
  }
}
