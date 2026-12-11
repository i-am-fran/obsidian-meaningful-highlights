<!-- Screenshot: a note with highlights in several colours. Save as docs/images/live-preview.png -->

![A note with highlights in several colours](docs/images/live-preview.png)

Meaningful Highlights is an [Obsidian](https://obsidian.md) plugin that gives each of Obsidian's highlight colours a meaning. You decide what red, yellow or purple stands for, apply colours from a toolbar, and export a note's highlights grouped by meaning.

[Documentation](https://i-am-fran.github.io/obsidian-meaningful-highlights/) · [Install in Obsidian](https://obsidian.md/plugins?id=meaningful-highlights)

Obsidian 1.14 added coloured highlights, but its menus only say "Red" or "Green". If you highlight with a system, say yellow for key concepts, green for actions and purple for disagreements, the colours carry no meaning. This plugin adds it.

## How it works

Highlights use Obsidian's own colour syntax. A colour emoji at the start sets the colour:

```md
==🔴Deadline moved to Friday==
==🟣Is this still accurate==
==🟢Send the draft to Sam==
```

Your notes contain nothing plugin-specific. Without the plugin, they look exactly the same.

## Features

**A meaning for each colour.** Under **Settings → Meaningful Highlights**, type what each of the six colours means. Leave one empty and it keeps its name.

<!-- Screenshot: the Meanings list in settings. Save as docs/images/settings.png -->

![The six colours in settings, each with a meaning](docs/images/settings.png)

**A toolbar of colours.** Turn it on and a row of the six colours sits at the bottom of each note. Select text and click a colour, or click inside a highlight to change its colour. It can show the meanings as names. Bind a hotkey to **Toggle highlight toolbar** to show and hide it. On mobile it's a row of dots.

<!-- Screenshot: the toolbar with names at the bottom of a note. Save as docs/images/toolbar.png -->

**A command for every colour.** **Highlight as …** appears once per colour, named after its meaning. Bind them to hotkeys or add them to Obsidian's mobile toolbar.

**Export by meaning.** Turn a note's highlights into a summary with a heading per meaning. Plain `==highlights==` count as yellow.

```md
Highlights from [[How to take smart notes]]

### Key concepts

- Writing is the medium of thinking

### Disagree

- Permanent notes don't need to stand alone
```

Every feature, including the little ones, is in [All features](https://i-am-fran.github.io/obsidian-meaningful-highlights/docs.html#all-features).

## Installation

Meaningful Highlights needs Obsidian 1.14 or later. It works on desktop and mobile.

1. Open **Settings → Community plugins** in Obsidian.
2. Turn off **Restricted mode** if it's on.
3. Click **Browse**, search for "Meaningful Highlights", then click **Install** and **Enable**.

Or [open it in Obsidian](https://obsidian.md/plugins?id=meaningful-highlights) directly.

### Manual install

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/i-am-fran/obsidian-meaningful-highlights/releases/latest).
2. Put them in `<your vault>/.obsidian/plugins/meaningful-highlights/`.
3. Reload Obsidian and enable **Meaningful Highlights** under **Settings → Community plugins**.

## Settings

Three settings: the meaning of each colour, **Show toolbar** and **Show names on toolbar**. See [Settings](https://i-am-fran.github.io/obsidian-meaningful-highlights/docs.html#settings).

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
