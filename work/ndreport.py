from ndledger import *
from statistics import median
rows=[]
for name,sub in [('Home','noida'),('Nexus','noida-event')]:
 for dev in ['mobile','desktop']:
  for i in range(1,7 if dev=='mobile' else 4):
   file='work/'+sub+'/evidence/1-lh-'+dev+'-'+str(i)+'.json' if i<4 else 'work/nd-repeat-'+('home' if name=='Home' else 'event')+'-'+str(i-3)+'.json'
   j=read(file);a=j['audits']
   r=[name,dev,i,j['fetchTime'],j['finalDisplayedUrl'],round(j['categories']['performance']['score']*100),*[a[k]['numericValue'] for k in ['largest-contentful-paint','first-contentful-paint','total-blocking-time','cumulative-layout-shift','total-byte-weight']],a['lcp-breakdown-insight']['details']['items'][-1]['selector']]
   rows.append(r)
with (folder/'lab.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['Page','Device','Run','Time','URL','Performance','LCP (ms)','FCP (ms)','TBT (ms)','CLS','Bytes','LCP selector']);w.writerows(rows)
def tbl(head,items):
 return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+t+'</th>' for t in head.split('|'))+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(t)+'</td>' for t in it)+'</tr>' for it in items)+'</tbody></table></div>'
lab=[]
for page in ['Home','Nexus']:
 for dev in ['mobile','desktop']:
  group=[r for r in rows if r[:2]==[page,dev]]
  t=[page+' · '+dev,len(group)]
  for k,unit,fmt in [(6,1000,'.2f'),(7,1000,'.2f'),(8,1,'.0f'),(9,1,'.2f'),(5,1,'.1f')]:
   v=[r[k]/unit for r in group]
   t.append('<b>'+format(median(v),fmt)+'</b><small>'+format(min(v),fmt)+' – '+format(max(v),fmt)+'</small>')
  lab.append(t)
print(lab)
def shot(path,caption):
 data=base64.b64encode(Path('work/'+path+'.png').read_bytes()).decode()
 return '<figure><img alt="'+caption+'" src="data:image/png;base64,'+data+'"><figcaption>'+caption+'</figcaption></figure>'
def a(url,title):
 return '<a href="'+url+'">'+title+'</a>'
base='https://gdgnoida.com'
home=a(base+'/','Home');hub=a(base+'/events','Events');detail=a(base+'/events/data-and-ai-nexus-8-0','Nexus 8.0')
comm=a('https://www.commudle.com/communities/gdg-noida','Commudle')
chapter=a('https://gdg.community.dev/gdg-noida/','GDG chapter')
google=a('https://gdg.community.dev/events/details/google-gdg-noida-presents-data-amp-genai-nexus-80/','Google event listing')
docs='https://developers.google.com/search/docs/'
content='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GDG Noida | Search and event experience audit</title><style>
*{box-sizing:border-box}body{margin:0;background:#f6f8fc;color:#142842;font:16px/1.55 -apple-system,BlinkMacSystemFont,Arial,sans-serif}main{max-width:1090px;margin:auto;padding:28px 20px 72px}header,section{border:1px solid #dce3ee;border-radius:18px;margin:0 0 18px;background:white;padding:clamp(18px,4vw,40px)}header{background:#102949;color:white;border:0;border-top:6px solid #59d8b2}h1,h2,h3{line-height:1.17;letter-spacing:-.025em;margin:0 0 14px}h1{font-size:clamp(37px,6vw,62px)}h2{font-size:27px}h3{margin-top:22px;font-size:20px}p{margin:.6em 0}header p{font-size:19px;max-width:770px;color:#e3eefc}strong,b{color:#123c70}header b{color:#89ecd0}label,.tag{font-size:12px;text-transform:uppercase;letter-spacing:.11em;font-weight:750;color:#116654}header .tag{color:#89ecd0;margin-bottom:12px}a{color:#1453af;text-underline-offset:3px}small{display:block;color:#506680;font-size:13px}nav{display:flex;gap:16px;flex-wrap:wrap;margin:18px 0}table{border-collapse:collapse;width:100%;font-size:14px}td,th{text-align:left;vertical-align:top;padding:12px 10px;border-bottom:1px solid #dde5ef;min-width:82px}th{background:#eaf1fb}td:first-child{font-weight:600}tr:last-child td{border:0}.scroll{overflow:auto;margin:16px 0}figure{margin:0;flex:1;min-width:0}img{width:100%;border-radius:13px;border:1px solid #dde3ea}figcaption{font-size:13px;font-weight:600}.row{display:flex;gap:15px;flex-wrap:wrap}article{flex:1;min-width:220px;background:#f0f5fc;border-radius:12px;padding:17px}article b{display:block;font-size:30px}summary{cursor:pointer;color:#164c95;font-weight:bold;margin-top:16px}code{overflow-wrap:anywhere;background:#eff3f8;padding:2px 4px;font-size:.9em}li{margin:9px 0}.lead{background:#ecf9f4;border-left:4px solid #26a37d;padding:14px 18px;margin:16px 0}
@media(max-width:650px){.row figure{flex:0 1 45%}td{min-width:115px}main{padding:10px}header p{font-size:17px}}@media print{body{background:white;font-size:10pt}main{padding:0}section,header{padding:12px}nav{display:none}tr,figure,h2,h3{break-inside:avoid}h2,h3{break-after:avoid}.scroll{overflow:visible}td,th{font-size:9pt;padding:5px;min-width:0}*{print-color-adjust:exact}}
</style><main>'''
content+=f'''<header><div class="tag">Live audit &nbsp; / &nbsp; 27 December 2026 &nbsp; / &nbsp; India</div><h1>GDG Noida</h1><p>Make the event calendar dependable, then make it easier to find. The only event labeled upcoming was already eight days past its advertised date.</p><p><b>43</b> distinct page paths &nbsp; · &nbsp; <b>34</b> events &nbsp; · &nbsp; <b>18</b> Lighthouse runs</p></header>
<nav><a href="#fix">Priority fixes</a><a href="#speed">Performance</a><a href="#answers">SEO, AEO &amp; GEO</a><a href="#checks">Verification</a></nav>
<section><h2>What a visitor sees</h2><p>The {home} feature, {hub} directory and {detail} event page all described 19 December 2026 as upcoming. The detail page already has a useful agenda, six named presenters and a map, yet its speaker summary says N/A. The membership link led successfully to {comm}.</p>
<div class="row">'''+shot('nd-data-and-ai-nexus-8-0','Nexus event · stale status')+shot('nd-events','Events · same stale status')+shot('nojs-events','Events · JavaScript off')+shot('noida/evidence/1-mobile','Home · after loading')+'''</div>
<p><small>Anonymous Chrome mobile captures, 390 × 844. The disabled-JavaScript capture shows the visual state during the check. Initial directory HTML also contained zero event links.</small></p></section>'''
content+=f'''<section id="fix"><div class="tag">01 &nbsp; / &nbsp; Delivery plan</div><h2>What to fix first</h2>
<h3>1 &nbsp; Correct the event status everywhere</h3><label>High · Editorial and engineering · Small to medium</label>
<p>Confirm whether Nexus took place, changed date or was cancelled. The {google} uses “Data &amp; GenAI Nexus 8.0”, as does the poster, while the website heading uses “Data and AI Nexus 8.0”. The agenda ends at 16:00 and the external listing gives 17:30 IST. They could describe different milestones. Label each time explicitly after confirming with the organizer.</p>
<p>Use one event record for the card, archive, detail, metadata and external publishing workflow. Derive upcoming, live and past from timezone-aware timestamps in Asia/Kolkata. Give cancellation and rescheduling precedence. Invalidate cached output at transitions. Home returned an Age header of 734,000 seconds, while the detail returned zero, so inspect both the record and cache policy.</p>
<div class="lead"><b>Acceptance test</b> &nbsp; Simulate the minute before and after the end time. All three surfaces switch together. With no future event, show “No upcoming events are listed. Join GDG Noida on Commudle for announcements.” Keep the past agenda accessible.</div>
<h3>2 &nbsp; Make every archive year reachable through links</h3><label>High · Frontend and publishing · Medium</label>
<p>The initial directory and five year-specific HTML responses contained no event links. Interactive buttons exposed four events in 2022, six in 2023, ten in 2024, six in 2025 and eight in 2026. Direct event pages already deliver substantive text. JavaScript-capable search systems can find some of this material. A branded search sample surfaced both the directory and Nexus.</p>
<p>Render year navigation as real <code>&lt;a href&gt;</code> links. Serve that year’s event cards in the HTML response and enhance them with JavaScript. Link each card to the clean detail URL. Publish a sitemap of preferred public pages. Both {a(base+'/sitemap.xml','sitemap.xml')} and {a(base+'/robots.txt','robots.txt')} returned 404 twice. A missing robots file leaves crawling unrestricted at the file level. If publishing one, reference the sitemap and preserve the chapter’s chosen crawler policy. {a(docs+'crawling-indexing/links-crawlable','Google link guidance')} · {a(docs+'crawling-indexing/sitemaps/overview','Sitemaps')} · {a(docs+'crawling-indexing/robots/robots_txt','Robots handling')}</p>
<p><b>Verify</b> &nbsp; Follow links starting at home with scripts off. Reach all 34 detail pages, and compare them with the sitemap. Keep older year listings distinct where the content differs.</p>
<h3>3 &nbsp; Repair eight footer destinations</h3><label>High · Web and content owners · Small</label>
<p>Home has no matching targets for <code>#contact</code>, <code>#brochure</code>, <code>#articles</code>, <code>#blogs</code>, <code>#faqs</code>, <code>#privacy</code>, <code>#terms</code> or <code>#cookies</code>. Desktop clicks on Contact, FAQs, Privacy, Terms and Cookies stayed at the same scroll position and opened no dialog. About moved to its section. {a(base+'/community-guidelines','Community Guidelines')} returned 200.</p>
<p>Route contact and policy links to approved pages, make cookie preferences a working button if applicable, and hide unpublished resources. Verify all eight by keyboard on home and from an event page, including focus placement and Back navigation.</p>
<h3>4 &nbsp; Give each page its own search and sharing identity</h3><label>High · Shared layout and page templates · Medium</label>
<p>42 of 43 clean paths reused the title “GDG Noida” and one generic description. Only Guidelines had distinct copy. On all 34 event pairs the clean and year-qualified versions returned 200 with identical normalized main text. Neither version included an HTML canonical. Each repeated the homepage as its Open Graph URL twice. Guidelines had two conflicting Open Graph URLs.</p>
<p>Generate a unique title, description, absolute canonical, social URL and relevant preview image per template. Remove the second global Open Graph block. Point both versions of an event to the clean detail URL. Keep year context on the return link. Verify in initial and rendered HTML, then inspect selected canonicals in Search Console. {a(docs+'crawling-indexing/consolidate-duplicate-urls','Canonical guidance')} · {a(docs+'appearance/title-link','Title guidance')}</p>
</section>'''
content+=f'''<section id="speed"><div class="tag">02 &nbsp; / &nbsp; Performance and accessibility</div><h2>Start with the full-screen loader</h2>
<p>All six mobile homepage runs identified the loader logo as the largest contentful paint (LCP) element. All six took longer than 4.5 seconds. With JavaScript disabled, the opening screen stayed dark during the check, even though the response contained text.</p>
{tbl('Page|Runs|LCP (s)|FCP (s)|TBT (ms)|CLS|Speed / 100',lab)}
<small>Median above range. Lighthouse 13.9.1, Chrome 159, cold simulated mobile and desktop, 27 Dec 2026. FCP measures first contentful paint, TBT measures total blocking time, and CLS measures layout shifts. Speed is the Lighthouse performance score. No real-user percentile or INP assessment.</small>
<p><b>Variation matters.</b> Nexus mobile blocking time fell from a median of 1,273 ms in the first batch to 30 ms in the sequential repeat. The first batch included a 10.76 s outlier while other audit work was running. Profile on a phone before committing to a JavaScript rewrite. The event cover was the largest element on Nexus.</p>
<ol><li>Show the main headline and Join link immediately. Remove the overlay or confine the animation to a small decorative mark. Respect reduced motion and keep content visible if scripts fail. In one home trace, the logo took about 73 ms to transfer and then waited 1.83 s to paint. That trace breakdown uses observed timing, separate from simulated LCP.</li>
<li>Remove or correct the two broken Product Sans font references on home. Use a licensed source and a system fallback. Check network logs for zero font 404s. Delay nonessential carousels and gallery work until needed.</li>
<li>Address the loader’s low contrast, restore a descriptive H1 on {a(base+'/teams','Teams')}, and check the heading levels under the event overview. Home had 46 image elements missing at least one HTML dimension. Check reserved space first, given the stable lab CLS.</li></ol>
<p><b>Retest</b> &nbsp; Repeat six mobile and three desktop runs on the same URLs. Confirm meaningful content is visible before animation, check the new LCP element and target 2.5 s or less. Check field p75 separately when available. {a('https://web.dev/articles/lcp','LCP definition and threshold')}</p></section>
<section id="answers"><div class="tag">03 &nbsp; / &nbsp; SEO, AEO and GEO</div><h2>Make the chapter easy to describe accurately</h2>
<p>The home H1 extracts as “ThinkBuildGrow”. Keep the slogan visually and add the chapter’s full name and activities in plain text. The {chapter} and {comm} reflect different networks. Label any member count by platform and date, and avoid combining them. Use a stable chapter URL and list venues per event.</p>
<div class="lead"><b>Proposed homepage title</b><br>GDG Noida | Developer Meetups, Workshops &amp; DevFest<br><br><b>Opening copy</b><br>Google Developer Groups Noida (GDG Noida) brings developers, designers and students together for tech meetups, workshops and DevFest in Noida and the Delhi NCR region. Browse events by year or join us on Commudle for updates.</div>
<p><b>Example event title after name confirmation</b><br>Data &amp; GenAI Nexus 8.0 | 19 Dec 2026 | GDG Noida</p>
<p><b>Suggested event description</b><br>Explore the 19 December agenda at Paytm Office, Noida, including sessions on AI agents, open models and confidential computing.</p>
<h3>Answers to add at the point of decision</h3><small>These questions are inferred from the site. Search demand was not measured.</small>
{tbl('Visitor question|What exists|Recommended placement and answer',[
['When is the next meetup?','An expired date appears under Upcoming.','Home and Events · Show the next confirmed date, time, IST, venue and registration status. Use the empty state above between announcements.'],
['How do I join?','Join opens Commudle.','Hero · “Open GDG Noida on Commudle and select Join.” Explain event registration separately.'],
['Can students attend? Is it free?','The external Nexus page mentions students. Rules can differ by event.','Event header · State confirmed eligibility, cost, selection method, deadline and accessibility contact. Do not generalize one event’s policy.'],
['Where and when should I arrive?','Date, map and agenda provided.','Above agenda · Add full venue address, IST check-in and end time, with organizer-approved entry instructions.'],
['What did I miss?','Sessions and speakers are already listed.','Past event · Publish a dated recap, key takeaways, approved slides and recordings. Link to each session by heading.'],
['How can I sponsor or speak?','Sponsor testimonials and speaker profiles, missing Contact target.','About and footer · Add the organizer’s verified enquiry channel and any current proposal process.']])}
<h3>Structured data and citation evidence</h3>
<p>No JSON-LD, Microdata or RDFa appeared in the 43 clean HTML responses or ten paired browser samples. Add Organization on home with the verified name, URL, logo and matching profiles. Connect it as organizer on eligible single-event pages using Event with the visible name, date and time with offset, Place and address. Include confirmed offers only when relevant. Use the same record for visible and machine-readable facts. {a(docs+'appearance/structured-data/event','Google Event documentation')}</p>
<p>Validate a future event with the {a('https://search.google.com/test/rich-results','Rich Results Test')}. Keep archives historical. A clear public record can help systems quote the right facts. AI mentions, citations and search features remain unmeasured. {a(docs+'appearance/ai-features','Google guidance on AI search')}</p>
</section>'''
content+=f'''<section id="checks"><div class="tag">04 &nbsp; / &nbsp; Evidence and verification</div><h2>What was checked</h2>
<p>Public website only. No forms submitted, no signups and no production edits. All changes in this report are proposals. No verified access to Search Console, analytics, field performance, source code, CDN configuration, logs or AI referral data.</p>
{tbl('Inventory|HTTP results|Browser coverage',[
['Clean paths','43 of 43 returned 200. Home, directory, teams, guidelines, five volunteer pages and 34 events.','10 checked on phone and desktop. The remaining 33 event paths were checked in HTML only.'],
['Year variants','34 detail variants and five archive variants returned 200.','All five years selected interactively. Detail comparisons used initial HTML.'],
['Discovery and delivery','robots.txt and sitemap.xml each returned 404 twice. /events/ redirected by 308 to /events.','Home, directory and Nexus separately checked without JavaScript.'],
['Performance','Two URLs, 18 completed runs.','6 mobile and 3 desktop per URL. No CrUX API credentials.']])}
<p>The initial crawler skipped URLs with query strings. The supplemental review followed all five archive years and compared the event URLs directly. This is the public inventory found through these routes. A CMS export could reveal additional pages.</p>
<h3>Release checks</h3><ol><li><b>Before publishing</b> &nbsp; Test end dates, cancellations and empty schedules. Check clean and filtered versions of Nexus, a prior DevFest and Guidelines as a control. Assert one preferred URL, correct social tags, real year links and working footer targets.</li><li><b>On deployment</b> &nbsp; Repeat the crawl and performance sample. Check mobile screenshots, links and visible text with JavaScript on and off. Confirm the archive still exposes all historical events.</li><li><b>After recrawl</b> &nbsp; Inspect the sitemap, selected canonicals, event enhancements and indexing for representative dates. Compare equivalent 28-day windows for organic event visits, outbound Join clicks and available field metrics. Account for event seasonality and registration launches. Repeat the same visitor questions by language and platform, recording source URLs and factual errors separately.</li></ol>
<details><summary>Coverage register · {len(checks)} checks</summary><p>{' &nbsp; · &nbsp; '.join(str(n)+' '+k for k,n in counts.items())}</p>
<p>Review means a partial check or opportunity. Multiple checks can describe the same underlying issue. These counts are not a site score.</p>
{tbl('ID|Status|Check|Evidence',[[c['id'],c['status'],html.escape(c['action']),html.escape(c['evidence'][0])] for c in checks])}</details></section></main></html>'''
out=Path('outputs')
(out/'GDG-Noida-audit.html').write_text(content)
with zipfile.ZipFile(out/'GDG-Noida-evidence.zip','w',zipfile.ZIP_DEFLATED) as z:
 for file in folder.iterdir():z.write(file,file.name)
 for pic in ['nd-data-and-ai-nexus-8-0','nd-events','nojs-home','nojs-events','noida/evidence/1-mobile','noida/evidence/1-desktop','noida/evidence/1-mobile-initial']:
  z.write('work/'+pic+'.png','captures/'+Path(pic).name+'.png')
assert len(rows)==18 and len(checks)==123
