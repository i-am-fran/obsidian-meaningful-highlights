// Pure parsing helpers. No `obsidian` import so this module can be unit-tested.

import { COLOR_EMOJI, readColorMarker, type ColorId } from "./colors";

export interface HighlightMatch {
	/** Colour of the highlight; "yellow" for a plain one. */
	color: ColorId;
	/** Highlight text without the `==` delimiters or the marker, trimmed. */
	text: string;
	/** Start of the opening `==`. */
	from: number;
	/** End of the closing `==`. */
	to: number;
	/** Range between the delimiters (marker included). */
	contentFrom: number;
	contentTo: number;
	/** Range of the colour emoji; equal values when there is no marker. */
	markerFrom: number;
	markerTo: number;
}

// `==` ... `==` on one line; single `=` inside is allowed, `==` is not.
const HIGHLIGHT_RE = /==((?:[^=\n]|=(?!=))+?)==/g;

/**
 * Replaces frontmatter, fenced code blocks and inline code with spaces so that
 * offsets are preserved but `==` inside them is never matched.
 */
export function maskCode(text: string): string {
	const out = text.split("");
	const blank = (from: number, to: number) => {
		for (let i = from; i < to; i++) if (out[i] !== "\n") out[i] = " ";
	};

	// YAML frontmatter.
	const fm = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
	if (fm) blank(0, fm[0].length);

	// Fenced code blocks (``` or ~~~, closed by a fence of the same char, at least as long).
	const lineRe = /^.*$/gm;
	let fence: { char: string; len: number; start: number } | null = null;
	let line: RegExpExecArray | null;
	while ((line = lineRe.exec(text)) !== null) {
		const start = line.index;
		const end = start + line[0].length;
		const run = /^ {0,3}(`{3,}|~{3,})/.exec(line[0])?.[1];
		if (fence) {
			if (run && run.charAt(0) === fence.char && run.length >= fence.len) {
				blank(fence.start, end);
				fence = null;
			}
		} else if (run) {
			fence = { char: run.charAt(0), len: run.length, start };
		}
		if (line[0].length === 0) lineRe.lastIndex++;
	}
	if (fence) blank(fence.start, text.length);

	// Inline code spans, on what is left.
	const masked = out.join("");
	const inlineRe = /(`+)[^`\n][^\n]*?\1/g;
	let m: RegExpExecArray | null;
	while ((m = inlineRe.exec(masked)) !== null) blank(m.index, m.index + m[0].length);

	return out.join("");
}

/**
 * Finds all `==highlights==` in `text`. With `skipCode`, highlights inside
 * frontmatter and code are ignored.
 */
export function findHighlights(text: string, options: { skipCode?: boolean } = {}): HighlightMatch[] {
	const source = options.skipCode === false ? text : maskCode(text);
	const results: HighlightMatch[] = [];

	HIGHLIGHT_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = HIGHLIGHT_RE.exec(source)) !== null) {
		const from = m.index;
		const to = from + m[0].length;
		const contentFrom = from + 2;
		const contentTo = to - 2;
		const content = text.slice(contentFrom, contentTo);

		const marker = readColorMarker(content);
		const markerLength = marker ? marker.length : 0;

		const body = content.slice(markerLength).trim();
		if (body.length === 0) continue;

		results.push({
			color: marker ? marker.color : "yellow",
			text: body,
			from,
			to,
			contentFrom,
			contentTo,
			markerFrom: contentFrom,
			markerTo: contentFrom + markerLength,
		});
	}
	return results;
}

export interface TextEdit {
	from: number;
	to: number;
	insert: string;
}

/**
 * Works out how to apply `color` to the selection `from`–`to` within one line.
 * A selection or cursor inside an existing highlight recolours that highlight;
 * otherwise the selected text is wrapped in a new highlight. Returns null when
 * there is nothing to do.
 */
export function highlightEdit(line: string, from: number, to: number, color: ColorId): TextEdit | null {
	const emoji = COLOR_EMOJI[color];
	const highlights = findHighlights(line, { skipCode: false });

	const target = highlights.find((h) => from >= h.from && to <= h.to);
	if (target) {
		if (target.color === color) return null;
		return { from: target.markerFrom, to: target.markerTo, insert: emoji };
	}

	// Leave surrounding whitespace outside the new highlight.
	const selected = line.slice(from, to);
	const start = from + (selected.length - selected.trimStart().length);
	const end = to - (selected.length - selected.trimEnd().length);
	if (start >= end) return null;

	const text = line.slice(start, end);
	if (text.includes("==") || highlights.some((h) => h.from < end && h.to > start)) return null;
	return { from: start, to: end, insert: `==${emoji}${text}==` };
}
