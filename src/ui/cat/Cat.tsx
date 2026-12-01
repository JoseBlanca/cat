/**
 * The component that draws a cat (`docs/specs/render/plan-cat.md`,
 * section 6; render.md, "On the screen"): it makes its own copy of the
 * artwork, gives every id and every reference to one the cat's suffix,
 * and sets on that copy what the plan gives. A new plan changes
 * attributes on the same copy; the artwork is parsed once per page, and
 * nothing from outside is ever written into its markup.
 *
 * To a screen reader the cat is one picture, `role="img"`, named by a
 * `<title>`, its short name, and described by a `<desc>`, what is drawn,
 * read on demand.
 */
import { type ReactElement, useEffect, useRef } from "react";
import catSvg from "../../../assets/cat/cat.svg?raw";
import { nextCatSuffix } from "../../render/catSuffix.ts";
import {
  CAT_PROPERTIES,
  type CatPlan,
  TOGGLED_LAYERS,
} from "../../render/planCat.ts";
import { classOf } from "../classOf.ts";
import styles from "./Cat.module.css";

/** What a cat is drawn with. */
export interface CatProps {
  /** The plan of the drawing, from `planCat`. */
  readonly plan: CatPlan;
  /** The short name of the cat, in the page's language. */
  readonly name: string;
  /** What is drawn, in plain words, in the page's language. */
  readonly description: string;
}

/** The namespace of SVG, for the elements the component adds. */
const SVG_NS = "http://www.w3.org/2000/svg";

/** The artwork parsed once per page, the template every cat copies. */
let template: SVGSVGElement | null = null;

function artwork(): SVGSVGElement {
  if (template === null) {
    const parsed = new DOMParser().parseFromString(catSvg, "image/svg+xml");
    const root = parsed.documentElement;
    if (!(root instanceof SVGSVGElement)) {
      throw new Error("cat_coat defect: cat.svg did not parse as an <svg>.");
    }
    template = root;
  }
  return template;
}

/** One cat on the page: its copy of the artwork, and its suffix. */
interface DrawnCat {
  readonly svg: SVGSVGElement;
  readonly suffix: string;
  readonly title: SVGTitleElement;
  readonly desc: SVGDescElement;
}

/** A reference to an id inside a `url(#…)`. */
const URL_REFERENCE = /url\(#([^)]+)\)/g;

/**
 * A copy of the artwork for one cat: every id, and every `url(#…)` and
 * `href="#…"` that names one, given the cat's suffix; the artwork's own
 * title replaced by the cat's, with its description; and the root made
 * one picture for a screen reader.
 */
function makeCat(): DrawnCat {
  const suffix = nextCatSuffix();
  const svg = document.importNode(artwork(), true);
  for (const element of [svg, ...svg.querySelectorAll("*")]) {
    for (const attribute of element.attributes) {
      if (attribute.name === "id") {
        attribute.value += suffix;
      } else if (attribute.value.includes("url(#")) {
        attribute.value = attribute.value.replace(
          URL_REFERENCE,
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
  for (const old of svg.querySelectorAll(":scope > title")) {
    old.remove();
  }
  const title = document.createElementNS(SVG_NS, "title");
  title.id = `cat-title${suffix}`;
  const desc = document.createElementNS(SVG_NS, "desc");
  desc.id = `cat-desc${suffix}`;
  svg.prepend(title, desc);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-labelledby", title.id);
  svg.setAttribute("aria-describedby", desc.id);
  svg.setAttribute("class", classOf(styles, "drawing"));
  return { svg, suffix, title, desc };
}

/** The element of a cat with the artwork's id `id`; a defect when it has none. */
function part(cat: DrawnCat, id: string): Element {
  const found = cat.svg.querySelector(`[id="${id}${cat.suffix}"]`);
  if (found === null) {
    throw new Error(`cat_coat defect: the artwork has no #${id}.`);
  }
  return found;
}

/** Shows or hides an element of the artwork by its `display` attribute. */
function show(element: Element, shown: boolean): void {
  if (shown) {
    element.removeAttribute("display");
  } else {
    element.setAttribute("display", "none");
  }
}

/** Sets an attribute, and says whether its value changed. */
function setChanged(element: Element, name: string, value: string): boolean {
  if (element.getAttribute(name) === value) {
    return false;
  }
  element.setAttribute(name, value);
  return true;
}

/** Sets on a cat's copy of the artwork everything its plan gives. */
function applyPlan(cat: DrawnCat, plan: CatPlan): void {
  const { svg, suffix } = cat;
  for (const property of CAT_PROPERTIES) {
    svg.style.setProperty(property, plan.properties[property]);
  }
  for (const layer of TOGGLED_LAYERS) {
    show(part(cat, layer), plan.shown[layer]);
  }
  if (plan.pattern !== null) {
    part(cat, "use-pattern").setAttribute("href", `#${plan.pattern}${suffix}`);
  }
  if (plan.tortiePattern !== null) {
    part(cat, "use-tortie-pattern").setAttribute(
      "href",
      `#${plan.tortiePattern}${suffix}`,
    );
  }
  part(cat, "coat").setAttribute(
    "clip-path",
    `url(#silhouette-${plan.hair}${suffix})`,
  );
  show(part(cat, "outline-short"), plan.hair === "short");
  show(part(cat, "outline-long"), plan.hair === "long");
  part(cat, "tortie-blobs").replaceChildren(
    ...plan.tortieBlobs.map((d) => {
      const blob = document.createElementNS(SVG_NS, "path");
      blob.setAttribute("d", d);
      return blob;
    }),
  );
  applyWhite(cat, plan);
}

/**
 * The white of a cat: the mask of `#layer-white`, and for a graded cat
 * the threshold and the seed of its filter. WebKit 26.6 keeps drawing the
 * old mask after a change of the filter, so after one the mask attribute
 * is removed, the layout of the layer read, and the attribute set again
 * (`plan-cat.md`, section 6): without the read WebKit does not redraw,
 * and waiting a frame instead shows the coat all white for that frame.
 */
function applyWhite(cat: DrawnCat, plan: CatPlan): void {
  if (plan.white === null) {
    return;
  }
  const layer = part(cat, "layer-white");
  const mask = `url(#${plan.white.kind === "graded" ? "mask-white" : "mask-gloves"}${cat.suffix})`;
  let filterChanged = false;
  if (plan.white.kind === "graded") {
    const threshold = setChanged(
      part(cat, "white-threshold-func"),
      "intercept",
      plan.white.intercept,
    );
    const noise = setChanged(
      part(cat, "white-noise"),
      "seed",
      String(plan.white.noiseSeed),
    );
    filterChanged = threshold || noise;
  }
  if (filterChanged) {
    layer.removeAttribute("mask");
    layer.getBoundingClientRect();
  }
  layer.setAttribute("mask", mask);
}

/** A cat drawn from its plan, as one picture with its name and description. */
export function Cat({ plan, name, description }: CatProps): ReactElement {
  const holder = useRef<HTMLDivElement>(null);
  const drawn = useRef<DrawnCat | null>(null);

  // The copy of the artwork, made when the cat is first drawn and removed
  // with it. The effects below run after this one, on this copy.
  useEffect(() => {
    const cat = makeCat();
    holder.current?.append(cat.svg);
    drawn.current = cat;
    return () => {
      cat.svg.remove();
      drawn.current = null;
    };
  }, []);

  useEffect(() => {
    if (drawn.current !== null) {
      applyPlan(drawn.current, plan);
    }
  }, [plan]);

  useEffect(() => {
    if (drawn.current !== null) {
      drawn.current.title.textContent = name;
      drawn.current.desc.textContent = description;
    }
  }, [name, description]);

  return <div ref={holder} className={classOf(styles, "cat")} />;
}
