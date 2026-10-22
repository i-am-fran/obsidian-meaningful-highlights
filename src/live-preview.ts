import { syntaxTree } from "@codemirror/language";
import { EditorState, RangeSetBuilder, StateEffect } from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, PluginValue, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { editorLivePreviewField } from "obsidian";
import { findHighlights } from "./parser";
import type { HighlighterSettings } from "./settings";

/** Dispatch to an editor to rebuild decorations after settings change. */
export const refreshHighlights = StateEffect.define<null>();

const hideMarker = Decoration.replace({});

// Node names from Obsidian's Markdown parser for places where `==` is literal.
const LITERAL_NODE_RE = /codeblock|inline-code|frontmatter|math|comment/;

function isLiteral(state: EditorState, pos: number): boolean {
	for (let node: ReturnType<typeof syntaxTree>["topNode"] | null = syntaxTree(state).resolveInner(pos, 1); node; node = node.parent) {
		if (LITERAL_NODE_RE.test(node.name)) return true;
	}
	return false;
}

export function buildLivePreviewPlugin(getSettings: () => HighlighterSettings) {
	class HighlightView implements PluginValue {
		decorations: DecorationSet;

		constructor(view: EditorView) {
			this.decorations = this.build(view);
		}

		update(update: ViewUpdate): void {
			const refreshed = update.transactions.some((tr) => tr.effects.some((e) => e.is(refreshHighlights)));
			if (refreshed || update.docChanged || update.viewportChanged || update.selectionSet) {
				this.decorations = this.build(update.view);
			}
		}

		private build(view: EditorView): DecorationSet {
			const builder = new RangeSetBuilder<Decoration>();
			const { state } = view;
			const categories = getSettings().categories;
			if (categories.length === 0) return builder.finish();

			// Source mode shows the colour but always keeps the marker visible.
			const livePreview = state.field(editorLivePreviewField, false) ?? false;
			const selection = state.selection.ranges;

			for (const range of view.visibleRanges) {
				const from = state.doc.lineAt(range.from).from;
				const to = state.doc.lineAt(range.to).to;
				const text = state.doc.sliceString(from, to);

				// Code is detected through the syntax tree, since a slice of the
				// document can't tell where fenced blocks or frontmatter start.
				for (const h of findHighlights(text, categories, { skipCode: false })) {
					if (!h.categoryId) continue;
					const start = from + h.from;
					const end = from + h.to;
					if (isLiteral(state, start + 2)) continue;

					builder.add(start, end, Decoration.mark({ class: `mhl mhl-${h.categoryId}` }));

					const editing = selection.some((r) => r.from <= end && r.to >= start);
					if (livePreview && !editing) {
						builder.add(from + h.markerFrom, from + h.markerTo, hideMarker);
					}
				}
			}
			return builder.finish();
		}
	}

	return ViewPlugin.fromClass(HighlightView, { decorations: (v) => v.decorations });
}
