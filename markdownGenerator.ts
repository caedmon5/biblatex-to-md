// Module: markdownGenerator.ts
// Responsible for generating Markdown files from BibTeX entries and templates

import { Notice } from "obsidian";

/**
 * Replaces placeholders in the template with actual values from a BibTeX entry.
 * @param template - The Markdown template as a string.
 * @param replacements - An object mapping placeholders to their values.
 * @returns The populated Markdown content.
 */
export function replacePlaceholders(template: string, replacements: Record<string, string>): string {
  return template.replace(/{{(.*?)}}/g, (_, key) => {
    const value = replacements[key.trim()];
    if (value === undefined) {
      console.warn(`Warning: No replacement found for placeholder "{{${key}}}".`);
      return `{{${key}}}`; // Keep the placeholder if no match
    }
    return value;
  });
}

/**
 * Sanitizes file names by replacing invalid characters.
 * @param name - The raw file name.
 * @returns A sanitized file name.
 */
export function sanitizeFileName(name: any): string {
  if (typeof name !== "string") {
    name = String(name || ""); // Convert non-strings to a string or default to an empty string
  }
  return name.replace(/[\/:*?"<>|]/g, "_").slice(0, 50);
}

/**
 * Generates and saves a Markdown file for a BibTeX entry.
 * @param folderPath - The folder where the file will be saved.
 * @param fileName - The name of the Markdown file.
 * @param content - The Markdown content to save.
 */
export async function saveMarkdownFile(folderPath: string, fileName: string, content: string): Promise<void> {
  try {
    const filePath = `${folderPath}/${fileName}`;
    await app.vault.create(filePath, content);
    console.log(`Created Markdown file: ${filePath}`);
  } catch (error) {
    console.error(`Error creating Markdown file ${fileName}:`, error);
    new Notice("Error creating Markdown file. Check console for details.");
  }
}

