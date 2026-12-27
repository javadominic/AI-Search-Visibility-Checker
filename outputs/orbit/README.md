# AI Search Visibility Checker | Arviq

A web-based **SEO, AEO, and GEO** visibility audit tool built by [Arviq Digital Solution](https://www.arviqdigitalsolution.live).

Run instant 22-point diagnostics on any **live public URL** or **public GitHub repository** to see how traditional search engines and AI answer engines (ChatGPT, Perplexity, Claude, Google AI Overviews) crawl, parse, and attribute your site.

## Features

- **22 Automated Checks** across three areas:
  - **SEO (10 checks):** Title, meta description, canonical URL, HTML `lang`, mobile zoom, indexing controls, image `alt` attributes, internal links, unique page titles, and XML sitemap discovery.
  - **AEO (6 checks):** Main H1 heading, readable initial-HTML text, H2/H3 section structure, question/summary answers, snippet eligibility, and scannable tables/lists.
  - **GEO (6 checks):** Structured data (JSON-LD, Microdata, RDFa), identifiable publisher/author, external primary sources, explicit dates, Open Graph metadata, and AI search crawler access (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`).
- **Two Audit Modes:**
  - **Live URL:** Crawls 1 to 40 public HTML pages, checking response timings, `robots.txt`, and sitemaps.
  - **GitHub Repo:** Inspects eligible public web source files without executing repository code.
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
