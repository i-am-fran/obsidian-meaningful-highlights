import { describe, expect, it } from 'vitest';
import { COLOUR_IDS, colourLabel, readColourMarker, type ColourId } from '../src/colours';

const table: [string, ColourId][] = [
	['\u{1F534}', 'red'],
	['\u{1F7E0}', 'orange'],
	['\u{1F7E1}', 'yellow'],
	['\u{1F7E2}', 'green'],
	['\u{1F535}', 'blue'],
	['\u{1F7E3}', 'purple'],
	['\u{1F7E5}', 'red'],
	['\u{1F7E7}', 'orange'],
	['\u{1F7E8}', 'yellow'],
	['\u{1F7E9}', 'green'],
	['\u{1F7E6}', 'blue'],
	['\u{1F7EA}', 'purple'],
];

describe('COLOUR_IDS', () => {
	it('lists the colours in order', () => {
		expect(COLOUR_IDS).toEqual(['red', 'orange', 'yellow', 'green', 'blue', 'purple']);
	});
});

describe('readColourMarker', () => {
	it('reads all twelve emoji', () => {
		for (const [emoji, colour] of table) {
			expect(readColourMarker(`${emoji}x`)).toEqual({ colour, length: 2 });
		}
	});

	it('returns null when the first code point is not a colour', () => {
		expect(readColourMarker('x\u{1F534}')).toBeNull();
		expect(readColourMarker('')).toBeNull();
		expect(readColourMarker('⭐x')).toBeNull();
	});

	it('ignores a trailing variation selector', () => {
		expect(readColourMarker('\u{1F534}\u{FE0F}x')).toEqual({ colour: 'red', length: 2 });
	});
});

describe('colourLabel', () => {
	it('uses the trimmed meaning', () => {
		expect(colourLabel('green', { green: 'Actionable' })).toBe('Actionable');
		expect(colourLabel('green', { green: '  Actionable  ' })).toBe('Actionable');
	});

	it('falls back to the display name', () => {
		expect(colourLabel('green', { green: '   ' })).toBe('Green');
		expect(colourLabel('blue', {})).toBe('Blue');
	});
});
