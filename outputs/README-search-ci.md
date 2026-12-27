# Search CI prototype

`search-ci.py` is a small, dependency-free prototype for checking a built HTML site in a CI job. It inspects titles, descriptions, H1 count, canonical tags, `noindex`, JSON-LD syntax, and internal links. It can save page facts as a baseline and report changed or removed pages on a later run.

## Run locally

```sh
python3 search-ci.py ./dist
python3 search-ci.py ./dist --json
python3 search-ci.py ./dist --write-baseline .search-baseline.json
python3 search-ci.py ./dist --baseline .search-baseline.json
```

For a GitHub Action, run the site's normal build first, then invoke the checker against its output directory. Commit a baseline only if the team wants to track page-level changes over time.

## What this prototype is and is not

It is a local HTML regression checker, not an SEO score, a ranking predictor, or an AI citation predictor. Current checks include title/description, H1 count, canonical, `noindex`, JSON-LD JSON syntax, image alt presence, HTML language, basic hreflang completeness, duplicate titles, internal links, and built `robots.txt`/`sitemap.xml` presence and sitemap targets.

The baseline currently flags removed pages, canonical changes, and newly added `noindex`. It does not execute JavaScript, crawl a deployed preview, validate structured data against visible content or schema.org/Google feature requirements, check external links, parse robots directives deeply, test redirects, measure Core Web Vitals, or query search/answer engines. AEO/GEO content quality and citation visibility should be advisory/live-monitoring layers; they cannot be inferred from source HTML alone.

## Why these checks

The check list follows current official guidance: Google says AI search features use the core Search crawl/indexing systems, while meeting technical requirements does not guarantee serving; canonical declarations are hints and should agree with sitemap signals; structured data must reflect visible content; and good Core Web Vitals are recommended but not a ranking guarantee. OpenAI documents `OAI-SearchBot` separately from its training crawler. See [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [structured-data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals), and [OpenAI crawler docs](https://developers.openai.com/api/docs/bots).

Practitioner skills also recommend crawling/indexability, rendering, content quality, schema, images, hreflang and AI-search readiness. These informed the prototype's roadmap, but qualitative guidance should not become a hard CI failure without precise evidence and a low false-positive rate. References: [claude-seo technical audit](https://github.com/AgriciDaniel/claude-seo/blob/main/skills/seo-technical/SKILL.md), [marketingskills SEO audit](https://github.com/coreyhaines31/marketingskills/blob/main/skills/seo-audit/SKILL.md), [SEO-GEO-AEO-Skill](https://github.com/SNLabat/SEO-GEO-AEO-Skill).
