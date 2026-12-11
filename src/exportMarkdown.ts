import { COLOUR_IDS, colourLabel, type ColourId } from './colours';
import { findHighlights } from './parser';

/** Builds the export Markdown: one `###` section per colour, in colour order. */
export function highlightsMarkdown(content: string, meanings: Record<ColourId, string>, link: string): { markdown: string; count: number } {
	const highlights = findHighlights(content);
	const sections: string[] = [];
	for (const colour of COLOUR_IDS) {
		const items = highlights.filter((h) => h.colour === colour).map((h) => `- ${h.text}`);
		if (items.length === 0) continue;
		sections.push(`### ${colourLabel(colour, meanings)}\n\n${items.join('\n')}`);
	}
	const markdown = `Highlights from ${link}\n\n${sections.join('\n\n')}\n`;
	return { markdown, count: highlights.length };
}
