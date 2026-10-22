import { App, Notice, TFile, normalizePath } from "obsidian";
import { findHighlights } from "./parser";
import type { HighlighterSettings } from "./settings";
import { confirm, plural } from "./ui";

interface ExportResult {
	markdown: string;
	count: number;
}

/** Builds the export Markdown: one `###` section per category, in settings order. */
export function buildHighlightsMarkdown(
	app: App,
	file: TFile,
	content: string,
	settings: HighlighterSettings,
	sourcePath: string,
): ExportResult {
	const highlights = findHighlights(content, settings.categories);
	const groups = new Map<string | null, string[]>();
	for (const h of highlights) {
		if (h.categoryId === null && !settings.includeUncategorised) continue;
		const list = groups.get(h.categoryId) ?? [];
		list.push(h.text);
		groups.set(h.categoryId, list);
	}

	const sections: string[] = [];
	const addSection = (title: string, items: string[] | undefined) => {
		if (!items?.length) return;
		sections.push(`### ${title}\n\n${items.map((t) => `- ${t}`).join("\n")}`);
	};
	for (const c of settings.categories) addSection(c.name, groups.get(c.id));
	addSection("Uncategorised", groups.get(null));

	const count = [...groups.values()].reduce((n, list) => n + list.length, 0);
	const link = app.fileManager.generateMarkdownLink(file, sourcePath);
	const markdown = `Highlights from ${link}\n\n${sections.join("\n\n")}\n`;
	return { markdown, count };
}

export async function copyHighlights(app: App, file: TFile, settings: HighlighterSettings): Promise<void> {
	const content = await app.vault.cachedRead(file);
	const { markdown, count } = buildHighlightsMarkdown(app, file, content, settings, file.path);
	if (count === 0) {
		new Notice("No highlights found");
		return;
	}
	try {
		await navigator.clipboard.writeText(markdown);
		new Notice(`Copied ${plural(count, "highlight")}`);
	} catch (err) {
		console.error("Meaningful Highlights: clipboard write failed", err);
		new Notice("Couldn't copy highlights to the clipboard");
	}
}

export async function exportHighlightsToNote(app: App, file: TFile, settings: HighlighterSettings): Promise<void> {
	const folder = file.parent && file.parent.path !== "/" ? `${file.parent.path}/` : "";
	const targetPath = normalizePath(`${folder}${file.basename} – Highlights.md`);
	if (targetPath === file.path) {
		new Notice("Can't export a highlights note into itself");
		return;
	}

	const content = await app.vault.cachedRead(file);
	const { markdown, count } = buildHighlightsMarkdown(app, file, content, settings, targetPath);
	if (count === 0) {
		new Notice("No highlights found");
		return;
	}

	const existing = app.vault.getAbstractFileByPath(targetPath);
	if (existing && !(existing instanceof TFile)) {
		new Notice(`"${targetPath}" exists and is not a note`);
		return;
	}
	if (
		existing &&
		!(await confirm(app, {
			title: "Overwrite highlights note?",
			message: `"${targetPath}" already exists. Its contents will be replaced.`,
			confirmText: "Overwrite",
			warning: true,
		}))
	)
		return;

	try {
		const target = existing ?? (await app.vault.create(targetPath, markdown));
		if (existing) await app.vault.modify(existing, markdown);
		await app.workspace.getLeaf("tab").openFile(target);
		new Notice(`Exported ${plural(count, "highlight")}`);
	} catch (err) {
		console.error("Meaningful Highlights: export failed", err);
		new Notice("Couldn't export highlights. See the console for details.");
	}
}
