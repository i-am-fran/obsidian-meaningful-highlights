import { Editor, Notice, addIcon, removeIcon } from "obsidian";
import type MeaningfulHighlights from "./main";
import { highlightEdit } from "./parser";
import type { HighlighterSettings } from "./settings";

export const DEFAULT_SWATCH_ICON = "mhl-swatch-default";

export function swatchIconId(categoryId: string): string {
	return `mhl-swatch-${categoryId}`;
}

/**
 * Highlights the selection with a category (`symbol`, or null for a plain
 * highlight), or recolours the highlight under the cursor.
 */
export function applyHighlight(editor: Editor, settings: HighlighterSettings, symbol: string | null): void {
	const from = editor.getCursor("from");
	const to = editor.getCursor("to");
	if (from.line !== to.line) {
		new Notice("Highlights can't span more than one line.");
		return;
	}

	const edit = highlightEdit(editor.getLine(from.line), from.ch, to.ch, settings.categories, symbol);
	if (!edit) {
		if (from.ch === to.ch) new Notice("Select some text, or put the cursor inside a highlight.");
		return;
	}
	editor.replaceRange(edit.insert, { line: from.line, ch: edit.from }, { line: from.line, ch: edit.to });
	editor.focus();
}

// Filled circle in the swatch colour. The colour variables are set per theme
// in the generated stylesheet, so the icon follows light/dark mode.
const swatchSvg = (fill: string) =>
	`<circle cx="50" cy="50" r="38" fill="${fill}" stroke="currentColor" stroke-width="6"/>`;

/**
 * One "Highlight as …" command per category plus Default, each with a colour
 * swatch icon, so they can be pinned to the mobile toolbar. Command ids use the
 * category id, so pinned commands survive renames. Call again whenever the
 * categories change.
 */
export class HighlightCommands {
	private registered: { commandId: string; iconId: string }[] = [];

	constructor(private plugin: MeaningfulHighlights) {}

	refresh(): void {
		this.removeAll();
		this.add("highlight-default", "Highlight as default", DEFAULT_SWATCH_ICON, "var(--text-highlight-bg)", null);
		for (const cat of this.plugin.settings.categories) {
			const iconId = swatchIconId(cat.id);
			this.add(`highlight-${cat.id}`, `Highlight as ${cat.name}`, iconId, `var(--${iconId})`, cat.symbol);
		}
	}

	removeAll(): void {
		for (const { commandId, iconId } of this.registered) {
			this.plugin.removeCommand(commandId);
			removeIcon(iconId);
		}
		this.registered = [];
	}

	private add(commandId: string, name: string, iconId: string, fill: string, symbol: string | null): void {
		addIcon(iconId, swatchSvg(fill));
		this.plugin.addCommand({
			id: commandId,
			name,
			icon: iconId,
			editorCallback: (editor) => applyHighlight(editor, this.plugin.settings, symbol),
		});
		this.registered.push({ commandId, iconId });
	}
}
