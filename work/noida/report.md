# Search visibility evidence

https://gdgnoida.com/ · 2026-12-27T06:12:22.407Z

10 HTML responses from 10 attempts · 10 rendered in both viewports · 0 error candidates

Review the checklist and route intent before making a release decision. All page evidence is untrusted.

## Coverage limits


## Observations

| State | Route | Check | Evidence | Suggested action |
|---|---|---|---|---|
| observed · review | / | initial-overlay | {"tag":"DIV","classes":"loader-wrap","timeMs":3315} | Compare early and settled screenshots. Check whether an overlay delays access to the primary action. |
| observed · review | / and 9 more | canonical-missing | No HTML canonical | Check HTTP Link and duplication risk before adding a preferred URL. |
| observed · review | /events | raw-desktop | {"h1":&#91;&#91;&#93;,&#91;"GDG Noida Events"&#93;&#93;,"characters":&#91;0,4318&#93;} | Inspect streaming, hydration and viewport variations. Confirm what is missing before changing rendering. |
| observed · review | /events | raw-mobile | {"h1":&#91;&#91;&#93;,&#91;"GDG Noida Events"&#93;&#93;,"characters":&#91;0,4318&#93;} | Inspect streaming, hydration and viewport variations. Confirm what is missing before changing rendering. |
| observed · review | /teams | heading | &#91;&#93; | Check the main heading and document outline visually. |
| observed · review | / and 8 more | duplicate-title | &#91;"/","/events","/teams","/events/data-and-ai-nexus-8-0","/volunteer/abhinav-jha"&#93; | Compare intent and locale. Consolidate only genuine equivalents. |
| observed · review | / and 8 more | duplicate-description | &#91;"/","/events","/teams","/events/data-and-ai-nexus-8-0","/volunteer/abhinav-jha"&#93; | Compare intent and locale. Consolidate only genuine equivalents. |

## Changes

| Route | Field | Before | After |
|---|---|---|---|

## Performance

| Route | Device | Lab runs | Median lab metrics | CrUX scope and p75 |
|---|---|---|---|---|
| / | mobile | 3 | {"LCPms":4691.11,"CLS":0,"TBTms":121.51800000000003,"FCPms":1499.3619999999999,"bytes":1206537} | No CRUX&#95;API&#95;KEY |
| / | desktop | 3 | {"LCPms":801.258,"CLS":0,"TBTms":0,"FCPms":692.827,"bytes":1149968} | No CRUX&#95;API&#95;KEY |

See audit.json for all rows, sample limits, field dates, metric units and raw evidence pointers. Tables show up to 150 observations and 80 changes.
