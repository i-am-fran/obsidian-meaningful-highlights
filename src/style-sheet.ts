import { PALETTE, hexToRgba } from "./flexoki";
import { swatchIconId } from "./highlight-commands";
import type { HighlighterSettings } from "./settings";

const STYLE_ID = "mhl-vars";

/**
 * Writes per-category colour variables for light and dark themes: the
 * highlight background, and a solid swatch colour for command icons.
 */
export function updateStyleSheet(settings: HighlighterSettings): void {
	let el = document.getElementById(STYLE_ID);
	if (!el) {
		el = document.head.createEl("style", { attr: { id: STYLE_ID } });
	}
	// Category ids are validated against [a-z0-9-] and colours come from the
	// fixed palette, so nothing user-typed ends up in this CSS.
	el.textContent = settings.categories
		.map((c) => {
			const light = hexToRgba(PALETTE[c.light], settings.opacity);
			const dark = hexToRgba(PALETTE[c.dark], settings.opacity);
			return [
				`body.theme-light .mhl-${c.id} { --mhl-bg: ${light}; }`,
				`body.theme-dark .mhl-${c.id} { --mhl-bg: ${dark}; }`,
				`body.theme-light { --${swatchIconId(c.id)}: ${PALETTE[c.light]}; }`,
				`body.theme-dark { --${swatchIconId(c.id)}: ${PALETTE[c.dark]}; }`,
			].join("\n");
		})
		.join("\n");
}

export function removeStyleSheet(): void {
	document.getElementById(STYLE_ID)?.remove();
}
