import {load} from 'cheerio'
import {createHash} from 'node:crypto'
export const clean = s => String(s ?? '').replace(/\s+/gu,' ').trim()
export function url(s, base) {
  try {
    if (!clean(s)) return null
    const u = new URL(s,base)
    if (!['http:','https:'].includes(u.protocol) || u.username || u.password) return null
    u.hash=''
    return u.href
  } catch { return null }
}
export const unique = a => [...new Set(a.filter(Boolean))]
const list = x => Array.isArray(x) ? x : x == null ? [] : [x]

export function inspect(html, href) {
  const $ = load(html)
  $('template,svg,noscript').remove()
  const values = (selector,fn) => $(selector).toArray().map(n=>clean(fn($(n))))
  const attr = (selector,k) => values(selector,n=>n.attr(k))
  const meta = key => attr(`meta[name="${key}" i],meta[property="${key}" i]`,'content')
  const base = url($('base[href]').first().attr('href'),href) || href
  const absolutes = (selector,k) => unique(attr(selector,k).map(v=>url(v,base)))
  const types=[], malformed=[], entities=[], issues=[]
  $('script[type*="ld+json" i]').each((i,n)=>{
    let data
    try { data=JSON.parse($(n).text().trim()) } catch {malformed.push(i+1);return}
    const todo = list(data)
    if (!todo.length || todo.some(x=>!x || typeof x!=='object')) issues.push('Check JSON-LD shape in block '+(i+1))
    while(todo.length){
      const x=todo.pop()
      if(!x || typeof x!=='object') continue
      for (const key of Object.keys(x)) if(key!=='@context' && typeof x[key]==='object') todo.push(x[key])
      for (const t of list(x['@type']).filter(v=>typeof v==='string')){
        types.push(t)
        const label=clean(x.name||x.headline)
        if(entities.length<60) entities.push({type:t,label:label.slice(0,180),id:clean(x['@id']).slice(0,220),price:x.price,currency:x.priceCurrency})
        if(t==='Product' && !label && !x['@id']) issues.push('Product without a name or reference')
        if(t==='Question' && !x.acceptedAnswer && !x.suggestedAnswer) issues.push('Question without linked answer')
      }
    }
  })
  $('script,style,[hidden]').remove()
  const main=$('main,[role=main]').first().length ? $('main,[role=main]').first() : $('body')
  const body=main.clone()
  body.find('header nav,nav,footer,aside').remove()
  const text=clean(body.text())
  const headings=values('h1,h2,h3,h4,h5,h6',n=>n.text())
  const questions=unique(headings.filter(h=>/[?？؟]$/.test(h)))
  const links=absolutes('a[href]','href')
  const imgMissing=$('img:not([alt])')
  const ldSignals=entities.filter(e=>e.label && ['Question','Product'].includes(e.type) && !text.toLowerCase().includes(e.label.toLowerCase()))
  return {
    titles:values('title',n=>n.text()), descriptions:meta('description'),
    lang:$('html').attr('lang')||'',viewport:meta('viewport'),h1:values('h1',n=>n.text()),
    canonicals:attr('link[rel~="canonical" i]','href').map(x=>url(x,base)||'invalid'),
    alternates:$('link[rel~="alternate" i][hreflang]').toArray().map(n=>[clean($(n).attr('hreflang')).toLowerCase(),url($(n).attr('href'),base)]),
    robots:meta('robots'),googlebot:meta('googlebot'),snippetExclusions:$('[data-nosnippet]').length,
    openGraph:{title:meta('og:title'),url:meta('og:url'),image:meta('og:image'),card:meta('twitter:card')},
    links,unnamed:$('a[href]').toArray().filter(n=>!clean($(n).text()||'') && !$(n).is('[aria-label],[aria-labelledby],[title]') && !$(n).find('img[alt!=""][alt]').length).length,
    images:$('img').length,missingAlt:imgMissing.length,altExamples:attr('img:not([alt])','src').slice(0,3),
    noSize:$('img:not([width]),img:not([height])').length,
    types:unique(types),entities,malformed,issues,ldSignals,microdata:$('[itemscope]').length,rdfa:$('[typeof]').length,
    questions,headings:headings.slice(0,60),chars:text.length,opening:text.slice(0,480),
    hash:createHash('sha256').update(text).digest('hex'),
    tables:body.find('table').length,lists:body.find('ol,ul').length,
    sources:unique(body.find('a[href]').toArray().map(n=>url($(n).attr('href'),base)).filter(v=>v&&new URL(v).origin!==new URL(href).origin)).slice(0,25),
    authors:unique([...meta('author'),...values('[rel~="author"],[itemprop=author]',n=>n.text())]),
    dates:attr('time[datetime]','datetime'),refresh:attr('meta[http-equiv="refresh" i]','content')
  }
}

export function review(row,add,preview,production){
  const f=row.raw, d=row.desktop?.facts, m=row.mobile?.facts
  const p=d||m||f
  const warn=(id,evidence,fix)=>add(id,'review',evidence,fix)
  const error=(id,evidence,fix)=>add(id,'error',evidence,fix)
  const header=row.headers['x-robots-tag']||''
  const controls=[...f.robots,...f.googlebot,...p.robots,...p.googlebot,header].join(', ')
  if(/\b(noindex|none)\b/i.test(controls)) warn('index-control',controls,'Confirm route intent and bot scope. Remove only unintended rules in the source or hosting layer.'+(preview?' Preview protection can be intentional.':''))
  if(/nosnippet|max-snippet:\s*0\b/i.test(controls)) warn('snippet-control',controls,'Check whether previews should be permitted for this content.')
  if(!p.titles.some(Boolean)) warn('title-missing','No usable title','Set the page title from the route’s main subject.')
  if(p.titles.length>1) warn('title-multiple',p.titles,'Give one layout or page ownership of the title.')
  const chunks=p.titles[0]?.split(/\s+\|\s+/).map(t=>t.trim().toLowerCase())||[]
  if(chunks.length>1 && chunks.at(-1)===chunks.at(-2))warn('title-suffix',p.titles,'Set the brand once in the page or shared title template.')
  else if(chunks.length>2 && chunks.at(-2).length>=4 && chunks.at(-1).startsWith(chunks.at(-2)+' '))warn('title-brand-review',p.titles,'Check whether short and long brand suffixes are both needed.')
  if(!p.descriptions.some(Boolean)||p.descriptions.length>1) warn('description',p.descriptions,'Check template fallbacks and summarize the actual offer.')
  if(!p.h1.some(Boolean)||p.h1.length>1) warn('heading',p.h1,'Check the main heading and document outline visually.')
  if(!p.lang) warn('language','Missing lang','Set the document language from the current locale.')
  if(!p.viewport.length) warn('viewport','Missing viewport','Check mobile layout and add a responsive viewport if needed.')
  if(/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(?:\.0*)?\s*(,|$)/i.test(p.viewport.join(','))) warn('zoom',p.viewport,'Allow zoom. Check text enlargement and mobile reflow.')
  if(p.openGraph.card.includes('summary_large_image')&&!p.openGraph.image.length)warn('share-image','Large card requested without og:image','Check twitter:image or provide an absolute social image URL.')
  if(row.mobile?.overlay||row.desktop?.overlay)warn('initial-overlay',row.mobile?.overlay||row.desktop?.overlay,'Compare early and settled screenshots. Check whether an overlay delays access to the primary action.')
  if(p.missingAlt) warn('alt',[p.missingAlt,...p.altExamples],'Describe informative images. Use empty alt for decorative ones.')
  if(p.unnamed) warn('link-label',p.unnamed,'Confirm accessible names. Give links meaningful destinations in context.')
  if(!p.canonicals.length) warn('canonical-missing','No HTML canonical','Check HTTP Link and duplication risk before adding a preferred URL.')
  if(p.canonicals.includes('invalid')||unique(p.canonicals).length>1) warn('canonical-conflict',p.canonicals,'Resolve conflicting or malformed canonicals in the layout and plugin.')
  if(p.canonicals.some(c=>c!=='invalid'&&new URL(c).origin!==production)) warn('canonical-host',p.canonicals,'Confirm the intended index host or syndication agreement.')
  if(p.refresh.length) warn('refresh',p.refresh,'Check whether a permanent server redirect better describes the move.')
  if(f.malformed.length || p.malformed.length) error('jsonld-invalid',{raw:f.malformed,dom:p.malformed},'Serialize the data as JSON and reparse each listed script block.')
  if(p.issues.length) warn('schema-shape',p.issues,'Resolve graph references and validate relevant types.')
  if(p.ldSignals.length) warn('schema-text',p.ldSignals.slice(0,3),'Compare entity names with the rendered offer or question including expandable text.')
  if(p.alternates.length){
    const locales=p.alternates.map(a=>a[0])
    if(locales.some(x=>!x)||unique(locales).length!==locales.length||p.alternates.some(x=>!x[1])) warn('hreflang-values',p.alternates,'Use one complete alternate per locale.')
    if(!p.alternates.some(a=>a[1]===row.url||a[1]===p.canonicals[0])) warn('hreflang-self',p.alternates,'Confirm that this variant lists itself.')
  }
  for(const [a,b,label] of [[f,d,'raw-desktop'],[f,m,'raw-mobile'],[d,m,'desktop-mobile']]){
    if(!a||!b) continue
    const delta={}
    for (const k of ['titles','descriptions','canonicals','robots','googlebot','types','h1'])
      if(JSON.stringify(a[k])!==JSON.stringify(b[k])) delta[k]=[a[k],b[k]]
    if(Math.max(a.chars,b.chars)>150 && Math.min(a.chars,b.chars)<0.55*Math.max(a.chars,b.chars)) delta.characters=[a.chars,b.chars]
    if(Object.keys(delta).length) warn(label,delta,'Inspect streaming, hydration and viewport variations. Confirm what is missing before changing rendering.')
  }
  if(row.mobile?.overflow>2) warn('overflow',row.mobile.overflow,'Find the overflowing element and adjust its sizing at this viewport.')
}
