
// Module: bibtexParser.ts
// Responsible for parsing BibTeX files into structured data

import { Notice } from "obsidian";
const BibtexParser = require("@retorquere/bibtex-parser");

/**
 * Parses the content of a BibTeX file into structured entries.
 * @param content - The raw BibTeX content as a string.
 * @returns Parsed entries or an error notice.
 */
export function parseBibTeX(content: string): Array<any> {
  try {
    const parser = new BibtexParser.Parser();
    const parsedResult = parser.parse(content);
    return parsedResult.entries;
  } catch (error) {
    console.error("Error parsing BibTeX:", error);
    new Notice("Error parsing BibTeX. Check console for details.");
    return [];
  }
}
