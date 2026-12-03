/** The classes of the page's CSS Module by their names, each checked by `classOf`. */
import { classOf } from "../../ui/classOf.ts";
import styles from "./InferApp.module.css";

/** The classes named, joined with spaces; a defect for a name the module lacks. */
export function classes(...names: readonly string[]): string {
  return names.map((name) => classOf(styles, name)).join(" ");
}
