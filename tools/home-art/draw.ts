/**
 * The drawing of one picture, run inside Chromium by `make.ts`: it
 * composes the picture as one SVG, the cats with their plans applied
 * as `src/ui/cat/Cat.tsx` applies them, draws it on a canvas, and
 * encodes the canvas as WebP with the browser's own encoder.
 *
 * Playwright sends `drawPicture` to the page as its source text, so it
 * uses nothing from outside its own body: the helpers are inside it.
 */
import type { CatPlan } from "../../src/render/planCat.ts";

/** A cat of a picture: an artwork, its plan, and the box it is drawn in. */
export interface PictureCat {
  readonly kind: "cat";
  /** The markup of the artwork, `assets/cat/cat.svg` or the first cat. */
  readonly artwork: string;
  /** The plan of the drawing, from `planCat`. */
  readonly plan: CatPlan;
  /** The part of the artwork's own coordinates that is drawn: x, y, width, height. */
  readonly crop: readonly [number, number, number, number];
  /** The box in the picture: x, y, width, height. */
  readonly box: readonly [number, number, number, number];
  /** Whether the cat is drawn mirrored, facing the other way. */
  readonly mirrored: boolean;
}

/** Markup of the picture's own, the helices, the arrow, the ×, in its coordinates. */
export interface PictureMarkup {
  readonly kind: "markup";
  readonly markup: string;
}

/** What a picture holds, drawn in this order, the first at the bottom. */
export type PicturePart = PictureCat | PictureMarkup;

/** A picture to draw. */
export interface Picture {
  /** The width and the height in pixels, which are also its coordinates. */
  readonly size: readonly [number, number];
  readonly parts: readonly PicturePart[];
  /** The quality of the WebP encoder, from 0 to 1; 1 is lossless in Chromium. */
  readonly quality: number;
}

/** The picture encoded as WebP, as a `data:` URL. */
export async function drawPicture(picture: Picture): Promise<string> {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const [width, height] = picture.size;

  /** A copy of an artwork whose ids, and the references to them, end in `suffix`. */
  function suffixed(artwork: string, suffix: string): SVGSVGElement {
    const parsed = new DOMParser().parseFromString(artwork, "image/svg+xml");
    const svg = parsed.documentElement;
    if (!(svg instanceof SVGSVGElement)) {
      throw new Error("an artwork did not parse as an <svg>");
    }
    for (const element of [svg, ...svg.querySelectorAll("*")]) {
      for (const attribute of element.attributes) {
        if (attribute.name === "id") {
          attribute.value += suffix;
        } else if (attribute.value.includes("url(#")) {
          attribute.value = attribute.value.replace(
            /url\(#([^)]+)\)/g,
            (_, id: string) => `url(#${id}${suffix})`,
          );
        } else if (
          (attribute.localName === "href" || attribute.name === "xlink:href") &&
          attribute.value.startsWith("#")
        ) {
          attribute.value += suffix;
        }
      }
    }
    for (const title of svg.querySelectorAll("title")) {
      title.remove();
    }
    return svg;
  }

  /** The element of a cat with the artwork's id `id`, if the artwork has one. */
  function part(svg: SVGSVGElement, id: string, suffix: string): Element {
    const found = svg.querySelector(`[id="${id}${suffix}"]`);
    if (found === null) {
      throw new Error(`the artwork has no #${id}`);
    }
    return found;
  }

  function show(element: Element, shown: boolean): void {
    if (shown) {
      element.removeAttribute("display");
    } else {
      element.setAttribute("display", "none");
    }
  }

  /** A cat drawn from its plan, in its box of the picture. */
  function cat(spec: PictureCat, suffix: string): Element {
    const svg = suffixed(spec.artwork, suffix);
    const { plan } = spec;
    for (const [property, value] of Object.entries(plan.properties)) {
      svg.style.setProperty(property, value);
    }
    // The first cat draws paw pads, which the present cat does not; they
    // take the colour of the nose leather, the plan's colour for the skin.
    svg.style.setProperty("--pads", plan.properties["--nose"]);
    for (const [layer, shown] of Object.entries(plan.shown)) {
      show(part(svg, layer, suffix), shown);
    }
    if (plan.pattern !== null) {
      part(svg, "use-pattern", suffix).setAttribute(
        "href",
        `#${plan.pattern}${suffix}`,
      );
    }
    if (plan.tortiePattern !== null) {
      part(svg, "use-tortie-pattern", suffix).setAttribute(
        "href",
        `#${plan.tortiePattern}${suffix}`,
      );
    }
    part(svg, "coat", suffix).setAttribute(
      "clip-path",
      `url(#silhouette-${plan.hair}${suffix})`,
    );
    show(part(svg, "outline-short", suffix), plan.hair === "short");
    show(part(svg, "outline-long", suffix), plan.hair === "long");
    part(svg, "tortie-blobs", suffix).replaceChildren(
      ...plan.tortieBlobs.map((d) => {
        const blob = document.createElementNS(SVG_NS, "path");
        blob.setAttribute("d", d);
        return blob;
      }),
    );
    if (plan.white !== null) {
      if (plan.white.kind === "graded") {
        part(svg, "white-threshold-func", suffix).setAttribute(
          "intercept",
          plan.white.intercept,
        );
        part(svg, "white-noise", suffix).setAttribute(
          "seed",
          String(plan.white.noiseSeed),
        );
      }
      const mask = plan.white.kind === "graded" ? "mask-white" : "mask-gloves";
      part(svg, "layer-white", suffix).setAttribute(
        "mask",
        `url(#${mask}${suffix})`,
      );
    }
    // No floor shadow: its faint, soft edge costs the transparency of a
    // picture about half a kilobyte, and the panel holds the cat without it.
    show(part(svg, "shadow", suffix), false);
    const [x, y, w, h] = spec.box;
    svg.setAttribute("viewBox", spec.crop.join(" "));
    svg.setAttribute("width", String(w));
    svg.setAttribute("height", String(h));
    svg.removeAttribute("id");
    if (!spec.mirrored) {
      svg.setAttribute("x", String(x));
      svg.setAttribute("y", String(y));
      return svg;
    }
    const group = document.createElementNS(SVG_NS, "g");
    group.setAttribute(
      "transform",
      `translate(${String(x + w)} ${String(y)}) scale(-1 1)`,
    );
    group.append(svg);
    return group;
  }

  const root = document.createElementNS(SVG_NS, "svg");
  root.setAttribute("xmlns", SVG_NS);
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  root.setAttribute("viewBox", `0 0 ${String(width)} ${String(height)}`);
  picture.parts.forEach((spec, index) => {
    if (spec.kind === "cat") {
      root.append(cat(spec, `-c${String(index)}`));
    } else {
      const parsed = new DOMParser().parseFromString(
        `<g xmlns="${SVG_NS}">${spec.markup}</g>`,
        "image/svg+xml",
      );
      root.append(document.importNode(parsed.documentElement, true));
    }
  });

  const markup = new XMLSerializer().serializeToString(root);
  const url = URL.createObjectURL(
    new Blob([markup], { type: "image/svg+xml" }),
  );
  try {
    const image = new Image(width, height);
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (context === null) {
      throw new Error("the canvas gave no 2D context");
    }
    context.drawImage(image, 0, 0, width, height);
    const webp = canvas.toDataURL("image/webp", picture.quality);
    if (!webp.startsWith("data:image/webp")) {
      throw new Error("the browser did not encode the canvas as WebP");
    }
    return webp;
  } finally {
    URL.revokeObjectURL(url);
  }
}
