# Native Colour Highlights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Meaningful Highlights on Obsidian 1.14's native `==🔴text==` highlights: a meaning per colour, a toggleable toolbar and per-colour commands that write Obsidian's syntax, and the grouped export.

**Architecture:** Pure, `obsidian`-free modules hold the logic and are unit-tested: `colors.ts` (the six colours, emoji detection, labels), `parser.ts` (finding highlights, wrap/recolour edits), `settings-data.ts` (settings shape and validation), `export-markdown.ts` (export text). Thin Obsidian glue on top: `toolbar.ts`, `highlight-commands.ts`, `settings.ts`, `export.ts`, `main.ts`. Everything that drew colours (Flexoki, generated stylesheet, Live Preview/Reading view decorations) and the marker migration is deleted.

**Tech Stack:** TypeScript, Obsidian plugin API (`obsidian` 1.14.4 typings), CodeMirror 6 (only for `EditorView` type where already used), esbuild, vitest.

**Spec:** `docs/superpowers/specs/2026-10-24-native-colour-highlights-design.md`. Read it first; its "Verified in Obsidian's own code" list is the source of truth for syntax.

## Global Constraints

- Colours, in this order everywhere: `red`, `orange`, `yellow`, `green`, `blue`, `purple`.
- Written emoji (circles, no space after): red `🔴` U+1F534, orange `🟠` U+1F7E0, yellow `🟡` U+1F7E1, green `🟢` U+1F7E2, blue `🔵` U+1F535, purple `🟣` U+1F7E3.
- Also read as colours (squares): `🟥` U+1F7E5 red, `🟧` U+1F7E7 orange, `🟨` U+1F7E8 yellow, `🟩` U+1F7E9 green, `🟦` U+1F7E6 blue, `🟪` U+1F7EA purple.
- Only the first code point after `==` counts; anything else (including U+FE0F) is text.
- Plain `==text==` is yellow everywhere.
- Display names: `Red`, `Orange`, `Yellow`, `Green`, `Blue`, `Purple`. Label = trimmed meaning, or the display name when that's empty.
- Commands: `toggle-toolbar` "Toggle highlight toolbar"; `highlight-<colour>` "Highlight as <label>"; `export-highlights-to-note` and `copy-highlights` unchanged.
- Stored settings: `{ meanings: { red: "", …, purple: "" }, showToolbar: false, showNames: true }` as defaults.
- `manifest.json`: `minAppVersion` `1.14.0`, `version` `2026.10.2`, `isDesktopOnly` `false`. `package.json` version `2026.10.2`. `versions.json` gains `"2026.10.2": "1.14.0"`.
- Theme colours: dots `var(--color-<colour>)`; toolbar name backgrounds `var(--highlight-background-<colour>)`.
- Code style: tabs, existing comment density, no new dependencies.

## Review Focus

1. `==🔴 text==` (space after emoji): red, exported as `text`. Test in Task 2.
2. Square markers `==🟥x==`: red; recolouring to green replaces the square with `🟢`, leaving one marker. Tests in Task 2.
3. Non-colour emoji or variation selector, `==⭐x==` / `==🔴️x==`: the first is yellow with text `⭐x`; the second is red with text `️x` (exactly as Obsidian). Test in Task 2.
4. Whitespace-only meaning `"   "`: label falls back to the colour name, in the export heading and command name. Test in Task 1.
5. Emoji-only highlight `==🔴==`: skipped by the export, not an empty bullet. Test in Task 2.

Build note: Tasks 1–4 keep `npm test` green but `npm run build` stays broken until Task 5 rewires the plugin (the old modules depend on APIs Task 2 removes). Each of Tasks 1–4 runs only its own tests plus `npm test`.

---

### Task 1: Colour model

**Files:**
- Create: `src/colors.ts`
- Test: `tests/colors.test.ts`

**Interfaces:**
- Produces:
  - `type ColorId = "red" | "orange" | "yellow" | "green" | "blue" | "purple"`
  - `const COLOR_IDS: readonly ColorId[]` (in the order above)
  - `const COLOR_EMOJI: Record<ColorId, string>` (circles)
  - `const COLOR_NAMES: Record<ColorId, string>`
  - `function isColorId(value: unknown): value is ColorId`
  - `function readColorMarker(content: string): { color: ColorId; length: number } | null` — looks at the first code point of `content`; `length` is in UTF-16 units (2 for all twelve emoji).
  - `function colorLabel(color: ColorId, meanings: Partial<Record<ColorId, string>>): string`

- [ ] **Step 1: Write the failing tests** in `tests/colors.test.ts`:
  - `COLOR_IDS` equals `["red","orange","yellow","green","blue","purple"]`.
  - `readColorMarker("🔴x")` → `{ color: "red", length: 2 }`; each of the 12 emoji maps to its colour (loop over a table).
  - `readColorMarker("x🔴")`, `readColorMarker("")`, `readColorMarker("⭐x")` → `null`.
  - `readColorMarker("🔴️x")` → `{ color: "red", length: 2 }`.
  - `colorLabel("green", { green: "Actionable" })` → `"Actionable"`; `colorLabel("green", { green: "  Actionable  " })` → `"Actionable"`; `colorLabel("green", { green: "   " })` → `"Green"`; `colorLabel("blue", {})` → `"Blue"`.
- [ ] **Step 2: Run** `npx vitest run tests/colors.test.ts` — expected FAIL (module not found).
- [ ] **Step 3: Implement `src/colors.ts`** with the interfaces above. No `obsidian` import. Use `String.fromCodePoint(content.codePointAt(0))` and a lookup map, mirroring Obsidian.
- [ ] **Step 4: Run** `npx vitest run tests/colors.test.ts` — expected PASS.
- [ ] **Step 5: Commit** `git add src/colors.ts tests/colors.test.ts && git commit -m "Add the six-colour model matching Obsidian's highlight emoji"`

### Task 2: Parser on emoji markers

**Files:**
- Modify: `src/parser.ts` (replace marker logic; keep `maskCode`, `HIGHLIGHT_RE`, `TextEdit`)
- Test: `tests/parser.test.ts` (rewrite; keep the existing `maskCode`/code-skipping and offset cases, converted to emoji)

**Interfaces:**
- Consumes: `ColorId`, `COLOR_EMOJI`, `readColorMarker` from Task 1.
- Produces:
  - `interface HighlightMatch { color: ColorId; text: string; from: number; to: number; contentFrom: number; contentTo: number; markerFrom: number; markerTo: number }` — `color` is `"yellow"` for plain; marker range is the emoji (empty range when plain).
  - `function findHighlights(text: string, options?: { skipCode?: boolean }): HighlightMatch[]`
  - `function highlightEdit(line: string, from: number, to: number, color: ColorId): TextEdit | null`
  - `maskCode` unchanged. Remove `validateSymbol`, `splitMarker`, `markerRewrites`, `applyEdits`, `CategoryRef`.

- [ ] **Step 1: Write the failing tests** in `tests/parser.test.ts`:
  - `findHighlights("==🔴a== ==🟠b== ==🟡c== ==🟢d== ==🔵e== ==🟣f==")` → colours in order with texts `a`…`f`.
  - `findHighlights("==plain==")` → `[{ color: "yellow", text: "plain", … }]` with `markerFrom === markerTo === contentFrom`.
  - Review Focus 1: `==🔴 text==` → `{ color: "red", text: "text" }`.
  - Review Focus 2: `==🟥x==` → red, `markerTo - markerFrom === 2`.
  - Review Focus 3: `==⭐x==` → `{ color: "yellow", text: "⭐x" }`; `==🔴️x==` → `{ color: "red", text: "️x" }`.
  - Review Focus 5: `==🔴== ==  ==` → `[]`.
  - Offsets: in `"x ==🔴hi== y"`, slices give `==🔴hi==`, `🔴hi`, `🔴`.
  - Existing frontmatter / fenced code / inline code skipping, using `==🔴no==`.
  - `highlightEdit("say hello", 4, 9, "green")` → `{ from: 4, to: 9, insert: "==🟢hello==" }`.
  - Selection with surrounding spaces `"a  b  c"` selecting `"  b  "` wraps only `b`.
  - Recolour: `highlightEdit("==🔴hi==", 4, 4, "blue")` → replaces offsets 2–4 with `🔵`.
  - Recolour plain: `highlightEdit("==hi==", 3, 3, "red")` → `{ from: 2, to: 2, insert: "🔴" }`.
  - Same colour → `null`: `==🔴hi==` + red; plain `==hi==` + yellow.
  - Square recolour (Review Focus 2): `highlightEdit("==🟥hi==", 4, 4, "green")` → `{ from: 2, to: 4, insert: "🟢" }`.
  - Selection overlapping a highlight or containing `==` → `null`; empty selection outside a highlight → `null`.
- [ ] **Step 2: Run** `npx vitest run tests/parser.test.ts` — expected FAIL.
- [ ] **Step 3: Implement** the new `findHighlights` and `highlightEdit` in `src/parser.ts`, keeping today's structure (same regex, same wrap/trim/overlap rules) and swapping `splitMarker` for `readColorMarker`. Recolouring to yellow writes `🟡` (never removes the marker), except when the highlight is already yellow (plain or 🟡/🟨), which returns `null`.
- [ ] **Step 4: Run** `npx vitest run tests/parser.test.ts` — expected PASS.
- [ ] **Step 5: Commit** `git commit -am "Parse Obsidian's emoji colour markers instead of (x) markers"` (add the test file).

### Task 3: Settings data

**Files:**
- Modify: `src/settings-data.ts` (rewrite)
- Test: `tests/settings-data.test.ts` (rewrite)

**Interfaces:**
- Consumes: `ColorId`, `COLOR_IDS` from Task 1.
- Produces:
  - `interface HighlighterSettings { meanings: Record<ColorId, string>; showToolbar: boolean; showNames: boolean }`
  - `const DEFAULT_SETTINGS: HighlighterSettings` (values in Global Constraints)
  - `function sanitizeSettings(raw: unknown): HighlighterSettings` (returns the settings directly; no `repaired` list any more)

- [ ] **Step 1: Write the failing tests:**
  - `sanitizeSettings(undefined)`, `sanitizeSettings(null)`, `sanitizeSettings("x")` → equal `DEFAULT_SETTINGS` and are not the same object (mutating the result doesn't change the defaults).
  - Old-format data `{ categories: [...], opacity: 0.5, showColorBar: true }` → `DEFAULT_SETTINGS`.
  - `{ meanings: { green: "Actionable", blue: 3, pink: "x" }, showToolbar: true, showNames: false }` → meanings `green: "Actionable"`, every other colour `""`, no `pink` key; `showToolbar: true`; `showNames: false`.
  - Non-boolean toggles fall back to defaults.
- [ ] **Step 2: Run** `npx vitest run tests/settings-data.test.ts` — expected FAIL.
- [ ] **Step 3: Implement** in `src/settings-data.ts`. Keep the "no `obsidian` import" header comment. Meanings are stored untrimmed (trimming happens in `colorLabel`).
- [ ] **Step 4: Run** `npx vitest run tests/settings-data.test.ts` — expected PASS.
- [ ] **Step 5: Commit** `"Replace categories with one meaning per colour in settings"`.

### Task 4: Export Markdown

**Files:**
- Create: `src/export-markdown.ts`
- Modify: `src/export.ts` (use it; drop its own grouping; drop `includeUncategorised`)
- Test: `tests/export-markdown.test.ts`

**Interfaces:**
- Consumes: `findHighlights` (Task 2), `COLOR_IDS`, `colorLabel` (Task 1), `HighlighterSettings` (Task 3).
- Produces: `function highlightsMarkdown(content: string, meanings: Record<ColorId, string>, link: string): { markdown: string; count: number }`. `export.ts` keeps `copyHighlights(app, file, settings)` and `exportHighlightsToNote(app, file, settings)` with unchanged signatures and behaviour.

- [ ] **Step 1: Write the failing tests:**
  - Content `"==🟢do this==\n==plain idea==\n==🔴warn==\n==🟡key=="` with meanings `{ yellow: "Key concepts", green: "Actionable" }` and link `"[[Note]]"` gives exactly:
    ```
    Highlights from [[Note]]

    ### Red

    - warn

    ### Key concepts

    - plain idea
    - key

    ### Actionable

    - do this
    ```
    followed by a single trailing `\n`, and `count === 4`.
  - Review Focus 4: meanings `{ red: "   " }` → heading `### Red`.
  - No highlights → `count === 0`.
  - Highlights inside fenced code are not exported.
- [ ] **Step 2: Run** `npx vitest run tests/export-markdown.test.ts` — expected FAIL.
- [ ] **Step 3: Implement** `highlightsMarkdown` (same output format as today's `buildHighlightsMarkdown`, sections in colour order, empty colours skipped), then make `export.ts` call it with `app.fileManager.generateMarkdownLink(file, sourcePath)` as the link. `export.ts` will not compile until Task 5; that's expected.
- [ ] **Step 4: Run** `npm test` — expected: colors, parser, settings-data, export-markdown suites PASS.
- [ ] **Step 5: Commit** `"Group the export by colour meaning"`.

### Task 5: Obsidian glue: commands, toolbar, settings tab, cleanup

**Files:**
- Delete: `src/flexoki.ts`, `src/style-sheet.ts`, `src/live-preview.ts`, `src/reading-view.ts`, `src/migrate.ts`, `src/color-bar.ts`
- Create: `src/toolbar.ts`
- Modify: `src/highlight-commands.ts`, `src/settings.ts`, `src/main.ts`, `styles.css`

**Interfaces:**
- Consumes: everything above.
- Produces:
  - `highlight-commands.ts`: `applyHighlight(editor: Editor, color: ColorId): void` (same notices as today: multi-line, and "Select some text, or put the cursor inside a highlight."); `swatchIconId(color: ColorId): string` → `mhl-swatch-<colour>`; `class HighlightCommands { refresh(): void; removeAll(): void }` registering `highlight-<colour>` with name `Highlight as <label>` and a dot icon filled `var(--color-<colour>)`.
  - `toolbar.ts`: `class HighlightToolbar { constructor(workspace: Workspace, getSettings: () => HighlighterSettings); attachAll(): void; refresh(): void; removeAll(): void }`, built from today's `ColorBar` (same attach-per-view approach and `mhl-color-bar` class names are fine to keep or rename to `mhl-toolbar`).
  - `main.ts`: `toggleToolbar(): Promise<void>` used by the `toggle-toolbar` command.

- [ ] **Step 1: Delete the six old modules** and remove their imports, the two "Update old markers" commands, `loadSettings`'s repair notice, `refreshViews`, and `colorBarSelectionListener`/`registerEditorExtension` from `main.ts`. `loadSettings` becomes `this.settings = sanitizeSettings(await this.loadData())`. `saveSettings` = `saveData` + `toolbar.refresh()` + `highlightCommands.refresh()`.
- [ ] **Step 2: Rewrite `highlight-commands.ts`** to the interfaces above; drop the Default command.
- [ ] **Step 3: Write `toolbar.ts`.** Six buttons in colour order. Each has a dot span (`--mhl-dot: var(--color-<c>)`) and a label span with `colorLabel`. `aria-label`/`title` = `Highlight as <label>`. Click → `applyHighlight(view.editor, color)` with `mousedown` `preventDefault`. The bar has a class `mhl-show-names` when `settings.showNames`. No selection listener: when `showToolbar` is on the bar is always present; when off, `attachAll` does nothing and `refresh` removes them.
- [ ] **Step 4: Add the `toggle-toolbar` command** (`callback`, flips `showToolbar`, saves). No default hotkey.
- [ ] **Step 5: Rewrite `settings.ts`.** Intro paragraph: "Give each highlight colour a meaning. Leave one empty to use the colour's name. Add a colour with Obsidian's formatting menu, or start a highlight with its emoji, e.g. `==🟢text==`." Toggles **Show toolbar** ("A row of highlight colours at the bottom of each note. Toggle it with the "Toggle highlight toolbar" command.") and **Show names on toolbar** ("Show each colour's meaning next to its dot. On mobile only the dots are shown."). Heading **Meanings**, then six `Setting` rows: name = dot span + colour name, a text field with placeholder = colour name, `onChange` stores the raw value and saves. Drop the palette, symbol, reorder, delete, add and reset code.
- [ ] **Step 6: Rewrite `styles.css`.** Remove `.mhl` highlight, palette, symbol, swatch and beta-badge rules. Toolbar: `display: flex` only under `.workspace-leaf-content[data-mode="source"] > .mhl-…` (hidden in Reading view), no `is-visible` gating. Desktop buttons: dot always shown; label shown only under `.mhl-show-names`, with `max-width: 10em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`; with names, button background `var(--highlight-background-<c>)` set via a per-colour class or a `--mhl-bg` custom property. Keep today's mobile capsule rules (dots only, labels hidden). Settings dot: `width/height: var(--icon-s); border-radius: 50%; background: var(--mhl-dot)`.
- [ ] **Step 7: Run** `npm run build && npm test` — expected: no TypeScript errors, all suites PASS. `grep -rn "flexoki\|categor\|symbol\|migrate\|opacity" src` returns nothing relevant.
- [ ] **Step 8: Manual check in Obsidian** (copy `main.js`, `manifest.json`, `styles.css` into a test vault's `.obsidian/plugins/meaningful-highlights/`, reload). Confirm and note results in the PR:
  - toolbar hidden by default; the command shows/hides it in every open note; it stays visible with no selection; it's hidden in Reading view;
  - selecting text and clicking green writes `==🟢text==` and Obsidian colours it green; clicking inside it and choosing blue gives `==🔵text==`;
  - with names on, a long meaning is cut with "…" and the tooltip shows it in full; with names off only dots show;
  - command palette shows "Highlight as <meaning>", and renaming a meaning updates it and the toolbar live;
  - export to note and copy both produce headings by meaning; plain highlights land under yellow;
  - on mobile (or `app.emulateMobile(true)` in the dev console) the toolbar is a row of dots above the editing toolbar.
- [ ] **Step 9: Commit** `"Rebuild the toolbar, commands and settings on native colours; remove the old colour system"`.

### Task 6: Version, manifest and docs

**Files:**
- Modify: `manifest.json`, `package.json`, `versions.json`, `README.md`, `docs/index.md`, `docs/_docs/*.md` (not the untracked `* 2.md` duplicates)

- [ ] **Step 1: Bump versions** per Global Constraints. New description for `manifest.json` and `package.json`: "Give Obsidian's highlight colours a meaning, apply them from a toolbar, and export highlights grouped by meaning."
- [ ] **Step 2: Rewrite `README.md`** around the new flow, using the `writing-readmes` skill. Keep the Installation and Development sections. Requires Obsidian 1.14 or later. Remove anything about markers, Flexoki, opacity, categories, "Uncategorised" and "Update old markers". Leave screenshot placeholders as HTML comments where images need retaking (`docs/images/live-preview.png`, `docs/images/settings.png`, a toolbar shot).
- [ ] **Step 3: Rewrite the docs site pages** with the `writing-docs-sites` skill. `categories.md` becomes the meanings page (rename the file to `meanings.md` and update links), `highlighting.md` covers emoji/Obsidian menu/toolbar/commands/hotkey, `settings.md` the three settings, `exporting.md` the plain-is-yellow rule.
- [ ] **Step 4: Run** `npm run build && npm test` — expected PASS. `grep -rn "(!)\|Flexoki\|Uncategorised\|marker" README.md docs/index.md docs/_docs/*.md | grep -v " 2.md"` returns nothing.
- [ ] **Step 5: Commit** `"Release 2026.10.2: document the native colour rebuild"`.
