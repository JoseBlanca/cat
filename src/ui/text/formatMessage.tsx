/**
 * The formatter of the messages of `src/data/i18n` (i18n.md, "The
 * formatter"): a message is a string with placeholders, `{name}`, and a
 * few tags, which it turns into React nodes and into plain text. The
 * nodes are what the page shows; the text is what an attribute, a
 * `<title>` or an announcement needs, where markup cannot go.
 *
 * The tags are `<gene>`, a gene symbol in italics; `<sup>`, a
 * superscript; `<em>`, emphasis; and `<en>`, a term kept in English on a
 * Spanish page, drawn with `lang="en"` so that a screen reader says it in
 * English. Any other tag, an attribute, a placeholder with no value or a
 * tag not closed is a defect, which the test of the texts finds first.
 * Nothing is ever written into the page as HTML.
 *
 * A technical word is named by a term placeholder, `{term:stopCodon}` or
 * `{term:stopCodon:plural}` (`docs/specs/data/glossary.md`), which the
 * formatter fills from the terms of the glossary: the word, a button that
 * opens its definition and its link to Wikipedia.
 */
import { Fragment, type ReactNode } from "react";
import type { Language } from "../language.ts";

/** An entry of a file of texts: the message in each language. */
export interface Entry {
  /** The message in Spanish. */
  readonly es: string;
  /** The message in English. */
  readonly en: string;
}

/** A message made for the page: what it shows, and the same as plain text. */
export interface Message {
  /** The nodes the page draws, with the tags and the notation. */
  readonly node: ReactNode;
  /** The same words with no markup: a superscript run into its letters, "cs". */
  readonly text: string;
}

/** The values of the placeholders of a message: a message, or a plain text. */
export type MessageValues = Readonly<Record<string, Message | string>>;

/**
 * The terms of the glossary in a language (`glossary.md`, section 1): the
 * words of the term `id`, its plural when `plural`, as the page draws
 * them, a button that opens the term's popover, and as plain text.
 */
export interface Terms {
  readonly term: (id: string, plural: boolean) => Message;
}

/** The tags a message may hold (i18n.md). */
const TAGS = ["gene", "sup", "em", "en"] as const;

type Tag = (typeof TAGS)[number];

/** Whether a name is one of the tags. */
function isTag(name: string): name is Tag {
  return TAGS.some((tag) => tag === name);
}

/** A part of a message as it is parsed: a run of text, a placeholder, or a tag with its parts. */
type Part =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "placeholder"; readonly name: string }
  | { readonly kind: "term"; readonly id: string; readonly plural: boolean }
  | { readonly kind: "tag"; readonly tag: Tag; readonly parts: Part[] };

/**
 * A mark of a message: a tag that opens or closes, a placeholder, or a
 * brace or a `<` left alone, which is a defect. A `>` that closes no tag
 * is text, as in the HGVS notation's "G>A".
 */
const MARK = /<[^>]*>|\{[^{}]*\}|[{}<]/g;

/**
 * The parts of a message. Throws a defect on a tag other than the four,
 * a tag with an attribute, a placeholder that is not `{name}`, or a tag
 * not closed or closed out of turn.
 */
function parse(message: string): Part[] {
  const root: Part[] = [];
  const open: { tag: Tag; parts: Part[] }[] = [];
  let current = root;
  let last = 0;
  for (const match of message.matchAll(MARK)) {
    const mark = match[0];
    if (match.index > last) {
      current.push({ kind: "text", text: message.slice(last, match.index) });
    }
    last = match.index + mark.length;
    const placeholder = /^\{(\w+)\}$/.exec(mark);
    if (placeholder?.[1] !== undefined) {
      current.push({ kind: "placeholder", name: placeholder[1] });
      continue;
    }
    const term = /^\{term:(\w+)(:plural)?\}$/.exec(mark);
    if (term?.[1] !== undefined) {
      current.push({
        kind: "term",
        id: term[1],
        plural: term[2] !== undefined,
      });
      continue;
    }
    const tag = /^<(\/?)(\w+)>$/.exec(mark);
    const name = tag?.[2];
    if (tag === null || name === undefined || !isTag(name)) {
      throw new Error(
        `cat_coat defect: the message "${message}" holds the mark ${mark}, which the formatter does not read.`,
      );
    }
    if (tag[1] === "") {
      const parts: Part[] = [];
      current.push({ kind: "tag", tag: name, parts });
      open.push({ tag: name, parts });
      current = parts;
      continue;
    }
    const closed = open.pop();
    if (closed?.tag !== name) {
      throw new Error(
        `cat_coat defect: the message "${message}" closes <${name}> out of turn.`,
      );
    }
    current = open.at(-1)?.parts ?? root;
  }
  if (open.length > 0) {
    throw new Error(
      `cat_coat defect: the message "${message}" leaves a tag open.`,
    );
  }
  if (last < message.length) {
    current.push({ kind: "text", text: message.slice(last) });
  }
  return root;
}

/** The value of a placeholder; a defect when the message's caller gave none. */
function valueOf(values: MessageValues, name: string): Message {
  const value = Object.hasOwn(values, name) ? values[name] : undefined;
  if (value === undefined) {
    throw new Error(`cat_coat defect: no value for the placeholder {${name}}.`);
  }
  return typeof value === "string" ? { node: value, text: value } : value;
}

/** The node of a tag around its children. */
function tagNode(tag: Tag, key: number, children: ReactNode): ReactNode {
  switch (tag) {
    case "gene":
      return <i key={key}>{children}</i>;
    case "sup":
      return <sup key={key}>{children}</sup>;
    case "em":
      return <em key={key}>{children}</em>;
    case "en":
      return (
        <span key={key} lang="en">
          {children}
        </span>
      );
  }
}

/** U+2060, a character of no width that forbids a line break beside it. */
const WORD_JOINER = "\u2060";

/** A text that starts with punctuation, which must not begin a line. */
const PUNCTUATION = /^[^\s\p{L}\p{N}]/u;

/** The nodes and the text of a list of parts. */
function build(
  parts: readonly Part[],
  values: MessageValues,
  terms: Terms | null,
): Message {
  const nodes: ReactNode[] = [];
  let text = "";
  parts.forEach((part, index) => {
    switch (part.kind) {
      case "text":
        // After a term, a word joiner keeps the punctuation that follows
        // on the term's line: the term is a button, after which the
        // browser would otherwise break, and ": desde ahí…" began a line
        // (page.md, section 13).
        nodes.push(
          parts[index - 1]?.kind === "term" && PUNCTUATION.test(part.text)
            ? `${WORD_JOINER}${part.text}`
            : part.text,
        );
        text += part.text;
        return;
      case "placeholder": {
        const value = valueOf(values, part.name);
        nodes.push(<Fragment key={index}>{value.node}</Fragment>);
        text += value.text;
        return;
      }
      case "term": {
        if (terms === null) {
          throw new Error(
            `cat_coat defect: the term {term:${part.id}} is formatted with no glossary.`,
          );
        }
        const words = terms.term(part.id, part.plural);
        nodes.push(<Fragment key={index}>{words.node}</Fragment>);
        text += words.text;
        return;
      }
      case "tag": {
        const inner = build(part.parts, values, terms);
        nodes.push(tagNode(part.tag, index, inner.node));
        text += inner.text;
        return;
      }
    }
  });
  return { node: nodes, text };
}

/**
 * The message of `entry` in `language`, its placeholders filled from
 * `values`: a value that is a message, an allele drawn by `AlleleSymbol`
 * among them, keeps its nodes. Its terms are filled from `terms`, the
 * glossary. Throws a defect on a mark the formatter does not read, on a
 * placeholder with no value, and on a term with no glossary.
 */
export function formatMessage(
  entry: Entry,
  language: Language,
  values: MessageValues = {},
  terms: Terms | null = null,
): Message {
  return build(parse(entry[language]), values, terms);
}

/** A message of plain text alone, a number written for the page among them. */
export function plainMessage(text: string): Message {
  return { node: text, text };
}

/** Several messages one after the other, with `separator` between them. */
export function joinMessages(
  messages: readonly Message[],
  separator: string,
): Message {
  return {
    node: messages.map((message, index) => (
      <Fragment key={index}>
        {index > 0 && separator}
        {message.node}
      </Fragment>
    )),
    text: messages.map((message) => message.text).join(separator),
  };
}
