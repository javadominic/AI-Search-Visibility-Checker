from pathlib import Path
import json,collections,csv,zipfile,statistics,html,base64
def read(f):return json.loads(Path(f).read_text())
checks=read('work/noida/coverage.json')
results={}
def mark(ids,status,note):
 for i in ids.split():
  for c in checks:
   if c['id']==i or c['id'][:-2]==i:results[c['id']]=(status,note)
mark('NET01 NET03 NET05','pass','HTTPS home served 200 directly. All 43 clean page paths returned 200 without a challenge. The event directory with trailing slash redirected once by 308.')
mark('NET02 NET04 NET06 PERF03','review','Directory slash normalization confirmed. Two missing files gave real 404 responses. No systematic host or retired route matrix. Brotli HTML, with Age 734000 on home and zero on Nexus. Investigate refresh behavior across templates.')
mark('NET07 MAP05 PAGE06 INT SHOP APP MOVE PUB','inapplicable','No corresponding document, translated site, shop, software docs, editorial feed, forum, watch page or migration in the sampled journeys.')
mark('IDX01 GEO05','pass','Two robots.txt requests returned 404. No file-level block observed for Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot or PerplexityBot. No claim of actual fetches.')
mark('GEO06','review','No rules for GPTBot, ClaudeBot or Google-Extended. Decide training policy separately. User-initiated fetching was not tested.')
mark('IDX02 DOM03','fail','Font responses returned 404 on both devices. Rendering succeeded with fallback fonts. See performance section.')
mark('IDX03 IDX04 IDX05','review','Public HTML returned 200. No noindex observed on clean routes or event variants. Confirm volunteer indexing preferences and actual search-engine status separately.')
mark('IDX06 IDX08 LINK08','fail','All 34 events have two identical main-text versions with no HTML canonical and divergent internal links. Consolidate the detail URLs and keep year navigation on the directory.')
mark('IDX07','inapplicable','No declared HTML canonical targets to follow in this sample.')
mark('MAP01 MAP03 MAP04','review','No declaration found. Standard sitemap.xml returned 404 twice. A sitemap is useful given limited archive links. Other locations and submissions unknown.')
mark('MAP02','inapplicable','No public XML file located at the default path to measure.')
mark('LINK01 LINK02 LINK03','review','10 clean URLs reached by initial crawl. All five year states exposed 34 event paths including 33 others. Homepage links directly to Nexus. No owner inventory to determine orphans.')
mark('LINK04 CONTENT08 DOM04','fail','Eight home footer fragments have no target. Click tests on five left desktop at the footer, while About moved correctly. Guidelines loaded directly.')
mark('LINK05','review','Join points to the GDG Noida community on Commudle. Public destination loaded with Join control. No signup or complete outbound link validation.')
mark('LINK06 CONTENT05','review','Back to all events and agenda navigation exist. Add specific links to the event listing, relevant recaps and membership guidance.')
mark('LINK07 DOM02 DOM05','fail','Zero event detail links in initial archive HTML across the default and five year variants. In a browser the five selections yielded 34 distinct event paths.')
mark('DOM01 DOM06 DOM07','pass','Compared initial and hydrated titles, markup and phone versus desktop on 10 paths. Titles were stable, documents collected completely and both devices showed the directory after JavaScript. See separate metadata defects.')
mark('DOM08 PERF09','fail','Phone and desktop initially show a full-screen loader on home. Without JS the first view is obscured. Contrast warning during animation. No horizontal overflow on the 10 paired renders.')
mark('DOM09 PAGE04 AGENT02','review','Teams lacks an H1, the home slogan reads ThinkBuildGrow in extracted HTML, and Lighthouse flags event heading order. Check keyboard and screen reader focus after revisions.')
mark('PAGE01 PAGE02 PAGE03','fail','42 of 43 clean pages shared the same title and description. Every event used the home OG URL twice. Guidelines included conflicting OG URLs.')
mark('PAGE05 PAGE07 PERF08','review','Homepage uses responsive images. 46 of 86 image elements lacked at least one HTML dimension. Verify CSS sizing before changing them. The Nexus cover loads eagerly. Broken font requests need removal.')
mark('CONTENT01 CONTENT02 CONTENT03 AEO08','review','Branded search sample surfaced the home, archive, event detail and Google chapter listing. One snippet repeated the stale status. No controlled ranking, locale, question panel or cannibalization data.')
mark('CONTENT04','review','All 34 event variant pairs had equal normalized main text. No basis to merge distinct events.')
mark('CONTENT06 CONTENT07 CONTENT10 CONTENT11 GEO03 GEO04','review','Team and speaker evidence exists. Preserve source dates, publish recaps, explain counts and suppress empty statistics. No blanket quality or policy verdict.')
mark('CONTENT09 AEO03 GEO02','fail','Dec 19 still upcoming on three surfaces on Dec 27. Poster and external listing use GenAI, H1 uses AI. Confirm final naming and distinguish session end from venue close.')
mark('AEO01 AEO02 AEO04 AEO05 AEO06 AEO07','review','Inferred visitor questions and current answers appear in the report. Join link works. Improve chapter definition, availability, participation rules and descriptive agenda links.')
mark('GEO01 GEO09 LOCAL01 LOCAL03','review','Compared Google chapter and Commudle to the chapter website. Network-specific counts and changing venues need attribution. No fixed storefront inferred.')
mark('DATA01','pass','Inventory complete for the samples. No JSON-LD, Microdata or RDFa found on 43 clean pages or in 10 paired browser samples.')
mark('DATA02 DATA04 DATA05 DATA06','review','Opportunity to add a linked chapter entity and event-specific facts. Reconcile title, status and location first. No requirement for special AI schema.')
mark('DATA03','inapplicable','No detected structured data to validate. Test new implementation with the Rich Results Test.')
mark('PERF02','pass','18 lab navigations on two templates. Browser version, medians, ranges and repeat details in report and CSV.')
mark('PERF04 PERF07','review','Home loader logo dominates LCP. Event cover is the detail LCP. Review delayed paint and script work against repeat runs before changing bundles.')
mark('PERF06','pass','Initial 12 lab navigations reported CLS 0. Later interactions and real-user shifts remain unknown.')
mark('MEASURE07 VERIFY01 VERIFY02','review','Baseline and repeat public checks captured. No source, deployment or post-release comparison. Use the release checklist in the report.')
mark('IDX09 MAP06 LINK09 GEO07 GEO08 GEO10 GEO11 GEO12 DATA07 LOCAL02 MEASURE01 MEASURE02 MEASURE03 MEASURE04 MEASURE05 MEASURE06','unmeasured','Needs owner property access, provider observations, search or analytics exports, crawl logs or listing data. No authenticated results inferred.')
mark('PERF01 PERF05','unmeasured','No CrUX key, real-user measurements or instrumented interaction trace. TBT is a lab diagnostic.')
mark('AGENT01 AGENT03','unmeasured','No dedicated agent endpoint, Markdown negotiation or WebMCP tests in this review.')
for c in checks:
 state,note=results[c['id']]
 c.update(status=state,evidence=[note])
counts=collections.Counter(c['status'] for c in checks)
print(len(checks),counts)
folder=Path('work/ndbundle')
folder.mkdir(exist_ok=True)
(folder/'coverage.json').write_text(json.dumps(checks,indent=2,ensure_ascii=False))
data=read('work/noida/audit.json')
extra=read('work/ndcheck.json')
clean={p['path']:p['raw'] for p in data['pages']}
clean.update({p['path']:p for p in extra if p['status']==200 and '?' not in p['path']})
assert len(clean)==43
assert sum(v['titles']==['GDG Noida'] for v in clean.values())==42
print(collections.Counter(str(v['descriptions']) for v in clean.values()))
assert not any(v['types'] or v['microdata'] or v['rdfa'] or v['canonicals'] for v in clean.values())
for page in data['pages']:
 for device in ['mobile','desktop']:
  p=page[device]['facts']
  assert not (p['types'] or p['microdata'] or p['rdfa'] or p['canonicals'])
with (folder/'pages.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['Path (volunteers anonymized)','HTTP','Browser pair','Title','Description','Canonical','OG URLs','Schema types','Year variant HTTP','Main text matches year variant'])
 for i,(url,p) in enumerate(clean.items(),1):
  variant=next((v for v in extra if v['path'].startswith(url+'?year=') and url.startswith('/events/')),None)
  w.writerow([url if not url.startswith('/volunteer/') else '/volunteer/[profile-'+str(i-5)+']',200,i<=10,*[' | '.join(t) for t in [p['titles'],p['descriptions'],p['canonicals'],p['openGraph']['url'],p['types']]],variant['status'] if variant else '',p['hash']==variant['hash'] if variant else ''])
