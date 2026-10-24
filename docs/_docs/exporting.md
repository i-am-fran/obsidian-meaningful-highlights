---
title: Exporting
slug: exporting
order: 4
headings:
  - id: export-to-note
    label: Export to a note
  - id: copy-highlights
    label: Copy highlights
  - id: what-gets-exported
    label: What gets exported
---

The export turns a note's highlights into a short summary, with a heading per meaning. Use it to collect every disagreement from a paper, or the key concepts from an article.

```markdown
Highlights from [[How to take smart notes]]

### Key concepts

- Writing is the medium of thinking

### Disagree

- Permanent notes don't need to stand alone
```

Sections follow the colour order (red, orange, yellow, green, blue, purple), and colours with no highlights are left out. Highlights inside a section keep their order in the note.

### Export to a note {#export-to-note}

Right-click a note in the file explorer, or open the note's **⋯** menu, and choose **Export highlights...** → **To a new note**. Or run **Export highlights to note** from the command palette.

This creates `<note> – Highlights.md` in the same folder. If that note already exists, you're asked before it's overwritten.

### Copy highlights {#copy-highlights}

**Export highlights...** → **Copy to clipboard**, or the **Copy highlights** command, copies the same Markdown so you can paste it anywhere.

### What gets exported {#what-gets-exported}

- Each highlight's text, without its colour emoji.
- Plain `==highlights==`, under yellow's meaning, together with yellow ones.
- Highlights in code blocks, inline code and frontmatter are skipped.
- If a note has no highlights, you get a "No highlights found" notice.
