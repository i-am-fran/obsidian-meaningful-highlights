import { describe, expect, it } from 'vitest';
import { COLOR_IDS, colorLabel, readColorMarker, type ColorId } from '../src/colors';

const table: [string, ColorId][] = [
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

describe('COLOR_IDS', () => {
	it('lists the colours in order', () => {
		expect(COLOR_IDS).toEqual(['red', 'orange', 'yellow', 'green', 'blue', 'purple']);
	});
});

describe('readColorMarker', () => {
	it('reads all twelve emoji', () => {
		for (const [emoji, color] of table) {
			expect(readColorMarker(`${emoji}x`)).toEqual({ color, length: 2 });
		}
	});

	it('returns null when the first code point is not a colour', () => {
		expect(readColorMarker('x\u{1F534}')).toBeNull();
		expect(readColorMarker('')).toBeNull();
		expect(readColorMarker('⭐x')).toBeNull();
	});

	it('ignores a trailing variation selector', () => {
		expect(readColorMarker('\u{1F534}\u{FE0F}x')).toEqual({ color: 'red', length: 2 });
	});
});

describe('colorLabel', () => {
	it('uses the trimmed meaning', () => {
		expect(colorLabel('green', { green: 'Actionable' })).toBe('Actionable');
		expect(colorLabel('green', { green: '  Actionable  ' })).toBe('Actionable');
	});

	it('falls back to the display name', () => {
		expect(colorLabel('green', { green: '   ' })).toBe('Green');
		expect(colorLabel('blue', {})).toBe('Blue');
	});
});
