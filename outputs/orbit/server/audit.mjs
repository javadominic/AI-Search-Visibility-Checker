import {lookup} from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import ipaddr from 'ipaddr.js'
import {load} from 'cheerio'
import robots from 'robots-parser'
import {setTimeout as wait} from 'node:timers/promises'
import {gunzipSync} from 'node:zlib'
import {discover,publicPath} from '../skill/scripts/discovery.mjs'
import {eligible,rank,sourceReport,readPage,summarize} from '../skill/scripts/signals.mjs'
const agents=['OAI-SearchBot','Claude-SearchBot','PerplexityBot']
export function validate(raw){
 const url=new URL(raw)
 if(!['http:','https:'].includes(url.protocol)||url.port||url.username||url.password||!url.hostname.includes('.')||/\.(local|localhost|internal|home|lan)\.?$/i.test(url.hostname))throw Error('Enter a public HTTP or HTTPS URL without credentials or a custom port.')
 if(ipaddr.isValid(url.hostname)&&ipaddr.parse(url.hostname).range()!=='unicast')throw Error('Only public internet addresses are supported.')
 return url
}
export function prepare({target,mode,limit,groups}){
 let s=String(target||'').trim()
 if(!s||s.length>1500)throw Error('Enter a website or GitHub repository.')
 if(mode==='github'&&/^[\w.-]+\/[\w.-]+$/.test(s))s='https://github.com/'+s
 const url=validate(s.includes('://')?s:'https://'+s)
 url.hash=''
 if(url.search)throw Error('Remove the query string to keep tracking parameters and private values out of saved audits.')
 if(mode==='github'){
  if(url.hostname!=='github.com'||!/^\/[\w.-]+\/[\w.-]+(?:\/tree\/[\w./-]+)?\/?$/.test(url.pathname))throw Error('Use github.com/owner/repo or its /tree/branch/folder URL.')
  url.pathname=url.pathname.replace(/\/$/,'').replace(/\.git$/,'')
 }else if(!['live','slop'].includes(mode))throw Error('Choose a supported input.')
 const selected=['SEO','AEO','GEO','SLOP'].filter(k=>!groups||groups.includes(k))
 if(!selected.length)throw Error('Select at least one area.')
 return {target:url.href,mode,limit:mode==='live'?'all':([1,5,10,20,40].includes(limit)?limit:10),groups:selected}
}
// Resolve and pin a public address for every hop. No cookies, credentials or ambient proxies.
async function request(url,signal,cap=4e6){
 validate(url.href)
 const addresses=await lookup(url.hostname,{all:true,verbatim:false})
 if(!addresses.length||addresses.some(({address})=>ipaddr.process(address).range()!=='unicast'))throw Error('Only public internet addresses are supported.')
 const selected=addresses.find(a=>a.family===4)||addresses[0]
 const start=Date.now()
 const res=await new Promise((ok,fail)=>{
  const accept=url.pathname==='/robots.txt'?'text/plain, */*;q=0.1':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
  const req=(url.protocol==='http:'?http:https).get(url,{agent:false,family:selected.family,lookup:(h,o,cb)=>o?.all?cb(null,[{address:selected.address,family:selected.family}]):cb(null,selected.address,selected.family),signal:AbortSignal.any([signal,AbortSignal.timeout(14500)]),headers:{'User-Agent':'ArviqVisibilityChecker/1.0','Accept':accept,'Accept-Encoding':'identity'}},ok)
  req.on('error',fail)
 })
 const r={status:res.statusCode,headers:res.headers,ms:Date.now()-start}
 if(r.status!==200){res.destroy();return r}
 const chunks=[];let bytes=0
 for await(const chunk of res){
  bytes+=chunk.length
  if(bytes>cap)throw Error('Response exceeds the audit size limit.')
  chunks.push(chunk)
 }
 let data=Buffer.concat(chunks)
 if(data[0]===31&&data[1]===139)data=gunzipSync(data,{maxOutputLength:cap})
 return {...r,bytes,text:data.toString('utf8')}
}
async function github(input,signal,progress){
 const [owner,repo,,ref='HEAD',...dir]=new URL(input.target).pathname.slice(1).split('/')
 const prefix=dir.length?dir.join('/')+'/':''
 progress('Reading the public repository tree')
 const tree=await request(new URL('https://api.github.com/repos/'+owner+'/'+repo+'/git/trees/'+ref+'?recursive=1'),signal,12e6)
 if(tree.status!==200)throw Error(tree.status===403||tree.status===429?'GitHub API limit reached. Try again later or use the local IDE skill.':'Cannot read that repository. Check the public GitHub URL and branch or use the IDE skill for private code.')
 const index=JSON.parse(tree.text)
 const paths=index.tree.filter(e=>e.type==='blob'&&e.mode==='100644'&&e.size<512000&&e.path.startsWith(prefix)&&eligible(e.path)).map(e=>e.path).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b))
 const sample=paths.slice(0,input.limit),files=[],limits=[]
 for(const path of sample){
  progress('Reviewing '+path,files.length,sample.length)
  const u=new URL('https://raw.githubusercontent.com/'+owner+'/'+repo+'/'+ref+'/'+path.split('/').map(encodeURIComponent).join('/'))
  const r=await request(u,signal,600000)
  if(r.status===200)files.push({path,text:r.text})
  else limits.push('Skipped '+path+' (HTTP '+r.status+')')
  if([403,429].includes(r.status))break
 }
 limits.push(files.length+' of '+paths.length+' eligible web files read'+(index.truncated?' from a truncated tree.':'.'))
 return sourceReport(input,files,limits,{tree:index.sha})
}
export function readPolicy(origin,rp){
 const url=origin+'/robots.txt'
 if([404,410].includes(rp.status))return {policy:robots(url,'')}
 if(rp.status!==200)throw Error('Crawl paused. /robots.txt returned HTTP '+rp.status+' on '+new URL(origin).hostname+'.')
 const text=(rp.text||'').replace(/^\uFEFF/,'')
 const html=/^\s*</.test(text)||/<(?:html|head|body)\b/i.test(text)
 if(html&&(rp.headers?.['cf-mitigated']==='challenge'||/<title[^>]*>\s*(?:just a moment|access denied|verify you are human|attention required|captcha)|\/cdn-cgi\/challenge-platform/i.test(text))){
  throw Error('Crawl paused. The site returned an access challenge for /robots.txt.')
 }
 // Parse line by line even for a catch-all HTML document (RFC 9309, 2.3.1.5).
 // Never treat an HTML fallback as affirmative proof of bot access.
 const policy=robots(url,text)
 return {policy,warning:html?'The server returned HTML at /robots.txt. Readable crawler rules were applied. AI crawler access is unverified. Serve a plain-text robots.txt at this path.':undefined}
}
export function parseMap(xml){
 if(/^\s*(?:<!doctype\s+html|<html\b)/i.test(xml))throw Error('This URL returns a web page. Publish an XML sitemap or declare the correct URL in robots.txt.')
 const $=load(xml,{xml:true})
 const root=$.root().children().first().prop('tagName')?.split(':').pop()?.toLowerCase()
 const index=root==='sitemapindex'
 const urls=[]
 if(index||root==='urlset')$.root().children().first().children().each((_,entry)=>{
  if(entry.name.split(':').pop()!==(index?'sitemap':'url'))return
  const loc=$(entry).children().filter((_,e)=>e.name.split(':').pop()==='loc').first().text().trim()
  if(loc)urls.push(loc)
 })
 if(!urls.length)throw Error('Invalid or empty XML sitemap')
 return index?{valid:true,maps:urls}:{valid:true,urls}
}
async function chunk(input,job,signal,progress){
 let origin=new URL(input.target).origin
 const isMap=job.stage==='maps'
 if(!Array.isArray(job.tasks)||!job.tasks.length||job.tasks.length>(isMap?1:8))throw Error('Invalid crawl batch.')
 const start=Date.now(),entries=[],maps=[]
 const streaming=job.stream===true&&!isMap
 let stopped=false,delay=500,last=0
 async function fetchURL(url,cap){
  const pause=Math.max(0,last+delay-Date.now())
  if(Date.now()+pause-start>31500)throw Error('Host crawl delay exceeds the available request window.')
  await wait(pause,null,{signal})
  last=Date.now()
  const res=await request(url,signal,cap)
  if(res.status===429||res.status===503)stopped=true
  return res
 }
 progress('Checking robots.txt')
 let rp
 for(let i=0;i<5;i++){
  const url=new URL('/robots.txt',origin)
  rp=await fetchURL(url,2e6)
  if(![301,302,303,307,308].includes(rp.status)||!rp.headers.location)break
  const dest=validate(new URL(rp.headers.location,url).href)
  if(dest.hostname.replace(/^www\./,'')!==url.hostname.replace(/^www\./,'')||dest.pathname!=='/robots.txt'||dest.search)throw Error('Check the preferred host for robots.txt.')
  origin=dest.origin
 }
 const {policy,warning}=readPolicy(origin,rp)
 delay=Math.max(delay,1000*(policy.getCrawlDelay('ArviqVisibilityChecker')||0))
 if(job.initial){
  maps.push(...policy.getSitemaps().filter(v=>publicPath(v,origin,true)))
  maps.push(origin+'/sitemap.xml')
 }
 for(const path of job.tasks){
  if(entries.length&&(Date.now()-start>25000||stopped))break
  if(typeof path!=='string'||publicPath(path,origin,isMap)!==path)throw Error('Invalid crawl path.')
  const href=origin+path
  progress('Reading '+path,entries.length)
  let status
  try{
   if(policy.isDisallowed(href,'ArviqVisibilityChecker'))throw Error('Blocked by robots.txt')
   const r=await fetchURL(new URL(href),isMap?52_428_800:4e6)
   status=r.status
   if([301,302,303,307,308].includes(status)&&r.headers.location){
    const dest=new URL(r.headers.location,href)
    if(!publicPath(dest.href,origin,isMap))throw Error('Redirect outside public scope to '+dest.origin)
    if(isMap)entries.push({path,maps:[dest.origin+dest.pathname]})
    else entries.push({href,path,status,redirect:dest.origin+dest.pathname})
    continue
   }
   if(status!==200)throw Error('HTTP '+status)
   if(isMap){
    entries.push({path,...parseMap(r.text)})
    continue
   }
   if(!/html/i.test(r.headers['content-type']||''))throw Error('Non-HTML response')
   const row=readPage(r.text,href,{status,ms:r.ms,bytes:r.bytes,robots:r.headers['x-robots-tag'],blocked:agents.filter(a=>policy.isDisallowed(href,a))})
   if(warning&&!row.blocked.length)row.results.bots=null
   row.links=row.links.filter(l=>new URL(l).origin===origin).map(l=>{const u=new URL(l);return u.origin+u.pathname+(u.search?'?variant':'')})
   for(const v of Object.values(row.results))if(v)v[1]=String(v[1]).slice(0,200)
   row.title=row.title.slice(0,400)
   entries.push(row)
  }catch(e){
   signal.throwIfAborted()
   entries.push({href,path,status,error:e.message})
  }finally{
   if(streaming&&!signal.aborted&&entries.at(-1)?.path===path){
    progress({page:entries.at(-1),origin,warning,maps})
   }
  }
 }
 return {origin,stopped,entries:streaming?[]:entries,maps,warning}
}
// Fetch exactly one HTML document and score it. No crawl, no robots.txt, no sitemap,
// no other pages. Follows same-origin redirects, scores the final document.
async function slopPage(input,signal,progress){
 progress('Fetching '+new URL(input.target).pathname)
 let url=input.target,hops=0
 const origin=new URL(url).origin
 const started=Date.now()
 while(true){
  const r=await request(new URL(url),signal,4e6)
  if([301,302,303,307,308].includes(r.status)&&r.headers.location&&hops++<4){
   const dest=new URL(r.headers.location,r.href)
   if(!publicPath(dest.href,origin))throw Error('The page redirects outside its host or to an asset. Use the final URL.')
   url=dest.href
   continue
  }
  if(r.status!==200)throw Error('The page returned HTTP '+r.status+'.')
  if(!/html/i.test(r.headers['content-type']||''))throw Error('The URL is not an HTML page.')
  const row=readPage(r.text,url,{status:r.status,ms:Date.now()-started,bytes:r.bytes})
  for(const v of Object.values(row.results))if(v)v[1]=String(v[1]).slice(0,200)
  return summarize({target:input.target,mode:'slop',groups:input.groups},[row],'live',
   ['Fetched one public HTML document. No crawl, no robots.txt and no other pages were read.'],
   {origin,href:url})
 }
}
export async function run(config,signal,progress=()=>{}){
 const input=prepare(config)
 if(input.mode==='github')return github(input,signal,progress)
 if(input.mode==='slop')return slopPage(input,signal,progress)
 if(config.batch)return chunk(input,config.batch,signal,progress)
 return discover(input,q=>chunk(input,q.batch,signal,progress),e=>progress(e.message,e.done,e.total))
}
