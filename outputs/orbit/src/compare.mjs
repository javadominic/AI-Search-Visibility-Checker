import {uniqueTerms,observationFor,fold} from './keywords.mjs'
import {sampler} from './sampling.mjs'
import {discover} from '../skill/scripts/discovery.mjs'

export function address(raw){
 const s=raw.trim()
 const u=new URL(s.includes('://')?s:'https://'+s)
 if(!['https:','http:'].includes(u.protocol)||!u.hostname.includes('.')||u.search||u.username||u.password||u.port)throw Error('Use a public site without credentials, custom ports or query parameters.')
 u.hash=''
 return u
}
export const domain=target=>address(target).hostname.replace(/^www\./,'')
export function targets(target,others){
 const grouped=new Map()
 for(const s of [target,...others.split(/[\s,]+/).filter(Boolean)]){
  const u=address(s)
  const key=domain(u.href)
  if(!grouped.has(key))grouped.set(key,{target:u.href,seeds:[]})
  const group=grouped.get(key)
  if(u.pathname!=='/'&&u.href!==group.target)group.seeds.push(u.pathname)
 }
 return [...grouped.values()]
}
export async function call(input,signal,onProgress){
 const response=await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal})
 if(!response.ok)throw Error((await response.text()).slice(0,180))
 const reader=response.body.pipeThrough(new TextDecoderStream()).getReader()
 let rest='',result,checkpoint
 const completed=[]
 const pieces=new Map()
 while(true){
  let next
  try{next=await reader.read()}catch(e){
   if(checkpoint&&signal.aborted&&signal.reason?.siteStop)return {...checkpoint,entries:completed,stopReason:signal.reason.message}
   throw e
  }
  const {value,done}=next
  if(done)break
  const parts=(rest+value).split('\n');rest=parts.pop()
  for(const raw of parts){
   const rec=JSON.parse(raw)
   if(rec.error)throw Error(rec.error)
   if(rec.message?.page){
    const {page,...meta}=rec.message
    completed.push(page)
    checkpoint=meta
    onProgress({message:'Checked '+page.path,done:completed.length})
   }else if(rec.part) {
    const {i,key,values}=rec.part
    const name=i+':'+key
    if(!pieces.has(name))pieces.set(name,[])
    pieces.get(name).push(...values)
   }else if(rec.report)result=rec.report
   else onProgress(rec)
  }
 }
 if(!result)throw Error('Audit server returned no data.')
 if(completed.length)result.entries=completed
 for(const [name,values] of pieces){
  const [i,key]=name.split(':')
  result.entries[Number(i)][key]=values
 }
 return result
}
export async function collect(config,signal,onProgress,send=call){
 if(!config.compare||config.scope!=='keyword'||!config.phrases)return collectOne(config,signal,onProgress,send)
 const phrases=uniqueTerms([...config.phrases,config.keyword])
 if(!phrases.length)throw Error('Enter a keyword or phrase.')
 if(targets(config.target,config.others||'').length<2)throw Error('Add at least one different competitor domain.')
 const observations=(config.observations||[]).filter(s=>phrases.some(q=>fold(s.query)===fold(q)))
 const results=[],missed=[],batches=new Map()
 let finished=false
 // Never mutate another phrase's results or reuse data across comparison runs.
 const cached=async(q,abort,progress)=>{
  const key=JSON.stringify(q)
  if(batches.has(key))return structuredClone(batches.get(key))
  const data=await send(q,abort,progress)
  if(!abort.aborted&&!data.stopped&&!data.stopReason&&batches.size<60)batches.set(key,structuredClone(data))
  return data
 }
 for(const [index,keyword] of phrases.entries()){
  if(finished){missed.push({keyword,reason:'Comparison finished early'});continue}
  const snapshot=observationFor(observations,keyword)
  try{
   const report=await collectOne({...config,keyword,snapshot},signal,e=>onProgress({...e,keyword,phraseIndex:index,phraseCount:phrases.length,
     stop:(finish=false)=>{if(finish)finished=true;e.stop(finish)}}),cached)
   results.push(report)
  }catch(e){
   signal.throwIfAborted()
   missed.push({keyword,reason:e.message})
  }
 }
 if(!results.length)throw Error(missed.map(m=>m.keyword+' · '+m.reason).join(' / '))
 const [first,...rest]=results
 first.input={...first.input,phrases,observations,settings:config.settings}
 first.otherPhrases=rest
 first.missedPhrases=missed
 return first
}
async function collectOne(config,signal,onProgress,send){
 if(config.mode==='github'||config.mode==='slop')return call(config,signal,onProgress)
 const sites=targets(config.target,config.others||'')
 if(config.compare&&sites.length<2)throw Error('Add at least one different competitor domain.')
 const urls=(config.extra||'').trim().split(/\s+/).filter(Boolean)
 const buckets=new Map(sites.map(site=>[domain(site.target),site]))
 for(const url of urls){
  const u=address(url)
  const site=buckets.get(domain(u.href))
  if(!site)throw Error('Add '+u.hostname+' as a comparison site before including its URLs.')
  site.seeds.push(u.pathname)
 }
 const scope=config.compare?config.scope||'smart':'full'
 const keyword=scope==='keyword'?config.keyword?.trim():''
 const snapshot=scope==='keyword'?config.snapshot:null
 if(scope==='keyword'&&!keyword)throw Error('Enter a search phrase to compare.')
 if(snapshot&&fold(snapshot.query)!==fold(keyword))throw Error('Select a result snapshot for this keyword.')
 const reports=[],failures=[],started=Date.now()
 const seconds=scope==='full'&&config.compare?Number(config.seconds)||0:0
 let finished=false
 for(const [i,site] of sites.entries()){
  signal.throwIfAborted()
  const current=new AbortController(),siteStarted=Date.now()
  const combined=AbortSignal.any([signal,current.signal])
  const stop=(finish=false,timed=false)=>{
   if(current.signal.aborted)return
   finished=finish
   const reason=timed?'Time limit reached':finish?'Comparison finished early':'Site stopped manually'
   current.abort(Object.assign(Error(reason),{siteStop:true}))
  }
  const timer=seconds>0?setTimeout(()=>stop(false,true),seconds*1000):null
  const progress=e=>onProgress({...e,site:domain(site.target),index:i,count:sites.length,started,siteStarted,seconds,stop,
   completed:reports.filter(r=>!r.unavailable).map(r=>({site:domain(r.input.target),pages:r.units.length,partial:r.coverage.partial})),
   skipped:failures.length+Number(!!reports[0]?.unavailable)})
  const request=async(q,cb)=>{
   combined.throwIfAborted()
   if(config.compare)q.batch.stream=true
   try{
    const result=await send(q,combined,cb)
    return current.signal.aborted?{...result,stopReason:current.signal.reason.message}:result
   }catch(e){
    if(signal.aborted)throw signal.reason
    throw current.signal.aborted?current.signal.reason:e
   }
  }
  try{
   const ranks=snapshot?.rows.filter(r=>r.domain===domain(site.target))||[]
   const plan=scope==='full'?null:sampler({scope,size:config.size,keyword,ranks,reference:reports[0]?.units})
   const report=await discover({...site,groups:config.groups,mode:'live',scope,keyword},request,progress,plan)
   signal.throwIfAborted()
   report.elapsed=Date.now()-siteStarted
   reports.push(report)
  }catch(e){
   if(!config.compare||signal.aborted)throw e
   if(i===0){
    // Keep the reference slot. Never promote a competitor or invent a score.
    reports.push({input:{...site,mode:'live',groups:config.groups,limit:'all'},mode:'live',date:new Date().toISOString(),
     unavailable:e.message,scores:{},checks:[],units:[],limits:[],coverage:{partial:true}})
   }else failures.push({site:site.target,reason:e.message})
  }finally{clearTimeout(timer)}
  if(finished){
   for(const pending of sites.slice(i+1))failures.push({site:pending.target,reason:'Skipped · comparison finished early'})
   break
  }
 }
 const r=reports[0]
 if(r.unavailable&&reports.length===1&&!snapshot)throw Error('No sites could be measured. '+[r.input.target+' · '+r.unavailable,...failures.map(f=>f.site+' · '+f.reason)].join(' / '))
 r.duration=Date.now()-started
 if(snapshot)r.snapshots=[snapshot]
 r.input={...r.input,scope,seconds,size:config.size,keyword,snapshot,others:config.others||'',extra:config.extra||'',compare:!!config.compare}
 r.competitors=reports.slice(1)
 r.failedSites=failures
 return r
}
export function rate(check){
 return check?.seen?100*(1-check.misses.length/check.seen):null
}
export function gapList(owner,peers){
 const list=[]
 for(const check of owner.checks){
  if(!check.misses.length)continue
  const other=peers.map(p=>({domain:domain(p.input.target),value:rate(p.checks.find(c=>c.key===check.key))})).filter(p=>p.value!=null)
  if(!other.length)continue
  const leads=other.filter(p=>p.value>rate(check))
  if(!leads.length)continue
  const sorted=other.map(p=>p.value).sort((a,b)=>a-b)
  const m=Math.floor(sorted.length/2)
  const median=(sorted[m]+sorted[(sorted.length-1)>>1])/2
  list.push({check,leads,other,median,delta:median-rate(check)})
 }
 return list.sort((a,b)=>b.delta-a.delta||b.check.misses.length-a.check.misses.length)
}
// Import observed Google organic placements only. Never infer positions from audit scores.
export function searchSnapshots(data){
 const snapshots=[]
 for(const task of data?.tasks||[]){
  if(task.status_code!==20000||task.data?.se!=='google'||task.data?.se_type!=='organic')continue
  for(const result of task.result||[]){
   const spec=task.data
   const rows=[]
   for(const item of result.items||[]){
    if(item.type!=='organic'||!Number.isInteger(item.rank_group)||item.rank_group<1)continue
    try{
     const u=new URL(item.url)
     if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||!u.hostname.includes('.'))continue
     rows.push({rank:item.rank_group,domain:u.hostname.replace(/^www\./,''),path:u.pathname,variant:!!u.search,url:u.origin+u.pathname})
    }catch{}
   }
   if(rows.length&&typeof result.keyword==='string'&&result.keyword.trim()&&typeof result.datetime==='string'&&result.datetime)snapshots.push({query:result.keyword,when:result.datetime,location:spec.location_name||result.location_code||'Location unspecified',language:result.language_code||spec.language_name||'Language unspecified',device:spec.device||'Device unspecified',rows:rows.sort((a,b)=>a.rank-b.rank)})
  }
 }
 if(!snapshots.length)throw Error('No dated Google organic results were found. Use a DataForSEO Google Organic Advanced response in JSON format.')
 return snapshots
}
export function pageGaps(owner,leader,results){
 const exact=site=>results.rows.find(row=>row.domain===domain(site.origin||site.input.target))
 const own=exact(owner),first=exact(leader)
 if(!own||!first||first.rank!==1||first.variant||own.variant)return []
 const theirs=leader.units.find(u=>u.path===first.path),ours=owner.units.find(u=>u.path===own.path)
 return pairGaps(owner,leader,ours,theirs)
}
export function pairGaps(owner,leader,ours,theirs){
 if(!theirs||!ours)return []
 return owner.checks.filter(check=>{
  if(!ours.evaluated?.includes(check.key)||!theirs.evaluated?.includes(check.key)||!check.misses.some(([path])=>path===ours.path))return false
  return leader.checks.some(k=>k.key===check.key&&!k.misses.some(([path])=>path===theirs.path))
 })
}

// Optional fragment for opening a comparison form. Never auto-submit a link.
export function draftSites(hash){
 const list=new URLSearchParams(hash.slice(1)).get('sites')?.split(',')||[]
 if(!list.length||list.some(host=>!/^([a-z\d-]+\.)+[a-z]{2,63}$/i.test(host)))return []
 return [...new Set(list.map(host=>'https://'+host.toLowerCase()))]
}
