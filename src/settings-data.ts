// Settings shape, defaults and validation. No `obsidian` import so this module
// can be unit-tested.

import { ColorKey, isColorKey } from "./flexoki";
import { splitMarker, validateSymbol } from "./parser";

export interface Category {
	id: string;
	name: string;
	symbol: string;
	light: ColorKey;
	dark: ColorKey;
}

/** A marker symbol that is no longer allowed, and the category it belonged to. */
export interface LegacyMarker {
	symbol: string;
	categoryId: string;
}

export interface HighlighterSettings {
	categories: Category[];
	/** Highlight background opacity, 0.1–1. */
	opacity: number;
	includeUncategorised: boolean;
	/** Beta: show a bar of category colours at the bottom of each note. */
	showColorBar: boolean;
	/** Old markers that may still be in notes, for the "Update old markers" commands. */
	legacyMarkers: LegacyMarker[];
}

// Older versions used `(*)` for Key idea. It's always listed so notes written
// before any settings were saved can still be updated.
const KEY_IDEA_LEGACY: LegacyMarker = { symbol: "*", categoryId: "key-idea" };

// Yellow is left out on purpose: it is Obsidian's default highlight colour,
// so a yellow category would look the same as an uncategorised highlight.
export const DEFAULT_SETTINGS: HighlighterSettings = {
	categories: [
		{ id: "important", name: "Important", symbol: "!", light: "red-400", dark: "red-600" },
		{ id: "question", name: "Question", symbol: "?", light: "purple-400", dark: "purple-600" },
		{ id: "key-idea", name: "Key idea", symbol: "k", light: "blue-400", dark: "blue-600" },
		{ id: "agree", name: "Agree", symbol: "+", light: "green-400", dark: "green-600" },
		{ id: "disagree", name: "Disagree", symbol: "-", light: "orange-400", dark: "orange-600" },
	],
	opacity: 0.35,
	includeUncategorised: true,
	showColorBar: false,
	legacyMarkers: [KEY_IDEA_LEGACY],
};

const ID_RE = /^[a-z0-9-]{1,40}$/;

// Offered to new categories, and to saved ones whose symbol is no longer valid.
const SPARE_SYMBOLS = ["@", "&", "^", ":", ";", "/", "a", "b", "c", "d", "e"];

export function spareSymbol(used: Set<string>): string {
	return SPARE_SYMBOLS.find((s) => !used.has(s)) ?? "";
}

export function newCategoryId(): string {
	return `cat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/** True when `(symbol)` would be read as a marker, so old notes may contain it. */
function isMarkerSymbol(symbol: string): boolean {
	return splitMarker(`(${symbol})`)?.symbol === symbol;
}

export interface SanitizeResult {
	settings: HighlighterSettings;
	/** Categories whose saved symbol was invalid and has been replaced. */
	repaired: { name: string; from: string; to: string }[];
}

/** Validates data loaded from data.json, dropping or repairing anything malformed. */
export function sanitizeSettings(raw: unknown): SanitizeResult {
	const data = (raw && typeof raw === "object" ? raw : {}) as Partial<HighlighterSettings>;
	const settings: HighlighterSettings = {
		categories: [],
		opacity: DEFAULT_SETTINGS.opacity,
		includeUncategorised: DEFAULT_SETTINGS.includeUncategorised,
		showColorBar: DEFAULT_SETTINGS.showColorBar,
		legacyMarkers: [],
	};
	const repaired: SanitizeResult["repaired"] = [];

	if (typeof data.opacity === "number" && data.opacity >= 0.1 && data.opacity <= 1) {
		settings.opacity = data.opacity;
	}
	if (typeof data.includeUncategorised === "boolean") {
		settings.includeUncategorised = data.includeUncategorised;
	}
	if (typeof data.showColorBar === "boolean") {
		settings.showColorBar = data.showColorBar;
	}

	// Only symbols that are still invalid are kept, so rewriting them can never
	// touch a marker that belongs to a current category.
	const legacy = new Map<string, LegacyMarker>();
	const addLegacy = (m: LegacyMarker) => {
		if (!legacy.has(m.symbol)) legacy.set(m.symbol, { symbol: m.symbol, categoryId: m.categoryId });
	};
	addLegacy(KEY_IDEA_LEGACY);
	for (const m of Array.isArray(data.legacyMarkers) ? (data.legacyMarkers as Partial<LegacyMarker>[]) : []) {
		if (!m || typeof m.symbol !== "string" || typeof m.categoryId !== "string") continue;
		if (validateSymbol(m.symbol) && isMarkerSymbol(m.symbol)) addLegacy(m as LegacyMarker);
	}

	if (!Array.isArray(data.categories)) {
		settings.categories = DEFAULT_SETTINGS.categories.map((c) => ({ ...c }));
		settings.legacyMarkers = [...legacy.values()];
		return { settings, repaired };
	}

	const ids = new Set<string>();
	const symbols = new Set<string>();
	const saved = data.categories as Partial<Category>[];
	// Valid symbols saved further down must not be handed out as replacements.
	const reserved = new Set(saved.map((c) => c?.symbol).filter((s): s is string => typeof s === "string" && !validateSymbol(s)));
	for (const c of saved) {
		if (!c || typeof c.symbol !== "string" || symbols.has(c.symbol)) continue;
		let id = typeof c.id === "string" && ID_RE.test(c.id) ? c.id : newCategoryId();
		if (ids.has(id)) id = newCategoryId();
		const name = typeof c.name === "string" && c.name.trim() ? c.name.trim() : "Untitled";

		// Symbols allowed by older versions are swapped rather than dropping the
		// category: back to the default symbol for a default category, otherwise
		// a spare one. The old symbol is remembered so notes can be updated.
		let symbol = c.symbol;
		if (validateSymbol(symbol)) {
			const fallback = DEFAULT_SETTINGS.categories.find((d) => d.id === id)?.symbol;
			symbol = fallback && !reserved.has(fallback) ? fallback : spareSymbol(reserved);
			if (!symbol) continue;
			reserved.add(symbol);
			if (isMarkerSymbol(c.symbol)) {
				addLegacy({ symbol: c.symbol, categoryId: id });
				repaired.push({ name, from: c.symbol, to: symbol });
			}
		}

		ids.add(id);
		symbols.add(symbol);
		settings.categories.push({
			id,
			name,
			symbol,
			light: isColorKey(c.light) ? c.light : "blue-400",
			dark: isColorKey(c.dark) ? c.dark : "blue-600",
		});
	}
	settings.legacyMarkers = [...legacy.values()];
	return { settings, repaired };
}
