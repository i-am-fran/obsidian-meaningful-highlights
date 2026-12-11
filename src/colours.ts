// The six colours Obsidian's native highlights support (==🔴text==). No `obsidian` import so this module can be
// unit-tested.

/** One of Obsidian's six highlight colours. */
export type ColourId = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

/** Every colour, in the order the toolbar, commands and export list them. */
export const COLOUR_IDS: readonly ColourId[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

/** The circle emoji written at the start of a highlight to give it a colour. */
export const COLOUR_EMOJI: Record<ColourId, string> = {
	red: '\u{1F534}',
	orange: '\u{1F7E0}',
	yellow: '\u{1F7E1}',
	green: '\u{1F7E2}',
	blue: '\u{1F535}',
	purple: '\u{1F7E3}',
};

/** Each colour's display name, used when it has no meaning. */
export const COLOUR_NAMES: Record<ColourId, string> = {
	red: 'Red',
	orange: 'Orange',
	yellow: 'Yellow',
	green: 'Green',
	blue: 'Blue',
	purple: 'Purple',
};

// Every emoji we read as a colour: the circles plus the squares.
const EMOJI_TO_COLOUR = new Map<string, ColourId>([
	...COLOUR_IDS.map((id): [string, ColourId] => [COLOUR_EMOJI[id], id]),
	['\u{1F7E5}', 'red'],
	['\u{1F7E7}', 'orange'],
	['\u{1F7E8}', 'yellow'],
	['\u{1F7E9}', 'green'],
	['\u{1F7E6}', 'blue'],
	['\u{1F7EA}', 'purple'],
]);

/** The colour marker at the start of a highlight's content. Only the first code point counts; anything else (even U+FE0F) is text. */
export function readColourMarker(content: string): { colour: ColourId; length: number } | null {
	const codePoint = content.codePointAt(0);
	if (codePoint === undefined) return null;
	const emoji = String.fromCodePoint(codePoint);
	const colour = EMOJI_TO_COLOUR.get(emoji);
	return colour ? { colour, length: emoji.length } : null;
}

/** The user's meaning for a colour, or its display name when empty. */
export function colourLabel(colour: ColourId, meanings: Partial<Record<ColourId, string>>): string {
	return meanings[colour]?.trim() || COLOUR_NAMES[colour];
}
