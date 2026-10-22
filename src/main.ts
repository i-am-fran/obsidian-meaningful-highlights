import { EditorView } from "@codemirror/view";
import { MarkdownView, Menu, Plugin, TFile } from "obsidian";
import { ColorBar, colorBarSelectionListener } from "./color-bar";
import { HighlightCommands } from "./highlight-commands";
import { copyHighlights, exportHighlightsToNote } from "./export";
import { buildLivePreviewPlugin, refreshHighlights } from "./live-preview";
import { noticeRepairedSymbols, updateMarkersInNote, updateMarkersInVault } from "./migrate";
import { buildReadingViewProcessor } from "./reading-view";
import { HighlighterSettingTab, HighlighterSettings, sanitizeSettings } from "./settings";
import { removeStyleSheet, updateStyleSheet } from "./style-sheet";

export default class MeaningfulHighlights extends Plugin {
	settings!: HighlighterSettings;
	private colorBar!: ColorBar;
	private highlightCommands!: HighlightCommands;

	async onload(): Promise<void> {
		await this.loadSettings();
		updateStyleSheet(this.settings);

		const getSettings = () => this.settings;
		this.registerMarkdownPostProcessor(buildReadingViewProcessor(getSettings));
		this.registerEditorExtension([buildLivePreviewPlugin(getSettings), colorBarSelectionListener]);
		this.addSettingTab(new HighlighterSettingTab(this.app, this));

		this.highlightCommands = new HighlightCommands(this);
		this.highlightCommands.refresh();

		this.colorBar = new ColorBar(this.app.workspace, getSettings);
		this.app.workspace.onLayoutReady(() => this.colorBar.attachAll());
		this.registerEvent(this.app.workspace.on("layout-change", () => this.colorBar.attachAll()));

		this.registerEvent(
			this.app.workspace.on("file-menu", (menu, file) => {
				if (!(file instanceof TFile) || file.extension !== "md") return;
				menu.addItem((item) => {
					item.setTitle("Export highlights...").setIcon("highlighter");
					// `setSubmenu` exists at runtime but isn't in the public typings.
					const submenu = (item as unknown as { setSubmenu: () => Menu }).setSubmenu();
					submenu.addItem((sub) =>
						sub
							.setTitle("To a new note")
							.setIcon("file-plus")
							.onClick(() => exportHighlightsToNote(this.app, file, this.settings)),
					);
					submenu.addItem((sub) =>
						sub
							.setTitle("Copy to clipboard")
							.setIcon("clipboard-copy")
							.onClick(() => copyHighlights(this.app, file, this.settings)),
					);
				});
			}),
		);

		this.addCommand({
			id: "export-highlights-to-note",
			name: "Export highlights to note",
			checkCallback: (checking) => this.withActiveNote(checking, (f) => exportHighlightsToNote(this.app, f, this.settings)),
		});
		this.addCommand({
			id: "copy-highlights",
			name: "Copy highlights",
			checkCallback: (checking) => this.withActiveNote(checking, (f) => copyHighlights(this.app, f, this.settings)),
		});
		this.addCommand({
			id: "update-old-markers-in-note",
			name: "Update old markers in current note",
			editorCallback: (_editor, view) => {
				if (view instanceof MarkdownView) updateMarkersInNote(view, this.settings);
			},
		});
		this.addCommand({
			id: "update-old-markers-in-vault",
			name: "Update old markers in all notes",
			callback: () => void updateMarkersInVault(this.app, this.settings),
		});
	}

	onunload(): void {
		removeStyleSheet();
		this.colorBar.removeAll();
		this.highlightCommands.removeAll();
	}

	async loadSettings(): Promise<void> {
		const { settings, repaired } = sanitizeSettings(await this.loadData());
		this.settings = settings;
		// Persist repaired symbols so the notice only shows once.
		if (repaired.length) {
			await this.saveData(this.settings);
			noticeRepairedSymbols(repaired);
		}
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		updateStyleSheet(this.settings);
		this.refreshViews();
		this.colorBar.refresh();
		this.highlightCommands.refresh();
	}

	private withActiveNote(checking: boolean, run: (file: TFile) => void): boolean {
		const file = this.app.workspace.getActiveFile();
		if (!file || file.extension !== "md") return false;
		if (!checking) run(file);
		return true;
	}

	/** Re-applies decorations and re-renders reading views after a settings change. */
	private refreshViews(): void {
		this.app.workspace.getLeavesOfType("markdown").forEach((leaf) => {
			const view = leaf.view;
			if (!(view instanceof MarkdownView)) return;
			// `editor.cm` is Obsidian's CodeMirror 6 EditorView (not in the public typings).
			const cm = (view.editor as unknown as { cm?: EditorView }).cm;
			cm?.dispatch({ effects: refreshHighlights.of(null) });
			view.previewMode.rerender(true);
		});
	}
}
