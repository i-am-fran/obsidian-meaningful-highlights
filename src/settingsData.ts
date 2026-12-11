// Settings shape, defaults and validation. No `obsidian` import so this module
// can be unit-tested.

import { COLOUR_IDS, type ColourId } from './colours';

/** What the plugin stores in data.json. */
export interface MeaningfulHighlightsSettings {
	/** What each colour means. Stored untrimmed; an empty string means no meaning. */
	meanings: Record<ColourId, string>;
	/** Show the colour toolbar at the bottom of each note. */
	showToolbar: boolean;
	/** Show colour names next to their meanings. */
	showNames: boolean;
}

function emptyMeanings(): Record<ColourId, string> {
	return Object.fromEntries(COLOUR_IDS.map((id) => [id, ''])) as Record<ColourId, string>;
}

/** Settings for a new install: no meanings, toolbar hidden, names shown. */
export const DEFAULT_SETTINGS: MeaningfulHighlightsSettings = {
	meanings: emptyMeanings(),
	showToolbar: false,
	showNames: true,
};

/** Validates data loaded from data.json, falling back to defaults for anything malformed. */
export function sanitizeSettings(raw: unknown): MeaningfulHighlightsSettings {
	const data = (raw && typeof raw === 'object' ? raw : {}) as Partial<MeaningfulHighlightsSettings>;
	const settings: MeaningfulHighlightsSettings = {
		meanings: emptyMeanings(),
		showToolbar: DEFAULT_SETTINGS.showToolbar,
		showNames: DEFAULT_SETTINGS.showNames,
	};

	const saved = data.meanings;
	if (saved && typeof saved === 'object') {
		for (const id of COLOUR_IDS) {
			const value = (saved as Record<string, unknown>)[id];
			if (typeof value === 'string') settings.meanings[id] = value;
		}
	}
	if (typeof data.showToolbar === 'boolean') settings.showToolbar = data.showToolbar;
	if (typeof data.showNames === 'boolean') settings.showNames = data.showNames;
	return settings;
}
