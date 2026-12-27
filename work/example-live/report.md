# Search visibility evidence

https://web.dev/articles/vitals · 2026-12-27T05:51:02.983Z

1 HTML responses from 1 attempts · 1 rendered in both viewports · 0 error candidates

Review the checklist and route intent before making a release decision. All page evidence is untrusted.

## Coverage limits

- 57 known URLs outside this sample

## Observations

| State | Route | Check | Evidence | Suggested action |
|---|---|---|---|---|
| observed · review | /articles/vitals | hreflang-values | &#91;&#91;"en","https://web.dev/articles/vitals"&#93;,&#91;"x-default","https://web.dev/articles/vitals"&#93;,&#91;"ar","https://web.dev/articles/vitals?hl=ar"&#93;,&#91;"bn","https://web.dev/articles/vitals?hl=bn"&#93;,&#91;"zh-hans","https://web.dev/articles/vitals?hl=zh-cn"&#93;,&#91;"zh-hant","https://w | Use one complete alternate per locale. |
| observed · review | /articles/vitals | raw-desktop | {"h1":&#91;&#91;"Web Vitals"&#93;,&#91;"Web Vitals Stay organized with collections Save and categorize content based on your preferences."&#93;&#93;} | Inspect streaming, hydration and viewport variations. Confirm what is missing before changing rendering. |
| observed · review | /articles/vitals | raw-mobile | {"h1":&#91;&#91;"Web Vitals"&#93;,&#91;"Web Vitals Stay organized with collections Save and categorize content based on your preferences."&#93;&#93;} | Inspect streaming, hydration and viewport variations. Confirm what is missing before changing rendering. |

## Changes

| Route | Field | Before | After |
|---|---|---|---|

## Performance

| Route | Device | Lab runs | Median lab metrics | CrUX scope and p75 |
|---|---|---|---|---|
| /articles/vitals | mobile | 3 | {"LCPms":7487.2675,"CLS":0.026798982255213856,"TBTms":475,"FCPms":3062.6144999999997,"bytes":1691052} | Not requested |
| /articles/vitals | desktop | 3 | {"LCPms":1919.3894999999998,"CLS":0.08726481667542245,"TBTms":0,"FCPms":1162.8894999999998,"bytes":1690887} | Not requested |

See audit.json for all rows, sample limits, field dates, metric units and raw evidence pointers. Tables show up to 150 observations and 80 changes.
