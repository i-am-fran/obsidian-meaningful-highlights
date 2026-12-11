import { App, PluginSettingTab, Setting } from 'obsidian';
import { COLOR_IDS, COLOR_NAMES } from './colors';
import type MeaningfulHighlights from './main';

export * from './settings-data';

export class HighlighterSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private plugin: MeaningfulHighlights,
	) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		const settings = this.plugin.settings;

		const intro = containerEl.createEl('p', { cls: 'setting-item-description' });
		intro.appendText(
			"Give each highlight colour a meaning. Leave one empty to use the colour's name. Add a colour with Obsidian's formatting menu, or start a highlight with its emoji, e.g. ",
		);
		intro.createEl('code', { text: '==🟢text==' });
		intro.appendText('.');

		new Setting(containerEl)
			.setName('Show toolbar')
			.setDesc('A row of highlight colours at the bottom of each note. Toggle it with the "Toggle highlight toolbar" command.')
			.addToggle((t) =>
				t.setValue(settings.showToolbar).onChange(async (v) => {
					settings.showToolbar = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName('Show names on toolbar')
			.setDesc("Show each colour's meaning next to its dot. On mobile only the dots are shown.")
			.addToggle((t) =>
				t.setValue(settings.showNames).onChange(async (v) => {
					settings.showNames = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl).setName('Meanings').setHeading();

		for (const color of COLOR_IDS) {
			const setting = new Setting(containerEl);
			setting.nameEl.createSpan({ cls: 'mhl-setting-dot' }).style.setProperty('--mhl-dot', `var(--color-${color})`);
			setting.nameEl.appendText(COLOR_NAMES[color]);
			setting.addText((t) =>
				t
					.setPlaceholder(COLOR_NAMES[color])
					.setValue(settings.meanings[color])
					.onChange(async (v) => {
						settings.meanings[color] = v;
						await this.plugin.saveSettings();
					}),
			);
		}
	}
}
