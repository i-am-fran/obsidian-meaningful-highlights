# Meaningful Highlights

Colour-code Obsidian highlights with a short marker, using the [Flexoki](https://github.com/kepano/flexoki) palette.

```md
==(!)Deadline moved to Friday==   → Important (red)
==(?)Is this still accurate==     → Question (purple)
==(k)Key insight==                → Key idea (blue)
==(+)Good point==                 → Agree (green)
==(-)Not convinced==              → Disagree (orange)
```

- The marker is hidden in Reading view. In Live Preview it only shows while your cursor is inside the highlight. In Source mode it always shows.
- Plain `==highlights==` keep Obsidian's default yellow, so none of the default categories use yellow.
- Under **Settings → Meaningful Highlights** you can add, rename, reorder or delete categories, change symbols (1–3 letters or symbols; no spaces, `(`, `)`, `=`, or characters Markdown treats specially, such as `*`, `_`, `~`, `` ` ``, `$`, `%`, `[`, `]`, `\`, `<`, `>`, `|`, `#`), and pick separate light and dark mode colours from the Flexoki extended palette.

### Upgrading old markers

Earlier versions used `(*)` for Key idea, but Markdown reads `*` as emphasis and can turn the rest of the line italic. Key idea now uses `(k)`. Any other saved symbol that is no longer allowed is swapped for a free one when the plugin loads, and a notice lists what changed.

To update existing notes, run **Update old markers in current note** (undo with Ctrl/Cmd+Z) or **Update old markers in all notes**, which tells you how many markers and notes it will change before it edits anything. Old markers become their category's current symbol. Markers of deleted categories, code blocks, inline code and frontmatter are left alone.

## Colour bar (beta)

Turn on **Colour bar** in settings to show the default highlight and every category at the bottom of the note whenever you select text in editing view. Click one to highlight the selection, or select inside an existing highlight to change its colour. Highlights stay on one line, so multi-line selections are ignored.

On mobile the bar is a row of colour dots in a capsule above the editing toolbar, the same height as the toolbar. Screen readers still announce each colour's name.

Each colour is also a command (**Highlight as Important**, **Highlight as default**, …) with a coloured dot icon. On mobile, add them to the toolbar in Obsidian's mobile toolbar settings to get the same buttons in the editing toolbar. The commands work whether or not the colour bar is on.

## Export

The note's **⋯** menu (and the file explorer context menu, and the command palette) has two actions:

- **Export highlights to note** creates `<note> – Highlights.md` next to the note. If that file already exists, you're asked before it is overwritten.
- **Copy highlights** copies the same Markdown to the clipboard.

Output has one `###` heading per category, in settings order:

```md
Highlights from [[Meeting notes]]

### Important
- Deadline moved to Friday

### Question
- Is this still accurate
```

Highlights inside code blocks, inline code and frontmatter are ignored.

## Development

```bash
npm install
npm run build   # type-check + bundle to main.js
npm test        # parser unit tests
npm run dev     # watch mode
```

To try it, copy or symlink this folder to `<vault>/.obsidian/plugins/meaningful-highlights/`. Then enable it under **Settings → Community plugins**. Obsidian loads `manifest.json`, `main.js` and `styles.css`.
