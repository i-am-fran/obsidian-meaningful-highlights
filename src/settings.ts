import { App, PluginSettingTab, Setting } from "obsidian";
import { ColorKey, HUES, PALETTE, SHADES, colorLabel } from "./flexoki";
import { validateSymbol } from "./parser";
import { Category, DEFAULT_SETTINGS, newCategoryId, spareSymbol } from "./settings-data";
import type MeaningfulHighlights from "./main";

export * from "./settings-data";

export class HighlighterSettingTab extends PluginSettingTab {
	private closePalette: (() => void) | null = null;

	constructor(app: App, private plugin: MeaningfulHighlights) {
		super(app, plugin);
	}

	hide(): void {
		this.closePalette?.();
	}

	display(): void {
		const { containerEl } = this;
		this.closePalette?.();
		containerEl.empty();

		const intro = containerEl.createEl("p", { cls: "setting-item-description" });
		intro.appendText("Start a highlight with a marker to colour it, e.g. ");
		intro.createEl("code", { text: "==(!)text==" });
		intro.appendText(". The marker is hidden unless you're editing that highlight.");

		new Setting(containerEl)
			.setName("Highlight opacity")
			.setDesc("How strong the background colour is.")
			.addSlider((s) =>
				s
					.setLimits(0.1, 1, 0.05)
					.setValue(this.plugin.settings.opacity)
					.setDynamicTooltip()
					.onChange(async (v) => {
						this.plugin.settings.opacity = v;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Include uncategorised highlights in export")
			.setDesc("Plain ==highlights== go under an \"Uncategorised\" heading at the end.")
			.addToggle((t) =>
				t.setValue(this.plugin.settings.includeUncategorised).onChange(async (v) => {
					this.plugin.settings.includeUncategorised = v;
					await this.plugin.saveSettings();
				}),
			);

		const colorBar = new Setting(containerEl)
			.setDesc("When you select text, show the highlight colours at the bottom of the note. Click one to highlight the selection, or select inside a highlight to change its colour.")
			.addToggle((t) =>
				t.setValue(this.plugin.settings.showColorBar).onChange(async (v) => {
					this.plugin.settings.showColorBar = v;
					await this.plugin.saveSettings();
				}),
			);
		colorBar.nameEl.appendText("Colour bar");
		colorBar.nameEl.createSpan({ cls: "mhl-beta-badge", text: "Beta" });

		new Setting(containerEl)
			.setName("Categories")
			.setDesc("Order here is the order of sections in the export.")
			.setHeading();

		this.plugin.settings.categories.forEach((cat, index) => this.renderCategory(containerEl, cat, index));

		new Setting(containerEl).addButton((b) =>
			b
				.setButtonText("Add category")
				.setCta()
				.onClick(async () => {
					const used = new Set(this.plugin.settings.categories.map((c) => c.symbol));
					const symbol = spareSymbol(used);
					this.plugin.settings.categories.push({
						id: newCategoryId(),
						name: "New category",
						symbol,
						light: "cyan-400",
						dark: "cyan-600",
					});
					if (symbol) await this.plugin.saveSettings();
					this.display();
				}),
		);

		// Replaces every category, including ones the user added, so it takes a
		// second click to confirm.
		new Setting(containerEl)
			.setName("Reset categories")
			.setDesc("Restore the default categories with their original names, markers and colours. Categories you added are removed.")
			.addButton((b) => {
				let armed = false;
				let disarmTimer: number | undefined;
				b.setButtonText("Reset to defaults").onClick(async () => {
					if (!armed) {
						armed = true;
						b.setButtonText("Click again to reset").setWarning();
						disarmTimer = window.setTimeout(() => {
							armed = false;
							b.setButtonText("Reset to defaults").buttonEl.removeClass("mod-warning");
						}, 4000);
						return;
					}
					window.clearTimeout(disarmTimer);
					this.plugin.settings.categories = DEFAULT_SETTINGS.categories.map((c) => ({ ...c }));
					await this.plugin.saveSettings();
					this.display();
				});
			});
	}

	private renderCategory(containerEl: HTMLElement, cat: Category, index: number): void {
		const categories = this.plugin.settings.categories;
		const row = new Setting(containerEl).setClass("mhl-setting-row");

		const preview = row.nameEl.createSpan({ cls: `mhl mhl-${cat.id} mhl-setting-preview` });
		const updatePreview = () => preview.setText(`(${cat.symbol}) ${cat.name}`);
		updatePreview();

		row.addText((t) => {
			t.inputEl.addClass("mhl-name-input");
			t.setPlaceholder("Name")
				.setValue(cat.name)
				.onChange(async (v) => {
					const name = v.trim();
					t.inputEl.toggleClass("mhl-invalid", !name);
					if (!name) return;
					cat.name = name;
					updatePreview();
					await this.plugin.saveSettings();
				});
		});

		row.addText((t) => {
			t.inputEl.addClass("mhl-symbol-input");
			t.inputEl.maxLength = 3;
			t.setPlaceholder("!")
				.setValue(cat.symbol)
				.onChange(async (v) => {
					let error = validateSymbol(v);
					if (!error && categories.some((c) => c !== cat && c.symbol === v)) {
						error = "Already used by another category";
					}
					t.inputEl.toggleClass("mhl-invalid", !!error);
					t.inputEl.title = error ?? "";
					if (error) return;
					cat.symbol = v;
					updatePreview();
					await this.plugin.saveSettings();
				});
		});

		const addColor = (mode: "light" | "dark") => {
			const label = mode === "light" ? "Light mode colour" : "Dark mode colour";
			const swatch = row.controlEl.createEl("button", {
				cls: "mhl-swatch",
				attr: { type: "button", "aria-label": label, "aria-haspopup": "listbox", "aria-expanded": "false" },
			});
			const paint = () => {
				swatch.style.backgroundColor = PALETTE[cat[mode]];
				swatch.title = `${label}: ${colorLabel(cat[mode])}`;
			};
			paint();
			swatch.addEventListener("click", () => {
				if (swatch.hasClass("is-open")) return this.closePalette?.();
				this.openPalette(row.settingEl, swatch, cat[mode], async (key) => {
					cat[mode] = key;
					paint();
					await this.plugin.saveSettings();
				});
			});
		};
		addColor("light");
		addColor("dark");

		row.addExtraButton((b) =>
			b
				.setIcon("arrow-up")
				.setTooltip("Move up")
				.setDisabled(index === 0)
				.onClick(async () => {
					if (index === 0) return;
					[categories[index - 1], categories[index]] = [categories[index], categories[index - 1]];
					await this.plugin.saveSettings();
					this.display();
				}),
		);
		row.addExtraButton((b) =>
			b
				.setIcon("arrow-down")
				.setTooltip("Move down")
				.setDisabled(index === categories.length - 1)
				.onClick(async () => {
					if (index === categories.length - 1) return;
					[categories[index + 1], categories[index]] = [categories[index], categories[index + 1]];
					await this.plugin.saveSettings();
					this.display();
				}),
		);
		row.addExtraButton((b) =>
			b
				.setIcon("trash")
				.setTooltip("Delete category")
				.onClick(async () => {
					categories.splice(index, 1);
					await this.plugin.saveSettings();
					this.display();
				}),
		);
	}

	/**
	 * Shows a grid of palette swatches as a new line inside `rowEl`; colour names
	 * only appear as tooltips. It lives inside the settings page rather than on
	 * document.body, so Obsidian's settings modal can't hide it, steal its focus or
	 * swallow its clicks.
	 */
	private openPalette(rowEl: HTMLElement, anchor: HTMLElement, current: ColorKey, onPick: (key: ColorKey) => void): void {
		this.closePalette?.();
		anchor.addClass("is-open");
		anchor.setAttr("aria-expanded", "true");

		const palette = createDiv({ cls: "mhl-palette", attr: { role: "listbox", "aria-label": anchor.getAttr("aria-label") ?? "" } });
		rowEl.appendChild(palette);
		for (const hue of HUES) {
			for (const shade of SHADES) {
				const key: ColorKey = `${hue}-${shade}`;
				const option = palette.createEl("button", {
					cls: "mhl-palette-swatch",
					attr: { type: "button", role: "option", "aria-label": colorLabel(key), title: colorLabel(key) },
				});
				option.style.backgroundColor = PALETTE[key];
				if (key === current) {
					option.addClass("is-selected");
					option.setAttr("aria-selected", "true");
				}
				option.addEventListener("click", () => {
					close();
					onPick(key);
				});
			}
		}

		palette.addEventListener("keydown", (e) => {
			if (e.key !== "Escape") return;
			// Stop the settings modal from treating Escape as "close settings".
			e.preventDefault();
			e.stopPropagation();
			close();
			anchor.focus();
		});

		const close = () => {
			palette.remove();
			anchor.removeClass("is-open");
			anchor.setAttr("aria-expanded", "false");
			if (this.closePalette === close) this.closePalette = null;
		};
		this.closePalette = close;
		palette.scrollIntoView({ block: "nearest" });
	}
}
