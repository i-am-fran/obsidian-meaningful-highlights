import { type App, PluginSettingTab, type Setting, type SettingDefinitionItem } from 'obsidian';
import { COLOUR_IDS, COLOUR_NAMES, type ColourId } from './colours';
import type MeaningfulHighlightsPlugin from './main';
import type { MeaningfulHighlightsSettings } from './settingsData';

/** The settings tab: toolbar options, then a meaning for each colour. */
export class MeaningfulHighlightsSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private plugin: MeaningfulHighlightsPlugin,
	) {
		super(app, plugin);
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				type: 'group',
				items: [
					{
						name: 'Show toolbar',
						desc: 'A row of highlight colours at the bottom of each note. Toggle it with the "Toggle highlight toolbar" command.',
						control: { type: 'toggle', key: 'showToolbar' },
					},
					{
						name: 'Show names on toolbar',
						desc: "Show each colour's meaning next to its dot. On mobile only the dots are shown.",
						control: { type: 'toggle', key: 'showNames' },
					},
				],
			},
			{
				type: 'group',
				heading: 'Meanings',
				items: [
					{ name: 'What the colours mean', desc: meaningsIntro() },
					...COLOUR_IDS.map((colour) => ({
						name: COLOUR_NAMES[colour],
						// So searching for a meaning finds its colour.
						aliases: [this.plugin.settings.meanings[colour].trim()].filter((meaning) => meaning !== ''),
						render: (setting: Setting): void => this.renderMeaning(setting, colour),
					})),
				],
			},
		];
	}

	getControlValue(key: string): unknown {
		return this.plugin.settings[key as keyof MeaningfulHighlightsSettings];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		(this.plugin.settings as unknown as Record<string, unknown>)[key] = value;
		await this.plugin.saveSettings();
	}

	/** A colour's row: its dot and name, and a text field for its meaning. */
	private renderMeaning(setting: Setting, colour: ColourId): void {
		setting.setName(
			createFragment((name) => {
				name.createSpan({ cls: 'mhl-setting-dot' }).style.setProperty('--mhl-dot', `var(--color-${colour})`);
				name.appendText(COLOUR_NAMES[colour]);
			}),
		);
		setting.addText((text) => {
			text
				.setPlaceholder(COLOUR_NAMES[colour])
				.setValue(this.plugin.settings.meanings[colour])
				.onChange(async (value) => {
					this.plugin.settings.meanings[colour] = value;
					await this.plugin.saveSettings();
				});
			// Obsidian searches the definitions it stored last, so store them again with the new meaning as an alias.
			// On leaving the field, not on every key, so typing isn't interrupted by a re-render.
			text.inputEl.addEventListener('blur', () => this.update());
		});
	}
}

/** How meanings work, with an example of a coloured highlight. */
function meaningsIntro(): DocumentFragment {
	return createFragment((desc) => {
		desc.appendText(
			"Leave one empty to use the colour's name. Add a colour with Obsidian's formatting menu, or start a highlight with its emoji, e.g. ",
		);
		desc.createEl('code', { text: '==🟢text==' });
		desc.appendText('.');
	});
}
