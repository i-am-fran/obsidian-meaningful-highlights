import { type App, Notice, TFile, normalizePath } from 'obsidian';
import { highlightsMarkdown } from './exportMarkdown';
import type { MeaningfulHighlightsSettings } from './settingsData';
import { confirm, errorText, plural } from './ui';

/** Copies the note's highlights, grouped by meaning, to the clipboard. */
export async function copyHighlights(app: App, file: TFile, settings: MeaningfulHighlightsSettings): Promise<void> {
	const content = await app.vault.cachedRead(file);
	const { markdown, count } = highlightsMarkdown(content, settings.meanings, app.fileManager.generateMarkdownLink(file, file.path));
	if (count === 0) {
		new Notice('No highlights found.');
		return;
	}
	try {
		await navigator.clipboard.writeText(markdown);
		new Notice(`Copied ${plural(count, 'highlight')}.`);
	} catch (err) {
		new Notice(`Couldn't copy the highlights to the clipboard (${errorText(err)}).`);
	}
}

/** Writes the note's highlights to "<note> – Highlights" next to it, asking before it replaces an existing one. */
export async function exportHighlightsToNote(app: App, file: TFile, settings: MeaningfulHighlightsSettings): Promise<void> {
	const folder = file.parent && file.parent.path !== '/' ? `${file.parent.path}/` : '';
	const targetPath = normalizePath(`${folder}${file.basename} – Highlights.md`);
	if (targetPath === file.path) {
		new Notice("Can't export a highlights note into itself.");
		return;
	}

	const content = await app.vault.cachedRead(file);
	const { markdown, count } = highlightsMarkdown(content, settings.meanings, app.fileManager.generateMarkdownLink(file, targetPath));
	if (count === 0) {
		new Notice('No highlights found.');
		return;
	}

	const existing = app.vault.getAbstractFileByPath(targetPath);
	if (existing && !(existing instanceof TFile)) {
		new Notice(`"${targetPath}" exists and is not a note.`);
		return;
	}
	if (
		existing &&
		!(await confirm(app, {
			title: 'Overwrite highlights note?',
			message: `"${targetPath}" already exists. Its contents will be replaced.`,
			confirmText: 'Overwrite',
			warning: true,
		}))
	)
		return;

	let target: TFile;
	try {
		target = existing ?? (await app.vault.create(targetPath, markdown));
		if (existing) await app.vault.modify(existing, markdown);
	} catch (err) {
		new Notice(`Couldn't export the highlights (${errorText(err)}).`);
		return;
	}
	new Notice(`Exported ${plural(count, 'highlight')}.`);
	// The note is written by now, so a failure here only means it didn't open.
	try {
		await app.workspace.getLeaf('tab').openFile(target);
	} catch (err) {
		new Notice(`Couldn't open "${targetPath}" (${errorText(err)}).`);
	}
}
