# From a symptom to a verified fix

For each issue save the failing URL and a working peer, response status and headers, relevant source snippet and DOM state. Identify the first layer that differs. A generated file may show the defect while the actual owner is a CMS, shared layout, plugin or CDN. Search the repo for observed strings and follow data to the generating code. For a hosted CMS give field names and the expected rendered change. Verify current CMS instructions before naming menus.

## Diagnose common failures

| Symptom | Investigation and repair | Recheck |
|---|---|---|
| Public page excluded | Compare final headers, document meta, bot-specific rules and robots access. Inspect origin and edge if available. Preserve deliberate staging, private and internal search exclusions. Remove the unintended rule at its owner. | Fetch the exact published URL again. Check the effective rule, page content and a deliberately excluded control. Check actual indexing later. |
| Incorrect preferred URL | Resolve relative and HTTP canonicals, JS overrides and locale. Confirm whether the pages are genuine substitutes. Use the preferred URL consistently in links, sitemap, redirects and page metadata. | Check both source and target plus one sibling. Record declared and selected canonical separately. |
| Broken migration | Map each retired page to the closest useful equivalent. Use one permanent hop for genuine moves. Return an appropriate missing status when no substitute exists. | Inspect the whole chain and destination intent. Check old inbound links, new hrefs and sitemap. |
| Empty or incomplete page | Inspect HTML, DOM, visible text, network failures and console. Compare cold direct navigation to client navigation. Address missing data, server rendering or accessible pagination. | Review raw and rendered text on both viewports. Confirm meaningful links and that missing pages have proper status. |
| Metadata appears late | Check framework streaming behavior, final DOM and HTML-only clients. Keep the correct title, canonical, controls and structured data stable through hydration. | Compare the same route and client before and after. Record bot-specific limitations separately. |
| Header and body disagree | Inspect actual CDN headers, host configuration, preview protection, layout defaults and CMS overrides. Remove competing owners. | Check the final response on the correct custom domain and the expected preview protection. |
| Sitemap gaps | Inspect declarations, child maps, XML and URLs. Generate from a common inventory of intended public canonical routes. Exclude redirects and error pages. | Parse files independently. Compare declared URLs to observed status and content. Check actual processing with owner data. |
| Unreachable pages | Build adjacency from internal links only. Traverse breadth first from the real home. Compare reached URLs with inventory. Add useful context links or navigation to intended destinations. | Recompute shortest paths from the home, check links without interaction and confirm reduced depth. |
| Conflicting languages | Compare reciprocal annotations and self links in each representation. Resolve valid locale codes and point to equivalent canonical translations. | Walk both directions and check alternate availability, currency, language and canonical. |
| Schema mismatch | Inventory every graph and plugin. Resolve references, compare to user-visible data, remove duplicates, and use one data source. | Parse every block. Run the relevant Schema.org and search feature validators and compare visible fields after hydration. |

## Context matters

- For staging and preview, document expected host and noindex first. Vercel may add a response header automatically. Verify production separately.
- A missing sitemap, non-self canonical, multiple H1s, unconventional title length, short copy, empty decorative alt or JS rendering needs context. Do not infer ranking loss from a formatting preference.
- For assets, inspect actual network responses and intrinsic image sizes. Confirm whether CSS already reserves layout space. Identify an image's purpose before writing alt text.
- For robots, compare origin, path and actual group selection. A disallow rule can prevent a crawler from seeing noindex. Avoid relaxing privacy and training preferences. Respect intentionally blocked areas.
- Confirm each URL's purpose before replacing a page, resetting canonicals, changing redirects or deleting content. Include escaped URLs, facets, old links and alternate domains when relevant.
