# Meaningful Highlights

![A note with highlights in several colours](docs/images/live-preview.png)

Meaningful Highlights is an [Obsidian](https://obsidian.md) plugin that gives each of Obsidian's highlight colours a meaning. You decide what red, yellow or purple stands for, apply colours from a toolbar, and export a note's highlights grouped by meaning.

- **[Install in Obsidian](https://obsidian.md/plugins?id=meaningful-highlights)**
- **[Documentation](https://i-am-fran.github.io/obsidian-meaningful-highlights/)**
- **[Report a bug](https://github.com/i-am-fran/obsidian-meaningful-highlights/issues)**

<a href="https://www.buymeacoffee.com/iamfran" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="41" width="148"></a>

Obsidian 1.14 added coloured highlights, but its menus only say "Red" or "Green". If you highlight with a system, say yellow for key concepts, green for actions and purple for disagreements, the colours carry no meaning. Meaningful Highlights adds it.

## How it works

Highlights use Obsidian's own colour syntax. A colour emoji at the start sets the colour:

```md
==🔴Deadline moved to Friday==
==🟣Is this still accurate==
==🟢Send the draft to Sam==
```

Your notes contain nothing plugin-specific. Without Meaningful Highlights, they look exactly the same.

## Features

**A meaning for each colour.** Under **Settings** → **Meaningful Highlights**, type what each of the six colours means. Leave one empty and it keeps its name.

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

You need Obsidian 1.14 or newer. Meaningful Highlights works on desktop and mobile.

To install Meaningful Highlights:

1. Open **Settings** → **Community plugins** → **Browse**.
2. Search for **Meaningful Highlights**.
3. Click **Install**, and then **Enable**.

Then [make your first highlight](https://i-am-fran.github.io/obsidian-meaningful-highlights/docs.html#first-highlight).

Other ways to install:

- **BRAT:** add `i-am-fran/obsidian-meaningful-highlights` in the BRAT plugin to follow every release as soon as it's published.
- **By hand:** download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/i-am-fran/obsidian-meaningful-highlights/releases/latest), put them in `<vault>/.obsidian/plugins/meaningful-highlights/`, and then turn on Meaningful Highlights in **Settings** → **Community plugins**. To check the files were built from this repository, run `gh attestation verify main.js --repo i-am-fran/obsidian-meaningful-highlights`.

## Settings

In **Settings** → **Meaningful Highlights** you give each colour a meaning and choose whether to show the toolbar and the names on it. Obsidian's settings search finds them, and finds a colour by its meaning. The documentation lists [every setting and its default](https://i-am-fran.github.io/obsidian-meaningful-highlights/docs.html#settings).

## Support

Found a bug or have an idea? [Open an issue](https://github.com/i-am-fran/obsidian-meaningful-highlights/issues).

Meaningful Highlights is free. If it helps you, you can buy me a coffee:

<a href="https://www.buymeacoffee.com/iamfran" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="60" width="217"></a>

## Development

```
npm install
npm run dev     # watch build to main.js
npm run build   # type-check and production build
npm test        # vitest
npm run lint    # eslint
npm run format  # prettier
```

To try a build, link this folder to `<vault>/.obsidian/plugins/meaningful-highlights/` and turn it on. Changes are listed in the [changelog](CHANGELOG.md).

## License

MIT. See [LICENSE](LICENSE).

## Made with AI

Part of this project has been developed with the help of AI. I'm improving my development skills and it's helping me to learn new skills and review my code. If you don't like it, I understand your stance.
