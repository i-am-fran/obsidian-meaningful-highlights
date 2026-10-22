"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => MeaningfulHighlights
});
module.exports = __toCommonJS(main_exports);
var import_obsidian8 = require("obsidian");

// src/color-bar.ts
var import_view = require("@codemirror/view");
var import_obsidian2 = require("obsidian");

// src/highlight-commands.ts
var import_obsidian = require("obsidian");

// src/parser.ts
var HIGHLIGHT_RE = /==((?:[^=\n]|=(?!=))+?)==/g;
var MARKER_RE = /^\(([^\s()=]{1,3})\)/;
var INVALID_SYMBOL_RE = /[\s()=]/;
var MARKDOWN_SYMBOL_RE = /[*_~`$%[\]\\<>|#]/;
function validateSymbol(symbol) {
  if (symbol.length < 1 || symbol.length > 3) return "Use 1\u20133 characters";
  if (INVALID_SYMBOL_RE.test(symbol)) return "No spaces, ( ) or =";
  if (MARKDOWN_SYMBOL_RE.test(symbol)) return "No Markdown characters: * _ ~ ` $ % [ ] \\ < > | #";
  return null;
}
function splitMarker(content) {
  const m = MARKER_RE.exec(content);
  return m ? { symbol: m[1], length: m[0].length } : null;
}
function maskCode(text) {
  const out = text.split("");
  const blank = (from, to) => {
    for (let i = from; i < to; i++) if (out[i] !== "\n") out[i] = " ";
  };
  const fm = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (fm) blank(0, fm[0].length);
  const lineRe = /^.*$/gm;
  let fence = null;
  let line;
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
  const masked = out.join("");
  const inlineRe = /(`+)[^`\n][^\n]*?\1/g;
  let m;
  while ((m = inlineRe.exec(masked)) !== null) blank(m.index, m.index + m[0].length);
  return out.join("");
}
function findHighlights(text, categories, options = {}) {
  var _a;
  const bySymbol = new Map(categories.map((c) => [c.symbol, c.id]));
  const source = options.skipCode === false ? text : maskCode(text);
  const results = [];
  HIGHLIGHT_RE.lastIndex = 0;
  let m;
  while ((m = HIGHLIGHT_RE.exec(source)) !== null) {
    const from = m.index;
    const to = from + m[0].length;
    const contentFrom = from + 2;
    const contentTo = to - 2;
    const content = text.slice(contentFrom, contentTo);
    const marker = splitMarker(content);
    const categoryId = marker ? (_a = bySymbol.get(marker.symbol)) != null ? _a : null : null;
    const markerLength = categoryId ? marker.length : 0;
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
      markerTo: contentFrom + markerLength
    });
  }
  return results;
}
function highlightEdit(line, from, to, categories, symbol) {
  const marker = symbol ? `(${symbol})` : "";
  const highlights = findHighlights(line, categories, { skipCode: false });
  const target = highlights.find((h) => from >= h.from && to <= h.to);
  if (target) {
    const current = line.slice(target.markerFrom, target.markerTo);
    if (current === marker) return null;
    return { from: target.markerFrom, to: target.markerTo, insert: marker };
  }
  const selected = line.slice(from, to);
  const start = from + (selected.length - selected.trimStart().length);
  const end = to - (selected.length - selected.trimEnd().length);
  if (start >= end) return null;
  const text = line.slice(start, end);
  if (text.includes("==") || highlights.some((h) => h.from < end && h.to > start)) return null;
  return { from: start, to: end, insert: `==${marker}${text}==` };
}
function markerRewrites(text, renames) {
  const refs = [...renames.keys()].map((symbol) => ({ id: symbol, symbol }));
  return findHighlights(text, refs).flatMap(
    (h) => h.categoryId === null ? [] : [{ from: h.markerFrom, to: h.markerTo, insert: `(${renames.get(h.categoryId)})` }]
  );
}
function applyEdits(text, edits) {
  let out = text;
  for (let i = edits.length - 1; i >= 0; i--) {
    const e = edits[i];
    out = out.slice(0, e.from) + e.insert + out.slice(e.to);
  }
  return out;
}

// src/highlight-commands.ts
var DEFAULT_SWATCH_ICON = "mhl-swatch-default";
function swatchIconId(categoryId) {
  return `mhl-swatch-${categoryId}`;
}
function applyHighlight(editor, settings, symbol) {
  const from = editor.getCursor("from");
  const to = editor.getCursor("to");
  if (from.line !== to.line) {
    new import_obsidian.Notice("Highlights can't span more than one line.");
    return;
  }
  const edit = highlightEdit(editor.getLine(from.line), from.ch, to.ch, settings.categories, symbol);
  if (!edit) {
    if (from.ch === to.ch) new import_obsidian.Notice("Select some text, or put the cursor inside a highlight.");
    return;
  }
  editor.replaceRange(edit.insert, { line: from.line, ch: edit.from }, { line: from.line, ch: edit.to });
  editor.focus();
}
var swatchSvg = (fill) => `<circle cx="50" cy="50" r="38" fill="${fill}" stroke="currentColor" stroke-width="6"/>`;
var HighlightCommands = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.registered = [];
  }
  refresh() {
    this.removeAll();
    this.add("highlight-default", "Highlight as default", DEFAULT_SWATCH_ICON, "var(--text-highlight-bg)", null);
    for (const cat of this.plugin.settings.categories) {
      const iconId = swatchIconId(cat.id);
      this.add(`highlight-${cat.id}`, `Highlight as ${cat.name}`, iconId, `var(--${iconId})`, cat.symbol);
    }
  }
  removeAll() {
    for (const { commandId, iconId } of this.registered) {
      this.plugin.removeCommand(commandId);
      (0, import_obsidian.removeIcon)(iconId);
    }
    this.registered = [];
  }
  add(commandId, name, iconId, fill, symbol) {
    (0, import_obsidian.addIcon)(iconId, swatchSvg(fill));
    this.plugin.addCommand({
      id: commandId,
      name,
      icon: iconId,
      editorCallback: (editor) => applyHighlight(editor, this.plugin.settings, symbol)
    });
    this.registered.push({ commandId, iconId });
  }
};

// src/color-bar.ts
var BAR_CLASS = "mhl-color-bar";
var colorBarSelectionListener = import_view.EditorView.updateListener.of((update) => {
  var _a;
  if (!update.selectionSet && !update.docChanged) return;
  const bar = (_a = update.view.dom.closest(".workspace-leaf-content")) == null ? void 0 : _a.querySelector(`:scope > .${BAR_CLASS}`);
  bar == null ? void 0 : bar.toggleClass("is-visible", !update.state.selection.main.empty);
});
var ColorBar = class {
  constructor(workspace, getSettings) {
    this.workspace = workspace;
    this.getSettings = getSettings;
  }
  /** Adds a bar to every Markdown view that lacks one. Call on layout changes. */
  attachAll() {
    if (!this.getSettings().showColorBar) return;
    for (const view of this.markdownViews()) {
      if (!view.containerEl.querySelector(`:scope > .${BAR_CLASS}`)) this.attach(view);
    }
  }
  /** Rebuilds every bar, e.g. after categories or the toggle change. */
  refresh() {
    this.removeAll();
    this.attachAll();
  }
  removeAll() {
    for (const view of this.markdownViews()) {
      view.containerEl.querySelectorAll(`:scope > .${BAR_CLASS}`).forEach((el) => el.remove());
    }
  }
  markdownViews() {
    return this.workspace.getLeavesOfType("markdown").map((leaf) => leaf.view).filter((view) => view instanceof import_obsidian2.MarkdownView);
  }
  attach(view) {
    const bar = view.containerEl.createDiv({ cls: BAR_CLASS, attr: { role: "toolbar", "aria-label": "Highlight colours" } });
    bar.toggleClass("is-visible", view.editor.somethingSelected());
    const addSwatch = (label, cls, symbol, dotColor) => {
      const button = bar.createEl("button", {
        cls: `mhl-color-bar-swatch ${cls}`,
        attr: { type: "button", "aria-label": `Highlight as ${label}`, title: label }
      });
      button.style.setProperty("--mhl-dot", dotColor);
      button.createSpan({ cls: "mhl-color-bar-dot" });
      button.createSpan({ cls: "mhl-color-bar-label", text: label });
      button.addEventListener("mousedown", (e) => e.preventDefault());
      button.addEventListener("click", () => {
        if (view.getMode() !== "source") {
          new import_obsidian2.Notice("Switch to editing view to highlight.");
          return;
        }
        applyHighlight(view.editor, this.getSettings(), symbol);
      });
    };
    addSwatch("Default", "mhl-color-bar-default", null, "var(--text-highlight-bg)");
    for (const cat of this.getSettings().categories) {
      addSwatch(cat.name, `mhl mhl-${cat.id}`, cat.symbol, `var(--${swatchIconId(cat.id)})`);
    }
  }
};

// src/export.ts
var import_obsidian4 = require("obsidian");

// src/ui.ts
var import_obsidian3 = require("obsidian");
var plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
function confirm(app, options) {
  return new Promise((resolve) => {
    let confirmed = false;
    const modal = new import_obsidian3.Modal(app);
    modal.titleEl.setText(options.title);
    modal.contentEl.createEl("p", { text: options.message });
    new import_obsidian3.Setting(modal.contentEl).addButton((b) => b.setButtonText("Cancel").onClick(() => modal.close())).addButton((b) => {
      b.setButtonText(options.confirmText).onClick(() => {
        confirmed = true;
        modal.close();
      });
      if (options.warning) b.setWarning();
      else b.setCta();
    });
    modal.onClose = () => resolve(confirmed);
    modal.open();
  });
}

// src/export.ts
function buildHighlightsMarkdown(app, file, content, settings, sourcePath) {
  var _a;
  const highlights = findHighlights(content, settings.categories);
  const groups = /* @__PURE__ */ new Map();
  for (const h of highlights) {
    if (h.categoryId === null && !settings.includeUncategorised) continue;
    const list = (_a = groups.get(h.categoryId)) != null ? _a : [];
    list.push(h.text);
    groups.set(h.categoryId, list);
  }
  const sections = [];
  const addSection = (title, items) => {
    if (!(items == null ? void 0 : items.length)) return;
    sections.push(`### ${title}

${items.map((t) => `- ${t}`).join("\n")}`);
  };
  for (const c of settings.categories) addSection(c.name, groups.get(c.id));
  addSection("Uncategorised", groups.get(null));
  const count = [...groups.values()].reduce((n, list) => n + list.length, 0);
  const link = app.fileManager.generateMarkdownLink(file, sourcePath);
  const markdown = `Highlights from ${link}

${sections.join("\n\n")}
`;
  return { markdown, count };
}
async function copyHighlights(app, file, settings) {
  const content = await app.vault.cachedRead(file);
  const { markdown, count } = buildHighlightsMarkdown(app, file, content, settings, file.path);
  if (count === 0) {
    new import_obsidian4.Notice("No highlights found");
    return;
  }
  try {
    await navigator.clipboard.writeText(markdown);
    new import_obsidian4.Notice(`Copied ${plural(count, "highlight")}`);
  } catch (err) {
    console.error("Meaningful Highlights: clipboard write failed", err);
    new import_obsidian4.Notice("Couldn't copy highlights to the clipboard");
  }
}
async function exportHighlightsToNote(app, file, settings) {
  const folder = file.parent && file.parent.path !== "/" ? `${file.parent.path}/` : "";
  const targetPath = (0, import_obsidian4.normalizePath)(`${folder}${file.basename} \u2013 Highlights.md`);
  if (targetPath === file.path) {
    new import_obsidian4.Notice("Can't export a highlights note into itself");
    return;
  }
  const content = await app.vault.cachedRead(file);
  const { markdown, count } = buildHighlightsMarkdown(app, file, content, settings, targetPath);
  if (count === 0) {
    new import_obsidian4.Notice("No highlights found");
    return;
  }
  const existing = app.vault.getAbstractFileByPath(targetPath);
  if (existing && !(existing instanceof import_obsidian4.TFile)) {
    new import_obsidian4.Notice(`"${targetPath}" exists and is not a note`);
    return;
  }
  if (existing && !await confirm(app, {
    title: "Overwrite highlights note?",
    message: `"${targetPath}" already exists. Its contents will be replaced.`,
    confirmText: "Overwrite",
    warning: true
  }))
    return;
  try {
    const target = existing != null ? existing : await app.vault.create(targetPath, markdown);
    if (existing) await app.vault.modify(existing, markdown);
    await app.workspace.getLeaf("tab").openFile(target);
    new import_obsidian4.Notice(`Exported ${plural(count, "highlight")}`);
  } catch (err) {
    console.error("Meaningful Highlights: export failed", err);
    new import_obsidian4.Notice("Couldn't export highlights. See the console for details.");
  }
}

// src/live-preview.ts
var import_language = require("@codemirror/language");
var import_state = require("@codemirror/state");
var import_view2 = require("@codemirror/view");
var import_obsidian5 = require("obsidian");
var refreshHighlights = import_state.StateEffect.define();
var hideMarker = import_view2.Decoration.replace({});
var LITERAL_NODE_RE = /codeblock|inline-code|frontmatter|math|comment/;
function isLiteral(state, pos) {
  for (let node = (0, import_language.syntaxTree)(state).resolveInner(pos, 1); node; node = node.parent) {
    if (LITERAL_NODE_RE.test(node.name)) return true;
  }
  return false;
}
function buildLivePreviewPlugin(getSettings) {
  class HighlightView {
    constructor(view) {
      this.decorations = this.build(view);
    }
    update(update) {
      const refreshed = update.transactions.some((tr) => tr.effects.some((e) => e.is(refreshHighlights)));
      if (refreshed || update.docChanged || update.viewportChanged || update.selectionSet) {
        this.decorations = this.build(update.view);
      }
    }
    build(view) {
      var _a;
      const builder = new import_state.RangeSetBuilder();
      const { state } = view;
      const categories = getSettings().categories;
      if (categories.length === 0) return builder.finish();
      const livePreview = (_a = state.field(import_obsidian5.editorLivePreviewField, false)) != null ? _a : false;
      const selection = state.selection.ranges;
      for (const range of view.visibleRanges) {
        const from = state.doc.lineAt(range.from).from;
        const to = state.doc.lineAt(range.to).to;
        const text = state.doc.sliceString(from, to);
        for (const h of findHighlights(text, categories, { skipCode: false })) {
          if (!h.categoryId) continue;
          const start = from + h.from;
          const end = from + h.to;
          if (isLiteral(state, start + 2)) continue;
          builder.add(start, end, import_view2.Decoration.mark({ class: `mhl mhl-${h.categoryId}` }));
          const editing = selection.some((r) => r.from <= end && r.to >= start);
          if (livePreview && !editing) {
            builder.add(from + h.markerFrom, from + h.markerTo, hideMarker);
          }
        }
      }
      return builder.finish();
    }
  }
  return import_view2.ViewPlugin.fromClass(HighlightView, { decorations: (v) => v.decorations });
}

// src/migrate.ts
var import_obsidian6 = require("obsidian");
function legacyRenames(settings) {
  const symbolById = new Map(settings.categories.map((c) => [c.id, c.symbol]));
  const renames = /* @__PURE__ */ new Map();
  for (const m of settings.legacyMarkers) {
    const to = symbolById.get(m.categoryId);
    if (to) renames.set(m.symbol, to);
  }
  return renames;
}
function mayContain(text, renames) {
  for (const symbol of renames.keys()) if (text.includes(`==(${symbol})`)) return true;
  return false;
}
var describe = (renames) => [...renames].map(([from, to]) => `(${from}) \u2192 (${to})`).join(", ");
function updateMarkersInNote(view, settings) {
  const renames = legacyRenames(settings);
  const editor = view.editor;
  const edits = renames.size ? markerRewrites(editor.getValue(), renames) : [];
  if (edits.length === 0) {
    new import_obsidian6.Notice("No old markers in this note");
    return;
  }
  editor.transaction({
    changes: edits.map((e) => ({ from: editor.offsetToPos(e.from), to: editor.offsetToPos(e.to), text: e.insert }))
  });
  new import_obsidian6.Notice(`Updated ${plural(edits.length, "marker")}`);
}
var vaultRunInProgress = false;
async function updateMarkersInVault(app, settings) {
  if (vaultRunInProgress) {
    new import_obsidian6.Notice("Already updating old markers");
    return;
  }
  const renames = legacyRenames(settings);
  if (renames.size === 0) {
    new import_obsidian6.Notice("No old markers to update");
    return;
  }
  vaultRunInProgress = true;
  const scanning = new import_obsidian6.Notice("Looking for old markers\u2026", 0);
  try {
    const files = app.vault.getMarkdownFiles();
    const counts = await Promise.all(
      files.map(async (file) => {
        const text = await app.vault.cachedRead(file);
        return mayContain(text, renames) ? markerRewrites(text, renames).length : 0;
      })
    );
    scanning.hide();
    const affected = files.filter((_, i) => counts[i] > 0);
    const total = counts.reduce((a, b) => a + b, 0);
    if (total === 0) {
      new import_obsidian6.Notice("No old markers in the vault");
      return;
    }
    const ok = await confirm(app, {
      title: "Update old markers?",
      message: `${plural(total, "marker")} in ${plural(affected.length, "note")} will change: ${describe(renames)}. This edits the notes directly and can't be undone in one step.`,
      confirmText: "Update"
    });
    if (!ok) return;
    let changed = 0;
    const failed = [];
    for (const file of affected) {
      try {
        await app.vault.process(file, (text) => {
          const edits = markerRewrites(text, renames);
          changed += edits.length;
          return applyEdits(text, edits);
        });
      } catch (err) {
        console.error(`Meaningful Highlights: couldn't update ${file.path}`, err);
        failed.push(file.path);
      }
    }
    let message = `Updated ${plural(changed, "marker")}.`;
    if (changed !== total && failed.length === 0) {
      message += ` ${total} were found earlier; some notes changed in the meantime.`;
    }
    if (failed.length) message += ` Couldn't update ${plural(failed.length, "note")}; see the console.`;
    new import_obsidian6.Notice(message);
  } finally {
    scanning.hide();
    vaultRunInProgress = false;
  }
}
function noticeRepairedSymbols(repaired) {
  if (repaired.length === 0) return;
  const list = repaired.map((r) => `${r.name}: (${r.from}) \u2192 (${r.to})`).join(", ");
  new import_obsidian6.Notice(
    `Meaningful Highlights: some markers are no longer allowed and were changed (${list}). Run "Update old markers in all notes" to update your notes.`,
    15e3
  );
}

// src/reading-view.ts
function buildReadingViewProcessor(getSettings) {
  return (el) => {
    const marks = el.querySelectorAll("mark");
    if (marks.length === 0) return;
    const bySymbol = new Map(getSettings().categories.map((c) => [c.symbol, c.id]));
    marks.forEach((mark) => {
      var _a;
      const first = mark.firstChild;
      if (!first || first.nodeType !== Node.TEXT_NODE) return;
      const text = (_a = first.textContent) != null ? _a : "";
      const marker = splitMarker(text);
      const id = marker && bySymbol.get(marker.symbol);
      if (!marker || !id) return;
      first.textContent = text.slice(marker.length).replace(/^\s+/, "");
      mark.addClass("mhl", `mhl-${id}`);
    });
  };
}

// src/settings.ts
var import_obsidian7 = require("obsidian");

// src/flexoki.ts
var HUES = ["red", "orange", "yellow", "green", "cyan", "blue", "purple", "magenta"];
var SHADES = [50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950];
var TABLE = [
  ["#FFE1D5", "#FFE7CE", "#FAEEC6", "#EDEECF", "#DDF1E4", "#E1ECEB", "#F0EAEC", "#FEE4E5"],
  ["#FFCABB", "#FED3AF", "#F6E2A0", "#DDE2B2", "#BFE8D9", "#C6DDE8", "#E2D9E9", "#FCCFDA"],
  ["#FDB2A2", "#FCC192", "#F1D67E", "#CDD597", "#A2DECE", "#ABCFE2", "#D3CAE6", "#F9B9CF"],
  ["#F89A8A", "#F9AE77", "#ECCB60", "#BEC97E", "#87D3C3", "#92BFDB", "#C4B9E0", "#F4A4C2"],
  ["#E8705F", "#EC8B49", "#DFB431", "#A0AF54", "#5ABDAC", "#66A0C8", "#A699D0", "#E47DA8"],
  ["#D14D41", "#DA702C", "#D0A215", "#879A39", "#3AA99F", "#4385BE", "#8B7EC8", "#CE5D97"],
  ["#C03E35", "#CB6120", "#BE9207", "#768D21", "#2F968D", "#3171B2", "#735EB5", "#B74583"],
  ["#AF3029", "#BC5215", "#AD8301", "#66800B", "#24837B", "#205EA6", "#5E409D", "#A02F6F"],
  ["#942822", "#9D4310", "#8E6B01", "#536907", "#1C6C66", "#1A4F8C", "#4F3685", "#87285E"],
  ["#6C201C", "#71320D", "#664D01", "#3D4C07", "#164F4A", "#163B66", "#3C2A62", "#641F46"],
  ["#551B18", "#59290D", "#503D02", "#313D07", "#143F3C", "#133051", "#31234E", "#4F1B39"],
  ["#3E1715", "#40200D", "#3A2D04", "#252D09", "#122F2C", "#12253B", "#261C39", "#39172B"],
  ["#261312", "#27180E", "#241E08", "#1A1E0C", "#101F1D", "#101A24", "#1A1623", "#24131D"]
];
var PALETTE = Object.fromEntries(
  SHADES.flatMap((shade, row) => HUES.map((hue, col) => [`${hue}-${shade}`, TABLE[row][col]]))
);
function isColorKey(value) {
  return typeof value === "string" && value in PALETTE;
}
function colorLabel(key) {
  const [hue, shade] = key.split("-");
  return `${hue[0].toUpperCase()}${hue.slice(1)} ${shade}`;
}
function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${alpha})`;
}

// src/settings-data.ts
var KEY_IDEA_LEGACY = { symbol: "*", categoryId: "key-idea" };
var DEFAULT_SETTINGS = {
  categories: [
    { id: "important", name: "Important", symbol: "!", light: "red-400", dark: "red-600" },
    { id: "question", name: "Question", symbol: "?", light: "purple-400", dark: "purple-600" },
    { id: "key-idea", name: "Key idea", symbol: "k", light: "blue-400", dark: "blue-600" },
    { id: "agree", name: "Agree", symbol: "+", light: "green-400", dark: "green-600" },
    { id: "disagree", name: "Disagree", symbol: "-", light: "orange-400", dark: "orange-600" }
  ],
  opacity: 0.35,
  includeUncategorised: true,
  showColorBar: false,
  legacyMarkers: [KEY_IDEA_LEGACY]
};
var ID_RE = /^[a-z0-9-]{1,40}$/;
var SPARE_SYMBOLS = ["@", "&", "^", ":", ";", "/", "a", "b", "c", "d", "e"];
function spareSymbol(used) {
  var _a;
  return (_a = SPARE_SYMBOLS.find((s) => !used.has(s))) != null ? _a : "";
}
function newCategoryId() {
  return `cat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
function isMarkerSymbol(symbol) {
  var _a;
  return ((_a = splitMarker(`(${symbol})`)) == null ? void 0 : _a.symbol) === symbol;
}
function sanitizeSettings(raw) {
  var _a;
  const data = raw && typeof raw === "object" ? raw : {};
  const settings = {
    categories: [],
    opacity: DEFAULT_SETTINGS.opacity,
    includeUncategorised: DEFAULT_SETTINGS.includeUncategorised,
    showColorBar: DEFAULT_SETTINGS.showColorBar,
    legacyMarkers: []
  };
  const repaired = [];
  if (typeof data.opacity === "number" && data.opacity >= 0.1 && data.opacity <= 1) {
    settings.opacity = data.opacity;
  }
  if (typeof data.includeUncategorised === "boolean") {
    settings.includeUncategorised = data.includeUncategorised;
  }
  if (typeof data.showColorBar === "boolean") {
    settings.showColorBar = data.showColorBar;
  }
  const legacy = /* @__PURE__ */ new Map();
  const addLegacy = (m) => {
    if (!legacy.has(m.symbol)) legacy.set(m.symbol, { symbol: m.symbol, categoryId: m.categoryId });
  };
  addLegacy(KEY_IDEA_LEGACY);
  for (const m of Array.isArray(data.legacyMarkers) ? data.legacyMarkers : []) {
    if (!m || typeof m.symbol !== "string" || typeof m.categoryId !== "string") continue;
    if (validateSymbol(m.symbol) && isMarkerSymbol(m.symbol)) addLegacy(m);
  }
  if (!Array.isArray(data.categories)) {
    settings.categories = DEFAULT_SETTINGS.categories.map((c) => ({ ...c }));
    settings.legacyMarkers = [...legacy.values()];
    return { settings, repaired };
  }
  const ids = /* @__PURE__ */ new Set();
  const symbols = /* @__PURE__ */ new Set();
  const saved = data.categories;
  const reserved = new Set(saved.map((c) => c == null ? void 0 : c.symbol).filter((s) => typeof s === "string" && !validateSymbol(s)));
  for (const c of saved) {
    if (!c || typeof c.symbol !== "string" || symbols.has(c.symbol)) continue;
    let id = typeof c.id === "string" && ID_RE.test(c.id) ? c.id : newCategoryId();
    if (ids.has(id)) id = newCategoryId();
    const name = typeof c.name === "string" && c.name.trim() ? c.name.trim() : "Untitled";
    let symbol = c.symbol;
    if (validateSymbol(symbol)) {
      const fallback = (_a = DEFAULT_SETTINGS.categories.find((d) => d.id === id)) == null ? void 0 : _a.symbol;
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
      dark: isColorKey(c.dark) ? c.dark : "blue-600"
    });
  }
  settings.legacyMarkers = [...legacy.values()];
  return { settings, repaired };
}

// src/settings.ts
var HighlighterSettingTab = class extends import_obsidian7.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.closePalette = null;
  }
  hide() {
    var _a;
    (_a = this.closePalette) == null ? void 0 : _a.call(this);
  }
  display() {
    var _a;
    const { containerEl } = this;
    (_a = this.closePalette) == null ? void 0 : _a.call(this);
    containerEl.empty();
    const intro = containerEl.createEl("p", { cls: "setting-item-description" });
    intro.appendText("Start a highlight with a marker to colour it, e.g. ");
    intro.createEl("code", { text: "==(!)text==" });
    intro.appendText(". The marker is hidden unless you're editing that highlight.");
    new import_obsidian7.Setting(containerEl).setName("Highlight opacity").setDesc("How strong the background colour is.").addSlider(
      (s) => s.setLimits(0.1, 1, 0.05).setValue(this.plugin.settings.opacity).setDynamicTooltip().onChange(async (v) => {
        this.plugin.settings.opacity = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian7.Setting(containerEl).setName("Include uncategorised highlights in export").setDesc('Plain ==highlights== go under an "Uncategorised" heading at the end.').addToggle(
      (t) => t.setValue(this.plugin.settings.includeUncategorised).onChange(async (v) => {
        this.plugin.settings.includeUncategorised = v;
        await this.plugin.saveSettings();
      })
    );
    const colorBar = new import_obsidian7.Setting(containerEl).setDesc("When you select text, show the highlight colours at the bottom of the note. Click one to highlight the selection, or select inside a highlight to change its colour.").addToggle(
      (t) => t.setValue(this.plugin.settings.showColorBar).onChange(async (v) => {
        this.plugin.settings.showColorBar = v;
        await this.plugin.saveSettings();
      })
    );
    colorBar.nameEl.appendText("Colour bar");
    colorBar.nameEl.createSpan({ cls: "mhl-beta-badge", text: "Beta" });
    new import_obsidian7.Setting(containerEl).setName("Categories").setDesc("Order here is the order of sections in the export.").setHeading();
    this.plugin.settings.categories.forEach((cat, index) => this.renderCategory(containerEl, cat, index));
    new import_obsidian7.Setting(containerEl).addButton(
      (b) => b.setButtonText("Add category").setCta().onClick(async () => {
        const used = new Set(this.plugin.settings.categories.map((c) => c.symbol));
        const symbol = spareSymbol(used);
        this.plugin.settings.categories.push({
          id: newCategoryId(),
          name: "New category",
          symbol,
          light: "cyan-400",
          dark: "cyan-600"
        });
        if (symbol) await this.plugin.saveSettings();
        this.display();
      })
    );
    new import_obsidian7.Setting(containerEl).setName("Reset categories").setDesc("Restore the default categories with their original names, markers and colours. Categories you added are removed.").addButton((b) => {
      let armed = false;
      let disarmTimer;
      b.setButtonText("Reset to defaults").onClick(async () => {
        if (!armed) {
          armed = true;
          b.setButtonText("Click again to reset").setWarning();
          disarmTimer = window.setTimeout(() => {
            armed = false;
            b.setButtonText("Reset to defaults").buttonEl.removeClass("mod-warning");
          }, 4e3);
          return;
        }
        window.clearTimeout(disarmTimer);
        this.plugin.settings.categories = DEFAULT_SETTINGS.categories.map((c) => ({ ...c }));
        await this.plugin.saveSettings();
        this.display();
      });
    });
  }
  renderCategory(containerEl, cat, index) {
    const categories = this.plugin.settings.categories;
    const row = new import_obsidian7.Setting(containerEl).setClass("mhl-setting-row");
    const preview = row.nameEl.createSpan({ cls: `mhl mhl-${cat.id} mhl-setting-preview` });
    const updatePreview = () => preview.setText(`(${cat.symbol}) ${cat.name}`);
    updatePreview();
    row.addText((t) => {
      t.inputEl.addClass("mhl-name-input");
      t.setPlaceholder("Name").setValue(cat.name).onChange(async (v) => {
        const name = v.trim();
        t.inputEl.toggleClass("mhl-invalid", !name);
        if (!name) return;
        cat.name = name;
        updatePreview();
        await this.plugin.saveSettings();
      });
    });
    row.addText((t) => {
      t.inputEl.addClass("mhl-symbol-input");
      t.inputEl.maxLength = 3;
      t.setPlaceholder("!").setValue(cat.symbol).onChange(async (v) => {
        let error = validateSymbol(v);
        if (!error && categories.some((c) => c !== cat && c.symbol === v)) {
          error = "Already used by another category";
        }
        t.inputEl.toggleClass("mhl-invalid", !!error);
        t.inputEl.title = error != null ? error : "";
        if (error) return;
        cat.symbol = v;
        updatePreview();
        await this.plugin.saveSettings();
      });
    });
    const addColor = (mode) => {
      const label = mode === "light" ? "Light mode colour" : "Dark mode colour";
      const swatch = row.controlEl.createEl("button", {
        cls: "mhl-swatch",
        attr: { type: "button", "aria-label": label, "aria-haspopup": "listbox", "aria-expanded": "false" }
      });
      const paint = () => {
        swatch.style.backgroundColor = PALETTE[cat[mode]];
        swatch.title = `${label}: ${colorLabel(cat[mode])}`;
      };
      paint();
      swatch.addEventListener("click", () => {
        var _a;
        if (swatch.hasClass("is-open")) return (_a = this.closePalette) == null ? void 0 : _a.call(this);
        this.openPalette(row.settingEl, swatch, cat[mode], async (key) => {
          cat[mode] = key;
          paint();
          await this.plugin.saveSettings();
        });
      });
    };
    addColor("light");
    addColor("dark");
    row.addExtraButton(
      (b) => b.setIcon("arrow-up").setTooltip("Move up").setDisabled(index === 0).onClick(async () => {
        if (index === 0) return;
        [categories[index - 1], categories[index]] = [categories[index], categories[index - 1]];
        await this.plugin.saveSettings();
        this.display();
      })
    );
    row.addExtraButton(
      (b) => b.setIcon("arrow-down").setTooltip("Move down").setDisabled(index === categories.length - 1).onClick(async () => {
        if (index === categories.length - 1) return;
        [categories[index + 1], categories[index]] = [categories[index], categories[index + 1]];
        await this.plugin.saveSettings();
        this.display();
      })
    );
    row.addExtraButton(
      (b) => b.setIcon("trash").setTooltip("Delete category").onClick(async () => {
        categories.splice(index, 1);
        await this.plugin.saveSettings();
        this.display();
      })
    );
  }
  /**
   * Shows a grid of palette swatches as a new line inside `rowEl`; colour names
   * only appear as tooltips. It lives inside the settings page rather than on
   * document.body, so Obsidian's settings modal can't hide it, steal its focus or
   * swallow its clicks.
   */
  openPalette(rowEl, anchor, current, onPick) {
    var _a, _b;
    (_a = this.closePalette) == null ? void 0 : _a.call(this);
    anchor.addClass("is-open");
    anchor.setAttr("aria-expanded", "true");
    const palette = createDiv({ cls: "mhl-palette", attr: { role: "listbox", "aria-label": (_b = anchor.getAttr("aria-label")) != null ? _b : "" } });
    rowEl.appendChild(palette);
    for (const hue of HUES) {
      for (const shade of SHADES) {
        const key = `${hue}-${shade}`;
        const option = palette.createEl("button", {
          cls: "mhl-palette-swatch",
          attr: { type: "button", role: "option", "aria-label": colorLabel(key), title: colorLabel(key) }
        });
        option.style.backgroundColor = PALETTE[key];
        if (key === current) {
          option.addClass("is-selected");
          option.setAttr("aria-selected", "true");
        }
        option.addEventListener("click", () => {
          close();
          onPick(key);
        });
      }
    }
    palette.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close();
      anchor.focus();
    });
    const close = () => {
      palette.remove();
      anchor.removeClass("is-open");
      anchor.setAttr("aria-expanded", "false");
      if (this.closePalette === close) this.closePalette = null;
    };
    this.closePalette = close;
    palette.scrollIntoView({ block: "nearest" });
  }
};

// src/style-sheet.ts
var STYLE_ID = "mhl-vars";
function updateStyleSheet(settings) {
  let el = document.getElementById(STYLE_ID);
  if (!el) {
    el = document.head.createEl("style", { attr: { id: STYLE_ID } });
  }
  el.textContent = settings.categories.map((c) => {
    const light = hexToRgba(PALETTE[c.light], settings.opacity);
    const dark = hexToRgba(PALETTE[c.dark], settings.opacity);
    return [
      `body.theme-light .mhl-${c.id} { --mhl-bg: ${light}; }`,
      `body.theme-dark .mhl-${c.id} { --mhl-bg: ${dark}; }`,
      `body.theme-light { --${swatchIconId(c.id)}: ${PALETTE[c.light]}; }`,
      `body.theme-dark { --${swatchIconId(c.id)}: ${PALETTE[c.dark]}; }`
    ].join("\n");
  }).join("\n");
}
function removeStyleSheet() {
  var _a;
  (_a = document.getElementById(STYLE_ID)) == null ? void 0 : _a.remove();
}

// src/main.ts
var MeaningfulHighlights = class extends import_obsidian8.Plugin {
  async onload() {
    await this.loadSettings();
    updateStyleSheet(this.settings);
    const getSettings = () => this.settings;
    this.registerMarkdownPostProcessor(buildReadingViewProcessor(getSettings));
    this.registerEditorExtension([buildLivePreviewPlugin(getSettings), colorBarSelectionListener]);
    this.addSettingTab(new HighlighterSettingTab(this.app, this));
    this.highlightCommands = new HighlightCommands(this);
    this.highlightCommands.refresh();
    this.colorBar = new ColorBar(this.app.workspace, getSettings);
    this.app.workspace.onLayoutReady(() => this.colorBar.attachAll());
    this.registerEvent(this.app.workspace.on("layout-change", () => this.colorBar.attachAll()));
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof import_obsidian8.TFile) || file.extension !== "md") return;
        menu.addItem((item) => {
          item.setTitle("Export highlights...").setIcon("highlighter");
          const submenu = item.setSubmenu();
          submenu.addItem(
            (sub) => sub.setTitle("To a new note").setIcon("file-plus").onClick(() => exportHighlightsToNote(this.app, file, this.settings))
          );
          submenu.addItem(
            (sub) => sub.setTitle("Copy to clipboard").setIcon("clipboard-copy").onClick(() => copyHighlights(this.app, file, this.settings))
          );
        });
      })
    );
    this.addCommand({
      id: "export-highlights-to-note",
      name: "Export highlights to note",
      checkCallback: (checking) => this.withActiveNote(checking, (f) => exportHighlightsToNote(this.app, f, this.settings))
    });
    this.addCommand({
      id: "copy-highlights",
      name: "Copy highlights",
      checkCallback: (checking) => this.withActiveNote(checking, (f) => copyHighlights(this.app, f, this.settings))
    });
    this.addCommand({
      id: "update-old-markers-in-note",
      name: "Update old markers in current note",
      editorCallback: (_editor, view) => {
        if (view instanceof import_obsidian8.MarkdownView) updateMarkersInNote(view, this.settings);
      }
    });
    this.addCommand({
      id: "update-old-markers-in-vault",
      name: "Update old markers in all notes",
      callback: () => void updateMarkersInVault(this.app, this.settings)
    });
  }
  onunload() {
    removeStyleSheet();
    this.colorBar.removeAll();
    this.highlightCommands.removeAll();
  }
  async loadSettings() {
    const { settings, repaired } = sanitizeSettings(await this.loadData());
    this.settings = settings;
    if (repaired.length) {
      await this.saveData(this.settings);
      noticeRepairedSymbols(repaired);
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
    updateStyleSheet(this.settings);
    this.refreshViews();
    this.colorBar.refresh();
    this.highlightCommands.refresh();
  }
  withActiveNote(checking, run) {
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return false;
    if (!checking) run(file);
    return true;
  }
  /** Re-applies decorations and re-renders reading views after a settings change. */
  refreshViews() {
    this.app.workspace.getLeavesOfType("markdown").forEach((leaf) => {
      const view = leaf.view;
      if (!(view instanceof import_obsidian8.MarkdownView)) return;
      const cm = view.editor.cm;
      cm == null ? void 0 : cm.dispatch({ effects: refreshHighlights.of(null) });
      view.previewMode.rerender(true);
    });
  }
};
