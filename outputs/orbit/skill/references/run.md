# Baseline and replay

Use Node 22.19+ and a Chrome installation. The folder containing SKILL.md is SKILL. Set SKILL and RUN to absolute paths in the commands below. Use a fresh output directory per invocation. The current working directory can remain in the project. If dependencies are absent, use `npm ci --prefix "$SKILL" --ignore-scripts --no-audit --no-fund` with the included lockfile. If the skill directory is read-only, copy the package into a private task directory first. Set CHROME_PATH to the Chrome executable if automatic discovery fails.

## Public URL

```sh
node "$SKILL/scripts/audit.mjs" https://example.org/ --seed /pricing --seed /guides/ --pages 50 --render 3 --perf 1 --runs 3 --out "$RUN/before"
node "$SKILL/scripts/audit.mjs" https://example.org/ --seed /pricing --seed /guides/ --pages 50 --render 3 --perf 1 --runs 3 --baseline "$RUN/before/audit.json" --out "$RUN/after"
```

For one page set `--pages 1 --render 1 --perf 1`. For a full site choose representative seeds, increase budgets when appropriate or run successive sections. The first successful HTML pages in queue order get rendering and performance. Give important routes their own runs. Confirm selected paths in audit.json. Add `--field` for public URLs with a configured CRUX_API_KEY to query Chrome UX Report. Avoid sending private preview targets to external services. `--perf 0` skips Lighthouse and CrUX. `--render 0` skips screenshots and browser text.

## Projects

```sh
node "$SKILL/scripts/audit.mjs" https://example.org/ --dir ./dist --pages 500 --out "$RUN/build"
node "$SKILL/scripts/audit.mjs" http://localhost:3000/ --preview --production https://example.org --out "$RUN/local"
```

Use a trusted build directory. Static mode inventories UTF-8 HTML and common index or extensionless aliases. HTTP codes in this mode are simulated. Server rewrites, generated routes, header rules and browser behavior need the actual server. The supplied URL sets the expected origin for a directory. For previews, specify the production origin separately. Map paths to deployment prefixes manually when necessary.

## What is captured

- audit.json contains the inventory, per-page facts, raw and DOM differences, robots groups and line matches, sitemap URLs, missing coverage, findings, baseline deltas and lab or field observations. Line -1 means no matching rule. Inspect the actual rule group for exceptions.
- report.md summarizes evidence. coverage.json begins with every check pending. Fill it from observations, provider data and manual review. Keep collected JSON intact. Write the final report separately. partial.json is a recovery file if interrupted after a successful page.
- evidence/N.html.txt is the response text. N comes from the page evidence field. Browser outputs include viewport screenshots, visible text and parsed DOM facts. Lighthouse files contain individual audits and diagnostic details. Store files outside any served or committed directory.
- The runner uses a same-origin queue with 600 ms spacing for HTTP requests and respects applicable crawl delays. It inspects robots and up to 12 sitemap files, limits each live body to 12 MiB, skips query variants and selected action paths, stops on 429, and follows up to six same-origin hops. Default limits are 50 attempted page URLs, three rendered pages and one performance page. Additional browser loads and resource requests are separate. For a host change, confirm the public destination and start there. For robots errors investigate separately. Never work around an access restriction.
- DOM capture uses fresh profiles, blocks non-read requests and waits briefly after load. This can affect apps that read data using POST. Validate slow components, consent states, regional variants and interactions in the normal browser before concluding content is missing. Lighthouse performs normal page loads. Respect site constraints and available capacity.
- Unsupported encodings, query-based routes, auth, PDFs, malformed XML, JS-only routes, nested locales, rich result eligibility and external links require targeted review. If sitemap seeds dominate the queue, calculate graph depth from link edges only. For large sites avoid drawing site-wide conclusions from a first-page sample.

## Comparison

Use matching production origin, seeds, site version label, caps, device profiles and data state. Baseline paths are requeued ahead of ordinary discovery. Keep both paths when pages move. Compare final URL, redirect history and intended replacement before treating content as restored. Track changes in response headers, question headings, sources, schema types, visible text, internal links and lab medians. Compare template siblings and unaffected controls. Verify every row marked “no longer observed” in the evidence. Renew baseline only after review.

When the runtime is unavailable, use direct HTTP reads, a browser, current validators and local performance tools. Save equivalent evidence and complete the checklist. State the precise unmeasured parts if network, browser, dataset or project access fails.

## Local source review in Arviq

Run `node "$SKILL/scripts/source.mjs" . > /path/outside/repo/source.json` from a project root after dependency setup. This command reads local source without uploading, installing or executing the inspected project. It looks for patterns across a sample of up to 500 supported web files, skipping hidden, build, dependency and oversized files. Since shared layouts and dynamic tags can change what ships, follow every signal back to the referenced component and confirm inheritance, route coverage and generated output. Score percentages refer only to the evaluated signals. Follow up with the build or URL review above and use the full register for qualitative and external evidence.

## Local content planning and competitor review

A site or build audit writes content-plan.md alongside report.md. Review the proposed headings against the actual body text and user intent. Identify what is already answered, which claims need evidence, what to link internally, and when to refresh the page. Keep supporting facts and dates authentic. A suggested outline is an editing aid.

For a comparison, run each site into its own directory with equivalent coverage. Reuse the saved observations locally without another crawl or API key.

```sh
node "$SKILL/scripts/plan.mjs" "$RUN/own/audit.json" "$RUN/peer/audit.json" > "$RUN/comparison.md"
```

The first file is the reference site. Supply more peer files as needed. A live web report exported as JSON can also be the first file. Report the scope actually scanned. Keep each keyword and its dated search evidence separate. Only cite positions from observed results for the same query, device and market. An absent result is unmeasured. Search Console averages apply to authorized properties. Never infer rank from page scores.

Project source is at [AI Search Visibility Checker](https://github.com/javadominic/AI-Search-Visibility-Checker). The [web checker](https://aisearchvisibilitychecker.arviqdigitalsolution.live) offers live URL audits and comparisons.
