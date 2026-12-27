from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor as col
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
import json
for name,ttf in [('R','Arial'),('B','Arial Bold'),('D','Trebuchet MS Bold')]:
 pm.registerFont(TTFont(name,'/System/Library/Fonts/Supplemental/'+ttf+'.ttf'))
W,H=A4
dest='outputs/Arviq-Repair-and-Verification-Guide.pdf'
c=Canvas(dest,pagesize=A4,pageCompression=1)
c.setTitle('Arviq Digital Solution | Repair and verification guide')
c.setAuthor('Search visibility audit')
navy='#102F34';green='#07665C';mint='#E5F4ED';ink='#16373B';muted='#475F65';line='#C7D7D3';white='#FFFFFF';lime='#D7F598';gray='#F1F5F4';darkred='#9D3725';amber='#92530C'
L=39;R=W-L;A=R-L
base='https://www.arviqdigitalsolution.live'
def box(x,t,w,h,color,r=0):
 c.setFillColor(col(color));c.roundRect(x,H-t-h,w,h,r,fill=1,stroke=0)
def rule(x,t,end,cl=line):
 c.setStrokeColor(col(cl));c.setLineWidth(.65);c.line(x,H-t,end,H-t)
def text(x,t,s,sz=10,font='R',cl=ink,rt=False):
 c.setFillColor(col(cl));c.setFont(font,sz)
 if rt:c.drawRightString(x,H-t-sz,s)
 else:c.drawString(x,H-t-sz,s)
def para(x,t,s,w,sz=10.8,lh=14.5,cl=ink,font='R'):
 for a in simpleSplit(s,font,sz,w):
  text(x,t,a,sz,font,cl);t+=lh
 return t
def link(x,t,s,url,sz=10,font='B',color=green):
 text(x,t,s,sz,font,color);w=pm.stringWidth(s,font,sz)
 rule(x,t+sz+2,x+w,color)
 rect=(x,H-t-sz-4,x+w,H-t+2)
 if url.startswith('pg'):c.linkRect(s,url,rect,relative=0,thickness=0)
 else:c.linkURL(url,rect,relative=0,thickness=0)
def start(n,title,sub,section='REPAIR NOTES'):
 global num
 num=n
 c.bookmarkPage('pg'+str(n));c.addOutlineEntry(title,'pg'+str(n))
 box(0,0,W,5,green)
 box(L,26,12,12,green,2);box(L+4,30,4,4,lime)
 text(L+20,24,'ARVIQ  /  DIGITAL SOLUTION',10,'B',navy)
 text(R,25,section,9,'B',green,True)
 rule(L,50,R)
 text(L,64,title,26,'D',navy)
 y=para(L,105,sub,A,11.2,15,muted)
 assert y<139,(title,y)
def end():
 rule(L,796,R)
 link(L,805,'www.arviqdigitalsolution.live',base+'/',9)
 if num>1:link(241,805,'Contents','pg1',9)
 if num<10:link(324,805,'Sign-off','pg10',9)
 text(R,805,'27 DEC 2026     /     %02d   of   10'%num,9,'B',muted,True)
 c.showPage()
def note(t,head,body,height=77):
 box(L,t,A,height,mint,6)
 text(L+13,t+10,head,10,'B',green)
 e=para(L+13,t+27,body,A-26,10.4,13.5)
 assert e<=t+height-3,(head,e,t+height)
def issue(t,num,title,obs,fix,check,limit=183):
 p='HIGH' if num<=7 else 'MEDIUM' if num<=17 else 'LOW'
 color=darkred if num<=7 else amber if num<=17 else muted
 rule(L,t,R)
 text(L,t+11,'%02d'%num,16,'D',green)
 text(L+32,t+11,title,15,'D',navy)
 text(R,t+14,p,9,'B',color,True)
 y=t+39
 for h,s in [('Issue',obs),('Fix',fix),('Pass if',check)]:
  text(L,y+1,h,10,'B',green if h=='Pass if' else muted)
  y=para(L+51,y,s,A-51,10.75,14.1)+5
 print(num,round(y-t,1),limit)
 assert y-t<=limit,(num,y-t)
def trio(n,title,sub,items,extra):
 start(n,title,sub)
 for k,item in enumerate(items):issue(147+183*k,*item)
 note(702,*extra,78);end()
def field(n,x,y,w,h,desc,sz=10,chars=30,multi=False):
 c.acroForm.textfield(name=n,tooltip=desc,x=x,y=H-y-h,width=w,height=h,fontName='Helvetica',fontSize=sz,textColor=col(navy),fillColor=col('#F0F6F5'),borderColor=col('#B7CFCA'),borderWidth=.6,forceBorder=True,maxlen=chars,fieldFlags='multiline' if multi else '')
def check(n,x,y,desc):
 c.acroForm.checkbox(name=n,tooltip=desc,x=x,y=H-y-13,size=13,fillColor=col(white),borderColor=col(green),borderWidth=.9,textColor=col(green),checked=False,buttonStyle='check',fieldFlags='')
start(1,'Repair and verification guide','Arviq Digital Solution  /  Search visibility, mobile usability and content quality','AUDIT BASELINE     /     27 DEC 2026')
box(L,144,A,148,navy,9)
text(L+18,161,'FIRST RELEASE',9.5,'B',lime)
text(L+18,183,'Restore the Terms link and mobile zoom.',22,'D',white)
para(L+18,222,'Fourteen pages linked to a missing document. All 15 working pages restricted zoom. Repair the shared footer and viewport first, then make the homepage offer and performance claims easier to verify.',A-37,11.8,16.4,white)
for x,v,s in [(L,'15','sitemap pages'),(L+133,'18','Lighthouse runs'),(L+264,'19','action items'),(L+395,'7','high priority')]:
 text(x,309,v,24,'D',green);text(x,342,s,10.2,'B',muted)
rule(L,371,R)
text(L,385,'How to use this guide',17,'D')
para(L,413,'Save a fresh copy for each release. Reproduce each issue on the current site, test the fix on preview, then check production. Use the same issue numbers on page 10 to record the result and evidence. An unchecked item remains open.',A,10.9,15)
for k,(n,s,d) in enumerate([(2,'Shared controls','Terms, zoom and headings'),(3,'Homepage and enquiries','Offer, project links and audit scope'),(4,'Claims and answers','AI citations, benchmarks and bounce rate'),(5,'Evidence and trust','Rankings, sources and client work'),(6,'Page templates','Social previews, titles and image space'),(7,'Mobile first visit','Loader captures and speed promises'),(8,'Performance tests','Lab baseline, stylesheets and logo'),(9,'URL test sheet','All 16 paths and regression checks'),(10,'Release sign-off','Fillable checklist and evidence log')]):
 y=474+k*26;rule(L,y,R)
 text(L,y+6,'%02d'%n,10,'B',muted);link(L+31,y+5,s,'pg'+str(n),10.45);text(L+218,y+5,d,10.4)
note(718,'Baseline only','Three live passes were recorded on 27 December 2026. No production changes were made. The audit did not measure actual rankings, AI citations or real-user performance.',66)
end()
trio(2,'Shared controls and navigation','Developer and site owner  /  Apply shared changes once, then check every affected route.',[
(1,'Restore Terms & Conditions','The footer on 14 pages pointed to /terms. Three checks returned HTTP 404, so visitors could not read the terms.','Publish the approved document at /terms or change the shared footer to its approved location. Keep the separate privacy link. Do not send visitors to a generic homepage.','Every referring page leads to the correct document with a final HTTP 200. Open it on a phone and confirm the heading and text. Record the final URL.'),
(2,'Allow pinch zoom','All 15 working pages set maximum-scale=1 and user-scalable=no. Visitors who need larger text may be unable to zoom.','Edit the shared viewport settings. Remove both restrictions. Keep width=device-width, initial-scale=1, viewport-fit=cover. If using Next.js, check its viewport export and any manually inserted meta tag.','All 15 pages have one effective viewport without either restriction. On a phone, zoom to 200% and confirm menu and contact controls remain usable.'),
(19,'Correct skipped heading levels','The home timeline jumps from a section H2 to the H4 “01. ARCHITECT”. This makes the page outline harder to follow with assistive technology.','Give each direct timeline step an H3 under its H2. Keep the visual style in CSS. Check the remaining sections in the browser accessibility tree.','The heading outline reflects the actual sections and steps. Repeat the Lighthouse heading-order test and navigate the steps with a screen reader.')],
('What was tested offline','Removing the viewport restrictions cleared all 15 warnings on saved HTML copies. Check the deployed output separately. A successful local edit is only the first test.'))
trio(3,'Homepage and enquiries','Content lead and designer  /  Help a first-time visitor understand the offer and next step.',[
(3,'Name the service in the main heading','The homepage H1 reads “DOMINATE”. A rotating label carries the offer, so the service depends on what is visible at a particular moment.','Make the service and audience permanent text in the H1. Keep the slogan as optional decoration. Suggested wording is “Web design, SEO and AI search services for Indian businesses”.','View source, inspect the rendered H1 and pause animations on mobile. Each view still tells the visitor what Arviq offers and whom it serves.'),
(7,'Match the project link to its destination','The homepage promises 19+ success stories. The destination presents three featured projects. A launch count does not establish that many published stories.','Use “See selected projects” for the existing section. Alternatively, link to a complete collection with at least 19 documented stories. Separate the verified launch count from the link.','Following the link by touch and keyboard reaches the promised work. Count the accessible stories and compare the result with the label.'),
(16,'Explain the free audit before contact','The offer needs a clearer description of what the buyer receives. This is a content opportunity, especially beside the WhatsApp button.','Confirm the scope with the delivery team. State required inputs, what is reviewed, the output, exclusions, typical turnaround and any conditions. Link a redacted example.','A visitor can identify the deliverable, timing and required inputs before opening WhatsApp. The sample matches what the team actually delivers.')],
('Suggested copy to complete before publication','“Send us your website URL. We review [confirmed scope] and return [deliverable] within [turnaround]. The free review excludes [limits].” Replace every bracketed item first.'))
trio(4,'Claims and direct answers','Content lead  /  Revise visible copy and structured FAQ answers together. Keep a record of the evidence behind each measurable statement.',[
(4,'Remove guarantees of AI citations','The home FAQ says GEO ensures a brand will be cited and recommended. The agency benchmark also promises AI visibility. These outcomes depend on external systems.','Describe the work Arviq controls. Update the FAQ, benchmark verdict, service copy and corresponding JSON-LD. Use the draft answer below wherever the question is asked.','Search page text and source for “ensures”, “guarantees” and “recommended”. Each remaining claim is qualified. The visible and structured answers agree.'),
(11,'Separate editorial preferences from requirements','The SEO service table lists 40-60 words for answers and different speed thresholds for SEO, AEO and GEO. Readers may treat these as platform requirements.','Label any retained length or timing as an internal target. Explain SEO through discovery, AEO through clear answers and GEO through verifiable facts and sources. Name the measurement used for each.','The table and FAQ distinguish team targets from published guidance. No fixed length or speed is presented as a condition for a citation.'),
(17,'Replace the zero-bounce promise','The About page says that fast loading ensures zero bounce. Speed alone cannot establish how every visitor will engage.','Replace the claim with “We improve mobile load times and measure how visitors engage with each page.” Use this wording only if engagement is measured. Otherwise state the speed work alone.','The About page and related copy contain no unconditional bounce guarantee. Any published result has a defined metric, page, time period and source.')],
('Draft FAQ answer  /  Can Arviq guarantee a recommendation?','“No. We can improve how clearly your pages explain your services and support claims with sources. Each search or AI system independently chooses which pages to cite.”'))
trio(5,'Evidence and trust','Editorial lead and account team  /  Let readers distinguish original research, commercial interests and independently supported facts.',[
(5,'Disclose the agency comparison method','The Insights agency comparison calls itself independent, ranks its publisher first and makes an unsupported 85% claim. The service page also calls the comparison independent.','Identify Arviq as publisher and participant above the ranking. Update referring copy. Publish the sample, dates, inclusion criteria, scoring and sources. Source the 85% or remove it.','A reviewer can reproduce the order from the published criteria. If evidence is unavailable, publish an unranked guide instead. Check the headline, snippet and service link.'),
(6,'Support factual claims in all six articles','No external links appeared in the extracted article bodies. Readers cannot follow original evidence for the technical rules and statistics cited there.','Review each guide listed on page 9. Link material claims to the relevant primary documentation or dated study next to the claim. For original work, describe the method and limitations.','Open each reference and verify it supports the nearby statement, including sample and date. Remove unsupported claims. Record the review date for each article.'),
(12,'Document actual outcomes in a case study','The project gallery shows selected work. Buyers need a way to judge what changed and how the team measured it.','With permission, publish a dated example with the initial problem, intervention, measurement source, comparable before and after periods, and limitations. Link it from the service and project pages.','A reviewer can trace the result to retained evidence. The public example contains no private client data. If approval is missing, leave this item open.')],
('Disclosure example','“Arviq Digital Solution prepared this comparison and is included in it. We assessed the agencies using the criteria below.” Add the actual evidence and review date immediately after it.'))
trio(6,'Page titles, previews and images','Frontend developer  /  Check the HTML returned by the server, the rendered document and the final shared preview.',[
(8,'Provide an image for large social cards','Fourteen pages request a large social card without an og:image. Privacy is the only page using the smaller summary card in this sample.','Set an absolute HTTPS image URL, alt text and matching Twitter card image. Add a shared brand fallback, then override it on services and articles. Use a shareable image such as 1200 x 630 pixels.','All 14 large cards have an image available without sign-in. Each image returns 200 with an image content type. Refresh the share preview on a service and an article.'),
(9,'Remove repeated branding from six titles','The Insights index and AEO vs GEO guide repeat the full brand. Four other guides include both “Arviq” and “Arviq Digital Solution”. See the T flags on page 9.','Set one brand suffix in the shared title template. Pass only the unique topic from the page. Example title is “AEO vs. GEO vs. SEO | Arviq Digital Solution”.','All six titles contain one brand suffix. Initial HTML and the title shown after JavaScript runs agree. Recheck the other pages for duplicates after the template change.'),
(14,'Check reserved space for four images','The AI search hero and three project images use Next.js fill mode without intrinsic HTML dimensions. Measured layout shift was zero, so this is a check before changing code.','Inspect the hero, DHAVG Foundation, Premium Rentals and New Green Leaf containers. Keep stable wrappers. If a wrapper collapses, give its positioned parent an aspect ratio or fixed block size.','On a throttled connection, each box occupies the same space before and after the image loads. Capture a performance trace with no shift attributed to those images.')],
('What was tested offline','The six revised titles cleared the duplicate-brand checks on local copies. Verify the production title template and confirm the unchanged agency comparison page still has one brand suffix.'))
start(7,'The first mobile visit','Frontend developer and content lead  /  Compare what the browser paints with the point when a visitor can actually see and use the contact button.')
for k,fn in enumerate(['-initial','']):
 x=L+k*138
 c.drawImage('work/arviq-recheck/evidence/1-mobile'+fn+'.png',x,H-414,width=122,height=264,mask='auto')
 text(x,421,['01   Opening screen','02   Four seconds later'][k],9,'B',muted)
x=L+278
text(x,153,'What the captures show',15,'D')
y=para(x,183,'At 1.72 seconds into one mobile visit, the logo covered the screen. The headline and actions were visible in a second capture four seconds later.',A-278,11,15)
y=para(x,y+13,'These images show two moments in one visit. They do not establish the exact time the overlay disappeared.',A-278,11,15)
y=para(x,y+13,'Record a fresh visit with an empty cache. Capture the first frame where a visitor can both see and activate the main link.',A-278,11,15)
assert y<438
issue(452,10,'Remove the full-screen loading barrier','The CurtainLoader overlay hid the main offer while page content was already available to the browser.','Render the heading and primary link immediately. Move the logo animation into a small decorative area. Respect reduced motion and avoid intercepting clicks or keyboard focus.','The offer and link are available without waiting for an intro. Test cold loads with slow or disabled scripts, keyboard navigation and reduced motion.')
issue(626,13,'Qualify the two-second speed claim','The homepage FAQ promises an under-two-second largest contentful paint (LCP). Two of six mobile homepage runs exceeded two seconds.','Describe a performance target. If quoting results, name the page, date, device, method, sample count and range. Use the baseline on page 8.','No unconditional timing claim remains in the FAQ or its structured data. Every reported speed result can be traced to a saved measurement.',165)
end()
start(8,'Performance and repeat tests','Lighthouse 13.9.1  /  Three cold runs per row. The two homepage batches used the same site without a release between them. Variation alone cannot establish improvement.','TECHNICAL BASELINE')
heads=['Page and device','LCP median','LCP range','TBT median','CLS']
xx=[L+9,L+169,L+263,L+376,L+473]
box(L,145,A,24,navy,4)
for x,h in zip(xx,heads):text(x,151,h,9.7,'B',white)
k=0
for name,path in [('Home 1','arviq-www'),('Home 2','arviq-recheck'),('SEO service','arviq-detail')]:
 perf=json.loads(Path('work',path,'audit.json').read_text())['pages'][0]['performance']
 for dev in ['mobile','desktop']:
  l=perf[dev]['lab'];m=l['median'];vals=[i['LCPms']/1000 for i in l['samples']]
  row=[name+' / '+dev,f"{m['LCPms']/1000:.2f} s",f'{min(vals):.2f} - {max(vals):.2f} s',f"{m['TBTms']:g} ms",str(m['CLS'])]
  y=169+k*21
  if k%2==0:box(L,y,A,21,gray)
  for x,v in zip(xx,row):text(x,y+4,v,10.2,'B' if x==xx[1] else 'R')
  k+=1
para(L,303,'LCP measures when the largest visible content paints. Total blocking time (TBT) measures main-thread blocking in the lab. Cumulative layout shift (CLS) measures visual movement.',A,10,13.3,muted)
issue(344,15,'Review two blocking stylesheets','The home trace flagged two CSS files of about 7.9 KB and 2.9 KB. Some early CSS may be needed for the first screen.','Use Chrome DevTools Coverage and the Network waterfall on a cold load. Keep essential hero styles. Move verified unused or below-fold rules out of the initial page bundle.','Repeat traces show less avoidable blocking and no unstyled flash or layout regression. Keep necessary CSS if deferral makes the first view worse.',168)
issue(510,18,'Serve a smaller navigation logo','A 640-pixel logo was selected for a roughly 60-pixel display slot. Lighthouse estimated about 16 KiB of potential savings.','Measure the slot at each breakpoint. Supply responsive candidates sized for the actual display and pixel density, or use an approved vector logo.','Inspect the selected image URL and transfer size in Network. The logo remains sharp on standard and high-density displays and uses fewer bytes.',168)
note(678,'Repeat the measurement after deployment','Use the same home and /services/seo-aeo-geo URLs, device profile, network settings and browser version where possible. Run three cold navigations per device and repeat the home batch. Retain all results, the median and range. Check field data separately when available. Lab TBT cannot establish real-user interaction latency.',105)
end()
start(9,'URL test sheet','Open each path on the public site. Tick a row after testing its shared settings and any flagged fixes. Keep the original list even when a page moves.','RETEST INVENTORY')
paths=json.load(open('work/arviq-recheck/audit.json'))['pages']
box(L,144,A,51,mint,5)
text(L+10,152,'F   Footer Terms link      S   Large social card      T   Title cleanup      A   Article sources',10.4,'B',green)
text(L+10,171,'Check zoom and metadata on all 15 working pages. The last row tracks the original broken link.',10,'R',ink)
ix=[L+8,L+40,L+343,L+412]
box(L,207,A,24,navy,4)
for x,h in zip(ix,['OK','Path on www.arviqdigitalsolution.live','HTTP','Checks']):text(x,213,h,9.4,'B',white)
for k,p in enumerate(sorted(paths,key=lambda p:p.get('status')!=200)):
 path=p['path'];r=p.get('raw',{});title=' '.join(r.get('titles',[]))
 f='   '.join([key for key,cond in [('F',base+'/terms' in r.get('links',[])),('S','summary_large_image' in r.get('openGraph',{}).get('card',[])),('T',title.count('Arviq')>=2),('A',path.startswith('/insights/'))] if cond])
 y=231+k*21.6
 if k%2==0:box(L,y,A,21.6,gray)
 check('url_%02d'%(k+1),L+9,y+4,'Checked '+path)
 link(ix[1],y+4,path,base+path,9.65,'R')
 text(ix[2],y+4,str(p['status']),10,'B',green if p['status']==200 else darkred)
 text(ix[3],y+4,f or ('Fix 01' if path=='/terms' else 'Shared'),9.8,'B',muted)
text(L,592,'Keep these working after the release',15,'D')
y=para(L,619,'All 15 sitemap entries returned 200, declared matching canonicals, permitted indexing and had parseable JSON-LD. Each was within two links of home. Check the new sitemap and any new URLs too. If the approved Terms page moved, verify the new destination from every footer.',A,10.8,14.3)
y=para(L,y+9,'Compare View Page Source with the browser Elements panel. Inspect title, viewport, canonical, og:image and FAQ text. Save a screenshot, response or crawl export for each group of fixes.',A,10.8,14.3)
assert y<730
rule(L,735,R);text(L,743,'REFERENCE LINKS',8.9,'B',muted)
for x,s,url in [(L,'Sitemap',base+'/sitemap.xml'),(L+68,'Robots',base+'/robots.txt'),(L+128,'Zoom guidance','https://developer.chrome.com/docs/lighthouse/accessibility/meta-viewport'),(L+245,'AI search guidance','https://developers.google.com/search/docs/fundamentals/ai-optimization-guide'),(L+384,'Web Vitals','https://web.dev/articles/vitals')]:
 link(x,762,s,url,10)
end()
start(10,'Release sign-off','Save a new copy per release. Tick a box only after the live pass condition is met. In the evidence column, enter a file or ticket ID, or explain what failed. Leave unresolved boxes blank.','FILLABLE WORKSHEET')
for x,w,h,n,size in [(L,174,'Release or build','build',23),(L+185,148,'Reviewer','reviewer',20),(L+344,A-344,'Date and environment','environment',23)]:
 text(x,145,h,9.6,'B',muted);field(n,x,161,w,21,h,10,size)
xx=[L+7,L+45,L+77,L+284,L+320]
box(L,197,A,24,navy,4)
for x,s in zip(xx,['Pass','ID','Acceptance test','Pg','Evidence or open issue']):text(x,203,s,9.5,'B',white)
items=[('Terms opens approved document',2),('Zoom works across 15 pages',2),('Service is clear in static H1',3),('AI guarantees removed',4),('Comparison method disclosed',5),('Six guides have supporting evidence',5),('Project count matches link',3),('Large cards show correct previews',6),('Six titles have one brand suffix',6),('Intro allows immediate interaction',7),('Team targets labeled accurately',4),('Case study evidence traceable',5),('Speed claim matches data',7),('Four image boxes reserve space',6),('Blocking styles reviewed and tested',8),('Audit scope visible before contact',3),('Bounce guarantee removed',4),('Smaller logo stays sharp',8),('Timeline heading order corrected',2)]
for i,(s,p) in enumerate(items,1):
 y=221+(i-1)*23.2
 if i%2:box(L,y,A,23.2,gray)
 check('pass_%02d'%i,L+10,y+5,s)
 text(xx[1],y+5,'%02d'%i,10,'B',green)
 text(xx[2],y+5,s,10.15)
 link(xx[3]+2,y+5,str(p),'pg'+str(p),10)
 field('evidence_%02d'%i,xx[4],y+2.1,R-xx[4]-4,19,'Evidence or remaining issue for '+str(i),9.5,30)
text(L,673,'Evidence folder, exceptions, owner and next check',10,'B',muted)
field('notes',L,691,A,52,'Evidence location, exceptions, owner and next review date',10,235,True)
para(L,753,'Use a PDF reader that saves form entries. Reopen the saved copy to check your entries, or print this page and record the results by hand.',A,9.8,12.4,muted)
end()
c.save()
