/** The entry of the page of locus T, which its HTML file loads: its two files of data. */
import content from "../../../data/genePages/T.json";
import texts from "../../../data/i18n/genePages/T.json";
import { startGenePage } from "../startGenePage.tsx";

startGenePage("T", content, texts);
