import { App, MarkdownView, Notice } from "obsidian";
import { applyEdits, markerRewrites } from "./parser";
import type { HighlighterSettings } from "./settings";
import { confirm, plural } from "./ui";

/**
 * Old marker → current symbol of the category it belonged to. Markers whose
 * category has been deleted are left out, so they stay plain highlights.
 */
function legacyRenames(settings: HighlighterSettings): Map<string, string> {
	const symbolById = new Map(settings.categories.map((c) => [c.id, c.symbol]));
	const renames = new Map<string, string>();
	for (const m of settings.legacyMarkers) {
		const to = symbolById.get(m.categoryId);
		if (to) renames.set(m.symbol, to);
	}
	return renames;
}

/** Cheap check before parsing: does `text` contain any of the old markers at all? */
function mayContain(text: string, renames: Map<string, string>): boolean {
	for (const symbol of renames.keys()) if (text.includes(`==(${symbol})`)) return true;
	return false;
}

const describe = (renames: Map<string, string>) =>
	[...renames].map(([from, to]) => `(${from}) → (${to})`).join(", ");

/** Updates old markers in the open note through the editor, so it can be undone. */
export function updateMarkersInNote(view: MarkdownView, settings: HighlighterSettings): void {
	const renames = legacyRenames(settings);
	const editor = view.editor;
	const edits = renames.size ? markerRewrites(editor.getValue(), renames) : [];
	if (edits.length === 0) {
		new Notice("No old markers in this note");
		return;
	}
	editor.transaction({
		changes: edits.map((e) => ({ from: editor.offsetToPos(e.from), to: editor.offsetToPos(e.to), text: e.insert })),
	});
	new Notice(`Updated ${plural(edits.length, "marker")}`);
}

let vaultRunInProgress = false;

/** Counts old markers across the vault, asks for confirmation, then updates them. */
export async function updateMarkersInVault(app: App, settings: HighlighterSettings): Promise<void> {
	if (vaultRunInProgress) {
		new Notice("Already updating old markers");
		return;
	}
	const renames = legacyRenames(settings);
	if (renames.size === 0) {
		new Notice("No old markers to update");
		return;
	}

	vaultRunInProgress = true;
	const scanning = new Notice("Looking for old markers…", 0);
	try {
		const files = app.vault.getMarkdownFiles();
		const counts = await Promise.all(
			files.map(async (file) => {
				const text = await app.vault.cachedRead(file);
				return mayContain(text, renames) ? markerRewrites(text, renames).length : 0;
			}),
		);
		scanning.hide();

		const affected = files.filter((_, i) => counts[i] > 0);
		const total = counts.reduce((a, b) => a + b, 0);
		if (total === 0) {
			new Notice("No old markers in the vault");
			return;
		}
		const ok = await confirm(app, {
			title: "Update old markers?",
			message: `${plural(total, "marker")} in ${plural(affected.length, "note")} will change: ${describe(renames)}. This edits the notes directly and can't be undone in one step.`,
			confirmText: "Update",
		});
		if (!ok) return;

		let changed = 0;
		const failed: string[] = [];
		for (const file of affected) {
			try {
				// `process` re-reads the file, so edits made since the scan are kept.
				await app.vault.process(file, (text) => {
					const edits = markerRewrites(text, renames);
					changed += edits.length;
					return applyEdits(text, edits);
				});
			} catch (err) {
				console.error(`Meaningful Highlights: couldn't update ${file.path}`, err);
				failed.push(file.path);
			}
		}

		let message = `Updated ${plural(changed, "marker")}.`;
		if (changed !== total && failed.length === 0) {
			message += ` ${total} were found earlier; some notes changed in the meantime.`;
		}
		if (failed.length) message += ` Couldn't update ${plural(failed.length, "note")}; see the console.`;
		new Notice(message);
	} finally {
		scanning.hide();
		vaultRunInProgress = false;
	}
}

/** Explains, once, which saved symbols were replaced on load. */
export function noticeRepairedSymbols(repaired: { name: string; from: string; to: string }[]): void {
	if (repaired.length === 0) return;
	const list = repaired.map((r) => `${r.name}: (${r.from}) → (${r.to})`).join(", ");
	new Notice(
		`Meaningful Highlights: some markers are no longer allowed and were changed (${list}). Run "Update old markers in all notes" to update your notes.`,
		15000,
	);
}
