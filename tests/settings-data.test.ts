import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, sanitizeSettings } from "../src/settings-data";

const cat = (id: string, symbol: string) => ({ id, name: id, symbol, light: "red-400", dark: "red-600" });
const symbols = (raw: unknown) => sanitizeSettings(raw).settings.categories.map((c) => [c.id, c.symbol]);

describe("sanitizeSettings", () => {
	it("uses defaults, with the old Key idea marker listed, when nothing is saved", () => {
		const { settings, repaired } = sanitizeSettings(null);
		expect(settings.categories).toEqual(DEFAULT_SETTINGS.categories);
		expect(settings.legacyMarkers).toEqual([{ symbol: "*", categoryId: "key-idea" }]);
		expect(repaired).toEqual([]);
	});

	it("swaps the old Key idea symbol back to its default", () => {
		const { settings, repaired } = sanitizeSettings({ categories: [cat("key-idea", "*")] });
		expect(settings.categories[0].symbol).toBe("k");
		expect(repaired).toEqual([{ name: "key-idea", from: "*", to: "k" }]);
	});

	it("gives other invalid symbols a spare one and remembers the old marker", () => {
		const { settings } = sanitizeSettings({ categories: [cat("mine", "#")] });
		expect(settings.categories[0].symbol).toBe("@");
		expect(settings.legacyMarkers).toContainEqual({ symbol: "#", categoryId: "mine" });
	});

	it("never hands out a symbol saved further down, or the same spare twice", () => {
		expect(symbols({ categories: [cat("a", "#"), cat("b", "$"), cat("c", "@")] })).toEqual([
			["a", "&"],
			["b", "^"],
			["c", "@"],
		]);
		expect(symbols({ categories: [cat("key-idea", "*"), cat("other", "k")] })).toEqual([
			["key-idea", "@"],
			["other", "k"],
		]);
	});

	it("keeps saved legacy markers only while their symbol is still invalid", () => {
		const { settings } = sanitizeSettings({
			categories: [],
			legacyMarkers: [
				{ symbol: "$", categoryId: "x" },
				{ symbol: "!", categoryId: "y" },
				{ symbol: "a b", categoryId: "z" },
			],
		});
		expect(settings.legacyMarkers).toEqual([
			{ symbol: "*", categoryId: "key-idea" },
			{ symbol: "$", categoryId: "x" },
		]);
	});
});
