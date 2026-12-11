# Rebuild on Obsidian's native colour highlights

Date: 2026-10-24

## Why

Obsidian 1.14 (desktop, 2026-09-02) added coloured highlights. A colour emoji at the start of a highlight sets its colour, `==🔴text==`, from a fixed set of six: 🔴 🟠 🟡 🟢 🔵 🟣. Obsidian also adds a colour submenu in the formatting menu, colour suggestions after typing `==`, and a clickable swatch in Live Preview when the cursor is in a highlight.

Meaningful Highlights currently does all of that itself: its own `==(!)text==` markers, a Flexoki palette, Live Preview and Reading view decorations, a generated stylesheet. All of that is now redundant. What Obsidian doesn't do, and what this plugin is still for:

1. **Meaning.** Obsidian's menus only say "Red". The user highlights articles and research papers with a fixed system (e.g. yellow = key concepts, green = actionable, blue = examples, purple = disagreements) and wants each colour to carry its meaning.
2. **Fast application.** An always-visible toolbar of colours, labelled with their meanings, that can be turned on and off with a hotkey.
3. **Export by meaning.** A note's highlights collected under one heading per meaning.

The user is the plugin's only user. Nothing needs migrating: no support for old `(!)` markers, old settings, or old command ids.

## Goals

- The plugin writes and reads Obsidian's own highlight syntax. Notes contain nothing plugin-specific.
- Each of the six colours has an optional meaning. If it's left empty, the colour's name is used ("Red", "Orange", "Yellow", "Green", "Blue", "Purple"). This is called the colour's **label** below.
- A toolbar applies colours in one click, can be toggled by a command (so it can have a hotkey), and stays visible while on.
- Export works as it does today, keyed on the six colours.

## Non-goals

- Drawing highlight colours. Obsidian does it; the plugin adds no highlight CSS, decorations or post-processors.
- Adding, deleting or reordering colours, choosing custom colours, opacity. The six colours and their order are Obsidian's.
- Putting meanings into Obsidian's own formatting submenu, `==` suggestions or swatch. There's no API for it (checked `obsidian` 1.14.4 typings).
- Migrating `==(!)text==` notes or old `data.json`.

## Anti-goals

- Anything that writes syntax Obsidian wouldn't. If a note is opened without the plugin, it must look exactly the same.

## Colour model

A fixed list, in Obsidian's order: red, orange, yellow, green, blue, purple. Each entry: an id (`red` … `purple`), its emoji, its display name, and the user's meaning (string, default empty). Label = trimmed meaning, or the display name if that's empty.

**Plain highlights are yellow.** A plain `==text==` and `==🟡text==` both count as yellow everywhere (export, recolouring). There is no separate "plain"/"default"/"uncategorised" concept any more.

## Parsing

Keep the existing parser approach (single-line `==…==`, skipping code blocks, inline code and frontmatter, which today's `findHighlights` already handles). Replace marker detection with emoji detection: a highlight whose text starts with one of the six emoji gets that colour; anything else is yellow. The highlight text used in the export has the emoji removed.

**Verified in Obsidian's own code** (the installed 1.15.0 `app.js` and `app.css`, read on 2026-10-24):
- Obsidian looks only at the first code point after `==`. Circles 🔴 🟠 🟡 🟢 🔵 🟣 and squares 🟥 🟧 🟨 🟩 🟦 🟪 both set the colour. Anything else, including a variation selector after the emoji, is ordinary text.
- It writes circles only, with no space after them. Yellow is written as `==🟡text==`. A space after the emoji is allowed but is part of the highlighted text.
- Its menus also have a "Default" (no emoji) entry. Its "Default" is plain `==text==`, which falls back to yellow unless the theme sets `--text-highlight-bg`. For this plugin plain is still yellow, as above.
- Recolouring replaces just the emoji and leaves the text alone.
- Theme colours: `--color-red` … `--color-purple` for dots, `--highlight-background-red` … `--highlight-background-yellow` (and the rest) for highlight backgrounds.

The toolbar's yellow button writes `==🟡text==`, like Obsidian.

## Applying a colour

Behaviour is as today's `applyHighlight`. With text selected on one line, wrap it as a highlight in that colour. With the cursor or selection inside an existing highlight, recolour it (swap or insert the emoji). Multi-line selections: notice, no change. Nothing selected and not in a highlight: notice, no change. Selecting inside a highlight and picking its current colour leaves it unchanged.

## Toolbar

- One bar per Markdown view, at the bottom of the note as today's colour bar.
- **Visible all the time while the toolbar is on**, not only when text is selected (unlike today). Shown in editing mode only (Live Preview and Source). Hidden in Reading view (my call).
- Six buttons in colour order. Each is a dot in that colour. It has the label too when **Show names on toolbar** is on, cut short with an ellipsis ("Actionable insi…") at a fixed max width. The tooltip/aria-label always has the full label.
- Mobile: dots only, in one row above the editing toolbar, as today. Names are ignored there because there isn't room (my call).
- Clicking keeps focus and selection in the editor (as today: `mousedown` `preventDefault`).
- No "remove highlight" or "plain" button. Plain is yellow (my call).
- Labels update live when meanings change in settings.

## Commands

- **Toggle highlight toolbar**: flips the toolbar setting, saves it, shows/hides bars in every view. No default hotkey; the user binds one.
- **Highlight as <label>**, one per colour, ids `highlight-red` … `highlight-purple` (stable, so hotkeys survive renaming a meaning). Each has a coloured-dot icon. Names refresh when meanings change.
- **Export highlights to note** and **Copy highlights**: unchanged ids and behaviour.
- The file menu's **Export highlights...** submenu: unchanged.

Dot colours (toolbar, command icons, settings) use `var(--color-<colour>)`; toolbar button backgrounds with names use `var(--highlight-background-<colour>)`, so both follow the theme.

## Export

Unchanged from today apart from grouping. `Highlights from [[note]]`, then one `### <label>` section per colour in colour order (red → purple). Each section is a bullet list of highlight texts (emoji stripped) in document order. Empty colours are skipped. Plain highlights go under yellow's label. **To a new note** writes `<note> – Highlights.md` next to the note and asks before overwriting. **Copy to clipboard** copies the same Markdown. "No highlights found" when there are none.

## Settings tab

- **Meanings**: six rows, each a coloured dot, the colour name, and a text field whose placeholder is the colour name.
- **Show toolbar** toggle (same setting as the command).
- **Show names on toolbar** toggle.

Stored data: `{ meanings: { red: "", …, purple: "" }, showToolbar: boolean, showNames: boolean }`. Malformed or old `data.json` falls back to defaults: all meanings empty, toolbar off, names on (my call). Keep settings validation in an `obsidian`-free module so it stays unit-testable, as `settings-data.ts` is now.

## Removed

Flexoki palette (`flexoki.ts`), generated stylesheet (`style-sheet.ts`), Live Preview and Reading view decorations (`live-preview.ts`, `reading-view.ts`), marker migration (`migrate.ts` and its two commands), custom categories, symbols, opacity, the "Include uncategorised" setting, and the matching CSS in `styles.css`.

## Constraints

- `minAppVersion` becomes `1.14.0`.
- Desktop and mobile, as now (`isDesktopOnly: false`). The user has confirmed Obsidian mobile renders `==🔴text==` in colour, so the mobile toolbar ships in this release.
- Version follows CalVer: this ships as `2026.10.2` (bump `manifest.json`, `package.json`, `versions.json` if present).
- Unit tests (vitest) cover the parser (emoji detection, plain = yellow, emoji stripping, recolour/wrap edits) and settings validation. Existing tests are rewritten, not kept.

## Docs

README, the plugin description in `manifest.json`/`package.json`, and the docs site (`docs/_docs/`) describe the old marker system and must be rewritten for this one. Screenshots need retaking. The `docs/… 2.*` files in the working tree are untracked duplicates and are not part of this work.

## Left to the builder

File/module layout, how the toolbar is attached to views (today's `ColorBar` approach is fine), the max label width, CSS details, and how the settings tab is laid out within the description above.

## Possibly later

- Showing a highlight's meaning on hover in the note.
