/**
 * The page's announcer, for the shared parts of `src/ui` that announce
 * something of their own inside a screen, the genotype editor's note of
 * an assumed dominance among them. The screen that holds the announcer
 * provides it; a part that announces without one is a defect.
 */
import { createContext } from "react";
import type { Announcer } from "./announcer.ts";

/** The announcer of the page, or null outside a screen that provides it. */
export const AnnouncerContext = createContext<Announcer | null>(null);
