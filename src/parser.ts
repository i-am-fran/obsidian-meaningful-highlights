// Pure parsing helpers. No `obsidian` import so this module can be unit-tested.

export interface CategoryRef {
	id: string;
	symbol: string;
}

export interface HighlightMatch {
	/** Category id, or null for a plain or unknown-marker highlight. */
	categoryId: string | null;
	/** Highlight text without the `==` delimiters or the marker, trimmed. */
	text: string;
	/** Start of the opening `==`. */
	from: number;
	/** End of the closing `==`. */
	to: number;
	/** Range between the delimiters (marker included). */
	contentFrom: number;
	contentTo: number;
	/** Range of the `(sym)` marker; equal values when there is no marker. */
	markerFrom: number;
	markerTo: number;
}

// `==` ... `==` on one line; single `=` inside is allowed, `==` is not.
const HIGHLIGHT_RE = /==((?:[^=\n]|=(?!=))+?)==/g;
// Marker at the very start of the highlight: `(x)`, 1–3 chars.
const MARKER_RE = /^\(([^\s()=]{1,3})\)/;
const INVALID_SYMBOL_RE = /[\s()=]/;
// Characters Markdown or Obsidian give a meaning to (emphasis, strikethrough,
// code, math, comments, links, HTML, tables, tags). In a marker they can pair
// with text further on and e.g. turn the rest of the line italic.
const MARKDOWN_SYMBOL_RE = /[*_~`$%[\]\\<>|#]/;

/** Returns an error message, or null when the symbol is valid. */
export function validateSymbol(symbol: string): string | null {
	if (symbol.length < 1 || symbol.length > 3) return "Use 1–3 characters";
	if (INVALID_SYMBOL_RE.test(symbol)) return "No spaces, ( ) or =";
	if (MARKDOWN_SYMBOL_RE.test(symbol)) return "No Markdown characters: * _ ~ ` $ % [ ] \\ < > | #";
	return null;
}

/** Splits `(sym)rest` into symbol + rest. Returns null without a marker. */
export function splitMarker(content: string): { symbol: string; length: number } | null {
	const m = MARKER_RE.exec(content);
	return m ? { symbol: m[1], length: m[0].length } : null;
}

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
		const f = /^ {0,3}(`{3,}|~{3,})/.exec(line[0]);
		if (fence) {
			if (f && f[1][0] === fence.char && f[1].length >= fence.len) {
				blank(fence.start, end);
				fence = null;
			}
		} else if (f) {
			fence = { char: f[1][0], len: f[1].length, start };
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
export function findHighlights(
	text: string,
	categories: CategoryRef[],
	options: { skipCode?: boolean } = {},
): HighlightMatch[] {
	const bySymbol = new Map(categories.map((c) => [c.symbol, c.id]));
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

		const marker = splitMarker(content);
		const categoryId = marker ? bySymbol.get(marker.symbol) ?? null : null;
		// Unknown markers are treated as part of the text.
		const markerLength = categoryId ? marker!.length : 0;

		const body = content.slice(markerLength).trim();
		if (body.length === 0) continue;

		results.push({
			categoryId,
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
 * Works out how to apply a category (`symbol`, or null for a plain highlight)
 * to the selection `from`–`to` within one line. A selection or cursor inside an
 * existing highlight changes that highlight's marker; otherwise the selected
 * text is wrapped in a new highlight. Returns null when there is nothing to do.
 */
export function highlightEdit(
	line: string,
	from: number,
	to: number,
	categories: CategoryRef[],
	symbol: string | null,
): TextEdit | null {
	const marker = symbol ? `(${symbol})` : "";
	const highlights = findHighlights(line, categories, { skipCode: false });

	const target = highlights.find((h) => from >= h.from && to <= h.to);
	if (target) {
		const current = line.slice(target.markerFrom, target.markerTo);
		if (current === marker) return null;
		return { from: target.markerFrom, to: target.markerTo, insert: marker };
	}

	// Leave surrounding whitespace outside the new highlight.
	const selected = line.slice(from, to);
	const start = from + (selected.length - selected.trimStart().length);
	const end = to - (selected.length - selected.trimEnd().length);
	if (start >= end) return null;

	const text = line.slice(start, end);
	if (text.includes("==") || highlights.some((h) => h.from < end && h.to > start)) return null;
	return { from: start, to: end, insert: `==${marker}${text}==` };
}

/**
 * Edits that change old markers to new ones (`symbol` → replacement, from
 * `renames`) in every highlight in `text`, outside frontmatter and code.
 * Returned in document order.
 */
export function markerRewrites(text: string, renames: Map<string, string>): TextEdit[] {
	const refs = [...renames.keys()].map((symbol) => ({ id: symbol, symbol }));
	return findHighlights(text, refs).flatMap((h) =>
		h.categoryId === null ? [] : [{ from: h.markerFrom, to: h.markerTo, insert: `(${renames.get(h.categoryId)})` }],
	);
}

/** Applies non-overlapping edits given in document order. */
export function applyEdits(text: string, edits: TextEdit[]): string {
	let out = text;
	for (let i = edits.length - 1; i >= 0; i--) {
		const e = edits[i];
		out = out.slice(0, e.from) + e.insert + out.slice(e.to);
	}
	return out;
}
