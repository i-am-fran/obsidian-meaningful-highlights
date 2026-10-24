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
var import_obsidian6 = require("obsidian");

// src/highlight-commands.ts
var import_obsidian = require("obsidian");

// src/colors.ts
var COLOR_IDS = ["red", "orange", "yellow", "green", "blue", "purple"];
var COLOR_EMOJI = {
  red: "\u{1F534}",
  orange: "\u{1F7E0}",
  yellow: "\u{1F7E1}",
  green: "\u{1F7E2}",
  blue: "\u{1F535}",
  purple: "\u{1F7E3}"
};
var COLOR_NAMES = {
  red: "Red",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
  purple: "Purple"
};
var EMOJI_TO_COLOR = new Map([
  ...COLOR_IDS.map((id) => [COLOR_EMOJI[id], id]),
  ["\u{1F7E5}", "red"],
  ["\u{1F7E7}", "orange"],
  ["\u{1F7E8}", "yellow"],
  ["\u{1F7E9}", "green"],
  ["\u{1F7E6}", "blue"],
  ["\u{1F7EA}", "purple"]
]);
function readColorMarker(content) {
  const codePoint = content.codePointAt(0);
  if (codePoint === void 0) return null;
  const emoji = String.fromCodePoint(codePoint);
  const color = EMOJI_TO_COLOR.get(emoji);
  return color ? { color, length: emoji.length } : null;
}
function colorLabel(color, meanings) {
  var _a;
  return ((_a = meanings[color]) == null ? void 0 : _a.trim()) || COLOR_NAMES[color];
}

// src/parser.ts
var HIGHLIGHT_RE = /==((?:[^=\n]|=(?!=))+?)==/g;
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
function findHighlights(text, options = {}) {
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
      markerTo: contentFrom + markerLength
    });
  }
  return results;
}
function highlightEdit(line, from, to, color) {
  const emoji = COLOR_EMOJI[color];
  const highlights = findHighlights(line, { skipCode: false });
  const target = highlights.find((h) => from >= h.from && to <= h.to);
  if (target) {
    if (target.color === color) return null;
    return { from: target.markerFrom, to: target.markerTo, insert: emoji };
  }
  const selected = line.slice(from, to);
  const start = from + (selected.length - selected.trimStart().length);
  const end = to - (selected.length - selected.trimEnd().length);
  if (start >= end) return null;
  const text = line.slice(start, end);
  if (text.includes("==") || highlights.some((h) => h.from < end && h.to > start)) return null;
  return { from: start, to: end, insert: `==${emoji}${text}==` };
}

// src/highlight-commands.ts
function swatchIconId(color) {
  return `mhl-swatch-${color}`;
}
function noEditMessage(line, from, to, color, meanings) {
  const inside = findHighlights(line, { skipCode: false }).find((h) => from >= h.from && to <= h.to);
  if (inside) return `Already highlighted as ${colorLabel(color, meanings)}.`;
  if (line.slice(from, to).trim() !== "") return "The selection overlaps a highlight.";
  return "Select some text, or put the cursor inside a highlight.";
}
function applyHighlight(editor, color, meanings) {
  const from = editor.getCursor("from");
  const to = editor.getCursor("to");
  if (from.line !== to.line) {
    new import_obsidian.Notice("Highlights can't span more than one line.");
    return;
  }
  const line = editor.getLine(from.line);
  const edit = highlightEdit(line, from.ch, to.ch, color);
  if (!edit) {
    new import_obsidian.Notice(noEditMessage(line, from.ch, to.ch, color, meanings));
    return;
  }
  editor.replaceRange(edit.insert, { line: from.line, ch: edit.from }, { line: from.line, ch: edit.to });
  editor.focus();
}
var swatchSvg = (color) => `<circle cx="50" cy="50" r="38" fill="var(--color-${color})" stroke="currentColor" stroke-width="6"/>`;
var HighlightCommands = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.registered = [];
  }
  refresh() {
    this.removeAll();
    for (const color of COLOR_IDS) {
      const commandId = `highlight-${color}`;
      const iconId = swatchIconId(color);
      (0, import_obsidian.addIcon)(iconId, swatchSvg(color));
      this.plugin.addCommand({
        id: commandId,
        name: `Highlight as ${colorLabel(color, this.plugin.settings.meanings)}`,
        icon: iconId,
        editorCallback: (editor) => applyHighlight(editor, color, this.plugin.settings.meanings)
      });
      this.registered.push({ commandId, iconId });
    }
  }
  removeAll() {
    for (const { commandId, iconId } of this.registered) {
      this.plugin.removeCommand(commandId);
      (0, import_obsidian.removeIcon)(iconId);
    }
    this.registered = [];
  }
};

// src/export.ts
var import_obsidian3 = require("obsidian");

// src/export-markdown.ts
function highlightsMarkdown(content, meanings, link) {
  const highlights = findHighlights(content);
  const sections = [];
  for (const color of COLOR_IDS) {
    const items = highlights.filter((h) => h.color === color).map((h) => `- ${h.text}`);
    if (items.length === 0) continue;
    sections.push(`### ${colorLabel(color, meanings)}

${items.join("\n")}`);
  }
  const markdown = `Highlights from ${link}

${sections.join("\n\n")}
`;
  return { markdown, count: highlights.length };
}

// src/ui.ts
var import_obsidian2 = require("obsidian");
var plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
function confirm(app, options) {
  return new Promise((resolve) => {
    let confirmed = false;
    const modal = new import_obsidian2.Modal(app);
    modal.titleEl.setText(options.title);
    modal.contentEl.createEl("p", { text: options.message });
    new import_obsidian2.Setting(modal.contentEl).addButton((b) => b.setButtonText("Cancel").onClick(() => modal.close())).addButton((b) => {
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
async function copyHighlights(app, file, settings) {
  const content = await app.vault.cachedRead(file);
  const { markdown, count } = highlightsMarkdown(content, settings.meanings, app.fileManager.generateMarkdownLink(file, file.path));
  if (count === 0) {
    new import_obsidian3.Notice("No highlights found");
    return;
  }
  try {
    await navigator.clipboard.writeText(markdown);
    new import_obsidian3.Notice(`Copied ${plural(count, "highlight")}`);
  } catch (err) {
    console.error("Meaningful Highlights: clipboard write failed", err);
    new import_obsidian3.Notice("Couldn't copy highlights to the clipboard");
  }
}
async function exportHighlightsToNote(app, file, settings) {
  const folder = file.parent && file.parent.path !== "/" ? `${file.parent.path}/` : "";
  const targetPath = (0, import_obsidian3.normalizePath)(`${folder}${file.basename} \u2013 Highlights.md`);
  if (targetPath === file.path) {
    new import_obsidian3.Notice("Can't export a highlights note into itself");
    return;
  }
  const content = await app.vault.cachedRead(file);
  const { markdown, count } = highlightsMarkdown(content, settings.meanings, app.fileManager.generateMarkdownLink(file, targetPath));
  if (count === 0) {
    new import_obsidian3.Notice("No highlights found");
    return;
  }
  const existing = app.vault.getAbstractFileByPath(targetPath);
  if (existing && !(existing instanceof import_obsidian3.TFile)) {
    new import_obsidian3.Notice(`"${targetPath}" exists and is not a note`);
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
    new import_obsidian3.Notice(`Exported ${plural(count, "highlight")}`);
  } catch (err) {
    console.error("Meaningful Highlights: export failed", err);
    new import_obsidian3.Notice("Couldn't export highlights. See the console for details.");
  }
}

// src/settings.ts
var import_obsidian4 = require("obsidian");

// src/settings-data.ts
function emptyMeanings() {
  return Object.fromEntries(COLOR_IDS.map((id) => [id, ""]));
}
var DEFAULT_SETTINGS = {
  meanings: emptyMeanings(),
  showToolbar: false,
  showNames: true
};
function sanitizeSettings(raw) {
  const data = raw && typeof raw === "object" ? raw : {};
  const settings = {
    meanings: emptyMeanings(),
    showToolbar: DEFAULT_SETTINGS.showToolbar,
    showNames: DEFAULT_SETTINGS.showNames
  };
  const saved = data.meanings;
  if (saved && typeof saved === "object") {
    for (const id of COLOR_IDS) {
      const value = saved[id];
      if (typeof value === "string") settings.meanings[id] = value;
    }
  }
  if (typeof data.showToolbar === "boolean") settings.showToolbar = data.showToolbar;
  if (typeof data.showNames === "boolean") settings.showNames = data.showNames;
  return settings;
}

// src/settings.ts
var HighlighterSettingTab = class extends import_obsidian4.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    const settings = this.plugin.settings;
    const intro = containerEl.createEl("p", { cls: "setting-item-description" });
    intro.appendText(
      "Give each highlight colour a meaning. Leave one empty to use the colour's name. Add a colour with Obsidian's formatting menu, or start a highlight with its emoji, e.g. "
    );
    intro.createEl("code", { text: "==\u{1F7E2}text==" });
    intro.appendText(".");
    new import_obsidian4.Setting(containerEl).setName("Show toolbar").setDesc('A row of highlight colours at the bottom of each note. Toggle it with the "Toggle highlight toolbar" command.').addToggle(
      (t) => t.setValue(settings.showToolbar).onChange(async (v) => {
        settings.showToolbar = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Show names on toolbar").setDesc("Show each colour's meaning next to its dot. On mobile only the dots are shown.").addToggle(
      (t) => t.setValue(settings.showNames).onChange(async (v) => {
        settings.showNames = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Meanings").setHeading();
    for (const color of COLOR_IDS) {
      const setting = new import_obsidian4.Setting(containerEl);
      setting.nameEl.createSpan({ cls: "mhl-setting-dot" }).style.setProperty("--mhl-dot", `var(--color-${color})`);
      setting.nameEl.appendText(COLOR_NAMES[color]);
      setting.addText(
        (t) => t.setPlaceholder(COLOR_NAMES[color]).setValue(settings.meanings[color]).onChange(async (v) => {
          settings.meanings[color] = v;
          await this.plugin.saveSettings();
        })
      );
    }
  }
};

// src/toolbar.ts
var import_obsidian5 = require("obsidian");
var BAR_CLASS = "mhl-toolbar";
var HighlightToolbar = class {
  constructor(workspace, getSettings) {
    this.workspace = workspace;
    this.getSettings = getSettings;
  }
  /** Adds a bar to every Markdown view that lacks one. Call on layout changes. */
  attachAll() {
    if (!this.getSettings().showToolbar) return;
    for (const view of this.markdownViews()) {
      if (!view.containerEl.querySelector(`:scope > .${BAR_CLASS}`)) this.attach(view);
    }
  }
  /** Rebuilds every bar, e.g. after meanings or settings change. */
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
    return this.workspace.getLeavesOfType("markdown").map((leaf) => leaf.view).filter((view) => view instanceof import_obsidian5.MarkdownView);
  }
  attach(view) {
    const settings = this.getSettings();
    const bar = view.containerEl.createDiv({ cls: BAR_CLASS, attr: { role: "toolbar", "aria-label": "Highlight colours" } });
    bar.toggleClass("mhl-show-names", settings.showNames);
    for (const color of COLOR_IDS) {
      const label = colorLabel(color, settings.meanings);
      const button = bar.createEl("button", {
        cls: "mhl-toolbar-button",
        attr: { type: "button", "aria-label": `Highlight as ${label}` }
      });
      button.style.setProperty("--mhl-dot", `var(--color-${color})`);
      button.style.setProperty("--mhl-bg", `var(--highlight-background-${color})`);
      button.createSpan({ cls: "mhl-toolbar-dot" });
      button.createSpan({ cls: "mhl-toolbar-label", text: label });
      button.addEventListener("mousedown", (e) => e.preventDefault());
      button.addEventListener("click", () => applyHighlight(view.editor, color, settings.meanings));
    }
  }
};

// src/main.ts
var MeaningfulHighlights = class extends import_obsidian6.Plugin {
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new HighlighterSettingTab(this.app, this));
    this.highlightCommands = new HighlightCommands(this);
    this.highlightCommands.refresh();
    this.toolbar = new HighlightToolbar(this.app.workspace, () => this.settings);
    this.app.workspace.onLayoutReady(() => this.toolbar.attachAll());
    this.registerEvent(this.app.workspace.on("layout-change", () => this.toolbar.attachAll()));
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof import_obsidian6.TFile) || file.extension !== "md") return;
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
      id: "toggle-toolbar",
      name: "Toggle highlight toolbar",
      callback: () => void this.toggleToolbar()
    });
  }
  onunload() {
    this.toolbar.removeAll();
    this.highlightCommands.removeAll();
  }
  async loadSettings() {
    this.settings = sanitizeSettings(await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.toolbar.refresh();
    this.highlightCommands.refresh();
  }
  async toggleToolbar() {
    this.settings.showToolbar = !this.settings.showToolbar;
    await this.saveSettings();
  }
  withActiveNote(checking, run) {
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return false;
    if (!checking) run(file);
    return true;
  }
};
