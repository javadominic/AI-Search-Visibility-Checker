# Measure the actual experience

Pick a landing page, a representative detail or product page and a critical journey. Check each important template with a direct run. Record requested and final URL, date, release, location if known, consent, cache state, device, throttling, browser and Lighthouse version. Confirm the screenshot shows real content. Reject lab runs showing a challenge, login, error or different destination. Record failures and spread.

## Evidence hierarchy

1. For a public site use available user monitoring or CrUX p75 split by phone and desktop. Read URL data first. The collector tries the origin only after a URL 404. Label origin numbers site-wide and retain the collection dates. Missing data often occurs for low-traffic URLs. Never impute zeros. Where available segment user monitoring by route, build, device, country and connection.
2. Compare at least three cold lab runs per device when feasible. Show median and range for LCP in milliseconds, CLS without units, TBT and FCP in milliseconds and transfer size in bytes. Exclude failed runs from the denominator explicitly. When the spread overwhelms the difference, report uncertainty and repeat with comparable conditions. Compare the same version of Lighthouse on the same hardware.
3. Use actual interactions in the browser for responsiveness. Try opening navigation, focusing search, changing a filter and expanding a question when safe. Record the slowest applicable interaction and inspect a performance trace. Label this a lab observation. TBT describes load-time main-thread blocking. A navigation-only test cannot establish field INP.
4. If Chrome is unavailable, use PageSpeed Insights on public URLs when permissible. Check the final URL, mobile and desktop separately. When network or quota errors persist, preserve any available browser timings and mark the missing lab or field result.

Good field thresholds at the 75th percentile are LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Poor values exceed 4 s, 500 ms and 0.25 respectively. Record each separately. A missing metric precludes a complete three-metric verdict. A change today can be verified in a build today. CrUX has a rolling collection period. Revisit after enough post-release observations exist.

## Turn diagnostics into repairs

Open the individual Lighthouse JSON file and inspect audits and details. Match failing insights to the actual element, resource, initiator, script owner or component. Use traces to confirm causality. Pick the largest measured contributor first.

| Observed delay | Inspect and change | Confirm after rebuild |
|---|---|---|
| Slow first byte | Check redirects, cache hit and miss, backend work and origin timing. Cache only appropriate public responses or remove serial data work. | Compare navigation timings on matching cache states and check content freshness. |
| Late LCP request | Inspect the LCP element and its initiator. Make the true hero discoverable in HTML, remove its lazy loading and prioritize only that asset when justified. | Check earlier request start, one correct responsive candidate and no double downloads. |
| Large LCP transfer | Check rendered size, DPR, image candidate, encoding, caching and compression. Resize and supply responsive alternatives. | Confirm transfer bytes and visual quality on each viewport. |
| Late paint after resource load | Inspect render blocking styles, font loading, opacity gates, client data dependencies and hydration. Defer noncritical work and reserve matching font metrics. | Compare render delay, text visibility, layout and interaction behavior. |
| Long interactions | Use the trace to split input delay, processing and presentation. Defer third parties, yield long tasks, limit reconciliation and remove forced layout. | Repeat the same steps and compare the trace and subsequent field INP. |
| Layout movement | Inspect the shift cluster and the preceding insertion. Set dimensions or aspect ratios, reserve slot space and stabilize fallback fonts. | Watch first load, scroll and delayed content including banners. Confirm no inaccessible controls. |

Use estimated savings to prioritize only. Avoid summing overlapping opportunities. Report any trade-offs in tracking, consent, image fidelity and conversions.
