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

Meaningful Highlights gives every highlight colour a meaning. You decide what each colour stands for, and the export groups a note's highlights by those meanings. Your notes stay plain Markdown.

![A note with highlights in five colours: important, question, key idea, agree and disagree]({{ '/images/live-preview.png' | relative_url }}){: .doc-section__media}

### Install {#install}

Meaningful Highlights works on desktop and mobile.

1. In Obsidian, open Settings → Community plugins.
2. Turn off **Restricted mode** if it's on.
3. Click **Browse**, search for **Meaningful Highlights**, then click **Install** and **Enable**.

<div class="actions not-prose">
  <a class="button button--primary" href="https://obsidian.md/plugins?id=meaningful-highlights">Install in Obsidian{% include arrow-icon.html %}</a>
</div>

To install by hand, download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/i-am-fran/obsidian-meaningful-highlights/releases/latest), put them in `<your vault>/.obsidian/plugins/meaningful-highlights/`, reload Obsidian and turn on **Meaningful Highlights** under Settings → Community plugins.

### Your first highlight {#first-highlight}

1. In any note, type `==(?)Does this hold for small teams?==`. The highlight turns purple: it's a **Question**.
2. Move the cursor out of the highlight. The `(?)` marker disappears.
3. Add a few more with `(!)`, `(k)`, `(+)` and `(-)`.
4. Open the command palette and run **Copy highlights**. Paste somewhere: your highlights are grouped under a heading per category.

<aside class="callout callout--tip not-prose" markdown="1">
**Tip:** plain `==highlights==` without a marker keep Obsidian's yellow. None of the default categories use yellow, so the two never look alike.
</aside>

### Privacy {#privacy}

Meaningful Highlights only works with the notes in your vault, on your device. It never connects to the internet.
