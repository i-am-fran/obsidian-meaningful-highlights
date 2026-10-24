// The six colours Obsidian's native highlights support (==🔴text==).

export type ColorId = "red" | "orange" | "yellow" | "green" | "blue" | "purple";

export const COLOR_IDS: readonly ColorId[] = ["red", "orange", "yellow", "green", "blue", "purple"];

// The circle emoji we write.
export const COLOR_EMOJI: Record<ColorId, string> = {
	red: "\u{1F534}",
	orange: "\u{1F7E0}",
	yellow: "\u{1F7E1}",
	green: "\u{1F7E2}",
	blue: "\u{1F535}",
	purple: "\u{1F7E3}",
};

export const COLOR_NAMES: Record<ColorId, string> = {
	red: "Red",
	orange: "Orange",
	yellow: "Yellow",
	green: "Green",
	blue: "Blue",
	purple: "Purple",
};

// Every emoji we read as a colour: the circles plus the squares.
const EMOJI_TO_COLOR = new Map<string, ColorId>([
	...COLOR_IDS.map((id): [string, ColorId] => [COLOR_EMOJI[id], id]),
	["\u{1F7E5}", "red"],
	["\u{1F7E7}", "orange"],
	["\u{1F7E8}", "yellow"],
	["\u{1F7E9}", "green"],
	["\u{1F7E6}", "blue"],
	["\u{1F7EA}", "purple"],
]);

export function isColorId(value: unknown): value is ColorId {
	return typeof value === "string" && (COLOR_IDS as readonly string[]).includes(value);
}

// Only the first code point counts; anything else (even U+FE0F) is text.
export function readColorMarker(content: string): { color: ColorId; length: number } | null {
	const codePoint = content.codePointAt(0);
	if (codePoint === undefined) return null;
	const emoji = String.fromCodePoint(codePoint);
	const color = EMOJI_TO_COLOR.get(emoji);
	return color ? { color, length: emoji.length } : null;
}

// The user's meaning for a colour, or its display name when empty.
export function colorLabel(color: ColorId, meanings: Partial<Record<ColorId, string>>): string {
	return meanings[color]?.trim() || COLOR_NAMES[color];
}
