/** The entry of the page of locus L, which its HTML file loads: its two files of data. */
import content from "../../../data/genePages/L.json";
import texts from "../../../data/i18n/genePages/L.json";
import { startGenePage } from "../startGenePage.tsx";

startGenePage("L", content, texts);
