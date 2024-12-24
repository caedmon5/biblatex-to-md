
// Main plugin logic: main.ts
// Core functionality and lifecycle methods

import { Plugin, Notice, PluginSettingTab, Setting } from "obsidian";
import { parseBibTeX } from "./bibtexParser";
import { replacePlaceholders, sanitizeFileName, saveMarkdownFile } from "./markdownGenerator";

const DEFAULT_SETTINGS = {
  templatePath: "templates/bibtex-template.md", // Default template path
};

export default class BibLaTeXPlugin extends Plugin {
  settings: any;

  // Plugin initialization
  async onload() {
    console.log("BibLaTeX Plugin loaded.");

    // Load settings
    await this.loadSettings();

    // Add settings tab
    this.addSettingTab(new BibLaTeXPluginSettingTab(this.app, this));

    // Register command
    this.addCommand({
      id: "import-bibtex",
      name: "Import BibTeX",
      callback: async () => {
        console.log("Import BibTeX command executed.");
        await this.importBibTeX();
      },
    });
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  // Refactored importBibTeX to use the new markdownGenerator module
  async importBibTeX() {
    const files = this.app.vault.getFiles().filter((file) => file.extension === "bib");
    console.log("Found .bib files:", files.map((file) => file.path));

    if (files.length === 0) {
      new Notice("No BibTeX files found in your vault.");
      return;
    }

	  // Step 1: Define and validate the template file
	  const templatePath = this.settings.templatePath || "default-template.md";
	  console.log("Using template path:", templatePath);
	  console.log("Template file resolved:", templateFile);
	  const templateFile = this.app.vault.getAbstractFileByPath(templatePath);

	  if (!templateFile) {
	    new Notice(`Template file not found: ${templatePath}`);
	    console.error(`Template file not found: ${templatePath}`);
	    return;
	  }

	// step 2: Load the template content
  const templateContent = await this.app.vault.read(templateFile);

	// Proceed with processing the bibtex entries
    for (const file of files) {
      try {
        const content = await this.app.vault.read(file);
        const entries = parseBibTeX(content);

        for (const entry of entries) {
          const fields = entry.fields || {};
          const title = fields.title || "Untitled";
          
	// Robust handling of authors field
	let authors;
	if (Array.isArray(fields.author)) {
	  authors = fields.author.map(author => author.name || "Unknown").join(", ");
	} else if (typeof fields.author === "object") {
	  authors = fields.author.name || "Unknown Author";
	} else {
	  authors = fields.author || "Unknown Author";
	}

          const year = fields.year || "Unknown Year";

	const replacements = {
	  type: String(entry.type || "Unknown Type"),
	  authors: String(authors || "Unknown Author"),
	  title: String(title || "Untitled"),
	  year: String(fields.year || "Unknown Year"),
	  abstract: String(fields.abstract || "No abstract provided."),
	  journaltitle: String(fields.journaltitle || "Unknown Journal"),
	  keywords: String(fields.keywords || "None"),
	  publisher: String(fields.publisher || "Unknown Publisher"),
	  volume: String(fields.volume || "N/A"),
	  issue: String(fields.issue || "N/A"),
	  pages: String(fields.pages || "N/A"),
	  doi: String(fields.doi || "N/A"),
	  url: String(fields.url || "No URL provided"),
	};


	  const templateContent = await this.app.vault.read(templateFile); // Load the real template
	  const populatedContent = replacePlaceholders(templateContent, replacements);
          const sanitizedTitle = sanitizeFileName(title);
          const sanitizedAuthors = sanitizeFileName(authors);
          const fileName = `LN ${sanitizedAuthors} ${year} ${sanitizedTitle}.md`;

          await saveMarkdownFile("LN Literature Notes", fileName, populatedContent);
        }
      } catch (error) {
        console.error(`Error processing file ${file.path}:`, error);
      }
    }

    new Notice("BibTeX entries imported successfully!");
  }

  onunload() {
    console.log("BibLaTeX Plugin unloaded.");
  }
}

// Settings tab
class BibLaTeXPluginSettingTab extends PluginSettingTab {
  plugin: BibLaTeXPlugin;

  constructor(app: any, plugin: BibLaTeXPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Settings for BibLaTeX Plugin" });

    new Setting(containerEl)
      .setName("Template Path")
      .setDesc("Path to the template file for Markdown notes.")
      .addText((text) =>
        text
          .setPlaceholder("Enter template path")
          .setValue(this.plugin.settings.templatePath)
          .onChange(async (value) => {
            console.log("Template Path: " + value);
            this.plugin.settings.templatePath = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
