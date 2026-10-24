import { Editor, Notice, addIcon, removeIcon } from "obsidian";
import { COLOR_IDS, ColorId, colorLabel } from "./colors";
import type MeaningfulHighlights from "./main";
import { highlightEdit } from "./parser";

export function swatchIconId(color: ColorId): string {
	return `mhl-swatch-${color}`;
}

/**
 * Highlights the selection in a colour, or recolours the highlight under the
 * cursor.
 */
export function applyHighlight(editor: Editor, color: ColorId): void {
	const from = editor.getCursor("from");
	const to = editor.getCursor("to");
	if (from.line !== to.line) {
		new Notice("Highlights can't span more than one line.");
		return;
	}

	const edit = highlightEdit(editor.getLine(from.line), from.ch, to.ch, color);
	if (!edit) {
		if (from.ch === to.ch) new Notice("Select some text, or put the cursor inside a highlight.");
		return;
	}
	editor.replaceRange(edit.insert, { line: from.line, ch: edit.from }, { line: from.line, ch: edit.to });
	editor.focus();
}

// Filled circle in the theme's colour, so the icon follows light/dark mode.
const swatchSvg = (color: ColorId) =>
	`<circle cx="50" cy="50" r="38" fill="var(--color-${color})" stroke="currentColor" stroke-width="6"/>`;

/**
 * One "Highlight as <label>" command per colour, each with a coloured dot icon
 * so it can be pinned to the mobile toolbar. Command ids use the colour, so
 * hotkeys survive renaming a meaning. Call again whenever the meanings change.
 */
export class HighlightCommands {
	private registered: { commandId: string; iconId: string }[] = [];

	constructor(private plugin: MeaningfulHighlights) {}

	refresh(): void {
		this.removeAll();
		for (const color of COLOR_IDS) {
			const commandId = `highlight-${color}`;
			const iconId = swatchIconId(color);
			addIcon(iconId, swatchSvg(color));
			this.plugin.addCommand({
				id: commandId,
				name: `Highlight as ${colorLabel(color, this.plugin.settings.meanings)}`,
				icon: iconId,
				editorCallback: (editor) => applyHighlight(editor, color),
			});
			this.registered.push({ commandId, iconId });
		}
	}

	removeAll(): void {
		for (const { commandId, iconId } of this.registered) {
			this.plugin.removeCommand(commandId);
			removeIcon(iconId);
		}
		this.registered = [];
	}
}
