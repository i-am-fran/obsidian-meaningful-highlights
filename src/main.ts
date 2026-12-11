import { type Menu, Plugin, TFile } from 'obsidian';
import { HighlightCommands } from './highlightCommands';
import { copyHighlights, exportHighlightsToNote } from './export';
import { MeaningfulHighlightsSettingTab } from './settings';
import { DEFAULT_SETTINGS, sanitizeSettings, type MeaningfulHighlightsSettings } from './settingsData';
import { HighlightToolbar } from './toolbar';

/** Gives each highlight colour a meaning, applies colours from a toolbar, and exports highlights by meaning. */
export default class MeaningfulHighlightsPlugin extends Plugin {
	settings: MeaningfulHighlightsSettings = { ...DEFAULT_SETTINGS };
	private toolbar!: HighlightToolbar;
	private highlightCommands!: HighlightCommands;

	async onload(): Promise<void> {
		await this.loadSettings();
		this.addSettingTab(new MeaningfulHighlightsSettingTab(this.app, this));

		this.highlightCommands = new HighlightCommands(this);
		this.highlightCommands.refresh();

		this.toolbar = new HighlightToolbar(this.app.workspace, () => this.settings);
		this.app.workspace.onLayoutReady(() => this.toolbar.attachAll());
		this.registerEvent(this.app.workspace.on('layout-change', () => this.toolbar.attachAll()));

		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (!(file instanceof TFile) || file.extension !== 'md') return;
				menu.addItem((item) => {
					item.setTitle('Export highlights...').setIcon('highlighter');
					// `setSubmenu` exists at runtime but isn't in the public typings.
					const submenu = (item as unknown as { setSubmenu: () => Menu }).setSubmenu();
					submenu.addItem((sub) =>
						sub
							.setTitle('To a new note')
							.setIcon('file-plus')
							.onClick(() => exportHighlightsToNote(this.app, file, this.settings)),
					);
					submenu.addItem((sub) =>
						sub
							.setTitle('Copy to clipboard')
							.setIcon('clipboard-copy')
							.onClick(() => copyHighlights(this.app, file, this.settings)),
					);
				});
			}),
		);

		this.addCommand({
			id: 'export-highlights-to-note',
			name: 'Export highlights to note',
			checkCallback: (checking) => this.withActiveNote(checking, (f) => void exportHighlightsToNote(this.app, f, this.settings)),
		});
		this.addCommand({
			id: 'copy-highlights',
			name: 'Copy highlights',
			checkCallback: (checking) => this.withActiveNote(checking, (f) => void copyHighlights(this.app, f, this.settings)),
		});
		this.addCommand({
			id: 'toggle-toolbar',
			name: 'Toggle highlight toolbar',
			callback: () => void this.toggleToolbar(),
		});
	}

	onunload(): void {
		this.toolbar.removeAll();
		this.highlightCommands.removeAll();
	}

	async loadSettings(): Promise<void> {
		this.settings = sanitizeSettings(await this.loadData());
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		this.toolbar.refresh();
		this.highlightCommands.refresh();
	}

	/** Shows or hides the toolbar in every note. */
	async toggleToolbar(): Promise<void> {
		this.settings.showToolbar = !this.settings.showToolbar;
		await this.saveSettings();
	}

	private withActiveNote(checking: boolean, run: (file: TFile) => void): boolean {
		const file = this.app.workspace.getActiveFile();
		if (!file || file.extension !== 'md') return false;
		if (!checking) run(file);
		return true;
	}
}
