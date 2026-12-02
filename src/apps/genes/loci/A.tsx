/** The entry of the page of locus A, which its HTML file loads: its two files of data. */
import content from "../../../data/genePages/A.json";
import texts from "../../../data/i18n/genePages/A.json";
import { startGenePage } from "../startGenePage.tsx";

startGenePage("A", content, texts);
