---
title: Get Started
slug: getting-started
order: 1
headings:
  - id: install
    label: Install Meaningful Highlights
  - id: first-highlight
    label: Make your first highlight
  - id: privacy
    label: Privacy
---

Meaningful Highlights gives each of Obsidian's highlight colours a meaning. You decide what each colour stands for, and the export groups a note's highlights by those meanings. Your notes contain only Obsidian's own highlight syntax.

![A note with highlights in several colours]({{ '/images/live-preview.png' | relative_url }}){: .doc-section__media}

### Install Meaningful Highlights {#install}

You need Obsidian 1.14 or newer. Meaningful Highlights works on desktop and mobile.

To install Meaningful Highlights:

1. Open **Settings** → **Community plugins** → **Browse**.
2. Search for **Meaningful Highlights**.
3. Click **Install**, and then **Enable**.

<div class="actions not-prose">
  <a class="button button--primary" href="https://obsidian.md/plugins?id=meaningful-highlights">Install in Obsidian{% include arrow-icon.html %}</a>
</div>

Want every release as soon as it's out? Add `i-am-fran/obsidian-meaningful-highlights` in the BRAT plugin instead. You can also install by hand: download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/i-am-fran/obsidian-meaningful-highlights/releases/latest) into `<vault>/.obsidian/plugins/meaningful-highlights/`, and then turn on Meaningful Highlights under **Settings** → **Community plugins**. To check the files were built from this repository, run `gh attestation verify main.js --repo i-am-fran/obsidian-meaningful-highlights`.

### Make your first highlight {#first-highlight}

To try it out:

1. In **Settings** → **Meaningful Highlights**, type a meaning next to Purple, such as "Question".
2. Turn on **Show toolbar**. Six colours appear at the bottom of the note.
3. In a note, select a few words and click the purple dot. The text becomes `==🟣…==` and turns purple.
4. Add a few more in other colours.
5. Open the command palette and run **Copy highlights**. Paste somewhere: your highlights are grouped under a heading per meaning.

### Privacy {#privacy}

Meaningful Highlights only works with the notes in your vault, on your device. It never connects to the internet.
