import { describe, expect, it } from 'vitest';
import { COLOUR_IDS } from '../src/colours';
import { DEFAULT_SETTINGS, sanitizeSettings } from '../src/settingsData';

describe('DEFAULT_SETTINGS', () => {
	it('has an empty meaning for every colour', () => {
		expect(Object.keys(DEFAULT_SETTINGS.meanings)).toEqual([...COLOUR_IDS]);
		for (const id of COLOUR_IDS) expect(DEFAULT_SETTINGS.meanings[id]).toBe('');
		expect(DEFAULT_SETTINGS.showToolbar).toBe(false);
		expect(DEFAULT_SETTINGS.showNames).toBe(true);
	});
});

describe('sanitizeSettings', () => {
	it.each([undefined, null, 'x'])('returns fresh defaults for %s', (raw) => {
		const result = sanitizeSettings(raw);
		expect(result).toEqual(DEFAULT_SETTINGS);
		expect(result).not.toBe(DEFAULT_SETTINGS);
		result.meanings.red = 'changed';
		expect(DEFAULT_SETTINGS.meanings.red).toBe('');
	});

	it('falls back to defaults for old-format data', () => {
		const old = { categories: [{ id: 'important', name: 'Important', symbol: '!' }], opacity: 0.5, showColorBar: true };
		expect(sanitizeSettings(old)).toEqual(DEFAULT_SETTINGS);
	});

	it('keeps valid string meanings and drops everything else', () => {
		const result = sanitizeSettings({
			meanings: { green: 'Actionable', blue: 3, pink: 'x' },
			showToolbar: true,
			showNames: false,
		});
		expect(result.meanings.green).toBe('Actionable');
		for (const id of COLOUR_IDS) if (id !== 'green') expect(result.meanings[id]).toBe('');
		expect(result.meanings).not.toHaveProperty('pink');
		expect(result.showToolbar).toBe(true);
		expect(result.showNames).toBe(false);
	});

	it('falls back to defaults for non-boolean toggles', () => {
		const result = sanitizeSettings({ showToolbar: 'yes', showNames: 0 });
		expect(result.showToolbar).toBe(false);
		expect(result.showNames).toBe(true);
	});
});
