---
title: Highlighting
slug: highlighting
order: 2
headings:
  - id: emoji
    label: Start with a colour emoji
  - id: obsidian-menu
    label: Use Obsidian's menu
  - id: toolbar
    label: Use the toolbar
  - id: highlight-commands
    label: Use commands and hotkeys
---

There are several ways to colour a highlight. They all write Obsidian's own syntax, so you can mix them.

### Start with a colour emoji {#emoji}

Start a highlight with one of the six colour emoji:

```markdown
==🔴Deadline moved to Friday==
==🟠Check the units==
==🟡Key concept==
==🟢Send the draft to Sam==
==🔵Example from chapter 3==
==🟣Is this still accurate==
```

A plain `==highlight==` counts as yellow.

### Use Obsidian's menu {#obsidian-menu}

Obsidian 1.14 has a colour submenu in its formatting menu, and suggests colours when you type `==`. Highlights made there work the same. Obsidian's menus show colour names, not your meanings. Use the toolbar or the commands to see your meanings.

### Use the toolbar {#toolbar}

Turn on **Show toolbar** in **Settings** → **Meaningful Highlights**, or run **Toggle highlight toolbar**.

- A row of the six colours sits at the bottom of each note, all the time while it's on.
- Select text on one line and click a colour to highlight it.
- Put the cursor in a highlight, or select inside one, and click a colour to change it.
- With **Show names on toolbar** on, each button shows its meaning. Long meanings are cut short with "…", and a "Highlight as ..." tooltip shows the full meaning.
- Clicking a colour keeps your selection and cursor in the editor.
- It shows in editing view (Live Preview and Source mode), not Reading view.
- On mobile it's a row of dots above the editing toolbar, without names.

<!-- Screenshot: the toolbar with names at the bottom of a note. Save as docs/images/toolbar.png -->

Highlights stay on one line. A selection across several lines, or nothing selected outside a highlight, shows a notice and changes nothing.

### Use commands and hotkeys {#highlight-commands}

Each colour is also a command named after its meaning, such as **Highlight as Key concepts**, with a coloured dot as its icon. Colours with no meaning are named after the colour, such as **Highlight as Red**. **Toggle highlight toolbar** shows and hides the toolbar.

Run them from the command palette, give them hotkeys in **Settings** → **Hotkeys**, or add them to Obsidian's mobile toolbar. Toggle has no hotkey until you set one. Renaming a meaning keeps its hotkey.
