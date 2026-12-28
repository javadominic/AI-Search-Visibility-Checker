// Shared evidence model. Source checks only detect implementation signals.
import {inspect} from './page.mjs'
import {load} from 'cheerio'
import {summarize} from './results.mjs'
export {rules,summarize,liveReport} from './results.mjs'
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
 // Save a bounded outline for the local content planner, never full body copy.
 const sections=body.find('h2,h3').toArray().map(n=>$(n).text().replace(/\s+/g,' ').trim().slice(0,100)).filter(Boolean)
 const content={heading:(p.h1[0]||'').slice(0,120),sections:[...new Set(sections)].slice(0,10),
  lead:!!body.find('p').first().text().trim(),chars:p.chars,questionCount:p.questions.length}
 return {path:new URL(href).pathname,href,title:t,content,results:result,links:p.links,...info}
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
