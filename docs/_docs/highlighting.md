---
title: Highlighting
slug: highlighting
order: 2
headings:
  - id: markers
    label: Markers
  - id: colour-bar
    label: Colour bar
  - id: highlight-commands
    label: Commands
---

There are three ways to give a highlight a meaning. They all write the same Markdown, so you can mix them.

### Markers {#markers}

Start a highlight with the category's marker in brackets:

```markdown
==(!)Deadline moved to Friday==   → Important (red)
==(?)Is this still accurate==     → Question (purple)
==(k)Key insight==                → Key idea (blue)
==(+)Good point==                 → Agree (green)
==(-)Not convinced==              → Disagree (orange)
```

The marker stays out of the way. Reading view hides it. Live Preview shows it only while your cursor is inside the highlight, so you can see and change it.

A marker that doesn't belong to any category counts as a plain highlight: it stays yellow and goes under **Uncategorised** in the export.

### Colour bar {#colour-bar}

The colour bar is in beta and off by default. Turn on **Colour bar** in Settings → Meaningful Highlights.

- Select text and a bar with your categories appears at the bottom of the note. Click one to highlight the selection.
- Select inside an existing highlight to change its colour.
- On mobile, the bar becomes a row of colour dots above the editing toolbar.
- Highlights stay on one line, so a selection across several lines is ignored.
- It works in editing view. In Reading view, switch to editing first.

<!-- Screenshot: mobile, text selected, colour dots above the toolbar. Save as docs/images/colour-bar-mobile.png -->

### Commands {#highlight-commands}

Every category is also a command, such as **Highlight as Important**, with a coloured dot as its icon. **Highlight as default** makes a plain yellow highlight.

Run them from the command palette, give them hotkeys in Settings → Hotkeys, or add them to Obsidian's mobile toolbar. They work whether the colour bar is on or off. Renaming a category keeps its hotkey and its place in the toolbar.
