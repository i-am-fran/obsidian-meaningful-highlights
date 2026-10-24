---
layout: home
sections:
  - id: how-it-works
    label: How it works
  - id: features
    label: Features
  - id: install
    label: Install
  - id: explore
    label: Explore
---
<p class="lede">An Obsidian plugin that gives Obsidian's highlight colours a meaning. Yellow can mean key concept, purple a disagreement, and the export groups your highlights by meaning.</p>

<div class="actions">
  <a class="button button--primary" href="https://obsidian.md/plugins?id=meaningful-highlights">Install in Obsidian{% include arrow-icon.html %}</a>
  <a class="button" href="{{ site.github_url }}">View on GitHub</a>
</div>

<!-- Screenshot: a note with highlights in several colours. Save as docs/images/live-preview.png -->
<img src="{{ '/images/live-preview.png' | relative_url }}" alt="A note with highlights in several colours" class="showcase">

## How it works {#how-it-works}

Obsidian 1.14 added coloured highlights, but its menus only say "Red" or "Green". This plugin lets you say what each colour means. Highlights use Obsidian's own syntax, a colour emoji at the start:

```markdown
==🔴Deadline moved to Friday==
==🟣Is this still accurate==
==🟢Send the draft to Sam==
```

In settings, give each of the six colours a meaning. Apply colours from a toolbar at the bottom of the note, or with a command and a hotkey. When you're done reading, export the note's highlights, grouped under a heading per meaning.

Your notes contain nothing plugin-specific. Without the plugin, they look exactly the same.

***

## Features {#features}

**A meaning for each colour.** Red, orange, yellow, green, blue and purple, each with a meaning you type in settings. Leave one empty and it keeps its colour name.

**A toolbar of colours.** Six colours at the bottom of each note, with the meanings as names if you like. Toggle it with a command and your own hotkey.

**A command for every colour.** **Highlight as …** for each colour, for hotkeys and the mobile toolbar.

**Export by meaning.** A summary of the note's highlights with a heading per meaning. Save it as a new note or copy it.

**Works on mobile.** On a phone the toolbar is a row of colour dots above the editing toolbar.

[Every feature, including the little ones]({{ '/docs.html#all-features' | relative_url }}).

***

## Install {#install}

In Obsidian, open Settings → Community plugins → Browse, search for **Meaningful Highlights**, then install it and turn it on. You need Obsidian 1.14 or later. It works on desktop and mobile. Manual install is in [Getting Started]({{ '/docs.html#getting-started' | relative_url }}).

<div class="actions">
  <a class="button button--primary" href="https://obsidian.md/plugins?id=meaningful-highlights">Install in Obsidian{% include arrow-icon.html %}</a>
</div>

Meaningful Highlights only works with the notes in your vault, on your device. It never connects to the internet.

***

<div class="section-head">
  <h2 id="explore">Explore</h2>
  <a class="pill" href="{{ '/docs.html' | relative_url }}">All docs</a>
</div>

<ul class="arrow-list">
  <li><a class="arrow-card" href="{{ '/docs.html#highlighting' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Highlighting</span><span class="arrow-card__desc">Emoji, the toolbar, commands and hotkeys.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ '/docs.html#meanings' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Meanings</span><span class="arrow-card__desc">What each of the six colours stands for.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ '/docs.html#exporting' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Exporting</span><span class="arrow-card__desc">A summary of a note's highlights, grouped by meaning.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ '/docs.html#settings' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Settings</span><span class="arrow-card__desc">Meanings, the toolbar and its names.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ site.github_url }}" target="_blank" rel="noopener noreferrer"><span class="arrow-card__text"><span class="arrow-card__title">GitHub</span><span class="arrow-card__desc">Source, releases and issues.</span></span>{% include arrow-icon.html %}</a></li>
</ul>
