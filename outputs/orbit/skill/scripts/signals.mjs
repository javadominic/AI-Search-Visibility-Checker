// Shared evidence model. Source checks only detect implementation signals.
import {inspect} from './page.mjs'
import {load} from 'cheerio'
const definitions=[
 ['SEO','title','One descriptive title','Use the page topic as the title and add the brand once in the layout.','Inspect the final head and browser tab for a single, unique title.'],
 ['SEO','description','Page description','Summarize the page’s purpose and the visitor’s next step in the description.','Check that the rendered page has one nonempty meta description.'],
 ['SEO','canonical','Preferred URL','Check any HTTP canonical, then specify one absolute preferred URL for equivalent content.','Check that the declared URL returns 200 and matches the intended indexable page.'],
 ['SEO','lang','Document language','Set the HTML lang attribute from the page locale.','Inspect the root element on every language variant.'],
 ['SEO','zoom','Mobile zoom','Set width=device-width, initial-scale=1 and remove zoom restrictions.','Zoom to 200% on a phone. Confirm navigation and actions still work.'],
 ['SEO','index','Indexing controls','Check whether the route should be public. Preserve intentional exclusions.','Inspect both response headers and the final robots meta tag.'],
 ['SEO','alt','Image alternatives','Describe informative images. Give decorative images an empty alt attribute.','Review each image in context and inspect its accessible name.'],
 ['SEO','links','Internal destinations','Update the referring link or restore the missing page.','Follow the affected links and confirm a useful 200 response.'],
 ['SEO','unique','Distinct page titles','Replace the generic fallback with a unique title for each route.','Compare titles across all distinct pages in the sample.'],
 ['SEO','sitemap','Sitemap discovery','Publish an XML sitemap of preferred public pages and reference it in robots.txt.','Fetch the map and confirm that listed URLs resolve to the right pages.'],
 ['AEO','heading','Main heading','Add a persistent, descriptive H1 explaining the subject.','Verify the heading remains clear with animations paused.'],
 ['AEO','body','Readable main text','Serve the central explanation as text in the initial document.','Compare page source with the visible content after scripts run.'],
 ['AEO','structure','Section headings','Use H2 and H3 headings to separate the questions visitors need answered.','Read the headings as an outline and verify they make sense in order.'],
 ['AEO','answer','Question or summary','If helpful, add a direct answer under a descriptive question or a short introductory summary.','Read it in isolation and verify scope, dates and important limitations.'],
 ['AEO','snippet','Snippet eligibility','Review nosnippet and max-snippet directives against publishing intent.','Check the rendered head and HTTP headers for unintended restrictions.'],
 ['AEO','format','Scannable answers','Where useful, add steps, a comparison table or a definition list.','Check that the format fits the question and is accessible on a phone.'],
 ['GEO','schema','Structured data','Add relevant structured data based on visible facts. Avoid adding unrelated types.','Parse the final markup and validate any eligible rich result separately.'],
 ['GEO','entity','Identifiable publisher','Name the publisher or author and link to a supporting profile. Match structured data to visible identity.','Confirm the name and profile agree across the website and external references.'],
 ['GEO','sources','Supporting sources','For factual claims, cite the relevant primary source next to the claim.','Check the link and verify the claim, publication date and scope.'],
 ['GEO','date','Explicit dates','Show a meaningful publication, review or event date when time matters.','Confirm the visible date agrees with the underlying event or change.'],
 ['GEO','social','Sharing metadata','Add an Open Graph title and image with a public URL in the shared layout.','Refresh the social preview and verify that the image loads.'],
 ['GEO','bots','AI search access','Review crawler instructions against the publisher’s choices. Keep training policy separate.','Inspect the robots groups and, if available, confirm delivery in server logs.']
]
export const rules=definitions.map(([group,key,title,fix,verify])=>({group,key,title,fix,verify}))
export function summarize(input,units,mode,limits=[],meta={}){
 const groups=input.groups||['SEO','AEO','GEO']
 const checks=[]
 for(const def of rules.filter(r=>groups.includes(r.group))){
  let seen=0;const misses=[],hits=[]
  for(const u of units){
   const v=u.results[def.key]
   if(!v)continue
   seen++
   const pair=[u.path,String(v[1]||'').slice(0,200)]
   if(v[0])hits.push(pair);else misses.push(pair)
  }
  if(seen)checks.push({...def,seen,misses,hits:hits.slice(0,3),priority:!misses.length?'Pass':['title','zoom','links','index','body','heading'].includes(def.key)?'High':'Review'})
 }
 const scores={}
 for(const group of groups){
  const cc=checks.filter(x=>x.group===group)
  const n=cc.reduce((s,x)=>s+x.seen,0)
  scores[group]=n?Math.round(100*(1-cc.reduce((s,x)=>s+x.misses.length,0)/n)):null
 }
 return {mode,input,checks,scores,limits,units:units.map(({results,...u})=>u),date:new Date().toISOString(),...meta}
}
export function readPage(html,href,info={}){
 const p=inspect(html,href),$=load(html)
 $('script,style,nav,footer,template,[hidden]').remove()
 const body=$('main,article,[role=main]').first().length?$('main,article,[role=main]').first():$('body')
 const controls=[p.robots,p.googlebot,info.robots].join(' ')
 const evidence=(a,missing)=>[a.length>0,a.slice(0,2).join(' / ')||missing]
 const t=p.titles.join(' '),parts=t.split(/\s+\|\s+/).map(s=>s.toLowerCase())
 const repeat=parts.length>1&&(parts.at(-1)===parts.at(-2)||parts.length>2&&parts.at(-1).startsWith(parts.at(-2)+' '))
 const pub=p.entities.filter(e=>/Organization|Business|Service|Person|Corporation|Store|WebSite/.test(e.type)&&e.label).map(e=>e.label)
 const dates=[...p.dates,...$('meta[property="article:published_time"],meta[property="article:modified_time"]').toArray().map(e=>$(e).attr('content')).filter(Boolean)]
 const blocked=info.blocked
 const result={
 title:[p.titles.length===1&&!!t&&!repeat,t||'No title in HTML'],
 description:[p.descriptions.length===1&&!!p.descriptions[0],p.descriptions[0]||'No description'],
 canonical:[p.canonicals.length===1&&p.canonicals[0]!=='invalid',p.canonicals.map(v=>v.split('?')[0]).join(', ')||'No HTML canonical'],
 lang:[!!p.lang,p.lang||'Missing lang'],
 zoom:[!!p.viewport.length&&!/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(?:\.0*)?\s*(,|$)/i.test(p.viewport.join(',')),p.viewport.join(', ')||'Missing viewport'],
 index:[!/(?:\bnoindex\b|\bnone\b)/i.test(controls),controls.trim()||'No exclusion detected'],
 alt:p.images?[!p.missingAlt,p.missingAlt+' of '+p.images+' images missing alt']:null,
 heading:[p.h1.length===1&&!!p.h1[0],p.h1.length+' H1 · '+p.h1.join(' / ')],
 body:[!!p.chars,p.chars+' characters in initial main text'],
 structure:[!!body.find('h2,h3').length,body.find('h2,h3').length+' secondary headings'],
 answer:[!!p.questions.length||!!body.find('p').first().text().trim(),p.questions[0]||body.find('p').first().text().trim().slice(0,115)||'No question heading or introductory paragraph'],
 snippet:[!/nosnippet|max-snippet:\s*0\b/i.test(controls),controls.trim()||'No restriction detected'],
 format:[!!(p.tables||p.lists||body.find('dl').length),p.tables+' tables · '+(p.lists+body.find('dl').length)+' lists'],
 schema:[!p.malformed.length&&!!(p.types.length||p.microdata||p.rdfa),p.malformed.length?'Invalid JSON-LD':p.types.join(', ')||(p.microdata||p.rdfa?'Microdata or RDFa':'No structured data detected')],
 entity:evidence([...p.authors,...pub],'No author or named publisher detected in markup'),
 sources:evidence(p.sources.map(h=>new URL(h).hostname),'No external reference in main text'),
 date:evidence(dates,'No machine-readable date found'),
 social:[!!(p.openGraph.title[0]&&p.openGraph.image[0]),p.openGraph.image.length+' OG images · '+p.openGraph.title.length+' OG titles'],
 bots:blocked?[!blocked.length,blocked.length?'Restricted for '+blocked.join(', '):'Search agents allowed by robots policy']:null
 }
 return {path:new URL(href).pathname,href,title:t,results:result,links:p.links,...info}
}
export function liveReport(input,items,map,limits=[],meta={}){
 const good=items.filter(r=>r.results)
 if(!good.length)throw Error('No public HTML was collected. Check the URL and the site’s robots policy.')
 const broken=items.filter(p=>[404,410].includes(p.status))
 for(const p of good){
  if(good.length>1&&p.title){
   const other=good.filter(r=>r!==p&&r.title.toLowerCase()===p.title.toLowerCase())
   p.results.unique=[!other.length,other.length?'Same title as '+other[0].path:p.title]
  }
  const known=items.filter(r=>p.links.includes(r.href))
  if(known.length){
   const bad=broken.filter(r=>p.links.includes(r.href))
   p.results.links=[!bad.length,bad.map(r=>r.path+' ('+r.status+')').join(', ')||known.length+' sampled destinations without a 404 or 410']
  }
 }
 if(map)good[0].results.sitemap=map
 return summarize(input,good.map(({href,links,blocked,robots,...u})=>u),'live',limits,{...meta,attempted:items.length})
}
const patterns={
 title:/<title\b|\b(title|generateMetadata|useHead)\s*[:=(]|\btitle\s*:/i,
 description:/name=["']description|\bdescription\s*[:=]|generateMetadata/i,
 canonical:/canonical|alternates\s*:/i,
 lang:/<html[^>]*\blang\s*=/i,
 alt:/<img\b[^>]*\balt\s*=|<Image\b[^>]*\balt\s*=|!\[[^\]]+\]\(/,
 heading:/<h1\b|^#\s|<Heading\b/im,
 body:/<main\b|<article\b|<p\b|^#{1,3}\s/im,
 structure:/<h[23]\b|^#{2,3}\s/im,
 answer:/<p\b|\bFAQ\b|\?\s*<\/h|^#+.*\?/im,
 format:/<(ol|ul|dl|table)\b|^([-*]|\d+\.)\s/im,
 schema:/ld\+json|schema\.org|itemScope/i,
 entity:/\bauthor(s)?\b|\bpublisher\b|\borganization\b/i,
 date:/datePublished|publishedAt|<time\b|^date:|dateModified/im,
 sources:/href\s*=\s*["']https?:\/\/|\]\(https?:\/\//i,
 social:/og:image|openGraph|twitter:image|opengraph-image/i,
 sitemap:/sitemap\.(xml|js|ts)|\bsitemap\b/i
}
export const eligible=p=>/\.(html?|astro|jsx?|tsx?|mdx?|svelte|vue|liquid|njk|php)$/i.test(p)&&!/(^|\/)(\.|node_modules\/|vendor\/|dist\/|build\/|coverage\/|test[s]?\/|__tests__\/|fixtures?\/)|[.-](min|test|spec)\.|(?:^|\/)(readme|license|changelog|contributing|code_of_conduct)\.md$/i.test(p)
export const rank=p=>/(^|\/)(layout|page|head|index|app|_app|_document|robots|sitemap|seo|header|metadata|base)\./i.test(p)?0:/\.(html?|astro|jsx|tsx|svelte|vue|mdx)$/i.test(p)?1:2
export function sourceReport(input,files,limits=[],meta={}){
 if(!files.length)throw Error('No supported web source files were found in this sample. Try the local skill on the built site.')
 const results={},units=files.map(({path})=>({path,results:{}}))
 for(const [key,re] of Object.entries(patterns)){
  let match
  for(const [i,file] of files.entries()){
   const idx=file.text.search(re)
   if(idx>=0){match=[i,file.text.slice(0,idx).split('\n').length];break}
  }
  if(match)units[match[0]].results[key]=[true,'Source signal at line '+match[1]+'. Confirm rendered output.']
  else results[key]=[false,'No matching source signal in '+files.length+' sampled files. Inspect shared and dynamic code.']
 }
 for(const [i,f] of files.entries()){
  const idx=f.text.search(/user-scalable\s*=\s*(no|0)|maximumScale\s*:\s*1\b|maximum-scale=1\b/i)
  if(idx>=0)units[i].results.zoom=[false,'Possible zoom restriction on line '+f.text.slice(0,idx).split('\n').length]
 }
 Object.assign(units[0].results,results)
 const report=summarize(input,units,'github',['Source patterns only. A match in one file does not establish coverage across routes. Missing signals need rendered verification.',...limits],meta)
 for(const check of report.checks)if(check.misses.length){
  check.priority='Review'
  if(check.key!=='zoom')check.misses[0][0]='Across sampled files'
 }
 return report
}
