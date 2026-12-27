import {parseArgs} from 'node:util'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {inspect,review,url,unique} from './page.mjs'
import {inventory} from './collect.mjs'
import {openBrowser,render,lab,field} from './browser.mjs'
import {finish} from './report.mjs'

const arg={type:'string'}, flag={type:'boolean'}
const {values:a,positionals}=parseArgs({allowPositionals:true,options:{
  out:arg,dir:arg,production:arg,pages:arg,render:arg,perf:arg,runs:arg,delay:arg,
  seed:{...arg,multiple:true},baseline:arg,preview:flag,field:flag,gate:flag,help:flag
}})
if(a.help||!positionals.length){
  console.log('node scripts/audit.mjs URL --out FRESH_DIRECTORY [--dir BUILD] [--production ORIGIN] [--preview] [--pages 50] [--seed /pricing] [--render 3] [--perf 1] [--runs 3] [--field] [--delay 600] [--baseline PREVIOUS/audit.json] [--gate]')
  process.exit(a.help?0:2)
}
const target=url(positionals[0])
if(!target||positionals.length!==1||!a.out)throw Error('Supply one HTTP(S) URL and --out')
const origin=new URL(target).origin,production=new URL(a.production||origin).origin
const integer=(k,d,min,max)=>{
  const n=Number(a[k]??d)
  if(!Number.isInteger(n)||n<min||n>max)throw Error('Invalid --'+k)
  return n
}
const previous=a.baseline?JSON.parse(await readFile(a.baseline,'utf8')):null
if(previous && previous.version!==2)throw Error('Use a version 2 baseline.')
const options={target,origin,production,dir:a.dir,preview:!!a.preview,field:!!a.field,
  pages:integer('pages',50,1,5000),render:integer('render',a.dir?0:3,0,100),
  perf:integer('perf',a.dir?0:1,0,20),runs:integer('runs',3,1,7),delay:integer('delay',600,200,60000),
  seeds:unique([...(a.seed||[]),...(previous?.pages||[]).map(p=>p.path)])}
if(a.dir&&(options.render||options.perf||a.field))throw Error('Serve the build locally for browser checks. Field data requires a public URL.')
await mkdir(a.out,{recursive:true})
const folder=join(a.out,'evidence')
await mkdir(folder)
const file=name=>join(a.out,name)
const report={version:2,started:new Date().toISOString(),options,pages:[],findings:[],limits:[],skipped:[]}
const add=(h,rule,level,evidence,fix,subject='')=>{
  const path=new URL(h).pathname
  report.findings.push({path,rule,level,evidence,fix,subject,key:JSON.stringify([path,rule,subject])})
}
let site=await inventory(options,report,add)
// Re-read policy on the canonical www sibling when both entry points agree.
if(!a.dir && report.robots.destination){
  const next=new URL(report.robots.destination), from=new URL(target)
  if(next.protocol==='https:' && !next.port && !from.port &&
      next.hostname.replace(/^www\./,'')===from.hostname.replace(/^www\./,'') &&
      next.pathname==='/robots.txt'){
    const res=await fetch(target,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(15000)}).catch(()=>null)
    const dest=url(res?.headers.get('location'),target)
    if(dest && new URL(dest).origin===next.origin && [301,302,307,308].includes(res.status)){
      report.entryRedirect={url:target,status:res.status,destination:dest}
      report.limits=[]
      options.origin=next.origin
      options.target=dest
      if(!a.production)options.production=next.origin
      site=await inventory(options,report,add)
    }
  }
}
if(previous && previous.options.production!==options.production)throw Error('Use a baseline with the same production origin.')
const {queue,sitemap,local}=site
let browser,success=0
if(options.render&&!site.stopped()){
  try{browser=await openBrowser()}catch(e){report.limits.push('Chrome rendering unavailable. '+e.message.split('\n')[0])}
}
const entries=new Map()
try{
  while(entries.size<options.pages&&!site.stopped()){
    let h=queue.values().next().value
    if(!h){
      if(report.mapsQueued)break
      report.mapsQueued=true
      for(const x of sitemap)if(!entries.has(x))site.enqueue(x)
      continue
    }
    queue.delete(h)
    if(entries.has(h))continue
    const {text,...facts}=await site.get(h)
    const row={url:h,path:new URL(h).pathname,...facts,access:site.access(h),listed:sitemap.has(h)}
    report.pages.push(row)
    entries.set(h,row)
    const issue=(...args)=>add(h,...args)
    if(facts.skip){
      report.skipped.push([h,facts.skip])
      if(facts.hops.length)issue('redirect-unresolved','review',facts,'Verify the destination and redirect mapping.')
      continue
    }
    if(facts.hops.length>1)issue('redirect-chain','review',facts.hops,'Link directly to the intended final URL.')
    if(row.listed && facts.hops.length)issue('map-redirect','review',facts.final,'List the preferred final URL in the sitemap.')
    if(facts.status!==200){
      issue('http-status',[404,410].includes(facts.status)?'error':'review',facts.status,'Verify intent. Update incoming links and sitemap entries or restore the route.')
      continue
    }
    if(!a.dir&&!/html/i.test(row.headers['content-type']||'')){row.skip='Non-HTML response';report.skipped.push([h,row.skip]);continue}
    row.raw=inspect(text,row.final)
    const prefix=join(folder,String(entries.size))
    row.evidence=String(entries.size)
    await writeFile(prefix+'.html.txt',text)
    success++
    if(browser&&success<=options.render){
      for(const device of ['mobile','desktop']){
        try{row[device]=await render(browser,row.final,device,prefix+'-'+device)}
        catch(e){report.limits.push(row.path+' '+device+' '+e.message.split('\n')[0])}
      }
    }
    const p=row.desktop?.facts||row.mobile?.facts||row.raw
    review(row,issue,options.preview,options.production)
    row.links=unique([...row.raw.links,...p.links,...(row.mobile?.facts.links||[])].map(local))
    for(const bot of ['Googlebot','Bingbot','OAI-SearchBot','Claude-SearchBot','PerplexityBot']){
      if(row.access[bot].allowed===false)issue('crawler-policy','review',[bot,row.access[bot].line],'Check publisher intent and the matching robots group.',bot)
    }
    if(row.listed && row.access.Googlebot.allowed===false)issue('map-block','review',h,'Reconcile the sitemap with crawl intent.')
    if(row.listed && p.canonicals[0] && local(p.canonicals[0])!==h)issue('map-canonical','review',p.canonicals,'Confirm preferred URL and align sitemap and canonical.')
    if(!row.listed && sitemap.size && p.canonicals.some(c=>local(c)===h))issue('map-omission','review',h,'Check whether this preferred page belongs in the submitted sitemap.')
    for(const x of [...row.links,...p.alternates.map(t=>t[1]),...p.canonicals.filter(c=>c!=='invalid')]){
      if(x&&!entries.has(local(x)))site.enqueue(x)
    }
    if(success<=options.perf){
      row.performance={}
      for(const device of ['mobile','desktop']){
        const result=row.performance[device]={}
        try{result.lab=await lab(row.final,device,options.runs,prefix+'-lh-'+device)}
        catch(e){result.lab={errors:[e.message.split('\n')[0]]}}
        if(result.lab.errors.length)report.limits.push(row.path+' '+device+' Lighthouse '+result.lab.errors.join(', '))
        if(a.field){
          try{result.field=await field(row.final,device)}catch{result.field={unavailable:'CrUX request failed'}}
        }
      }
    }
    await writeFile(file('partial.json'),JSON.stringify(report))
  }
}finally{await browser?.close()}
if(site.stopped())report.limits.push('Crawl stopped. Review robots and rate limits.')
report.unvisited=unique([...queue,...sitemap]).filter(v=>!entries.has(v))
if(report.unvisited.length)report.limits.push(report.unvisited.length+' known URLs outside this sample')
const groups=new Map(),inbound=new Map()
for(const row of report.pages.filter(r=>r.raw)){
  const p=row.desktop?.facts||row.mobile?.facts||row.raw
  for(const link of row.links){
    const dest=entries.get(link)
    if(link!==row.url)inbound.set(link,(inbound.get(link)||0)+1)
    if([404,410].includes(dest?.status))add(row.url,'broken-link','error',[link,dest.status],'Link directly to the replacement or restore the target.',new URL(link).pathname)
    else if(a.dir&&!site.hasFile(link)&&!new URL(link).search)add(row.url,'build-link','review',link,'Check hosting rewrites or include this resource in the build.',new URL(link).pathname)
  }
  for(const [lang,link] of p.alternates){
    const dest=entries.get(local(link))
    if(dest?.raw && !(dest.desktop?.facts||dest.mobile?.facts||dest.raw).alternates.some(t=>local(t[1])===row.url))add(row.url,'hreflang-return','review',[lang,link],'Check reciprocal alternates including HTTP and sitemap annotations.',lang)
  }
  for(const c of p.canonicals){
    const dest=entries.get(local(c))
    if(dest && (dest.hops.length||dest.status!==200||/noindex/i.test([dest.raw?.robots,dest.raw?.googlebot,dest.headers?.['x-robots-tag']].join())) )add(row.url,'canonical-target','review',[c,dest.status,dest.final],'Check the final indexable equivalent.')
  }
  for(const [key,value] of Object.entries({title:p.titles[0],description:p.descriptions[0],body:p.chars>240?p.hash:''})){
    if(!value)continue
    const id=key+' '+value.toLowerCase()
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(row)
  }
}
for(const [id,rows] of groups)if(unique(rows.map(r=>r.final)).length>1)
  for(const r of rows)add(r.url,'duplicate-'+id.split(' ')[0],'review',rows.slice(0,5).map(x=>x.path),'Compare intent and locale. Consolidate only genuine equivalents.')
for(const row of report.pages){
  row.inbound=inbound.get(row.url)||0
  if(!row.inbound&&row.listed&&row.raw&&row.path!=='/')add(row.url,'orphan-candidate','review','No inbound links in sample','Confirm with a complete inventory before adding contextual links.')
}
await finish(report,previous,a.out,!!a.gate)
