import { describe, expect, it } from "vitest";
import { applyEdits, findHighlights, highlightEdit, markerRewrites, maskCode, validateSymbol } from "../src/parser";

const cats = [
	{ id: "important", symbol: "!" },
	{ id: "question", symbol: "?" },
	{ id: "key", symbol: "k" },
	{ id: "agree", symbol: "+" },
	{ id: "multi", symbol: "!!" },
];

const summary = (text: string) =>
	findHighlights(text, cats).map((h) => [h.categoryId, h.text]);

describe("findHighlights", () => {
	it("maps each symbol to its category", () => {
		expect(summary("==(!)a== ==(?)b== ==(k)c== ==(+)d== ==(!!)e==")).toEqual([
			["important", "a"],
			["question", "b"],
			["key", "c"],
			["agree", "d"],
			["multi", "e"],
		]);
	});

	it("treats plain and unknown-marker highlights as uncategorised", () => {
		expect(summary("==plain== and ==(#)unknown==")).toEqual([
			[null, "plain"],
			[null, "(#)unknown"],
		]);
	});

	it("trims a space after the marker", () => {
		expect(summary("==(!) spaced ==")).toEqual([["important", "spaced"]]);
	});

	it("skips empty highlights", () => {
		expect(summary("==(!)== ==  ==")).toEqual([]);
	});

	it("allows single = inside but not across lines", () => {
		expect(summary("==a=b==")).toEqual([[null, "a=b"]]);
		expect(summary("==one\ntwo==")).toEqual([]);
	});

	it("returns correct offsets", () => {
		const text = "x ==(!)hi== y";
		const [h] = findHighlights(text, cats);
		expect(text.slice(h.from, h.to)).toBe("==(!)hi==");
		expect(text.slice(h.contentFrom, h.contentTo)).toBe("(!)hi");
		expect(text.slice(h.markerFrom, h.markerTo)).toBe("(!)");
	});

	it("ignores code fences, inline code and frontmatter", () => {
		const text = [
			"---",
			"title: ==(!)no==",
			"---",
			"```",
			"==(!)no==",
			"```",
			"~~~~js",
			"==(!)no==",
			"~~~~",
			"`==(!)no==` but ==(?)yes==",
		].join("\n");
		expect(summary(text)).toEqual([["question", "yes"]]);
	});

	it("can skip masking", () => {
		expect(findHighlights("`==(!)x==`", cats, { skipCode: false })).toHaveLength(1);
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
		expect(summary("```\n==(!)no==")).toEqual([]);
	});
});

describe("validateSymbol", () => {
	it("accepts short symbols", () => {
		expect(validateSymbol("!")).toBeNull();
		expect(validateSymbol("!!!")).toBeNull();
	});
	it("rejects bad symbols", () => {
		expect(validateSymbol("")).not.toBeNull();
		expect(validateSymbol("!!!!")).not.toBeNull();
		expect(validateSymbol("a b")).not.toBeNull();
		expect(validateSymbol(")")).not.toBeNull();
		expect(validateSymbol("=")).not.toBeNull();
	});
	it("accepts letters and rejects Markdown characters", () => {
		expect(validateSymbol("k")).toBeNull();
		expect(validateSymbol("ab")).toBeNull();
		for (const s of ["*", "_", "~", "`", "$", "%", "[", "]", "\\", "<", ">", "|", "#", "a*"]) {
			expect(validateSymbol(s), s).not.toBeNull();
		}
	});
});

describe("highlightEdit", () => {
	const apply = (line: string, from: number, to: number, symbol: string | null) => {
		const edit = highlightEdit(line, from, to, cats, symbol);
		return edit && line.slice(0, edit.from) + edit.insert + line.slice(edit.to);
	};

	it("wraps the selection, leaving surrounding spaces outside", () => {
		expect(apply("a bc d", 1, 5, "!")).toBe("a ==(!)bc== d");
		expect(apply("a bc d", 2, 4, null)).toBe("a ==bc== d");
	});

	it("changes the marker of the highlight under the cursor or selection", () => {
		expect(apply("x ==(!)abc== y", 8, 8, "?")).toBe("x ==(?)abc== y");
		expect(apply("x ==(!)abc== y", 7, 10, null)).toBe("x ==abc== y");
		expect(apply("x ==abc== y", 5, 5, "+")).toBe("x ==(+)abc== y");
	});

	it("does nothing without a usable selection", () => {
		expect(apply("plain", 2, 2, "!")).toBeNull();
		expect(apply("a   b", 1, 4, "!")).toBeNull();
		expect(apply("x ==(!)abc== y", 8, 8, "!")).toBeNull();
		expect(apply("a ==b== c", 0, 9, "!")).toBeNull();
	});
});

describe("markerRewrites", () => {
	const rewrite = (text: string) => applyEdits(text, markerRewrites(text, new Map([["*", "k"], ["#", "@"]])));

	it("rewrites the marker in every highlight", () => {
		expect(rewrite("==(*)a== and ==(#) b== ==(!)c==")).toBe("==(k)a== and ==(@) b== ==(!)c==");
	});

	it("leaves text outside highlights, mid-highlight and code alone", () => {
		const text = "(*) plain ==x (*)== `==(*)code==`\n```\n==(*)fenced==\n```";
		expect(rewrite(text)).toBe(text);
	});
});
