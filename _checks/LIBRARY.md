# Publishing a library page

Create a page under `research/library/<slug>/index.md` with layout `research-topic`, a unique permalink ending in a slash, English title, description, lede and the usual research links. Both homepages and archives read published pages in this directory on each build. Never append individual entries to the indexes. Leave drafts unpublished.

Read the entire article first. Include these fields in the page's YAML front matter, replacing the example with its own content.

```yaml
library_added: "2026-12-23"
library_order: 1
library_topic: computation
library_title: "Can a force balance determine pressure?"
library_summary: "Compare forces on a single face and on an entire cube under two pressures."
title_fa: "آیا می‌توان فشار را از برآیند نیروها تعیین کرد؟"
summary_fa: "نیروی وارد بر یک وجه و برآیند نیروهای کل مکعب را در دو فشار مقایسه کنید."
library_diagram:
  steps:
    - [pressure, "Pressure shift", "تغییر فشار"]
    - [boundary, "One face", "یک وجه"]
    - [balance, "All six faces", "هر شش وجه"]
  takeaway: "In this simulated cube, a pressure shift changes individual face forces while the net force stays zero."
  takeaway_fa: "در این شبیه‌سازی، تغییر فشار نیروی هر وجه را تغییر می‌دهد، اما برآیند نیروها صفر می‌ماند."
```

Use the first publication date on main in UTC and preserve it on edits. Higher order appears first within a day. Use one of `design`, `hyperelasticity`, `imaging`, `ai`, `models`, `computation`. Short English fields can fall back to title and lede. Existing entries use URL-keyed data in `_data/library_entries.json` and `_data/library_diagrams.json`. Front matter overrides those defaults.

Choose three symbols from `assets/images/mechanics.svg` to illustrate the question, approach and finding. Keep each label short. Write the precise takeaway in both languages, retaining the article's assumptions, example scope and uncertainty. Use only values verified against the article. The diagrams are conceptual.

Run `bundle exec jekyll build` and `python3 _checks/check_library.py _site`. Confirm that the English and Persian homepages show the same five newest entries, dates and working links, and both archives contain the full release with readable diagrams on mobile.

## Full Persian edition in the same release

Every published English article has a complete Persian counterpart. Stage both files together, including when revising existing pages. Do not release one language by itself. Keep the English page as the source of sorting metadata and the three-step graphical abstract. The full Persian page reads the same diagram by its English URL.

For a new slug, put `alternate_url: /fa/research/library/<slug>/` in the English front matter. In `fa/research/library/<slug>/index.md` use the following pattern.

```yaml
---
layout: research-topic
lang: fa
dir: rtl
permalink: /fa/research/library/<slug>/
alternate_url: /research/library/<slug>/
title: "عنوان کامل مطلب"
description: "توضیح دقیق مطلب برای موتور جست‌وجو"
kicker: "کتابخانهٔ مرجع مکانیک"
lede: "ترجمهٔ مقدمهٔ مطلب"
---
```

Translate the full text, headings, tables, examples, interactive form text and results, caveats and link labels. Keep the article's data, code, equations, quantities, units, references and anchors. Use left-to-right isolation for math inside Persian paragraphs. Avoid bare vertical bars in Markdown formulas outside code, since Kramdown can misinterpret them as table delimiters. Use `&#124;` where needed. Point translated local reading links at the Persian pages. Keep shared downloads and scripts at their original absolute paths.

Before release, run the built-site check above. It checks both complete inventories, the number of headings, table rows and code blocks, the correct language links, canonical and alternate URLs, diagrams, and the newest five articles. Review translated paragraphs and scientific claims against their sources as well. A missing or incomplete pair must be completed before the coordinated merge.

## Research films

The shared layout adds the three research films automatically. Set `library_topic` on the English article so both editions open with the same relevant film. The article title remains the sole H1. The compact player loads a single preview and waits for the reader to start playback. The built-site check verifies these properties and paired film selection.
