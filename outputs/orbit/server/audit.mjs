import {lookup} from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import ipaddr from 'ipaddr.js'
import {load} from 'cheerio'
import robots from 'robots-parser'
import {setTimeout as wait} from 'node:timers/promises'
import {eligible,rank,sourceReport,readPage,liveReport} from '../skill/scripts/signals.mjs'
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
 }else if(mode!=='live')throw Error('Choose a supported input.')
 const selected=['SEO','AEO','GEO'].filter(k=>!groups||groups.includes(k))
 if(!selected.length)throw Error('Select at least one area.')
 return {target:url.href,mode,limit:[1,5,10,20,40].includes(limit)?limit:10,groups:selected}
}
// Resolve and pin a public address for every hop. No cookies, credentials or ambient proxies.
async function request(url,signal,cap=4e6){
 validate(url.href)
 const addresses=await lookup(url.hostname,{all:true,verbatim:false})
 if(!addresses.length||addresses.some(({address})=>ipaddr.process(address).range()!=='unicast'))throw Error('Only public internet addresses are supported.')
 const selected=addresses.find(a=>a.family===4)||addresses[0]
 const start=Date.now()
 const res=await new Promise((ok,fail)=>{
  const req=(url.protocol==='http:'?http:https).get(url,{agent:false,family:selected.family,lookup:(h,o,cb)=>o?.all?cb(null,[{address:selected.address,family:selected.family}]):cb(null,selected.address,selected.family),signal:AbortSignal.any([signal,AbortSignal.timeout(14500)]),headers:{'User-Agent':'ArviqVisibilityChecker/1.0','Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8','Accept-Encoding':'identity'}},ok)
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
 return {...r,bytes,text:Buffer.concat(chunks).toString('utf8')}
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
async function live(input,signal,progress){
 let first=new URL(input.target),origin=first.origin,policy,delay=450,last=0
 const limits=[],seen=new Set(),items=[],queue=[],mapped=[]
 let stopped=false
 const get=async(raw,isPolicy=false)=>{
  let u=new URL(raw)
  for(let i=0;i<6;i++){
   if(!isPolicy&&u.origin!==origin)throw Error('Redirected to another site. Audit the final URL directly.')
   if(!isPolicy&&policy?.isDisallowed(u.href,'ArviqVisibilityChecker'))throw Error('Disallowed by robots.txt')
   if(stopped)throw Error('The site requested a pause.')
   await wait(Math.max(0,last+delay-Date.now()),null,{signal})
   last=Date.now()
   const r=await request(u,signal)
   if(r.status===429)stopped=true
   if([301,302,303,307,308].includes(r.status)&&r.headers.location){
    const to=validate(new URL(r.headers.location,u).href)
    if(to.search)throw Error('Redirect contains query parameters. Try the preferred URL.')
    if(isPolicy&&(to.hostname.replace(/^www\./,'')!==first.hostname.replace(/^www\./,'')||to.pathname!=='/robots.txt'))throw Error('Cannot verify robots policy. Use the final website URL.')
    u=to;continue
   }
   return {...r,url:u}
  }
  throw Error('Too many redirects.')
 }
 progress('Checking crawler permissions')
 let robotsText='',robotsUrl=origin+'/robots.txt'
 try{
  const rp=await get(origin+'/robots.txt',true)
  if(rp.status===200&&!/^\s*</.test(rp.text||'')){
   origin=rp.url.origin
   first=new URL(first.pathname,origin)
   robotsUrl=rp.url.href
   robotsText=rp.text||''
  }else if(![404,410].includes(rp.status)){
   limits.push('robots.txt returned HTTP '+rp.status+' or HTML; proceeding without robots rules.')
  }
 }catch(e){
  signal.throwIfAborted()
  limits.push('Could not confirm robots.txt ('+e.message+'); proceeding without robots rules.')
 }
 policy=robots(robotsUrl,robotsText)
 delay=Math.max(delay,(policy.getCrawlDelay('ArviqVisibilityChecker')||0)*1000)
 const enqueue=s=>{
  try{
   const u=new URL(s,origin)
   if(u.origin!==origin||u.search||u.username||u.password||u.pathname.length>800||/\.(?:pdf|png|webp|jpe?g|svg|js|css|gif|ico|mp4|zip|xml|json|txt|woff2?)$|\/(?:signout|logout|cart|delete|unsubscribe)(?:\/|$)/i.test(u.pathname))return
   if(!seen.has(u.pathname)&&seen.size<2000){queue.push(origin+u.pathname);seen.add(u.pathname)}
  }catch{}
 }
 enqueue(first.href)
 let map
 const maps=new Set([...policy.getSitemaps().filter(v=>{try{return new URL(v).origin===origin}catch{return false}}),origin+'/sitemap.xml'])
 let count=0
 if(input.groups.includes('SEO'))for(const m of maps){
  if(++count>3||stopped)break
  progress('Checking the sitemap')
  try{
   const r=await get(m)
   if(r.status===200){
    const $=load(r.text,{xml:true})
    if($('urlset,sitemapindex').length&&$('loc').length){
     map=[true,'Sitemap discovered at '+r.url.pathname]
     $('url > loc').slice(0,1000).each((i,e)=>mapped.push($(e).text().trim()))
     $('sitemap > loc').slice(0,3).each((i,e)=>maps.add($(e).text().trim()))
    }
   }
   map??=[false,'No usable map at '+r.url.pathname+' (HTTP '+r.status+')']
  }catch{limits.push('One sitemap could not be checked.')}
 }
 const finished=new Set()
 while(items.length<input.limit&&!stopped){
  if(!queue.length)for(const url of mapped.splice(0))enqueue(url)
  const href=queue.shift()
  if(!href)break
  const path=new URL(href).pathname
  progress('Reading '+path,items.length,input.limit)
  try{
   const r=await get(href)
   if(!items.length&&r.status!==200)throw Error('The page returned HTTP '+r.status+'. Try a public HTML page.')
   if(r.status!==200||!/html/i.test(r.headers['content-type']||'')){
    if(!items.length)throw Error('That URL did not return HTML.')
    items.push({href,path,status:r.status});limits.push(path+' · HTTP '+r.status+' or non-HTML');continue
   }
   if(finished.has(r.url.pathname))continue
   finished.add(r.url.pathname)
   const page=readPage(r.text,r.url.href,{status:r.status,ms:r.ms,bytes:r.bytes,robots:r.headers['x-robots-tag'],blocked:agents.filter(a=>policy.isDisallowed(r.url.href,a))})
   items.push(page)
   for(const link of page.links)enqueue(link)
  }catch(e){
   signal.throwIfAborted()
   if(!items.length)throw e
   limits.push('Skipped '+path+' · '+e.message);items.push({href,path})
  }
 }
 if(stopped)limits.push('The site rate-limited this run.')
 return liveReport(input,items,map,['Initial HTML and response timings only. Use the IDE skill for browser rendering, Lighthouse and qualitative review.',...limits],{origin})
}
export async function run(config,signal,progress=()=>{}){
 const input=prepare(config)
 return (input.mode==='live'?live:github)(input,signal,progress)
}
