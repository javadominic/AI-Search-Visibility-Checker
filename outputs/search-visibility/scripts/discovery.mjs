import {liveReport} from './results.mjs'

const assets=/\.(apk|aab|dmg|exe|msi|ipa|pdf|png|webp|avif|jpe?g|svg|js|css|gif|ico|mp4|mp3|zip|xml|json|txt|woff2?|gz|docx?|xlsx?|webm|mov|m4v|pptx?|rss)$/i
export function publicPath(raw,origin,map=false){
 try{
  const u=new URL(raw,origin)
  if(u.origin!==origin||u.username||u.password||u.search||u.pathname.length>1800||u.pathname.startsWith('//'))return
  if(!map&&(assets.test(u.pathname)||/\/(signout|logout|cart|delete|unsubscribe|checkout|wp-admin)(\/|$)/i.test(u.pathname)))return
  return u.pathname
 }catch{}
}
// Shared by the browser and standalone Node runs. Only a small batch crosses
// the serverless boundary. The frontier never travels back with the request.
export async function discover(config,batch,notify=()=>{},plan){
 const input={...config,mode:'live',limit:plan?.budget||'all',groups:config.groups||['SEO','AEO','GEO']}
 const first=new URL(input.target)
 let origin=first.origin
 const known=new Set(),maps=new Set(),pages=[],xml=[],items=[],issues=[],limits=[],excluded=new Set()
 let stopReason,pos=0,mapPos=0,foundMap=false,stopped=false
 function add(value,isMap=false){
  const path=publicPath(value,origin,isMap)
  if(!path){
   try{const u=new URL(value,origin);if(u.origin===origin&&u.search)excluded.add(u.pathname)}catch{}
   return
  }
  const set=isMap?maps:known
  if(!set.has(path)){set.add(path);(isMap?xml:pages).push(path)}
 }
 const exact=!!plan?.ranked.length
 if(exact){
  for(const path of plan.ranked)add(path)
 }else{
  add(first.pathname)
  add('/')
  for(const path of input.seeds||[])add(path)
 }
 const explicit=pages.length
 const total=()=>plan?Math.min(pages.length,plan.budget):pages.length
 if(!pages.length)throw Error('Enter a public HTML page.')
 const started=new Date().toISOString()
 let initial=true
 while((pos<pages.length||mapPos<xml.length||initial)&&!stopped){
  if(plan&&pos>=plan.budget)break
  const isMap=!initial&&mapPos<xml.length&&(!plan||mapPos<plan.mapBudget)
  let tasks
  if(isMap)tasks=xml.slice(mapPos,mapPos+1)
  else if(!plan)tasks=pages.slice(pos,pos+8)
  else if(pos<explicit)tasks=pages.slice(pos,Math.min(pos+8,explicit,plan.budget))
  else{
   tasks=plan.select(pages,pos,items)
   // Reorder only the pending frontier so short batches never drop URLs.
   for(const [offset,path] of tasks.entries()){
    const i=pos+offset,j=pages.indexOf(path,i)
    ;[pages[i],pages[j]]=[pages[j],pages[i]]
   }
  }
  if(!tasks.length)break
  const stage=isMap?'maps':'pages'
  notify({message:isMap?'Reading sitemap '+tasks[0]:'Checking '+tasks[0],done:pos,total:total()})
  let data
  try{
   data=await batch({mode:'live',target:origin+'/',batch:{stage,tasks,initial},groups:input.groups},event=>{
    notify({...event,done:pos+(event.done||0),total:total()})
   })
  }catch(e){
   if(e.name==='AbortError'||!items.some(i=>i.results))throw e
   if(e.siteStop)stopReason=e.message
   stopped=true;limits.push('Interrupted · '+e.message);break
  }
  if(data.warning&&!limits.includes(data.warning))limits.push(data.warning)
  if(initial){
   origin=data.origin
   if(!exact)for(const href of data.maps)add(href,true)
   initial=false
  }
  if(origin!==data.origin){stopped=true;limits.push('Site origin changed during crawl.');break}
  if(!data.entries.length)throw Error('No crawl progress. Try again later.')
  for(const entry of data.entries){
   if(isMap){
    mapPos++
    if(entry.valid)foundMap=true
    for(const loc of entry.maps||[])add(loc,true)
    for(const loc of entry.urls||[])add(loc)
    if(entry.error&&!(entry.status===404&&entry.path==='/sitemap.xml'))issues.push({path:entry.path,reason:entry.error})
   }else{
    pos++
    items.push(entry)
    if(!exact&&entry.redirect)add(entry.redirect)
    if(entry.error)issues.push({path:entry.path,reason:entry.error})
    if(!exact)for(const href of entry.links||[])add(href)
   }
  }
  if(data.stopReason){stopped=true;stopReason=data.stopReason;limits.push(stopReason+' · Completed pages retained.')}
  if(data.stopped){stopped=true;limits.push('The host requested a pause. Retry later.')}
 }
 const redirects=new Map(items.filter(i=>i.redirect).map(i=>[i.href,i.redirect]))
 for(const [from,target] of redirects){
  const seen=new Set([from]);let url=target
  while(redirects.has(url)&&!seen.has(url)){seen.add(url);url=redirects.get(url)}
  if(seen.has(url))issues.push({path:new URL(from).pathname,reason:'Redirect loop'})
 }
 const reviewed=plan?plan.finish(items):items
 const remaining=pages.length-pos
 const empty=reviewed.filter(x=>x.results&&!x.results.body[0]).length
 const coverage={stopReason,sampled:!!plan,empty,discovered:pages.length,attempted:pos,remaining,problems:issues,redirects:items.filter(p=>p.redirect).length,sitemaps:mapPos,unreadMaps:xml.length-mapPos,queryPaths:excluded.size,partial:!!limits.length||!!empty||excluded.size>0||stopped||(!plan&&(remaining>0||mapPos<xml.length))||!!issues.length}
 if(plan)limits.unshift(exact?'Only exact organic URLs from the selected snapshot were requested. Query variants are excluded.':
  'Sample of public HTML. '+remaining+' discovered URLs outside the sample, '+(xml.length-mapPos)+' unread maps. Checks apply only to the selected pages.')
 else limits.unshift('Public initial HTML on one origin. Discovery uses links and XML sitemaps. JavaScript-only routes, private pages, query variants and unlinked URLs can be missed.')
 if(!items.some(i=>i.results))throw Error(issues[0]?.reason||'No readable HTML pages found.')
 return liveReport(input,reviewed,mapPos&&(foundMap||mapPos===xml.length)?[foundMap,foundMap?'XML sitemap found':'No usable XML sitemap found']:null,limits,{origin,coverage,started})
}
