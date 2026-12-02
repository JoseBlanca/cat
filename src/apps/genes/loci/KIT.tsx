/** The entry of the page of locus KIT, which its HTML file loads: its two files of data. */
import content from "../../../data/genePages/KIT.json";
import texts from "../../../data/i18n/genePages/KIT.json";
import { startGenePage } from "../startGenePage.tsx";

startGenePage("KIT", content, texts);
