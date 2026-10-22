![A note with highlights in five colours](docs/images/live-preview.png)

Meaningful Highlights is an [Obsidian](https://obsidian.md) plugin that gives every highlight colour a meaning. You decide what each colour stands for, and the export groups your highlights by those meanings.

[Documentation](https://i-am-fran.github.io/obsidian-meaningful-highlights/) · [Install in Obsidian](https://obsidian.md/plugins?id=meaningful-highlights)

Most highlight plugins give you colours. This one gives you categories: red can mean *important*, purple a *question*, green *I agree*. Rename them, add your own, or delete the ones you don't use. Colours come from the [Flexoki](https://stephango.com/flexoki) palette, with separate shades for light and dark mode.

## How it works

Start a highlight with a short marker in brackets:

```md
==(!)Deadline moved to Friday==   → Important (red)
==(?)Is this still accurate==     → Question (purple)
==(k)Key insight==                → Key idea (blue)
==(+)Good point==                 → Agree (green)
==(-)Not convinced==              → Disagree (orange)
```

The marker stays out of the way. It is hidden in Reading view, and in Live Preview it only shows while your cursor is inside the highlight. Plain `==highlights==` keep Obsidian's default yellow.

Your notes stay plain Markdown. Without the plugin, a highlight is still a highlight, just with a small marker at the start.

## Features

**Your own categories.** Add, rename, reorder or delete categories under **Settings → Meaningful Highlights**. Each one has a name, a marker of 1–3 characters, and a colour for light and dark mode.

![The category list in settings](docs/images/settings.png)

**Export by meaning.** Turn a note's highlights into a summary grouped by category, in the order you set. Use it to collect every open question from a paper, or the key ideas from an article.

```md
Highlights from [[How to take smart notes]]

### Important
- Writing is the medium of thinking

### Question
- Does this work for group research?

### Key idea
- Permanent notes should make sense on their own
```

**Colour bar (beta).** Select text and pick a colour from a bar at the bottom of the note, instead of typing the marker. Select inside an existing highlight to change its colour. On mobile it becomes a row of colour dots above the editing toolbar.

<!-- Screenshot: mobile, text selected, colour dots above the toolbar. Save as docs/images/colour-bar-mobile.png -->

**Commands for every colour.** Each category is also a command, such as **Highlight as Important**, with a coloured dot icon. Bind them to hotkeys, or add them to Obsidian's mobile toolbar.

## Installation

Meaningful Highlights works on desktop and mobile.

1. Open **Settings → Community plugins** in Obsidian.
2. Turn off **Restricted mode** if it's on.
3. Click **Browse**, search for "Meaningful Highlights", then click **Install** and **Enable**.

Or [open it in Obsidian](https://obsidian.md/plugins?id=meaningful-highlights) directly.

### Manual install

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/i-am-fran/obsidian-meaningful-highlights/releases/latest).
2. Put them in `<your vault>/.obsidian/plugins/meaningful-highlights/`.
3. Reload Obsidian and enable **Meaningful Highlights** under **Settings → Community plugins**.

## Usage

### Highlighting

- Type the marker yourself: `==(?)text==`.
- Or turn on **Colour bar** in settings, select text, and click a colour. Highlights stay on one line, so selections across several lines are ignored.
- Or run a **Highlight as …** command from the command palette, a hotkey or the mobile toolbar. These work whether or not the colour bar is on.

### Exporting

Choose **Export highlights...** in the note's **⋯** menu or the file explorer's right-click menu, or run a command from the command palette:

- **To a new note** (command: **Export highlights to note**) creates `<note> – Highlights.md` next to the note. If that file already exists, you're asked before it is overwritten.
- **Copy to clipboard** (command: **Copy highlights**) copies the same Markdown to the clipboard.

Plain highlights go under an **Uncategorised** heading at the end. Turn this off with **Include uncategorised highlights in export**. Highlights in code blocks, inline code and frontmatter are left out.

### Settings

- **Highlight opacity** sets how strong the background colour is.
- **Categories** holds your list of meanings. Changing a category's colour updates every highlight that uses it.
- **Reset categories** brings back the five defaults and removes any categories you added. Click twice to confirm.

Markers can be 1–3 letters or symbols. They can't contain spaces, `(`, `)`, `=`, or characters Markdown treats specially: `*`, `_`, `~`, `` ` ``, `$`, `%`, `[`, `]`, `\`, `<`, `>`, `|`, `#`.

None of the default categories use yellow, so they never look like a plain highlight.

## Development

```bash
npm install
npm run build   # type-check and bundle to main.js
npm test        # unit tests
npm run dev     # watch mode
```

To try a build, copy or symlink this folder to `<vault>/.obsidian/plugins/meaningful-highlights/` and enable the plugin. Obsidian loads `manifest.json`, `main.js` and `styles.css`.

## License

[MIT](LICENSE)
