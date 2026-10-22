import type { MarkdownPostProcessor } from "obsidian";
import { splitMarker } from "./parser";
import type { HighlighterSettings } from "./settings";

/** Colours `<mark>` elements that start with a known marker and strips the marker. */
export function buildReadingViewProcessor(getSettings: () => HighlighterSettings): MarkdownPostProcessor {
	return (el) => {
		const marks = el.querySelectorAll("mark");
		if (marks.length === 0) return;
		const bySymbol = new Map(getSettings().categories.map((c) => [c.symbol, c.id]));

		marks.forEach((mark) => {
			// Only a plain text node at the start can carry the marker.
			const first = mark.firstChild;
			if (!first || first.nodeType !== Node.TEXT_NODE) return;

			const text = first.textContent ?? "";
			const marker = splitMarker(text);
			const id = marker && bySymbol.get(marker.symbol);
			if (!marker || !id) return;

			first.textContent = text.slice(marker.length).replace(/^\s+/, "");
			mark.addClass("mhl", `mhl-${id}`);
		});
	};
}
