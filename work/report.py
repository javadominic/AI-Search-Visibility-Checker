from pathlib import Path
import json,base64,html,zipfile
out=Path('outputs')
root=Path('work/arviq-recheck')
d=json.loads((root/'audit.json').read_text())
checks=json.loads(Path('work/arviq-coverage.json').read_text())
def pic(name):
 return 'data:image/png;base64,'+base64.b64encode((root/('evidence/1-mobile'+name+'.png')).read_bytes()).decode()
s="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Arviq · Search visibility audit</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f8f5;color:#172f30;font:16px/1.6 system-ui,sans-serif}
main{max-width:1060px;margin:auto;padding:34px 5% 90px}header{background:#102f31;color:#fff;padding:36px 6%;border-radius:16px}
h1,h2,h3{line-height:1.17;letter-spacing:-.035em}h1{font-size:clamp(32px,6vw,60px);margin:16px 0}h2{font-size:29px;margin:40px 0 15px}h3{font-size:21px;margin:20px 0 7px}p{margin:8px 0 15px}small,b,summary{font-weight:650}small{color:#cef984;letter-spacing:.12em}header p{max-width:680px;color:#dfedeb}a{color:#08675e;text-underline-offset:3px}header a{color:#cdf298}nav{display:flex;flex-wrap:wrap;gap:18px;margin:20px 0}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:11px 8px;vertical-align:top;border-bottom:1px solid #c9d6d1}th{background:#e2ece6}td:first-child{font-weight:600}article,details{background:white;padding:16px 22px;margin:12px 0;border:1px solid #d6e3db;border-radius:10px}article h3{margin-top:4px}
summary{cursor:pointer}.scroll{overflow:auto}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:540px;margin:20px auto}img{width:100%;border-radius:9px}figure{margin:0}figcaption{font-size:13px}blockquote{margin:18px 0;padding:14px 20px;border-left:4px solid #679545;background:#ecf4e4}code{overflow-wrap:anywhere;color:#28464a}td{overflow-wrap:anywhere}tr{break-inside:avoid}button{cursor:pointer;color:#15433a;background:white;border:1px solid #9fbbaf;border-radius:18px;padding:7px 12px;margin:3px}button.active{background:#14443c;color:#fff}.fail{color:#a1301a}.pass{color:#076444}.review{color:#805011}@media(max-width:620px){main{padding:18px 4%}td,th{font-size:13px;padding:8px 5px}article{padding:13px}.scroll table{min-width:620px}}@media print{body{background:white}nav,button{display:none}article{break-inside:avoid}tr[hidden]{display:table-row}header{color:#132f2b;background:white;padding:0}header p,header a,small{color:inherit}.pair{width:340px}}
</style><main><header><small>ARVIQ DIGITAL SOLUTION &nbsp; / &nbsp; 27 DEC 2026</small>
<h1>Search visibility audit</h1><p>All 15 sitemap pages loaded, and every one was reachable within two links from home. Start with a broken footer link, mobile zoom and the evidence behind the agency’s AI search claims.</p>
<a href="https://www.arviqdigitalsolution.live/">www.arviqdigitalsolution.live</a></header>
<nav><a href="#repairs">Repairs</a><a href="#speed">Speed</a><a href="#answers">Content</a><a href="#recheck">Recheck</a><a href="#checks">123 checks</a><a href="#pages">Pages</a></nav>
<p><b>Scope</b> &nbsp; Three live HTTP passes, 16 distinct paths, 15 successful HTML pages rendered at 390 and 1440 pixels, and 18 Lighthouse runs across two URLs. The second pass covered both viewports for every working page. The final pass checked HTTP and HTML only. No changes were deployed.</p>
<p>The apex homepage redirects to www with HTTP 308. All 15 sitemap entries returned 200, declared matching canonicals and allowed indexing. Their JSON-LD parsed successfully. The sampled robots rules allow Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot. These observations establish public access. Actual indexing, ranking and AI citation frequency remain unknown.</p>
<h2 id="repairs">Repairs in priority order</h2>
<article><h3>1 · Restore the Terms destination</h3><p>Fourteen pages point to <a href="https://www.arviqdigitalsolution.live/terms">/terms</a>. All three requests to that path returned 404. This is one shared navigation defect. Locate the footer’s Terms &amp; Conditions link. Publish the approved terms at that route or point the shared link to the existing approved document. Keep Privacy separate.</p><b>Verify</b> &nbsp; Check the destination text, its final HTTP 200 status and every referring page. No links should lead to a missing document.</article>
<article><h3>2 · Restore zoom across all 15 pages</h3><p>The viewport specifies <code>maximum-scale=1</code> and <code>user-scalable=no</code>. Remove both from the shared viewport settings. Keep <code>width=device-width, initial-scale=1, viewport-fit=cover</code>. This change cleared all 15 warnings on offline HTML copies.</p><b>Verify</b> &nbsp; Inspect the deployed meta tag. Zoom to 200% and confirm navigation and contact controls remain usable. <a href="https://developer.chrome.com/docs/lighthouse/accessibility/meta-viewport">Chrome guidance</a></article>
<article><h3>3 · Make the homepage offer immediately clear</h3><p>The H1 contains only “DOMINATE”. A rotating label explains the offer, but it changes while visitors read. Keep the animation as decoration and make the primary service and audience persistent.</p>
<blockquote>Web design, SEO and AI search services for Indian businesses</blockquote>
<p>The work button promises 19+ stories and lands on three featured projects. Use “See selected projects” or link to the full collection. Add an example audit with a real finding, its fix and a dated follow-up. Put it next to the WhatsApp call to action.</p></article>
<article><h3>4 · Strengthen the evidence behind AI claims</h3><p>The <a href="https://www.arviqdigitalsolution.live/services/seo-aeo-geo">service page</a> presents precise answer lengths and separate speed targets as technical standards. The homepage FAQ implies guaranteed citations. The About page promises zero bounce. Replace guarantees with documented methods. The six Insights articles had no external links in the extracted main copy. Link supporting primary sources where claims appear.</p>
<p>The <a href="https://www.arviqdigitalsolution.live/insights/top-aeo-geo-agencies-india">agency benchmark</a> describes itself as independent and places its publisher first. Label it an Arviq-authored comparison, disclose the commercial relationship above the ranking, and show the sampled URLs, evidence, dates, inclusion criteria and scoring. Source or remove the 85% claim.</p><b>Verify</b> &nbsp; Check the published text, FAQ answers and JSON-LD together. <a href="https://developers.google.com/search/docs/fundamentals/ai-optimization-guide">Google AI search guidance</a></article>
<article><h3>5 · Fix title templates and social cards</h3><p>The Insights index and the AEO vs GEO guide repeat the full brand. Four other guides combine short and long versions. Keep the brand in one shared title template and use the article topic as the page input. Fourteen pages request a large social card without an Open Graph image. Add an absolute image URL, descriptive alt and a suitable fallback. Inspect each card on its intended sharing service.</p><b>Verify</b> &nbsp; Six title warnings cleared offline. Confirm the same titles survive hydration. Check the image URL serves an actual image.</article>
<h2 id="speed">The opening screen deserves a separate check</h2>
<p>A full-screen element named CurtainLoader covered the mobile homepage 1.72 seconds into one visit. Text was already available in the browser. Four seconds later the offer and buttons were visible. The two snapshots bound the observation. They cannot establish the exact time the overlay disappeared.</p>
<div class="pair"><figure><img alt="Opening logo covering the screen" src="INITIAL"><figcaption>Mobile · opening capture</figcaption></figure><figure><img alt="Mobile landing page with heading and actions" src="LATER"><figcaption>Same visit · four seconds later</figcaption></figure></div>
<p>Let the headline and primary link paint immediately. Move the logo animation into a small nonblocking area and respect reduced motion. Record when the button becomes visible and clickable on a cold phone. Check that the page still works with delayed scripts.</p>
<div class="scroll"><table><tr><th>Page / run</th><th>Device</th><th>Median LCP</th><th>LCP range</th><th>Median TBT</th><th>CLS</th></tr>""".replace('INITIAL',pic('-initial')).replace('LATER',pic(''))
for name,path in [('Home · first','arviq-www'),('Home · repeat','arviq-recheck'),('SEO service','arviq-detail')]:
 perf=json.loads(Path('work',path,'audit.json').read_text())['pages'][0]['performance']
 for dev,v in perf.items():
  l=v['lab']
  vals=[i['LCPms']/1000 for i in l['samples']]
  s+=f"<tr><td>{name}</td><td>{dev}</td><td>{l['median']['LCPms']/1000:.2f} s</td><td>{min(vals):.2f}–{max(vals):.2f} s</td><td>{l['median']['TBTms']:g} ms</td><td>{l['median']['CLS']:g}</td></tr>"
s+="""
</table></div><p>Lighthouse 13.9.1, three cold lab runs per row. LCP measures when the largest content paints. TBT measures main-thread blocking during page load. CLS measures layout movement. The homepage changed between runs without a deployment. One mobile run identified the hero paragraph as LCP, another identified a background image. Trace both before adding preloads. Review the two blocking CSS chunks and size the 640-pixel logo for its actual display size. Lighthouse estimated about 16 KiB savings on the logo.</p>
<p>The homepage FAQ makes a blanket sub-two-second LCP claim. Two of six home mobile runs exceeded two seconds. Describe the target and measurement conditions instead. No CrUX credentials or user monitoring data were available. A real-user assessment requires separate <a href="https://web.dev/articles/vitals">field measurements</a> including INP. Lab TBT cannot supply that number.</p>
<h2 id="answers">What to add for buyers and answer engines</h2>
<p>These are proposed questions inferred from the pages. Search volumes and customer-query logs were unavailable.</p>
<table><tr><th>Buyer question</th><th>Placement and change</th></tr>
<tr><td>What does the free audit include?</td><td>Home, beside the first button. Show one redacted deliverable, inputs, actual scope and turnaround once confirmed.</td></tr>
<tr><td>Can you guarantee ChatGPT will recommend us?</td><td>Replace the homepage GEO answer with the draft below. Keep the structured answer aligned.</td></tr>
<tr><td>How are SEO, AEO and GEO different?</td><td>Keep the service comparison table. Replace word counts and keyword density with the user task, example deliverable and measurement source.</td></tr>
<tr><td>How will I know it worked?</td><td>On the service page show a dated example with the prompt, market, engine, observed links and referral or lead outcome. Separate mentions from citations.</td></tr>
<tr><td>What does it cost?</td><td>Explain actual pricing inputs, included work and optional fees where the scope is listed. Add numbers only after business confirmation.</td></tr>
<tr><td>How long will it take?</td><td>Distinguish delivery milestones from uncertain discovery and ranking timelines. Explain the reporting cadence.</td></tr>
<tr><td>Which project is closest to my business?</td><td>Add project-specific industry, scope and a measurable outcome to the work section. Obtain client approval for results.</td></tr>
<tr><td>Why should I trust this comparison?</td><td>Publish the evaluation worksheet and disclose who performed the comparison and who benefits.</td></tr></table>
<blockquote>Can you guarantee an AI citation? No. We can make your service information easier to find, check and understand. Each search platform chooses which sources it cites. We track mentions and linked sources separately so you can see what appeared and when.</blockquote>
<h2 id="recheck">What was rechecked</h2>
<p><b>Live</b> &nbsp; The same 15 pages returned 200 and the Terms route returned 404 on three passes. The first two included browser checks. No live patch was applied.</p>
<p><b>Offline</b> &nbsp; Captured HTML was edited in isolated copies and compared with the originals. Zoom warnings fell from 15 to zero and title suffix warnings fell from six to zero. The 14 broken footer links and missing social images remained. The copies do not execute the production framework. A source implementation and live recheck are still required.</p>
<p><b>After release</b> &nbsp; Repeat the crawl against the same routes, compare device screenshots and verify that the fixes survive hydration. Check actual indexing with Search Console, then compare complete 28-day windows for clicks, qualified enquiries and field metrics. Review AI mentions and linked citations by prompt, market and engine using repeated dated observations.</p>
<h2 id="checks">123 checks and their evidence</h2><p>Each row describes the evidence available for this sample. Review means partial coverage or a judgment call. Several failing checks share a single cause. These counts are not a ranking score.</p>
<div id="filters"><button class="active" data-s="all">All 123</button>"""
from collections import Counter
for key,n in Counter(c['status'] for c in checks).items():s+=f'<button data-s="{key}">{key.capitalize()} {n}</button>'
s+='</div><div class="scroll"><table id="registry"><thead><tr><th>Check</th><th>Status</th><th>Question</th><th>Evidence and action</th></tr></thead><tbody>'
for c in checks:
 s+='<tr data-status="{status}"><td>{id}</td><td class="{status}">{status}</td><td>{action}</td><td>{note}</td></tr>'.format(note=html.escape(c['evidence'][0]),**c)
s+='</tbody></table></div><h2 id="pages">Live page inventory</h2><table><tr><th>Page</th><th>HTTP</th><th>Sitemap</th><th>Incoming pages</th></tr>'
for r in d['pages']:
 s+=f"""<tr><td><a href="{html.escape(r['url'])}">{html.escape(r['path'])}</a></td><td>{r['status']}</td><td>{'Yes' if r['listed'] else 'No'}</td><td>{r['inbound']}</td></tr>"""
s+='''</table><p>Inventory combines public HTML links and the <a href="https://www.arviqdigitalsolution.live/sitemap.xml">declared sitemap</a>. See the <a href="https://www.arviqdigitalsolution.live/robots.txt">crawler policy</a>. Private pages, unlinked routes and parameter variants were outside this sample.</p></main>
<script>for(const b of document.querySelectorAll('button')) b.onclick=()=>{for(const row of document.querySelectorAll('[data-status]'))row.hidden=b.dataset.s!=='all'&&row.dataset.status!==b.dataset.s;for(const f of document.querySelectorAll('button'))f.classList.toggle('active',b===f)}</script></html>'''
(out/'Arviq-audit.html').write_text(s)
with zipfile.ZipFile(out/'search-visibility.zip','w',8) as z:
 for p in sorted((out/'search-visibility').rglob('*')):
  if p.is_file():z.write(p,p.relative_to(out))
with zipfile.ZipFile(out/'Arviq-evidence.zip','w',8) as z:
 z.write('work/arviq-coverage.json','coverage.json')
 for name in ['arviq-www','arviq-recheck','arviq-final','arviq-detail','preview-before','preview-after']:
  for p in Path('work',name).rglob('*'):
   if p.is_file() and p.name in ['audit.json','report.md'] or p.suffix=='.png' or '-lh-' in p.name:z.write(p,p.relative_to('work'))
