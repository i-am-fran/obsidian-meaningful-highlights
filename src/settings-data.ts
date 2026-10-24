// Settings shape, defaults and validation. No `obsidian` import so this module
// can be unit-tested.

import { COLOR_IDS, ColorId } from "./colors";

export interface HighlighterSettings {
	/** What each colour means. Stored untrimmed; an empty string means no meaning. */
	meanings: Record<ColorId, string>;
	/** Show the colour toolbar at the bottom of each note. */
	showToolbar: boolean;
	/** Show colour names next to their meanings. */
	showNames: boolean;
}

function emptyMeanings(): Record<ColorId, string> {
	return Object.fromEntries(COLOR_IDS.map((id) => [id, ""])) as Record<ColorId, string>;
}

export const DEFAULT_SETTINGS: HighlighterSettings = {
	meanings: emptyMeanings(),
	showToolbar: false,
	showNames: true,
};

/** Validates data loaded from data.json, falling back to defaults for anything malformed. */
export function sanitizeSettings(raw: unknown): HighlighterSettings {
	const data = (raw && typeof raw === "object" ? raw : {}) as Partial<HighlighterSettings>;
	const settings: HighlighterSettings = {
		meanings: emptyMeanings(),
		showToolbar: DEFAULT_SETTINGS.showToolbar,
		showNames: DEFAULT_SETTINGS.showNames,
	};

	const saved = data.meanings;
	if (saved && typeof saved === "object") {
		for (const id of COLOR_IDS) {
			const value = (saved as Record<string, unknown>)[id];
			if (typeof value === "string") settings.meanings[id] = value;
		}
	}
	if (typeof data.showToolbar === "boolean") settings.showToolbar = data.showToolbar;
	if (typeof data.showNames === "boolean") settings.showNames = data.showNames;
	return settings;
}
