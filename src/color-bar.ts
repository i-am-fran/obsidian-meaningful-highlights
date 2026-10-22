import { EditorView } from "@codemirror/view";
import { MarkdownView, Notice, Workspace } from "obsidian";
import { applyHighlight, swatchIconId } from "./highlight-commands";
import type { HighlighterSettings } from "./settings";

const BAR_CLASS = "mhl-color-bar";

/**
 * Editor extension that shows a view's colour bar only while text is selected.
 * The bar sits next to the editor in the view's container, not inside it.
 */
export const colorBarSelectionListener = EditorView.updateListener.of((update) => {
	if (!update.selectionSet && !update.docChanged) return;
	const bar = update.view.dom.closest(".workspace-leaf-content")?.querySelector(`:scope > .${BAR_CLASS}`);
	bar?.toggleClass("is-visible", !update.state.selection.main.empty);
});

/**
 * Beta: a row of category swatches under each Markdown view, shown while text
 * is selected. Clicking one highlights the selection with that category, or
 * recolours the highlight it is in. The first swatch is Obsidian's plain
 * highlight.
 */
export class ColorBar {
	constructor(private workspace: Workspace, private getSettings: () => HighlighterSettings) {}

	/** Adds a bar to every Markdown view that lacks one. Call on layout changes. */
	attachAll(): void {
		if (!this.getSettings().showColorBar) return;
		for (const view of this.markdownViews()) {
			if (!view.containerEl.querySelector(`:scope > .${BAR_CLASS}`)) this.attach(view);
		}
	}

	/** Rebuilds every bar, e.g. after categories or the toggle change. */
	refresh(): void {
		this.removeAll();
		this.attachAll();
	}

	removeAll(): void {
		for (const view of this.markdownViews()) {
			view.containerEl.querySelectorAll(`:scope > .${BAR_CLASS}`).forEach((el) => el.remove());
		}
	}

	private markdownViews(): MarkdownView[] {
		return this.workspace
			.getLeavesOfType("markdown")
			.map((leaf) => leaf.view)
			.filter((view): view is MarkdownView => view instanceof MarkdownView);
	}

	private attach(view: MarkdownView): void {
		const bar = view.containerEl.createDiv({ cls: BAR_CLASS, attr: { role: "toolbar", "aria-label": "Highlight colours" } });
		bar.toggleClass("is-visible", view.editor.somethingSelected());

		// Desktop shows the label on the category colour; mobile shows only a
		// solid dot (dotColor), so every category fits on one row.
		const addSwatch = (label: string, cls: string, symbol: string | null, dotColor: string) => {
			const button = bar.createEl("button", {
				cls: `mhl-color-bar-swatch ${cls}`,
				attr: { type: "button", "aria-label": `Highlight as ${label}`, title: label },
			});
			button.style.setProperty("--mhl-dot", dotColor);
			button.createSpan({ cls: "mhl-color-bar-dot" });
			button.createSpan({ cls: "mhl-color-bar-label", text: label });
			// Keep focus and selection in the editor.
			button.addEventListener("mousedown", (e) => e.preventDefault());
			button.addEventListener("click", () => {
				if (view.getMode() !== "source") {
					new Notice("Switch to editing view to highlight.");
					return;
				}
				applyHighlight(view.editor, this.getSettings(), symbol);
			});
		};

		addSwatch("Default", "mhl-color-bar-default", null, "var(--text-highlight-bg)");
		for (const cat of this.getSettings().categories) {
			addSwatch(cat.name, `mhl mhl-${cat.id}`, cat.symbol, `var(--${swatchIconId(cat.id)})`);
		}
	}
}
