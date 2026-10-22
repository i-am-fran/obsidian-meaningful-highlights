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

The export turns a note's highlights into a short summary, with a heading per category. Use it to collect every open question from a paper, or the key ideas from an article.

```markdown
Highlights from [[How to take smart notes]]

### Important
- Writing is the medium of thinking

### Question
- Does this work for group research?

### Key idea
- Permanent notes should make sense on their own
```

Sections follow the order of your categories, and categories with no highlights are left out.

### Export to a note {#export-to-note}

Right-click a note in the file explorer, or open the note's **⋯** menu, and choose **Export highlights...** → **To a new note**. Or run **Export highlights to note** from the command palette.

This creates `<note> – Highlights.md` in the same folder. If that note already exists, you're asked before it's overwritten.

### Copy highlights {#copy-highlights}

**Export highlights...** → **Copy to clipboard**, or the **Copy highlights** command, copies the same Markdown so you can paste it anywhere.

### What gets exported {#what-gets-exported}

- Each highlight's text, without its marker.
- Plain highlights, under an **Uncategorised** heading at the end. Turn off **Include uncategorised highlights in export** in settings to leave them out.
- Highlights in code blocks, inline code and frontmatter are skipped.
