#!/usr/bin/env python3
"""Check both article feeds against a rendered Jekyll site, without dependencies."""

import argparse
import re
import xml.etree.ElementTree as ET
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ARCHIVE = "/research/library/"
HOME_LIMIT = 5
TOPICS = {"design", "hyperelasticity", "imaging", "ai", "models", "computation"}
PLACEHOLDER = re.compile(
    r"\b(?:TBD|TODO|placeholder|coming soon|translation pending|lorem ipsum)\b"
    r"|به[‌ ]زودی|در حال ترجمه|ترجمه نشده|{{|{%", re.I
)


class Cards(HTMLParser):
    """Read only library articles. Ignore links in navigation and related tools."""

    def __init__(self):
        super().__init__()
        self.items = []
        self.card = None
        self.heading = self.title = self.paragraph = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article" and "data-library-item" in attrs:
            self.card = dict(attrs, title="", summary="", href="", steps=[], caption="", icons=[])
            self.items.append(self.card)
            self.heading = self.title = self.paragraph = False
            self.diagram = self.step = self.caption = False
        if self.card is None:
            return
        if tag in ("h2", "h3"):
            self.heading = True
        if tag == "a" and self.heading:
            self.card["href"] = attrs.get("href") or ""
            self.title = True
        if tag == "p":
            self.paragraph = True
        if tag == "figure" and "diagram" in attrs.get("class", "").split():
            self.diagram = True
        if self.diagram:
            if tag == "use":
                self.card["icons"].append(attrs.get("href", ""))
            if tag == "span":
                self.step = True
                self.card["steps"].append("")
            if tag == "figcaption":
                self.caption = True

    def handle_data(self, data):
        if self.card is not None:
            if self.title:
                self.card["title"] += data
            if self.paragraph:
                self.card["summary"] += data
            if self.step:
                self.card["steps"][-1] += data
            if self.caption:
                self.card["caption"] += data

    def handle_endtag(self, tag):
        if tag == "article":
            self.card = None
        elif tag in ("h2", "h3"):
            self.heading = self.title = False
        elif tag == "a":
            self.title = False
        elif tag == "p":
            self.paragraph = False
        elif tag == "figure":
            self.diagram = False
        elif tag == "figcaption":
            self.caption = False
        elif tag == "span":
            self.step = False


def read_cards(root, page, problems):
    sprite = "/assets/images/mechanics.svg"
    svg = ET.parse(root / sprite.lstrip("/"))
    symbols = {sprite + "#" + symbol.attrib["id"] for symbol in svg.findall(".//{*}symbol")}
    parser = Cards()
    path = root / page.lstrip("/") / "index.html"
    if not path.is_file():
        problems.append(f"Missing rendered page: {path}")
        return {}
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    rows = {}
    previous = date.max
    for i, card in enumerate(parser.items, 1):
        href = card["href"].strip()
        link = urlsplit(urljoin("https://amirreza-asadi.com" + page, href))
        fa = page.startswith("/fa/")
        key = link.path[3:] if fa and link.path.startswith("/fa/") else link.path
        label = f"{page} card {i} ({href or 'missing title link'})"
        if (not href or link.hostname != "amirreza-asadi.com" or link.scheme != "https"
                or link.path != ("/fa" if fa else "") + key or not key.startswith(ARCHIVE) or key == ARCHIVE or link.query or link.fragment):
            problems.append(f"{label}: expected a direct article URL in the current language")
        if key in rows:
            problems.append(f"{label}: duplicate URL")
        topic = card.get("data-topic")
        if topic not in TOPICS:
            problems.append(f"{label}: invalid data-topic {topic!r}")
        stamp = card.get("data-added") or ""
        try:
            added = date.fromisoformat(stamp)
            if added.isoformat() != stamp:
                raise ValueError
        except ValueError:
            problems.append(f"{label}: expected YYYY-MM-DD in data-added, got {stamp!r}")
        else:
            if added > previous:
                problems.append(f"{label}: {added} appears after the older date {previous}")
            previous = added
        letters = r"[ؠ-يپچژکگی]" if page.startswith("/fa/") else r"[A-Za-z]"
        if len(card["steps"]) != 3 or len(card["icons"]) != 3 or set(card["icons"]) - symbols:
            problems.append(f"{label}: expected three labeled steps with valid diagram symbols")
        for j, step in enumerate(card["steps"], 1):
            if not re.search(letters, step) or PLACEHOLDER.search(step):
                problems.append(f"{label}: check translation of step {j}: {step!r}")
        for field in ("title", "summary", "caption"):
            value = " ".join(card[field].split())
            if PLACEHOLDER.search(value) or not re.search(letters, value):
                problems.append(f"{label}: missing or untranslated {field}: {value[:70]!r}")
        rows[key] = (stamp, topic, card["icons"])
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("site", type=Path, help="Path to the built site, typically _site")
    root = ap.parse_args().site
    resources = root / ARCHIVE.lstrip("/")
    pages = {"/" + f.parent.relative_to(root).as_posix() + "/"
             for f in resources.rglob("index.html") if f.parent != resources}
    if not pages:
        ap.error(f"No rendered article directories under {resources}")
    problems = []
    english = read_cards(root, ARCHIVE, problems)
    translated = root / "fa" / ARCHIVE.lstrip("/")
    fa_pages = {"/" + f.parent.relative_to(root / "fa").as_posix() + "/"
                for f in translated.rglob("index.html") if f.parent != translated}
    for url in sorted(pages ^ fa_pages):
        problems.append(f"Missing article counterpart for {url}")
    for url in sorted(pages & fa_pages & english.keys()):
        blocks = []
        films = []
        for lang, prefix, direction in [("en", "", "ltr"), ("fa", "/fa", "rtl")]:
            address = prefix + url
            html = (root / address.lstrip("/") / "index.html").read_text(encoding="utf-8")
            other = url if prefix else "/fa" + url
            if f'<html lang="{lang}" dir="{direction}">' not in html:
                problems.append(f"{address}: wrong language or direction")
            if (f'rel="canonical" href="https://amirreza-asadi.com{address}"' not in html or
                    f'hreflang="{"en" if prefix else "fa"}" href="https://amirreza-asadi.com{other}"' not in html or
                    not re.search(r'class="language-switch"\s+href="' + re.escape(other) + '"', html)):
                problems.append(f"{address}: check canonical, hreflang and language switch")
            # Repeated promotional content must leave the article heading and snippet intact.
            starts = re.findall(r'<div class="reel mini-reel" data-nosnippet data-start="([012])"', html)
            clips = [attrs for attrs in re.findall(r"<video\b([^>]*)>", html, re.S) if 'data-film=' in attrs]
            if len(starts) != 1 or len(re.findall(r"<h1\b", html)) != 1:
                problems.append(f"{address}: expected one article H1 and one compact research slider")
            films.append(starts)
            if len(clips) != 3 or sum(' poster=' in attrs for attrs in clips) != 1:
                problems.append(f"{address}: check three films and one initial poster")
            for attrs in clips:
                if 'preload="none"' not in attrs or re.search(r'\s(?:src=|autoplay\b)', attrs):
                    problems.append(f"{address}: video should load only on demand")
                for asset in re.findall(r'data-(?:film|compact|still)="([^"]+)"', attrs):
                    if not (root / urlsplit(asset).path.lstrip('/')).is_file():
                        problems.append(f"{address}: missing film asset {asset}")
            figures = re.findall(r'<figure class="diagram diagram-full".*?</figure>', html, re.S)
            if len(figures) != 1 or re.findall(r'<use href="([^"]+)"', figures[0]) != english[url][2]:
                problems.append(f"{address}: missing full graphical abstract or different symbols")
            body = html.partition('</figure>')[2].partition('</article>')[0]
            if not body or (lang == "fa" and len(re.findall("[آ-ی]", body)) < 70):
                problems.append(f"{address}: check for missing translated body")
            blocks.append([len(re.findall(fr"<{tag}\b", body)) for tag in ("h2", "h3", "table", "tr", "pre")])
        if films[0] != films[1]:
            problems.append(f"{url}: initial film differs between languages")
        if blocks[0] != blocks[1]:
            problems.append(f"{url}: headings, tables, rows or code differ {blocks}")
    for prefix in ("", "/fa"):
        archive = prefix + ARCHIVE
        listing = read_cards(root, archive, problems) if prefix else english
        home = read_cards(root, prefix + "/", problems)
        for url in sorted(pages - listing.keys()):
            problems.append(f"{archive}: missing {url}")
        for url in sorted(listing.keys() - pages):
            problems.append(f"{archive}: no rendered page for {url}")
        for url, metadata in listing.items():
            if url in english and metadata != english[url]:
                problems.append(f"{archive}: date, topic or diagram differs from English for {url}")
        expected = list(english)[:HOME_LIMIT]
        if list(home) != expected:
            problems.append(f"{prefix}/: expected newest URLs {expected}, found {list(home)}")
        for url, metadata in home.items():
            if metadata != listing.get(url):
                problems.append(f"{prefix}/: date, topic or diagram differs from archive for {url}")
    if problems:
        raise SystemExit("Library checks failed:\n  " + "\n  ".join(problems))
    print(f"Both languages passed: {len(pages)} article pairs, {len(expected)} latest per homepage.")


if __name__ == "__main__":
    main()
