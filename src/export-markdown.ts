import { COLOR_IDS, colorLabel, type ColorId } from "./colors";
import { findHighlights } from "./parser";

/** Builds the export Markdown: one `###` section per colour, in colour order. */
export function highlightsMarkdown(
	content: string,
	meanings: Record<ColorId, string>,
	link: string,
): { markdown: string; count: number } {
	const highlights = findHighlights(content);
	const sections: string[] = [];
	for (const color of COLOR_IDS) {
		const items = highlights.filter((h) => h.color === color).map((h) => `- ${h.text}`);
		if (items.length === 0) continue;
		sections.push(`### ${colorLabel(color, meanings)}\n\n${items.join("\n")}`);
	}
	const markdown = `Highlights from ${link}\n\n${sections.join("\n\n")}\n`;
	return { markdown, count: highlights.length };
}
