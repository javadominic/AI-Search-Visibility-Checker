// Query text is preserved for display. Only matching and deduplication use folding.
export const clean=s=>String(s||'').trim().replace(/\s+/gu,' ')
export const fold=s=>clean(s).toLowerCase()
export function uniqueTerms(values){
 const found=new Map()
 for(const raw of values){
  const q=clean(raw)
  if(!q||found.has(fold(q)))continue
  if(q.length>180)throw Error('Keep each phrase under 181 characters.')
  found.set(fold(q),q)
 }
 return [...found.values()]
}
export const localeDefaults={location:'',language:'en',device:'desktop'}
export function observationFor(all,query){
 return all?.find(s=>fold(s.query)===fold(query))
}
export function orderedURL(raw,rank){
 const text=raw.trim()
 const url=new URL(text.includes('://')?text:'https://'+text)
 if(!['https:','http:'].includes(url.protocol)||!url.hostname.includes('.')||url.username||url.password||url.port||/\s/.test(text)||url.pathname.startsWith('//'))throw Error('Invalid website address.')
 return {rank,url:url.origin+url.pathname,domain:url.hostname.replace(/^www\./,''),path:url.pathname,variant:!!url.search}
}
export function manualSnapshot(query,lines,settings,when=new Date().toISOString()){
 const rows=[]
 for(const line of lines.split(/\r?\n/)){
  if(!line.trim())continue
  const [,number,raw]=line.trim().match(/^(?:#?(\d+)[.)\-]?\s+)?(.+)$/)
  const rank=number?Number(number):(rows.at(-1)?.rank||0)+1
  if(!Number.isSafeInteger(rank)||rank<1||rank<=(rows.at(-1)?.rank||0))throw Error('List results in ascending order with distinct positive positions.')
  try{rows.push(orderedURL(raw,rank))}catch{throw Error('Check the URL for position '+rank+'. Use one URL per line.')}
 }
 if(!rows.length||!clean(query))throw Error('Add a phrase and at least one organic URL.')
 return {...settings,query:clean(query),when,source:'manual',location:clean(settings.location)||'Browser location unspecified',rows}
}
export function screenshotURLs(text){
 const matches=text.match(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,63}\b(?:\/[^\s›…]*)?/gi)||[]
 return matches.map(x=>x.replace(/[.,;)]+$/,'')).filter(x=>{try{return !!orderedURL(x,1)}catch{return false}})
}
export function googleURL(query,language){
 const url=new URL('https://www.google.com/search')
 url.searchParams.set('q',query)
 url.searchParams.set('hl',language)
 return url.href
}
export function sourceLabel(snap){
 return ({serpapi:'SerpApi',live:'DataForSEO live lookup',manual:'Manually confirmed'})[snap?.source]||'Imported Google results'
}
