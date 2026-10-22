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
<p class="lede">An Obsidian plugin that gives every highlight colour a meaning. Red can mean important, purple a question, and the export groups your highlights by meaning.</p>

<div class="actions">
  <a class="button button--primary" href="https://obsidian.md/plugins?id=meaningful-highlights">Install in Obsidian{% include arrow-icon.html %}</a>
  <a class="button" href="{{ site.github_url }}">View on GitHub</a>
</div>

<img src="{{ '/images/live-preview.png' | relative_url }}" alt="A note with highlights in five colours: important, question, key idea, agree and disagree" class="showcase">

## How it works {#how-it-works}

Most highlight plugins give you colours. This one gives you categories. Start a highlight with a short marker in brackets:

```markdown
==(!)Deadline moved to Friday==   → Important (red)
==(?)Is this still accurate==     → Question (purple)
==(k)Key insight==                → Key idea (blue)
```

The marker is hidden in Reading view, and in Live Preview it only shows while your cursor is inside the highlight. Plain `==highlights==` keep Obsidian's yellow.

When you're done reading, export the note's highlights. You get every open question from a paper in one list, or the key ideas from an article, grouped under the categories you chose.

Your notes stay plain Markdown. Without the plugin, a highlight is still a highlight, just with a small marker at the start.

***

## Features {#features}

**Your own categories.** Rename the five defaults, add your own, or delete the ones you don't use. Each has a name, a marker and a colour for light and dark mode, from the [Flexoki](https://stephango.com/flexoki) palette.

**Export by meaning.** Turn a note's highlights into a summary with a heading per category, in the order you set. Save it as a new note or copy it.

**No marker to remember.** Select text and click a colour in the colour bar, or run a **Highlight as …** command from a hotkey or the mobile toolbar.

**Works on mobile.** On a phone the colour bar becomes a row of colour dots above the editing toolbar.

[Every feature, including the little ones]({{ '/docs.html#all-features' | relative_url }}).

***

## Install {#install}

In Obsidian, open Settings → Community plugins → Browse, search for **Meaningful Highlights**, then install it and turn it on. It works on desktop and mobile. Manual install is in [Getting Started]({{ '/docs.html#getting-started' | relative_url }}).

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
  <li><a class="arrow-card" href="{{ '/docs.html#highlighting' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Highlighting</span><span class="arrow-card__desc">Markers, the colour bar and a command for every colour.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ '/docs.html#categories' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Categories</span><span class="arrow-card__desc">The defaults, your own meanings, markers and colours.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ '/docs.html#exporting' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Exporting</span><span class="arrow-card__desc">A summary of a note's highlights, grouped by meaning.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ '/docs.html#settings' | relative_url }}"><span class="arrow-card__text"><span class="arrow-card__title">Settings</span><span class="arrow-card__desc">Opacity, the colour bar, the export and resetting.</span></span>{% include arrow-icon.html %}</a></li>
  <li><a class="arrow-card" href="{{ site.github_url }}" target="_blank" rel="noopener noreferrer"><span class="arrow-card__text"><span class="arrow-card__title">GitHub</span><span class="arrow-card__desc">Source, releases and issues.</span></span>{% include arrow-icon.html %}</a></li>
</ul>
