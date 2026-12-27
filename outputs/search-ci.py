#!/usr/bin/env python3
"""Small local SEO/AEO/GEO regression checker for built HTML sites."""

from __future__ import annotations

import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse


@dataclass
class Finding:
    rule: str
    severity: str
    page: str
    message: str
    evidence: str = ""


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.in_title = False
        self.description = ""
        self.canonical = ""
        self.robots = ""
        self.h1 = []
        self.in_h1 = False
        self.jsonld = []
        self.in_jsonld = False
        self.jsonld_text = ""
        self.links = []
        self.images = []
        self.hreflang = []
        self.text = []
        self.lang = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang", "")
        elif tag == "title":
            self.in_title = True
        elif tag == "meta":
            name = (a.get("name") or "").lower()
            if name == "description": self.description = a.get("content", "")
            if name == "robots": self.robots = a.get("content", "")
        elif tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.canonical = a.get("href", "")
        elif tag == "link" and "alternate" in (a.get("rel") or "").lower().split() and a.get("hreflang"):
            self.hreflang.append((a.get("hreflang"), a.get("href", "")))
        elif tag == "h1":
            self.h1.append("")
            self.in_h1 = True
        elif tag == "script" and (a.get("type") or "").lower() == "application/ld+json":
            self.in_jsonld = True
            self.jsonld_text = ""
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "img":
            self.images.append((a.get("alt"), a.get("src", "")))

    def handle_endtag(self, tag):
        if tag == "title": self.in_title = False
        elif tag == "h1": self.in_h1 = False
        elif tag == "script" and self.in_jsonld:
            try: self.jsonld.append(json.loads(self.jsonld_text))
            except (ValueError, TypeError): self.jsonld.append(None)
            self.in_jsonld = False

    def handle_data(self, data):
        if self.in_title: self.title += data
        if self.in_h1 and self.h1: self.h1[-1] += data
        if self.in_jsonld: self.jsonld_text += data
        if data.strip(): self.text.append(data.strip())


def page_files(root: Path):
    for p in sorted(root.rglob("*.html")):
        if any(part.startswith(".") for part in p.relative_to(root).parts):
            continue
        yield p


def check(root: Path, base_url: str | None):
    findings = []
    pages = {}
    known_paths = set()
    for file in page_files(root):
        rel = file.relative_to(root).as_posix()
        route = "/" + rel.removesuffix("index.html").rstrip("/")
        route = route or "/"
        known_paths.add(route)
        parser = Page()
        try: parser.feed(file.read_text(encoding="utf-8", errors="replace"))
        except OSError as e:
            findings.append(Finding("page-read", "error", route, f"Could not read page: {e}"))
            continue
        title = re.sub(r"\s+", " ", parser.title).strip()
        desc = re.sub(r"\s+", " ", parser.description).strip()
        h1 = [re.sub(r"\s+", " ", s).strip() for s in parser.h1]
        rec = {"title": title, "description": desc, "canonical": parser.canonical,
               "robots": parser.robots, "h1": h1, "lang": parser.lang,
               "structured_data": parser.jsonld, "hreflang": parser.hreflang}
        pages[route] = rec
        if not title: findings.append(Finding("title-missing", "error", route, "Page has no title."))
        elif len(title) > 70: findings.append(Finding("title-long", "warning", route, f"Title is {len(title)} characters; review whether it is being truncated.", title))
        if not desc: findings.append(Finding("description-missing", "warning", route, "Page has no meta description."))
        if len(h1) != 1: findings.append(Finding("h1-count", "warning", route, f"Expected one H1; found {len(h1)}."))
        if re.search(r"(^|[,\s])noindex([,\s]|$)", parser.robots, re.I):
            findings.append(Finding("noindex", "error", route, "Robots meta tag blocks indexing.", parser.robots))
        if not parser.canonical:
            findings.append(Finding("canonical-missing", "warning", route, "Page has no canonical URL."))
        elif base_url and urlparse(parser.canonical).netloc and urlparse(parser.canonical).netloc != urlparse(base_url).netloc:
            findings.append(Finding("canonical-external", "error", route, "Canonical points to a different host.", parser.canonical))
        if not parser.lang:
            findings.append(Finding("html-lang-missing", "warning", route, "HTML element has no lang attribute."))
        for alt, src in parser.images:
            if alt is None:
                findings.append(Finding("image-alt-missing", "warning", route, f"Image has no alt attribute: {src}", src))
        for language, href in parser.hreflang:
            if not language.strip() or not href.strip():
                findings.append(Finding("hreflang-incomplete", "warning", route, "Alternate language link is missing hreflang or href."))
        bad_ld = sum(1 for item in parser.jsonld if item is None)
        if bad_ld: findings.append(Finding("jsonld-invalid", "error", route, f"{bad_ld} JSON-LD block(s) are not valid JSON."))
        for href in parser.links:
            if href.startswith(("#", "mailto:", "tel:", "javascript:")): continue
            target = urlparse(urljoin((base_url or "https://local.invalid") + route, href))
            if target.netloc not in ("local.invalid", urlparse(base_url or "https://local.invalid").netloc): continue
            path = target.path or "/"
            if path.endswith("/"): path += "index.html"
            candidate = (root / path.lstrip("/")).resolve()
            try: candidate.relative_to(root.resolve())
            except ValueError: continue
            if not candidate.exists() and path.rstrip("/") not in known_paths:
                findings.append(Finding("broken-internal-link", "warning", route, f"Internal link target was not found: {href}", href))
    title_routes = {}
    for route, record in pages.items():
        title = record["title"].casefold()
        if title: title_routes.setdefault(title, []).append(route)
    for title, routes in title_routes.items():
        if len(routes) > 1:
            for route in routes:
                findings.append(Finding("title-duplicate", "warning", route, f"Title is duplicated on {len(routes)} pages.", title))
    robots = root / "robots.txt"
    sitemap = root / "sitemap.xml"
    if not robots.exists():
        findings.append(Finding("robots-missing", "warning", "/robots.txt", "No robots.txt found in the built site."))
    if not sitemap.exists():
        findings.append(Finding("sitemap-missing", "warning", "/sitemap.xml", "No sitemap.xml found in the built site."))
    else:
        try:
            tree = ET.parse(sitemap)
            ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
            locs = [n.text for n in tree.findall(".//sm:loc", ns) if n.text]
            for loc in locs:
                path = urlparse(loc).path or "/"
                rel = path.lstrip("/")
                candidate = root / (rel + "index.html" if path.endswith("/") else rel)
                if path == "/": candidate = root / "index.html"
                if not candidate.exists():
                    findings.append(Finding("sitemap-url-missing", "warning", path, "URL in sitemap has no matching built HTML file.", loc))
        except (ET.ParseError, OSError) as e:
            findings.append(Finding("sitemap-invalid", "error", "/sitemap.xml", f"Sitemap XML could not be parsed: {e}"))
    return pages, findings


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("site", type=Path, help="Built site directory containing HTML files")
    ap.add_argument("--base-url", help="Base URL for resolving links, e.g. https://preview.example.com")
    ap.add_argument("--baseline", type=Path, help="Prior JSON report to compare for regressions")
    ap.add_argument("--write-baseline", type=Path, help="Write current page facts as baseline JSON")
    ap.add_argument("--json", action="store_true", help="Emit machine-readable JSON")
    ap.add_argument("--fail-on-warning", action="store_true", help="Exit nonzero on warnings too")
    args = ap.parse_args()
    root = args.site.resolve()
    if not root.is_dir(): ap.error(f"not a directory: {root}")
    pages, findings = check(root, args.base_url)
    baseline_pages = {}
    if args.baseline:
        baseline_pages = json.loads(args.baseline.read_text(encoding="utf-8")).get("pages", {})
        for route, old in baseline_pages.items():
            new = pages.get(route)
            if new is None:
                findings.append(Finding("page-removed", "warning", route, "Page existed in baseline but is missing now."))
            elif old.get("robots", "") != new.get("robots", "") and "noindex" in new.get("robots", "").lower():
                findings.append(Finding("new-noindex", "error", route, "This change added a noindex directive."))
            elif old.get("canonical") and old.get("canonical") != new.get("canonical"):
                findings.append(Finding("canonical-changed", "warning", route, "Canonical URL changed from baseline.", f"{old.get('canonical')} → {new.get('canonical')}"))
    report = {"pages": pages, "findings": [asdict(f) for f in findings],
              "summary": {"pages": len(pages), "errors": sum(f.severity == "error" for f in findings),
                          "warnings": sum(f.severity == "warning" for f in findings)}}
    if args.write_baseline:
        args.write_baseline.write_text(json.dumps({"pages": pages}, indent=2) + "\n", encoding="utf-8")
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"Search CI: {len(pages)} pages, {report['summary']['errors']} errors, {report['summary']['warnings']} warnings")
        for f in findings: print(f"[{f.severity.upper()}] {f.page} {f.rule}: {f.message}" + (f" ({f.evidence})" if f.evidence else ""))
    sys.exit(1 if report["summary"]["errors"] or (args.fail_on_warning and report["summary"]["warnings"]) else 0)


if __name__ == "__main__": main()
