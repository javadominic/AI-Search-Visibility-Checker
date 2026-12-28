# Coverage register

Use one disposition per row in coverage.json. Expand mixed outcomes by template or URL. A collected fact still needs interpretation. Use a specific reason for any unknown or inapplicable row.

## Retrieval and indexation

| ID | Scope | What to inspect |
|---|---|---|

| NET01 | Delivery | Resolve the supplied entry, record final status and all redirects. Confirm the expected host and document. |
| NET02 | Delivery | Compare linked HTTP, HTTPS, www, case, slash and index variants for consistent destinations. |
| NET03 | Delivery | Check for unnecessary chains, loops, temporary redirects used for permanent moves and lost query context. |
| NET04 | Delivery | Confirm missing or retired public URLs return the intended 404, 410 or relevant replacement. Inspect soft 404 and catch-all responses. |
| NET05 | Delivery | Separate transient errors, rate limits, bot challenges, CDN cache variants, cookie walls and unexpected login pages. |
| NET06 | Delivery | Compare content type, language, encoding, Vary, cache headers, stale output and mixed resources. |
| NET07 | Delivery | For PDFs and feeds inspect HTTP Link, X-Robots-Tag, extractable text and duplicate HTML equivalents. |
| IDX01 | Crawl rules | Read origin-specific robots status, BOM, syntax, applicable groups, wildcards, longest match, exceptions and sitemap declarations. |
| IDX02 | Crawl rules | Check critical CSS, JS, images and rendering data for access restrictions using real asset URLs. |
| IDX03 | Index intent | Classify public, private, duplicate, filtered, staging, search and transactional pages before interpreting noindex. |
| IDX04 | Index intent | Combine raw, rendered and HTTP directives per bot. Include none, nofollow, max-snippet, nosnippet, data-nosnippet and preview limits. |
| IDX05 | Index intent | Identify URLs blocked from fetching directives required to remove them from an index. |
| IDX06 | Canonical | Compare preferred origin, absolute target, protocol, fragment, base element, layout, HTML and HTTP declarations. |
| IDX07 | Canonical | Check target status, redirect, indexability, language, content equivalence and canonical chains or cycles. |
| IDX08 | Canonical | Reconcile preferred URLs with internal links, hreflang, sitemap, product feeds and selected canonical when available. |
| IDX09 | Indexing | Inspect URL Inspection examples for indexed state, last crawl, discovery, chosen canonical and mismatch reason. |
| MAP01 | Sitemaps | Check robots declarations and fallback files, child maps, compressed maps, XML validity, namespaces and host scope. |
| MAP02 | Sitemaps | Check count and uncompressed bytes per file, empty entries, relative URLs, escaping and duplicate locations. |
| MAP03 | Sitemaps | Compare entries to final public canonicals. Identify blocked, missing, redirected, noindex and stale URLs. |
| MAP04 | Sitemaps | Compare inventory to submitted maps. Investigate omissions by template and meaningful lastmod accuracy. |
| MAP05 | Sitemaps | Review specialized image, video, news and international entries and Search Console processing errors where applicable. |
| MAP06 | Discovery | Check current feed and IndexNow configuration for participating engines without submitting URLs. |

## Architecture and rendering

| ID | Scope | What to inspect |
|---|---|---|

| LINK01 | Graph | Join internal crawl, sitemap, router or CMS export, analytics landing pages and backlinks. Label unknown inventory explicitly. |
| LINK02 | Graph | Measure shortest link depth from home and hub reachability. Exclude sitemap seeds from link depth. |
| LINK03 | Graph | Check orphan candidates, dead ends and important pages linked only from footers, filters or script handlers. |
| LINK04 | Graph | Validate internal href, relative resolution, fragments, redirects, broken downloads and named destinations. |
| LINK05 | Graph | Review external references, outdated destinations and paid or user-generated link attributes on relevant examples. |
| LINK06 | Graph | Check breadcrumb hierarchy, related topics, useful anchor context and onward paths to conversions. |
| LINK07 | Scale | Check category pagination, load more and infinite scroll for distinct linkable pages and accessible items. |
| LINK08 | Scale | Compare faceted, sorted, tracking, search and session variants against a finite index policy. |
| LINK09 | Scale | Use crawl logs for repeated low-value URLs, response latency, error clusters and resource waste. |
| DOM01 | Rendering | Compare raw head, streamed metadata, hydrated DOM, response headers and final URL after navigation. |
| DOM02 | Rendering | Compare raw and rendered core text, product data, headings, links and schema. Identify script-only answers. |
| DOM03 | Rendering | Inspect JS errors, blocked resources, data API failures, hydration, consent and service worker differences. |
| DOM04 | Rendering | Check direct deep links, refresh, history navigation, hash routing and route-specific error states. |
| DOM05 | Rendering | Inspect lazy content before scroll, on interaction and with JS unavailable. Separate hidden and absent text. |
| DOM06 | Rendering | Check large responses for critical text or markup delayed by inline data or third-party scripts. |
| DOM07 | Mobile | Compare desktop and phone content, metadata, navigation, images and structured data at equivalent state. |
| DOM08 | Mobile | Inspect viewport, zoom, horizontal scroll, keyboard focus, contrast, overlays, ads, forms, tap targets and button names. |
| DOM09 | Accessibility | Check landmarks, heading order, skip links, table headers, image alternatives, keyboard paths and accessible names. |
| INT01 | Locales | Map languages, scripts and countries to stable URLs. Check switcher paths and forced IP or language redirects. |
| INT02 | Locales | Check hreflang codes, absolute targets, self, reciprocity, locale collisions, fallback and optional x-default. |
| INT03 | Locales | Reconcile HTTP, HTML and XML annotations. Check same-language canonical targets, broken alternatives and missing translations. |
| INT04 | Locales | Check translated main text, headings, locale intent, prices, units, dates, titles and support availability. |

## Search experience and trust

| ID | Scope | What to inspect |
|---|---|---|

| PAGE01 | Metadata | Review title accuracy, uniqueness, brand suffix, fallback text, boilerplate and conflicts with visible headings. |
| PAGE02 | Metadata | Check descriptions for specificity, duplicates, entity clarity and realistic snippets. Avoid rigid length rules. |
| PAGE03 | Metadata | Check Open Graph and social card titles, image URL, accessibility, canonical match, favicon and site name. |
| PAGE04 | Structure | Inspect main topic, hierarchy, reading order, descriptive anchors, visible next step and relevance above the fold. |
| PAGE05 | Media | Check alt intent including decorative images, surrounding text, captions, crawlable sources and image link names. |
| PAGE06 | Media | Check video indexing intent, watch page prominence, poster, transcript, captions, accessible player and media URLs. |
| PAGE07 | Media | Check responsive image candidates, formats, dimensions, aspect ratio, eager hero and lazy offscreen delivery. |
| CONTENT01 | Intent | Map audience, locale, query, journey stage, desired action and best landing page. Compare actual result formats when available. |
| CONTENT02 | Intent | Sample current competing results by task. Identify one missing user outcome beyond matching headings. |
| CONTENT03 | Portfolio | Cluster query and page overlap. Check actual competing rankings before recommending mergers or redirects. |
| CONTENT04 | Portfolio | Find exact or near duplicate body text, templated location variants, stale versions and low-value generated pages. |
| CONTENT05 | Portfolio | Check topic coverage, internal paths and opportunities to update existing pages before proposing new URLs. |
| CONTENT06 | Trust | Assess first-hand evidence, original examples, testing method, limitations, provenance and primary references. |
| CONTENT07 | Trust | Check author and reviewer identity, relevant expertise, sources, correction policies and disclosure of incentives. |
| CONTENT08 | Trust | Check ownership, real contact paths, editorial standards, returns, privacy and relevant high-stakes review. |
| CONTENT09 | Trust | Verify dates against substantive changes. Flag stale claims, expired offers and inconsistent facts across templates. |
| CONTENT10 | Quality | Review readability, jargon, misleading claims, hidden text, repetitive keywords and doorway patterns. |
| CONTENT11 | Quality | Identify scaled low-value content, misleading third-party pages, inappropriate redirects and intrusive interactions. |

## Answers, citations and machine access

| ID | Scope | What to inspect |
|---|---|---|

| AEO01 | Questions | Build a query set from first-party searches, customer questions, search data, result features and relevant forums. Label inferred questions. |
| AEO02 | Questions | For each priority question identify the exact answering passage or record the missing information. |
| AEO03 | Answers | Check directness, subject, conditions, date, currency, location, version and important exceptions when read alone. |
| AEO04 | Answers | Match answer format to task. Use definitions, numbered steps, comparisons, formulae, examples or tables when useful. |
| AEO05 | Answers | Check supporting detail, evidence links, counterexamples and a clear next action for follow-up questions. |
| AEO06 | Answers | Check answer visibility without interaction, extractable text, fragment links, snippet limits and image-only information. |
| AEO07 | Answers | Check that concise or spoken summaries retain constraints and avoid ambiguous pronouns or unsupported claims. |
| AEO08 | Results | Inspect actual snippets, question panels and quoted answers by query, locale and device. Distinguish observations from proposed copy. |
| GEO01 | Entities | Resolve organization, product, person, locations, versions, aliases and ambiguous names across pages and profiles. |
| GEO02 | Entities | Compare About, docs, pricing, reviews, support and other public sources for factual conflicts. |
| GEO03 | Evidence | Trace important claims to original evidence, method, sample, date, limitations and stable citation anchors. |
| GEO04 | Evidence | Identify missing original assets such as worked examples, benchmarks, diagrams, methodology or versioned comparisons. |
| GEO05 | Access | Check Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot policy separately for each intended section. |
| GEO06 | Access | Record GPTBot, ClaudeBot, Google-Extended and user-triggered fetchers separately according to current vendor documentation. |
| GEO07 | Access | Compare robots policy with observed server logs, delivery restrictions and actual text available to search agents. |
| GEO08 | Access | Inspect applicable generative search controls in webmaster settings and snippet eligibility where access exists. |
| GEO09 | Signals | Review independent corroboration, community topics, earned mentions, directories and outdated third-party descriptions. |
| GEO10 | Outcomes | Separate cited URL, unlinked mention, recommendation, inaccurate answer and referral by surface, prompt and date. |
| GEO11 | Outcomes | Compare repeated samples, language, region, date, sources, no-answer rate, competitors and citation accuracy. |
| GEO12 | Outcomes | Use Bing AI Performance or authorized vendor exports to check cited pages and grounding topics independently. |
| AGENT01 | Optional | Inspect machine-readable variants, llms.txt links, content negotiation and consistency with public HTML where adopted. |
| AGENT02 | Optional | Inspect the accessibility tree, role names, focus order, discoverable inputs and read-only task paths. |
| AGENT03 | Optional | Check advertised agent discovery documents or WebMCP descriptions for broken references, stale claims and visible UI parity. |

## Structured data and specialized templates

| ID | Scope | What to inspect |
|---|---|---|

| DATA01 | Schema | Inventory JSON-LD blocks, arrays, graphs, Microdata and RDFa before and after hydration. Parse each block. |
| DATA02 | Schema | Resolve entity identifiers, type, references, URL, nesting and conflicts across CMS plugins, layout and page. |
| DATA03 | Schema | Validate vocabulary and applicable Google feature requirements separately. Record validator output and version. |
| DATA04 | Schema | Match names, visible answers, images, facts, dates, currency, availability, ratings and authors to page evidence. |
| DATA05 | Schema | Review Organization, WebSite, breadcrumbs, Article, Person and primary entity relationships where appropriate. |
| DATA06 | Schema | Review supported product, video, event, job, local, recipe, discussion or other specialized requirements when applicable. |
| DATA07 | Schema | Check expired, duplicate, unsupported or misleading markup and rich result enhancement reports. |
| SHOP01 | Commerce | Map category, product, variants, SKU, product group, canonical and filter behavior. |
| SHOP02 | Commerce | Reconcile rendered price, currency, condition, availability, identifiers, images and feeds by country and variant. |
| SHOP03 | Commerce | Inspect shipping, returns, reviews, handling time, promotions and stock changes across landing page and feed. |
| SHOP04 | Commerce | Check discontinued or seasonal item handling and accessible related products. Inspect merchant diagnostics if connected. |
| LOCAL01 | Local | Compare real business identity, contact details, address or service area, categories and hours across website and listings. |
| LOCAL02 | Local | Review maps landing URL, local pack examples, profile completeness, citation discrepancies and review patterns where available. |
| LOCAL03 | Local | Inspect location-specific evidence, services, directions, contact actions, LocalBusiness facts and duplicate doorway pages. |
| PUB01 | Publishing | Inspect author pages, editorial transparency, byline dates, syndication, paywall markup and news or Discover image previews. |
| PUB02 | Publishing | Check user-generated moderation, discussion authors, attribution and pagination for community content. |
| APP01 | SaaS and docs | Inspect pricing limits, integrations, use cases, comparisons, changelog, outdated instructions and version switcher paths. |
| APP02 | SaaS and docs | Check that public documentation is reachable outside login and that deprecations point to supported versions. |
| MOVE01 | Migration | Join old and new route sets by intent. Check redirect targets, migrated links, canonical host, localized clusters and sitemaps. |
| MOVE02 | Migration | Preserve high-traffic and linked landing pages. Check rollback plan, post-release status, coverage and analytics continuity. |

## Speed and outcomes

| ID | Scope | What to inspect |
|---|---|---|

| PERF01 | Field | Collect URL and origin p75 LCP, INP and CLS by form factor. Record source, date window, sample limitations and missing metrics. |
| PERF02 | Lab | Use repeatable cold mobile and desktop runs for key templates. Record median, variability, browser version and final URL. |
| PERF03 | Delivery | Inspect response time, redirects, caching, compression, HTTP negotiation, CDN region and backend work. |
| PERF04 | LCP | Identify the actual largest element. Split server response, request delay, transfer and render delay. |
| PERF05 | Interaction | Trace menu, filters, search and other representative interactions. Identify input delay, long tasks, handlers and paint delay. |
| PERF06 | Stability | Trace shift clusters, late banners, fonts, ad slots, image dimensions and content inserted above existing content. |
| PERF07 | Resources | Inspect render-blocking requests, dependency chains, unused CSS and JS, bundle weight, hydration and third-party CPU. |
| PERF08 | Resources | Check responsive image bytes, font subsets, preload use, duplicate requests, cache lifetimes and repeat visits. |
| PERF09 | Experience | Check slow device behavior, errors, first meaningful content and navigation after hydration. Review accessibility failures manually. |
| MEASURE01 | Search | Check GSC clicks, impressions, CTR, position, indexing, enhancements, manual actions and messages with available access. |
| MEASURE02 | Search | Compare equal periods by locale, page group, device, brand and query intent with release and seasonality context. |
| MEASURE03 | Search | Check other relevant search engines, country-specific results, site move records and sitemap processing. |
| MEASURE04 | Analytics | Verify landing page attribution, consent effects, duplicate events, referral loss and conversion tracking using available data. |
| MEASURE05 | Analytics | Map organic and AI-referred visits to useful outcomes such as signups, sales, leads or successful support journeys. |
| MEASURE06 | Authority | Inspect referring pages, lost links to retired URLs, relevant unlinked mentions and legitimate content opportunities. |
| MEASURE07 | Monitoring | Set follow-up windows for crawl, index, real users, ranking and citations. Capture baseline, comparison cohort and alternative explanations. |
| VERIFY01 | Delivery | Check source, generated output, preview and production separately. Confirm release identity and page cache freshness. |
| VERIFY02 | Closure | Rerun identical failing checks plus neighboring routes and a control. Record each result, regressions and remaining unknowns. |
