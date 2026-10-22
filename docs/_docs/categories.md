---
title: Categories
slug: categories
order: 3
headings:
  - id: default-categories
    label: The defaults
  - id: your-own-categories
    label: Your own categories
  - id: marker-rules
    label: Marker rules
  - id: colours
    label: Colours
---

A category is a meaning: a name, a marker and a colour. You manage them in Settings → Meaningful Highlights, under **Categories**.

![The category list in settings, with a name, marker and two colours for each category]({{ '/images/settings.png' | relative_url }}){: .doc-section__media}

### The defaults {#default-categories}

| Category | Marker | Colour |
|---|---|---|
| Important | `(!)` | Red |
| Question | `(?)` | Purple |
| Key idea | `(k)` | Blue |
| Agree | `(+)` | Green |
| Disagree | `(-)` | Orange |

None of them use yellow, Obsidian's colour for plain highlights, so a categorised highlight never looks uncategorised.

### Your own categories {#your-own-categories}

- **Add category** creates a new one with a free marker. Give it a name, and change the marker and colours.
- Rename any category, including the defaults.
- Move a category up or down with the arrows. The order is the order of the sections in the export.
- Delete the ones you don't use with the bin icon.

Changing a marker doesn't rewrite your notes. Highlights that still use the old marker become plain highlights.

### Marker rules {#marker-rules}

A marker is 1–3 letters or symbols, and each category needs its own. It can't contain spaces, `(`, `)`, `=`, or characters Markdown gives a meaning to: `*` `_` `~` `` ` `` `$` `%` `[` `]` `\` `<` `>` `|` `#`. Those could pair with text further along the line and, for example, turn the rest of it italic. The settings page marks an invalid marker in red and doesn't save it.

### Colours {#colours}

Each category has one colour for light mode and one for dark mode. Click a swatch to pick from the [Flexoki](https://stephango.com/flexoki) palette. Changing a colour updates every highlight in that category straight away, since the colour lives in the settings, not in your notes.
