/**
 * The size of the pictures of the home page's cards
 * (`docs/specs/apps/home/cards.md`, sections 3 and 5): each WebP file of
 * `pictures/` at most 16 KB and 520 pixels wide, and the two the page
 * shows, the builder's cat and the cross's, at most 30 KB together, so
 * that the page's first load stays under 125 KB. The pictures hold the
 * cats alone; the page draws the helices, the arrows and the ×. A kilobyte
 * is 1,000 bytes, as Vite's report of the build counts it. The pictures
 * are made by `npm run art:home`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const FOLDER = join(import.meta.dirname, "pictures");

/** The largest a picture may be, in bytes. */
const MAX_BYTES = 16_000;

/** The largest the three pictures shown may be together, in bytes. */
const MAX_SHOWN_BYTES = 30_000;

/**
 * The widest a picture may be, in pixels: twice the 260 CSS pixels the
 * page shows a drawing at most, the cross's two cats nearly all of it.
 */
const MAX_WIDTH = 520;

/** The pictures the home page shows; the finder's is shown with its card. */
const SHOWN = ["builder.webp", "cross.webp"];

/** Every picture the piece makes. */
const ALL = ["builder.webp", "infer.webp", "cross.webp"];

/** The bytes of a picture. */
function bytesOf(name: string): Buffer {
  return readFileSync(join(FOLDER, name));
}

/**
 * The width in pixels of a WebP file, read from its first chunk: VP8X
 * for a picture with transparency, VP8 for a lossy one, VP8L for one
 * without loss (the WebP container specification, RFC 9649).
 */
function webpWidth(bytes: Buffer): number {
  if (
    bytes.toString("ascii", 0, 4) !== "RIFF" ||
    bytes.toString("ascii", 8, 12) !== "WEBP"
  ) {
    throw new Error("not a WebP file");
  }
  const chunk = bytes.toString("ascii", 12, 16);
  switch (chunk) {
    case "VP8X":
      return bytes.readUIntLE(24, 3) + 1;
    case "VP8 ":
      return bytes.readUInt16LE(26) & 0x3fff;
    case "VP8L":
      return (bytes.readUInt16LE(21) & 0x3fff) + 1;
    default:
      throw new Error(`a WebP file whose first chunk is ${chunk}`);
  }
}

describe("the pictures of the home page's cards", () => {
  test("are the three the piece makes, and nothing else", () => {
    expect(readdirSync(FOLDER).sort()).toEqual([...ALL].sort());
  });

  test.each(ALL)("%s is a WebP file of at most 16 KB", (name) => {
    expect(bytesOf(name).length).toBeLessThanOrEqual(MAX_BYTES);
  });

  test.each(ALL)("%s is at most 520 pixels wide", (name) => {
    const width = webpWidth(bytesOf(name));
    expect(width).toBeGreaterThan(0);
    expect(width).toBeLessThanOrEqual(MAX_WIDTH);
  });

  test("the pictures shown are at most 30 KB together", () => {
    const total = SHOWN.reduce((sum, name) => sum + bytesOf(name).length, 0);
    expect(total).toBeLessThanOrEqual(MAX_SHOWN_BYTES);
  });
});
