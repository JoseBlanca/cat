/**
 * The outcome of a function that can fail with good code, a data file a
 * hand edit broke or a link that names an allele no locus has: the value,
 * or the error that says why there is none (`typescript.md`, "Errors").
 * `E` is a union of the ways the function fails, each a `kind` with its
 * facts.
 */
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

/** A success holding `value`. */
export function ok<T>(value: T): { readonly ok: true; readonly value: T } {
  return { ok: true, value };
}

/** A failure holding `error`. */
export function fail<E>(error: E): { readonly ok: false; readonly error: E } {
  return { ok: false, error };
}
