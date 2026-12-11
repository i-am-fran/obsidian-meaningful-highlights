import { MarkdownView, type Workspace } from 'obsidian';
import { COLOUR_IDS, colourLabel } from './colours';
import { applyHighlight } from './highlightCommands';
import type { MeaningfulHighlightsSettings } from './settingsData';

const BAR_CLASS = 'mhl-toolbar';

/**
 * A row of colour buttons under each Markdown view, always visible while the
 * toolbar setting is on (CSS hides it in Reading view). Clicking one
 * highlights the selection in that colour, or recolours the highlight it is in.
 */
export class HighlightToolbar {
	constructor(
		private workspace: Workspace,
		private getSettings: () => MeaningfulHighlightsSettings,
	) {}

	/** Adds a bar to every Markdown view that lacks one. Call on layout changes. */
	attachAll(): void {
		if (!this.getSettings().showToolbar) return;
		for (const view of this.markdownViews()) {
			if (!view.containerEl.querySelector(`:scope > .${BAR_CLASS}`)) this.attach(view);
		}
	}

	/** Rebuilds every bar, e.g. after meanings or settings change. */
	refresh(): void {
		this.removeAll();
		this.attachAll();
	}

	/** Removes every bar. */
	removeAll(): void {
		for (const view of this.markdownViews()) {
			view.containerEl.querySelectorAll(`:scope > .${BAR_CLASS}`).forEach((el) => el.remove());
		}
	}

	private markdownViews(): MarkdownView[] {
		return this.workspace
			.getLeavesOfType('markdown')
			.map((leaf) => leaf.view)
			.filter((view): view is MarkdownView => view instanceof MarkdownView);
	}

	private attach(view: MarkdownView): void {
		const settings = this.getSettings();
		const bar = view.containerEl.createDiv({ cls: BAR_CLASS, attr: { role: 'toolbar', 'aria-label': 'Highlight colours' } });
		bar.toggleClass('mhl-show-names', settings.showNames);

		for (const colour of COLOUR_IDS) {
			const label = colourLabel(colour, settings.meanings);
			const button = bar.createEl('button', {
				cls: 'mhl-toolbar-button',
				attr: { type: 'button', 'aria-label': `Highlight as ${label}` },
			});
			button.style.setProperty('--mhl-dot', `var(--color-${colour})`);
			button.style.setProperty('--mhl-bg', `var(--highlight-background-${colour})`);
			button.createSpan({ cls: 'mhl-toolbar-dot' });
			button.createSpan({ cls: 'mhl-toolbar-label', text: label });
			// Keep focus and selection in the editor.
			button.addEventListener('mousedown', (e) => e.preventDefault());
			button.addEventListener('click', () => applyHighlight(view.editor, colour, settings.meanings));
		}
	}
}
