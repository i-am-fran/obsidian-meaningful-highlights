import { type Editor, Notice, addIcon, removeIcon } from 'obsidian';
import { COLOUR_IDS, colourLabel, type ColourId } from './colours';
import type MeaningfulHighlightsPlugin from './main';
import type { MeaningfulHighlightsSettings } from './settingsData';
import { findHighlights, highlightEdit } from './parser';

/** The id of the coloured dot icon for a colour's command. */
export function swatchIconId(colour: ColourId): string {
	return `mhl-swatch-${colour}`;
}

type Meanings = MeaningfulHighlightsSettings['meanings'];

// Explains why highlightEdit had nothing to do.
function noEditMessage(line: string, from: number, to: number, colour: ColourId, meanings: Meanings): string {
	const inside = findHighlights(line, { skipCode: false }).find((h) => from >= h.from && to <= h.to);
	if (inside) return `Already highlighted as ${colourLabel(colour, meanings)}.`;
	if (line.slice(from, to).trim() !== '') return 'The selection overlaps a highlight.';
	return 'Select some text, or put the cursor inside a highlight.';
}

/**
 * Highlights the selection in a colour, or recolours the highlight under the
 * cursor.
 */
export function applyHighlight(editor: Editor, colour: ColourId, meanings: Meanings): void {
	const from = editor.getCursor('from');
	const to = editor.getCursor('to');
	if (from.line !== to.line) {
		new Notice("Highlights can't span more than one line.");
		return;
	}

	const line = editor.getLine(from.line);
	const edit = highlightEdit(line, from.ch, to.ch, colour);
	if (!edit) {
		new Notice(noEditMessage(line, from.ch, to.ch, colour, meanings));
		return;
	}
	editor.replaceRange(edit.insert, { line: from.line, ch: edit.from }, { line: from.line, ch: edit.to });
	editor.focus();
}

// Filled circle in the theme's colour, so the icon follows light/dark mode.
const swatchSvg = (colour: ColourId): string =>
	`<circle cx="50" cy="50" r="38" fill="var(--color-${colour})" stroke="currentColor" stroke-width="6"/>`;

/**
 * One "Highlight as <label>" command per colour, each with a coloured dot icon
 * so it can be pinned to the mobile toolbar. Command ids use the colour, so
 * hotkeys survive renaming a meaning. Call again whenever the meanings change.
 */
export class HighlightCommands {
	private registered: { commandId: string; iconId: string }[] = [];

	constructor(private plugin: MeaningfulHighlightsPlugin) {}

	/** Registers the commands again with the current meanings in their names. */
	refresh(): void {
		this.removeAll();
		for (const colour of COLOUR_IDS) {
			const commandId = `highlight-${colour}`;
			const iconId = swatchIconId(colour);
			addIcon(iconId, swatchSvg(colour));
			this.plugin.addCommand({
				id: commandId,
				name: `Highlight as ${colourLabel(colour, this.plugin.settings.meanings)}`,
				icon: iconId,
				editorCallback: (editor) => applyHighlight(editor, colour, this.plugin.settings.meanings),
			});
			this.registered.push({ commandId, iconId });
		}
	}

	/** Removes every command and icon this added. */
	removeAll(): void {
		for (const { commandId, iconId } of this.registered) {
			this.plugin.removeCommand(commandId);
			removeIcon(iconId);
		}
		this.registered = [];
	}
}
