import { describe, expect, it } from "vitest";
import { findHighlights, highlightEdit, maskCode, type HighlightMatch } from "../src/parser";

/** The one highlight in `text`; fails the test when there isn't exactly one. */
function only(text: string): HighlightMatch {
	const all = findHighlights(text);
	expect(all).toHaveLength(1);
	return all[0] as HighlightMatch;
}

const summary = (text: string) => findHighlights(text).map((h) => [h.color, h.text]);

describe("findHighlights", () => {
	it("maps each emoji to its colour", () => {
		expect(summary("==🔴a== ==🟠b== ==🟡c== ==🟢d== ==🔵e== ==🟣f==")).toEqual([
			["red", "a"],
			["orange", "b"],
			["yellow", "c"],
			["green", "d"],
			["blue", "e"],
			["purple", "f"],
		]);
	});

	it("treats a plain highlight as yellow with an empty marker range", () => {
		const h = only("==plain==");
		expect(h).toMatchObject({ color: "yellow", text: "plain" });
		expect(h.markerFrom).toBe(h.contentFrom);
		expect(h.markerTo).toBe(h.contentFrom);
	});

	it("trims a space after the marker", () => {
		expect(summary("==🔴 text==")).toEqual([["red", "text"]]);
	});

	it("reads the square emoji as colours", () => {
		const h = only("==🟥x==");
		expect(h.color).toBe("red");
		expect(h.markerTo - h.markerFrom).toBe(2);
	});

	it("counts only the first code point as the marker", () => {
		expect(summary("==⭐x==")).toEqual([["yellow", "⭐x"]]);
		expect(summary("==🔴\u{FE0F}x==")).toEqual([["red", "\u{FE0F}x"]]);
	});

	it("skips empty highlights", () => {
		expect(summary("==🔴== ==  ==")).toEqual([]);
	});

	it("allows single = inside but not across lines", () => {
		expect(summary("==a=b==")).toEqual([["yellow", "a=b"]]);
		expect(summary("==one\ntwo==")).toEqual([]);
	});

	it("returns correct offsets", () => {
		const text = "x ==🔴hi== y";
		const h = only(text);
		expect(text.slice(h.from, h.to)).toBe("==🔴hi==");
		expect(text.slice(h.contentFrom, h.contentTo)).toBe("🔴hi");
		expect(text.slice(h.markerFrom, h.markerTo)).toBe("🔴");
	});

	it("ignores code fences, inline code and frontmatter", () => {
		const text = [
			"---",
			"title: ==🔴no==",
			"---",
			"```",
			"==🔴no==",
			"```",
			"~~~~js",
			"==🔴no==",
			"~~~~",
			"`==🔴no==` but ==🟠yes==",
		].join("\n");
		expect(summary(text)).toEqual([["orange", "yes"]]);
	});

	it("can skip masking", () => {
		expect(findHighlights("`==🔴x==`", { skipCode: false })).toHaveLength(1);
	});
});

describe("maskCode", () => {
	it("preserves length and newlines", () => {
		const text = "```\ncode\n```\n`a`";
		const masked = maskCode(text);
		expect(masked.length).toBe(text.length);
		expect(masked.split("\n").length).toBe(text.split("\n").length);
	});

	it("masks an unclosed fence to the end", () => {
		expect(summary("```\n==🔴no==")).toEqual([]);
	});
});

describe("highlightEdit", () => {
	it("returns null for a selection running from inside a highlight to outside it", () => {
		expect(highlightEdit("==🔴hi== there", 4, 12, "blue")).toBeNull();
	});

	it("wraps the selection in the colour's emoji", () => {
		expect(highlightEdit("say hello", 4, 9, "green")).toEqual({ from: 4, to: 9, insert: "==🟢hello==" });
	});

	it("leaves surrounding spaces outside the new highlight", () => {
		expect(highlightEdit("a  b  c", 1, 6, "red")).toEqual({ from: 3, to: 4, insert: "==🔴b==" });
	});

	it("recolours the highlight under the cursor", () => {
		expect(highlightEdit("==🔴hi==", 4, 4, "blue")).toEqual({ from: 2, to: 4, insert: "🔵" });
		expect(highlightEdit("==🟥hi==", 4, 4, "green")).toEqual({ from: 2, to: 4, insert: "🟢" });
	});

	it("adds a marker to a plain highlight", () => {
		expect(highlightEdit("==hi==", 3, 3, "red")).toEqual({ from: 2, to: 2, insert: "🔴" });
	});

	it("does nothing when the colour is already set", () => {
		expect(highlightEdit("==🔴hi==", 4, 4, "red")).toBeNull();
		expect(highlightEdit("==hi==", 3, 3, "yellow")).toBeNull();
		expect(highlightEdit("==🟨hi==", 4, 4, "yellow")).toBeNull();
	});

	it("does nothing without a usable selection", () => {
		expect(highlightEdit("plain", 2, 2, "red")).toBeNull();
		expect(highlightEdit("a   b", 1, 4, "red")).toBeNull();
		expect(highlightEdit("a ==b== c", 0, 9, "red")).toBeNull();
		expect(highlightEdit("a ==b== c", 0, 3, "red")).toBeNull();
		expect(highlightEdit("a ==b c", 2, 7, "red")).toBeNull();
	});
});
