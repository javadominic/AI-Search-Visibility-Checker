# AI Search Visibility Checker | Arviq

A web-based **SEO, AEO, GEO, and AI-slop (SLOP)** visibility audit tool built by [Arviq Digital Solution](https://www.arviqdigitalsolution.live).

Run up to 28 automated checks on any **live public URL**, **public GitHub repository**, or **pasted text** to review technical, content, and generated-copy signals. An audit score cannot establish actual search position or AI citations.

## Features

- **28 Automated Checks** across four areas:
  - **SEO (10 checks):** Title, meta description, canonical URL, HTML `lang`, mobile zoom, indexing controls, image `alt` attributes, internal links, unique page titles, and XML sitemap discovery.
  - **AEO (6 checks):** Main H1 heading, readable initial-HTML text, H2/H3 section structure, question/summary answers, snippet eligibility, and scannable tables/lists.
  - **GEO (6 checks):** Structured data (JSON-LD, Microdata, RDFa), identifiable publisher/author, external primary sources, explicit dates, Open Graph metadata, and AI search crawler access (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`).
  - **SLOP (6 checks):** AI-slop copy risk, slop vocabulary, cliché phrases, invisible characters, generic UI layout, and honest interface claims. See [AI-slop detection](#ai-slop-detection-slop) below.
- **Four Audit Modes:**
  - **Live URL:** Crawls discoverable public HTML pages without a fixed page count, checking response timings, `robots.txt`, and sitemaps.
  - **GitHub Repo:** Inspects eligible public web source files without executing repository code.
  - **Compare:** Side-by-side pass rates across competitor domains.
  - **Paste text:** Instant, fully local AI-slop check on pasted copy — no crawl, no network request.
- **Browser-Private History:** Audit reports and review checkboxes stay in each user's browser (`localStorage`).
- **Export & Print:** Export full JSON reports or print/save as PDF.
- **IDE Skill:** Downloadable `search-visibility.zip` skill for deeper Lighthouse, CrUX, and browser-rendered audits in Codex, Claude Code, GitHub Copilot, or Cursor.

## Requirements

- Node.js `>= 22.19`

## Local Development & Running

```bash
npm install
npm run build
npm start
```

By default, the server starts at `http://127.0.0.1:4190`.

### Environment Variables

- `PORT` — HTTP port (default: `4190`)
- `HOST` — Bind address (default: `127.0.0.1`)

## Deploying on Vercel

This project includes:
- `api/audit.js` — Serverless function for `POST /api/audit`
- `vercel.json` — Sets `maxDuration: 60` for multi-page live audits

Set the Vercel project **Root Directory** to this folder (`outputs/orbit` if deploying from the monorepo), use `npm run build` as the build command, and `dist` as the output directory.

## Whole website and competitor workflow

Live URL starts at the supplied path and home, follows same-origin HTML links, and discovers XML sitemaps, nested indexes and gzip maps. A browser-managed queue submits small batches to the same audit endpoint until exhausted. Keep the tab open. Each batch rechecks robots.txt. Serverless limits apply per request. The app reports incomplete requests, skipped URLs and rate limits. Stop a runaway crawl with Cancel. GitHub file sampling is independent.

The scope excludes login areas, subdomains, action links, query variants and assets. JS-only or orphan pages may need a separate inventory. Under Audit settings, paste known public URLs from the audited domains to include them. If your site redirects to another host, enter the final URL. The IDE skill adds browser checks.

Select **Compare** beside Live URL and GitHub repo, or open `/#compare`. Press Enter after a live URL to open the first competitor field. Within Compare, use Enter or Add more for each additional site. Empty trailing fields are ignored. You can also paste multiple newline-separated URLs into the first field and choose Compare sites. The first input is the reference site. Results show normalized observation pass rates, denominators, missing coverage, page-level evidence and suggested checks. Scores on pages of different types can diverge. Use the comparison as a research lead. Results cannot establish ranking causality.

Choose a comparison scope.

- **Smart** defaults to 20 URL attempts per site. Choose 15 or 30 to adjust the sample. The queue prioritizes page type diversity, paths similar to the reference site's pages and supplied URLs. Pairing uses path, title and heading words. Review suggested pairs separately from site averages.
- **Keyword** checks up to 15 candidate URLs, scoring up to five matching pages per site using URL, title and H1 text. With a dated search observation it prioritizes up to five exact organic paths per observed host, skipping query variants. Sites without eligible paths use text matching. Missing positions remain unmeasured. Sampled modes read up to six sitemaps per site.
- **Full site** has no page cap. The default comparison timer is two minutes per site. Choose 30 seconds, one, two, five or ten minutes, or no limit. Single Live URL audits remain uncapped.

**Stop & next** retains completed checks for the active domain and advances. **Finish now** keeps received pages and ends the comparison. The finished report in browser History shows early stops and unmeasured sites. Keep the tab open until the report appears.

### Google observations

Open **Compare → Keyword** or `/#keyword`. Enter commits a phrase, Backspace on an empty input removes the last one, and multiline paste adds one phrase per line. Click a phrase to review its own observation. The comparison matrix separates organic positions from page relevance. Re-auditing uses the stored observations. Start another search to update them.

- **Live search** works on the local server bound to 127.0.0.1. Enter a SerpApi key in the form or configure `SERPAPI_KEY` on the server. Each search uses one fresh first-page request per phrase for all domains combined. Leave the location blank for the provider default. Google results reflect a search context, so this is not a worldwide rank. The optional paid DataForSEO provider appears when `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD` are set. Search is explicit and separate from the site audit. Never commit provider credentials.
- **Manual import** opens Google in a new tab. Paste one organic URL per line in rank order. Use explicit numbers such as `3. https://example.org/course` for gaps. Confirm the observed location and device. Local screenshot recognition requires the Tesseract executable with English language data on PATH. It reads the image in memory. Correct every shortened or misread link and exclude ads and maps before confirming. Public deployments offer image preview and manual entry. Dated [DataForSEO Google Organic Advanced JSON](https://docs.dataforseo.com/v3/serp/google/organic/live/advanced/) exports are also supported. When there are multiple observations for a phrase, choose the relevant context.
- **Search Console** uses the [Google Identity Services token client](https://developers.google.com/identity/oauth2/web/guides/use-token-model) and the [read-only Search Console API](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing). Enable the API in Google Cloud, configure consent and a web OAuth client, and register `https://aisearchvisibilitychecker.arviqdigitalsolution.live` as an authorized JavaScript origin. Add your local origin separately when testing locally. Set the public client ID in `GOOGLE_CLIENT_ID` locally, `VITE_GOOGLE_CLIENT_ID` at build time or in the form. No client secret is needed. Select an authorized property and optionally a three-letter country code and device. Worldwide combines available countries. The view compares two consecutive 28-day windows ending three days before today in Pacific time. It shows up to 1,000 finalized rows per dimension and compares rows present in both periods. The browser holds the token and performance tables in memory while this panel is open. Disconnect clears them locally. Add specific queries to include them in comparisons.

The comparison history and JSON export include selected phrases, imported observations and public URLs. They exclude Google access tokens, provider keys, screenshots and private performance tables. Inputs from manual confirmation or file imports are user-supplied. Direct comparison requires both ranking URLs to be in the crawl. Inspect each observation's time, market and device before comparing.

For large sites browser memory and storage quotas still apply. Use JSON export for archival copies. The site report covers detected HTML and is not an index count.


## AI-slop detection (SLOP)

The app detects **AI-slop** — generic, formulaic generated copy and UI patterns — across four entry points, all computed **locally in the browser or the audit pipeline** with a deterministic engine (no model, no network call, no extra dependency). The engine is `skill/scripts/slop.mjs`; keep all tuning (word tiers, cliché lists, curves, language gate, layout rules) in that one file.

**How it scores.** `analyzeText` rates a text on five weighted dimensions (Vocabulary, Cliché phrases, Structure, Diversity, Substance — 0–20 each) plus transparent bonuses, capped at 100:

- **Slop vocabulary** — curated three-tier word weights (strong/medium/light), clamped per word count.
- **Cliché phrases** — a curated list of ~140 openers, fillers, authority claims, buzzwords and platitude endings, matched non-overlapping and scored by density on a curve.
- **Structure** — uniform sentence length, transition-word openers, em-dash and bullet density (universal, any language).
- **Vocabulary diversity** — TTR, rolling 3-gram repetition and intensifier load.
- **Content substance** — absence of concrete numbers/dates/names/links, vague subjects, platitude endings.
- **Bonuses** — combo (heavy vocab + phrases), invisible characters, and a B-lite rhythm tell (uniform sentence length + low bigram entropy).

Level mapping: `0–15` Clean, `16–35` Low, `36–60` Medium, `61–100` High. A language gate keeps the English-tuned word/phrase lists from firing on non-English text; universal signals still apply, and partial results are labeled. Invisible/zero-width characters are detected in any language.

**The four entry points.**

| Entry point | Where | What it does |
| --- | --- | --- |
| **Paste text** | New audit → *Paste text* | Runs `analyzeText` in-browser on the pasted copy. Instant, private, no server. |
| **SLOP check (single page)** | Top nav → *SLOP check* | Enter one URL. The server fetches that one HTML document (same-origin redirects followed, no crawl, no `robots.txt`, no other pages) and returns the SLOP analysis with per-page `slop`/`layout` data. Reports open with the SLOP panel by default. |
| **Page / site audit** | New audit → *Live URL* | `readPage` scores each crawled page's main text and aggregates with `siteSlop` (worst-first). Surfaces as the SLOP area score and the panel in the report. |
| **Layout genericity** | Per crawled page (raw HTML) | `scanLayout` applies 21 regex rules (hue gradients, glass blur, emoji-as-icons, hype copy, unverified claims, three-card rows, status badges, …). Feeds the **generic UI layout** and **honest interface claims** checks. |
| **Image forensics** | — | Not implemented in this version (P2). Text, site, and layout layers ship now. |

**Where it shows up.** A new **SLOP** area appears in the audit areas, the report header score, the "How scoring works" guide, and the check library. Selecting the SLOP group in a report (or any paste-text audit) renders the `SlopPanel`: an overall ring + five dimension bars + buzzword/phrase/invisible-character chips + the top generic-UI findings. Each page also carries compact `slop` and `layout` fields for site-level aggregation.

**Design notes.** The panel follows the app's existing quiet-chrome conventions (one accent color, no emoji-as-icons, reduced-motion respected). Signals only — a SLOP score is a diagnostic of genericity, never an authorship claim.

## Repair and content guidance

Findings show the immediate fix and verification criteria above expandable evidence. Select a page to review its brief, check the suggested internal links and copy the plan. The planner uses the scanned HTML and any measured competitors, with no additional network calls. Older history may lack heading or link observations until the next audit.

The **Install skill** panel links to the [project repository](https://github.com/javadominic/AI-Search-Visibility-Checker) and a ZIP built from the skill directory. Each IDE site audit now generates content-plan.md. To compare previously captured audits offline, run `node scripts/plan.mjs own/audit.json peer/audit.json > comparison.md` from the installed skill directory.
