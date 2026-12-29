# Arviq — AI Search Visibility Checker (repo)

Working repository for the [AI Search Visibility Checker](https://github.com/javadominic/AI-Search-Visibility-Checker) by Arviq Digital Solution: SEO / AEO / GEO / AI-slop audit tool, IDE skill, and local scratch space for audits against live sites.

## Layout

| Path | What it is |
| --- | --- |
| `outputs/orbit/` | The web app (source of truth). React + Vite + Node 22. Docs: [`outputs/orbit/README.md`](outputs/orbit/README.md). |
| `outputs/orbit/skill/` | The IDE skill package (search-visibility) and its source scripts. |
| `outputs/orbit/skill/scripts/slop.mjs` | The AI-slop engine: 5-dimension 0–100 scorer, language gate, layout scanner, and site aggregator. Pure — no Node, no network. |
| `outputs/orbit/tests/slop.test.mjs` | 9 tests for the slop engine (reference verdicts, human vs. LLM text, language gate, invisible chars, site aggregation, layout signals). |
| `outputs/search-visibility/` | Staging copy of the skill used to build the distributable ZIP. |
| `outputs/search-ci.py` | Dependency-free prototype CI checker for built HTML. Docs: [`outputs/README-search-ci.md`](outputs/README-search-ci.md). |
| `work/` | **Not in git** — local scratch: audit evidence, screenshots, runtimes. |
| `outputs/*.zip, *.html, *.pdf` | Generated audit artifacts. **Not in git** (regenerate locally). |

## Quick start (orbit)

```bash
cd outputs/orbit
npm install        # node >= 22.19
npm run build      # builds the app into dist/ and packages public/search-visibility.zip
npm start          # local server on 127.0.0.1:4190
```

- `npm test` — runs `tests/*.test.mjs`.
- Live-search features need optional env vars (`SERPAPI_KEY`, `DATAFORSEO_LOGIN`/`DATAFORSEO_PASSWORD`, `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`). Never commit credentials; `.env*` files are git-ignored.
- Vercel deploy: root directory `outputs/orbit`, build `npm run build`, output `dist/` (see `vercel.json`, `maxDuration: 60`).

## What is intentionally NOT committed

- `node_modules/`, `dist/`, `work/`, logs, `.env*` — see [`.gitignore`](.gitignore).
- Audit evidence (`outputs/*.zip`), generated HTML reports and PDFs — these contain third-party site data; keep them local.
