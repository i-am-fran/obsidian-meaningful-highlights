import { describe, expect, it, vi } from 'vitest';

vi.mock('obsidian', () => {
	class PluginSettingTab {
		constructor(public app: unknown) {}
	}
	return { PluginSettingTab };
});
// An Obsidian global; the descriptions it builds aren't checked here.
vi.stubGlobal('createFragment', () => ({}));

import { MeaningfulHighlightsSettingTab } from '../src/settings';
import { DEFAULT_SETTINGS, type MeaningfulHighlightsSettings } from '../src/settingsData';

type Item = { name?: string; heading?: string; items?: Item[]; control?: { key?: string }; aliases?: string[] };

function setup(meanings: Partial<MeaningfulHighlightsSettings['meanings']> = {}) {
	const settings: MeaningfulHighlightsSettings = { ...DEFAULT_SETTINGS, meanings: { ...DEFAULT_SETTINGS.meanings, ...meanings } };
	const saveSettings = vi.fn(async () => {});
	const tab = new MeaningfulHighlightsSettingTab({} as never, { settings, saveSettings } as never);
	return { settings, saveSettings, tab, groups: tab.getSettingDefinitions() as Item[] };
}

describe('Settings tab', () => {
	it('binds the toolbar toggles to their settings', () => {
		const { groups } = setup();
		expect(groups[0]?.items?.map((i) => [i.name, i.control?.key])).toEqual([
			['Show toolbar', 'showToolbar'],
			['Show names on toolbar', 'showNames'],
		]);
	});

	it('lists every colour under Meanings, after the explanation', () => {
		const { groups } = setup();
		const meanings = groups.find((g) => g.heading === 'Meanings');
		expect(meanings?.items?.map((i) => i.name)).toEqual(['What the colours mean', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple']);
	});

	it('finds a colour by searching for its meaning', () => {
		const { groups } = setup({ red: ' Important ' });
		const rows = groups.find((g) => g.heading === 'Meanings')?.items ?? [];
		expect(rows.find((i) => i.name === 'Red')?.aliases).toEqual(['Important']);
		expect(rows.find((i) => i.name === 'Blue')?.aliases).toEqual([]);
	});

	it('reads and saves a toggle', async () => {
		const { settings, saveSettings, tab } = setup();
		expect(tab.getControlValue('showToolbar')).toBe(false);
		await tab.setControlValue('showToolbar', true);
		expect(settings.showToolbar).toBe(true);
		expect(saveSettings).toHaveBeenCalledOnce();
	});
});
