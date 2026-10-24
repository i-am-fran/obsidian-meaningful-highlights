---
title: Getting Started
slug: getting-started
order: 1
headings:
  - id: install
    label: Install
  - id: first-highlight
    label: Your first highlight
  - id: privacy
    label: Privacy
---

Meaningful Highlights gives each of Obsidian's highlight colours a meaning. You decide what each colour stands for, and the export groups a note's highlights by those meanings. Your notes contain only Obsidian's own highlight syntax.

<!-- Screenshot: a note with highlights in several colours. Save as docs/images/live-preview.png -->
![A note with highlights in several colours]({{ '/images/live-preview.png' | relative_url }}){: .doc-section__media}

### Install {#install}

Meaningful Highlights needs Obsidian 1.14 or later, and works on desktop and mobile.

1. In Obsidian, open Settings → Community plugins.
2. Turn off **Restricted mode** if it's on.
3. Click **Browse**, search for **Meaningful Highlights**, then click **Install** and **Enable**.

<div class="actions not-prose">
  <a class="button button--primary" href="https://obsidian.md/plugins?id=meaningful-highlights">Install in Obsidian{% include arrow-icon.html %}</a>
</div>

To install by hand, download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/i-am-fran/obsidian-meaningful-highlights/releases/latest), put them in `<your vault>/.obsidian/plugins/meaningful-highlights/`, reload Obsidian and turn on **Meaningful Highlights** under Settings → Community plugins.

### Your first highlight {#first-highlight}

1. In Settings → Meaningful Highlights, type a meaning next to Purple, such as "Question".
2. Turn on **Show toolbar**. Six colours appear at the bottom of the note.
3. In a note, select a few words and click the purple dot. The text becomes `==🟣…==` and turns purple.
4. Add a few more in other colours.
5. Open the command palette and run **Copy highlights**. Paste somewhere: your highlights are grouped under a heading per meaning.

### Privacy {#privacy}

Meaningful Highlights only works with the notes in your vault, on your device. It never connects to the internet.
